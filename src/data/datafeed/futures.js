import createSub from '../sub';
import enumCode from '../../utils/enum';

// The MARKET socket streams one selected contract. FULL_BAR_DATA uses a separate socket.
export const futuresFeeds = new WeakMap();
const aliases = { '1D': 'D', '1W': 'W', M: '1M' };
const intervalFor = resolution => enumCode.kLineType.find(item => item.name === (aliases[resolution] || resolution));

export default class FuturesFeed {
  constructor(product, bits, store) {
    this.store = store;
    this.product = Number(product);
    this.bits = bits;
    this.sub = createSub(store);
    this.contract = store.state.market.currentContract;
    this.resolutions = ['1', '3', '5', '15', '30', '60', '120', '240', '360', '720', '1D', '1W', '1M']
      .filter(value => ![0, 3].includes(Number(this.contract.exchange)) || !['3', '120'].includes(value));
    futuresFeeds.set(store, this);
    this.unwatch = ['ws2', 'ws3'].map(socket => store.watch(
      state => state.market.wsConnectStateNew[socket],
      connected => {
        if (!connected) return;
        if (socket === 'ws3') this.sendHistory();
        else if (this.interval) this.sendMarket();
      },
    ));
  }

  onReady(callback) {
    setTimeout(() => callback({ supported_resolutions: this.resolutions, supports_search: false }), 0);
  }

  resolveSymbol(symbol, onResolved) {
    setTimeout(() => onResolved({
      name: this.contract.name, description: this.contract.name, ticker: String(this.product),
      exchange: 'Buildex', type: 'bitcoin', session: '24x7', timezone: 'Etc/UTC',
      minmov: 1, pricescale: Math.pow(10, this.bits), volume_precision: this.contract.precision,
      has_intraday: true, has_daily: true, has_weekly_and_monthly: true,
      supported_resolutions: this.resolutions,
    }), 0);
  }

  calculateHistoryDepth(resolution) {
    const interval = intervalFor(resolution);
    if (!interval) return undefined;
    // Keep the requested range within the 300 bars the server returns per page.
    return { resolutionBack: 'D', intervalBack: Math.max(1, Math.floor(interval.steps / 86400000)) };
  }

  getBars(symbol, resolution, from, to, onData, onError, first) {
    const interval = intervalFor(resolution);
    if (this.closed || !interval || Number(symbol.ticker) !== this.product) {
      return onError('Invalid futures series');
    }
    if (first) {
      // TradingView caches unfinished requests per resolution. Always settle superseded
      // requests so returning to an interval can start a fresh subscription.
      const cancelled = this.snapshot || this.history;
      if (cancelled) setTimeout(() => cancelled.onData([], { noData: true }), 0);
      this.interval = interval;
      this.start = null;
      this.historicalRange = null;
      this.snapshot = { onData, onError };
      this.clearHistory();
      this.store.commit('market/SET_KTIME_STORAGE', interval.name);
      this.store.commit('market/SET_KTIME_STORAGE_DATA', { ...interval, time: interval.name });
      this.store.commit('market/SET_KTYPE', interval.id);
      this.store.commit('market/SET_KTIME_OPTIONS', interval.period);
      this.store.commit('market/SET_TIME', 0);
      this.store.commit('market/SET_NEXT_END_TIME', null);
      this.sendMarket();
    } else if (interval === this.interval && this.start) {
      // Page from the actual first candle. TradingView's requested range may exceed the server limit.
      this.history = { end: this.start, onData, onError };
      this.sendHistory();
    } else {
      onData([], { noData: true });
    }
  }

  sendMarket() {
    if (!this.store.state.market.wsConnectStateNew.ws2) return;
    const end = Date.now();
    this.sub.cancelMix(this.product);
    this.sub.subMix(this.product, this.interval.period, end - this.interval.steps, end, end);
  }

  sendHistory() {
    if (!this.history || !this.store.state.market.wsConnectStateNew.ws3) return;
    const { end, onError } = this.history;
    clearTimeout(this.historyTimer);
    this.historyTimer = setTimeout(() => {
      this.clearHistory();
      onError('History request timed out');
    }, 15000);
    this.sub.subKline(this.product, this.interval.period, end - this.interval.steps, end - 1, Date.now());
  }

  clearHistory() {
    clearTimeout(this.historyTimer);
    this.history = null;
  }

