
const mutations = {
    // 存储快捷方式
    SET_SHIRTCUT(state, data) {
        state.shortcut[data.type] = data.data;
    },
    // 全屏k线的下蛋区域位置
    SET_ORDER_RIGHT(state, data) {
        state.orderRight = data;
    },
    // 设置工具条显示隐藏
    SET_IS_TOOLBSR_SHOW(state, data) {
        state.isToolBarShow = data;
    },
    // 设置深度条显示隐藏
    SET_FULL_ORDER_BOOK(state, data) {
        state.fullOrderBook = data;
    },
    // 设置工具条显示隐藏
    SET_FULL_IS_TOOLBSR_SHOW(state, data) {
        state.fullIsToolBarShow = data;
    },
    // 修改主题
    SET_THEME(state, data) {
        state.theme = data;
        const html: any = document.querySelector('html');
        html.setAttribute('class', data);
    },
    // 修改浏览器宽度
    SET_SCREEN_WIDTH(state, data) {
        state.screenWidth = data;
    },
    // 修改浏览器高度
    SET_SCREEN_HEIGHT(state, data) {
        state.screenHeight = data;
    },
    // 设置默认语言
    SET_LOCALE(state, data) {
        state.locale = data;
    },
    // 设置提示框提示数据
    SET_PROMPT_BOX_SHOW_INFO(state, name) {
        state.promptBoxShowInfo = {
            ...state.promptBoxShowInfo,
            [name]: true
        };
    },
    // 设置计算器是否显示
    SET_CALCULATOR_IS_SHOW(state, status) {
        state.calculatorIsShow = status;
    },
    // 设置新手引导
    SET_GUIDE_FULL(state, status) {
        state.guideFull = status;
    },
    // 设置新手引导
    SET_GUIDE(state, status) {
        state.guideOld = status;
    },
    // 设置弹框的 z-index 值
    SET_LAYER_BOX_Z_INDEX(state, zIndex) {
        state.layerBoxZIndex = zIndex;
    },
    /***************************   上部为已知作用的方法     ********************************* */
    SET_BARHEIGHT(state, data) {
        state.barHeight = data;
    },
    SET_BARWIDTH(state, data) {
        state.barWidth = data;
    },
    SET_BOXHEIGHT(state, data) {
        state.boxHeight = data;
    },
    SET_BOXWIDTH(state, data) {
        state.boxWidth = data;
    },
    SAVE_MAINSITE(state, data) {
        state.mainSite = data;
    },

    SAVE_SCROLLLEFT(state, data) {
        state.scrollLeft = data;
    },
    SAVE_SCROLLTOP(state, data) {
        state.scrollTop = data;
    },

    SET_EXPAND(state, data) {
        state.isExpand = data;
    },
    SET_NAV(state, data) {
        state.navActive = data;
    }
}

export default mutations;
