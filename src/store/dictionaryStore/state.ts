const state = {
    // 默认主题
    theme: "white",
    // 工具条默认显示
    isToolBarShow: true,
    // 全屏工具条默认显示
    fullIsToolBarShow: true,
    // 浏览器宽度
    screenWidth: 0,
    // 浏览器高度
    screenHeight: 0,
    // 默认语言
    locale: 'en-US',
    // 把必须使用 js 的颜色变量定义在这里
    themeColor: {
        black: {
            tradeRed: "#d13e52",
            tradeGreen: "#2dbd85",
            // orderBookRed: "rgba(35,31,45,1)",
            // orderBookGreen: "rgba(23,38,48,1)",
            orderBookRed: "#d13e52",
            orderBookGreen: "#2dbd85",
            navBgColor: "#121a2d",
            lineColor: "#182137",
            listBgColor: "#121212",
            selectBgColor: "#27314d"
        },
        white: {
            tradeRed: "#DC5B6E",
            tradeGreen: "#5CB86B",
            orderBookRed: "#FFF1F1",
            orderBookGreen: "#EBF8F2",
            navBgColor: "#ffffff",
            lineColor: "#f5f6fa",
            listBgColor: "#121212",
            selectBgColor: "#ffffff"
        }
    },
    // 提示框是否提示数据
    promptBoxShowInfo: {},
    // 计算器是否打开
    calculatorIsShow: false,
    // 新手引导
    guideOld: true,
    // 设置新手引导
    guideFull: true,
    // 所有弹框的 z-index 控制
    layerBoxZIndex: 10000,
    // 深度位数
    bits: {
        price: 8,
        priceMax: 8,
        size: 3,
        deep: [8, 7, 6]
    },
    showCalculateFloat: false,
    orderRight: true,
    shortcut: {},
    // 显示隐藏深度
    fullOrderBook: true
}


export default state;
