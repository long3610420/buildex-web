import { inflate } from 'pako/lib/inflate';
import endpoints from '@/serve/urlConfig/endpoints';

export interface TickerPair {
  id: string;
  name: string;
  change: number | null;
}

function readChange(value: unknown) {
  if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return null;
  const change = Number(value);
  return Number.isFinite(change) ? change : null;
}

// The trading page owns its sockets and closes them on navigation. A marquee
// outside that page needs only the public, batched USDT feed.
export function subscribeTickerChanges(pairs: TickerPair[]) {
  const byId = new Map(pairs.map(pair => [pair.id, pair] as const));
  const subscription = JSON.stringify({
    event: 'SUB',
    type: 'ALL_TICKER',
    businessType: 'USDT',
    params: { ids: [...byId.keys()].join(',') },
  });
  let socket: WebSocket;
  let timer: number;
  let retryMs = 1000;
  let stopped = false;

  function clearQuotes() {
    pairs.forEach(pair => { pair.change = null; });
  }

  function connect() {
    const ws = new WebSocket(endpoints.webSocketURL);
    socket = ws;
    ws.binaryType = 'arraybuffer';
    let lastUpdate = Date.now();
    ws.onopen = () => ws.send(subscription);
    ws.onmessage = ({ data }) => {
      if (stopped || ws.readyState !== WebSocket.OPEN) return;
      let message;
      try {
        message = JSON.parse(typeof data === 'string' ? data : inflate(data, { to: 'string' }));
      } catch {
        return;
      }
      // Ignore subscription acknowledgements, pongs and malformed messages.
      if (message?.type !== 'ALL_TICKER' || !Array.isArray(message.data)) return;
      if (message.first) clearQuotes();
      for (const quote of message.data) {
        const pair = byId.get(String(quote?.productId));
        if (!pair) continue;
        pair.change = readChange(quote.change);
        lastUpdate = Date.now();
        retryMs = 1000;
      }
    };
    // A healthy heartbeat alone does not guarantee that quotes are still arriving.
    timer = window.setInterval(() => {
      if (Date.now() - lastUpdate > 20000) ws.close();
      else if (ws.readyState === WebSocket.OPEN) ws.send('{"event":"ping"}');
    }, 5000);
    ws.onclose = () => {
      window.clearInterval(timer);
      if (stopped) return;
      clearQuotes();
      timer = window.setTimeout(connect, retryMs);
      retryMs = Math.min(retryMs * 2, 30000);
    };
  }

  connect();
  return () => {
    stopped = true;
    window.clearTimeout(timer);
    socket.close();
  };
}