  receive(data, history = false) {
    if (!this.interval || Number(data.pid) !== this.product || (history && !this.history)) return;
    const rows = history ? data.data : data.data.kline || [];
    if (!Array.isArray(rows) || (rows.length && Number(rows[0].type) !== this.interval.id)) return;
    // An inactive spot pair can have a ticker but no candles in the current window.
    // Read the last traded interval on the history socket, keeping MARKET subscribed.
    if (!history && data.first && this.snapshot && !rows.length &&
        Number(this.contract.businessType) === enumCode.businessType.SPOT) {
      const lastTrade = Number(data.data.ticker?.time);
      if (lastTrade > 0 && lastTrade < Date.now() - this.interval.steps) {
        this.history = { ...this.snapshot, end: lastTrade + 1, initial: true };
        this.snapshot = null;
        this.sendHistory();
        return;
      }
    }
    const hideVolume = this.store.state.user.userInfo?.userType === enumCode.userType.MEMBER;
    const byTime = new Map();
    const calendar = ['D', 'W', '1M'].includes(this.interval.name);
    for (const row of rows) {
      const timestamp = Number(row.time);
      if (!timestamp || (history && (timestamp >= this.history.end || timestamp < this.history.end - this.interval.steps))) continue;
      // The feed starts D/W/M at midnight UTC+8. TradingView expects the trading date at 00:00 UTC.
      const time = calendar ? Math.floor((timestamp + 8 * 3600000) / 86400000) * 86400000 : timestamp;
      const bar = {
        time, open: Number(row.open), high: Number(row.high), low: Number(row.low),
        close: Number(row.close), volume: hideVolume ? 0 : Number(row.volume || 0),
      };
      if (Object.values(bar).every(Number.isFinite)) byTime.set(time, { timestamp, bar });
    }
    const bars = Array.from(byTime.values(), entry => entry.bar).sort((a, b) => a.time - b.time);
    if (history || (data.first && this.snapshot)) {
      // The default TradingView viewport can leave most of a short history blank.
      // Fit this first batch only, without resetting the zoom as older pages arrive.
      if (history && this.history.initial && bars.length >= 8 && bars.length < 80) {
        this.historicalRange = {
          from: bars[0].time / 1000,
          to: (bars[bars.length - 1].time + this.interval.step) / 1000,
        };
      }
      const callback = (history ? this.history : this.snapshot).onData;
      if (history) this.clearHistory();
      else this.snapshot = null;
      if (bars.length) {
        this.start = byTime.get(bars[0].time).timestamp;
        this.store.commit('market/SET_NEXT_END_TIME', this.start);
        if (!history) this.updatePrice(bars[bars.length - 1]);
      }
      callback(bars, { noData: !bars.length });
      return;
    }
    // A reconnect sends a snapshot again. Replay only bars at or after the last live bar.
    if (this.snapshot || !this.listener || this.listener.interval !== this.interval) return;
    for (const bar of bars) {
      if (bar.time < this.store.state.market.timeLast) continue;
      this.updatePrice(bar);
      this.listener.update(bar);
    }
  }

  fitHistory() {
    if (!this.chart || !this.historicalRange) return;
    const range = this.historicalRange;
    this.historicalRange = null;
    this.chart.setVisibleRange(range, () => {});
  }

  updatePrice(bar) {
    this.store.commit('market/SET_TIME', bar.time);
    this.store.commit('market/SET_SPECIALLASTPRICE', bar.close);
  }

  subscribeBars(symbol, resolution, update, id, resetCache) {
    if (this.closed || Number(symbol.ticker) !== this.product) return;
    const interval = intervalFor(resolution);
    // A fast switch back can reuse a cached series without invoking getBars.
    if (interval !== this.interval) {
      setTimeout(() => {
        if (this.closed || !this.chart || intervalFor(this.chart.resolution()) !== interval) return;
        if (resetCache) resetCache();
        this.chart.resetData();
      }, 0);
      return;
    }
    this.listener = { id, interval, update };
  }

  unsubscribeBars(id) {
    if (this.listener && this.listener.id === id) this.listener = null;
  }

  clearSub() {
    this.closed = true;
    this.chart = null;
    this.listener = null;
    this.snapshot = null;
    this.clearHistory();
    this.unwatch.forEach(stop => stop());
    if (futuresFeeds.get(this.store) === this) {
      futuresFeeds.delete(this.store);
      this.sub.cancelMix(this.product);
    }
  }
}
