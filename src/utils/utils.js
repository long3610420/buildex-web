import { inflate } from 'pako/lib/inflate'
import { editE, add } from './decimal'
var myTask = `
// const zlib = require(‘zlib’);
// importScripts('https://localhost:8082/node_modules/@types/node/zlib.d.ts');
  onmessage = function (e) {
    let blob = e.data
    let reader = new FileReader()
    reader.readAsArrayBuffer(blob)
    reader.onload = function(evt) {
      if (evt.target.readyState === FileReader.DONE) {
        let result = evt.target.result;
        let uint8_result = new Uint8Array(result);

        zlib.unzip(uint8_result, (err, uint8_result) => {
          if (uint8_result) {
              const decodedString = String.fromCharCode.apply(null, uint8_result);
              postMessage(JSON.parse(decodedString));
          }
      });
      }
    }
  };
`

window.myWorkerws1
window.myWorkerws2
window.myWorkerws3
window.myWorkerws4
let UA = ''
let worderEnble = true

// if (process.client) {
//eslint-disable-next-line no-debugger

UA = window.navigator.userAgent

// 判断是否支持worker
if (typeof Worker == 'undefined') {
    worderEnble = false
}
// if (!/Safari/.test(UA) && !/Chrome/.test(UA)) {
//     worderEnble = false
// }
//}

let Utils = {
    getPosition(node, direction = 'top') {
        let directionArr = ['top', 'left']
        if (!directionArr.includes(direction)) {
            return new Error('direction的值应该是 top 或者 left')
        }
        direction = direction.replace(direction[0], direction[0].toUpperCase())
        var value = node[`offset${direction}`]
        var parent = node.offsetParent
        while (parent != null) {
            value += parent[`offset${direction}`]
            parent = parent.offsetParent
        }
        return value
    },
    transReArr(arr) {
        return Array.from(new Set(arr))
    },
    // 处理Blob数据
    transData: (data, callback, key) => {
        // 如果浏览器不支持worker，使用单线程处理
        if (worderEnble) {
            // js中的blob没有没有直接读出其数据的方法，通过FileReader来读取相关数据
            let reader = new FileReader()
            reader.readAsArrayBuffer(data)
                // 当读取操作成功完成时调用.
            reader.onload = function(evt) {
                if (evt.target.readyState === FileReader.DONE) {
                  let result = inflate(reader.result, { to: 'string' });
                  callback(JSON.parse(result));
                }
            }
            return
        }

        // 如果支持多线程，使用多线程
        if (key == 'ws1' && !window.myWorkerws1) {
            // console.log(window.myWorkerws1, '----!window.myWorkerws1-----')
            let blobww = new Blob([myTask])
            window.myWorkerws1 = new Worker(window.URL.createObjectURL(blobww), {
                name: 'myWorkerws1',
            })
        }
        if (key == 'ws2' && !window.myWorkerws2) {
            let blobww = new Blob([myTask])
            window.myWorkerws2 = new Worker(window.URL.createObjectURL(blobww), {
                name: 'myWorkerws2',
            })
        }
        if (key == 'ws3' && !window.myWorkerws3) {
            let blobww = new Blob([myTask])
            window.myWorkerws3 = new Worker(window.URL.createObjectURL(blobww), {
                name: 'myWorkerws3',
            })
        }
        if (key == 'ws4' && !window.myWorkerws4) {
            let blobww = new Blob([myTask])
            window.myWorkerws4 = new Worker(window.URL.createObjectURL(blobww), {
                name: 'myWorkerws4',
            })
        }
        let blob = data
        if (key == 'ws1' && window.myWorkerws1) {
            window.myWorkerws1.postMessage(blob)
            if (!window.myWorkerws1.onmessage) {
                window.myWorkerws1.onmessage = function(event) {
                    // callback(JSON.parse(event.data))
                    // console.log('onmessage1', event.data)
                    callback(event.data)
                }
            }
        }
        if (key == 'ws2' && window.myWorkerws2) {
            window.myWorkerws2.postMessage(blob)
            if (!window.myWorkerws2.onmessage) {
                window.myWorkerws2.onmessage = function(event) {
                    // console.log('event.data', event.data)
                    // callback(JSON.parse(event.data))
                    callback(event.data)
                        // console.log('onmessage2', event.data)
                }
            }
        }
        if (key == 'ws3' && window.myWorkerws3) {
            window.myWorkerws3.postMessage(blob)
            if (!window.myWorkerws3.onmessage) {
                window.myWorkerws3.onmessage = function(event) {
                    // callback(JSON.parse(event.data))
                    callback(event.data)
                        // console.log('onmessage3', event.data)
                }
            }
        }
        if (key == 'ws4' && window.myWorkerws3) {
            window.myWorkerws4.postMessage(blob)
            if (!window.myWorkerws4.onmessage) {
                window.myWorkerws4.onmessage = function(event) {
                    // callback(JSON.parse(event.data))
                    callback(event.data)
                        // console.log('onmessage3', event.data)
                }
            }
        }
    },
    // 深copy
    deepCopy(obj) {
        if (!obj) return {}
        let newObj = obj.constructor === Array ? [] : {}
        for (let key in obj) {
            newObj[key] =
                typeof obj[key] === 'object' ? this.deepCopy(obj[key]) : obj[key]
        }
        return newObj
    },
    // 加减乘除
    add(arg1, arg2) {
        let r1, r2, m
        try {
            r1 = arg1.toString().split('.')[1].length
        } catch (e) {
            r1 = 0
        }
        try {
            r2 = arg2.toString().split('.')[1].length
        } catch (e) {
            r2 = 0
        }
        m = Math.pow(10, Math.max(r1, r2))
        return (arg1 * m + arg2 * m) / m
    },
    sub(arg1, arg2) {
        var r1, r2, m, n
        try {
            r1 = arg1.toString().split('.')[1].length
        } catch (e) {
            r1 = 0
        }
        try {
            r2 = arg2.toString().split('.')[1].length
        } catch (e) {
            r2 = 0
        }
        m = Math.pow(10, Math.max(r1, r2))
            //动态控制精度长度
        n = r1 >= r2 ? r1 : r2
        return ((arg1 * m - arg2 * m) / m).toFixed(n)
    },
    mul(arg1, arg2) {
        var m = 0,
            s1 = arg1.toString(),
            s2 = arg2.toString()
        try {
            m += s1.split('.')[1].length
        } catch (e) {
            m = 0
        }
        try {
            m += s2.split('.')[1].length
        } catch (e) {
            m = 0
        }
        return (
            (Number(s1.replace('.', '')) * Number(s2.replace('.', ''))) /
            Math.pow(10, m)
        )
    },
    div(arg1, arg2) {
        if (!arg1) return ''
        if (!arg2) return ''
        var t1 = 0,
            t2 = 0,
            r1,
            r2
        try {
            t1 = arg1.toString().split('.')[1].length
        } catch (e) {
            t1 = 0
        }
        try {
            t2 = arg2.toString().split('.')[1].length
        } catch (e) {
            t2 = 0
        }
        r1 = Number(arg1.toString().replace('.', ''))
        r2 = Number(arg2.toString().replace('.', ''))
        return (r1 / r2) * Math.pow(10, t2 - t1)
    },
    // 处理科学计数法
    editE(num) {
        //处理非数字
        if (isNaN(num)) {
            return num
        }

        //处理不需要转换的数字
        var str = '' + num
        if (!/e/i.test(str)) {
            return num
        }

        return editE(num)
    },
    // 根据key去重对象数组
    reRepeatArr(arr, key) {
        if (arr instanceof Array) {
            let newArr = [],
                obj = {}
            for (let i = 0; i < arr.length; i++) {
                if (!obj[arr[i][key]]) {
                    newArr.push(arr[i])
                    obj[arr[i][key]] = 1
                }
            }
            return newArr
        } else {
            return []
        }
    },
    // 深度相关
    deepFn: {
        merge(data, type, deep, len) {
            //
            let mergeData = []
            if (data && data.length) {
                // debugger;
                if (type) {
                    data = [...data].reverse()
                }
                // 更具深度格式化数据
                let deepData = data.map((item) => [
                    this.formatDeep(item[0], deep, type),
                    item[1],
                ])
                let max = 0
                mergeData = deepData.reduce((order, next) => {
                    let current = order[order.length - 1] || {}
                    max += Number(next[1])
                    if (current.price === next[0]) {
                        current.amount += Number(next[1])
                        current.number += Number(next[1])
                    } else {
                        order = [
                            ...order,
                            {
                                price: next[0],
                                amount: Number(next[1]),
                                number: max,
                            },
                        ]
                    }
                    return order
                }, [])
            }
            while (mergeData.length < len) {
                mergeData.push({})
            }
            if (mergeData.length > len) {
                mergeData = mergeData.slice(0, len)
            }
            if (!type) {
                mergeData = mergeData.reverse()
            }
            return mergeData
        },

        formatDeep(num, deep, type) {
            num = num.toString()
            let value = num
            if (type) {
                if (deep > 0) {
                    value = Utils.splitFormat(num, deep)
                    return value
                } else {
                    return parseInt(value)
                }
            } else {
                let [intNum, precisionNum] = num.split('.')
                if (precisionNum && precisionNum.length > deep) {
                    if (deep > 0) {
                        precisionNum = precisionNum.substring(0, deep)
                        value = intNum + '.' + precisionNum
                        let s = '0.'
                        for (let i = 0; i < deep; i++) {
                            if (i === deep - 1) {
                                s = s + '1'
                            } else {
                                s = s + '0'
                            }
                        }
                        return add(value, s).toString()
                    } else {
                        return (Number(intNum) + 1).toString()
                    }
                } else {
                    return Utils.splitFormat(num, deep)
                }
            }
        },
        editE(num) {
            if (!num) return num
            num = num.toString()
            if (num.indexOf('e') === -1) {
                return num
            }
            let reg = /(?:(\d)+(?:.(\d+))?)[e]{1}-(\d)/.exec(num)
            if (!reg) {
                return num
            }
            let v = num
            if (reg[3] === '7') {
                v = '0.000000' + (reg[2] ? reg[1] + reg[2] : reg[1])
            } else {
                v = '0.0000000' + reg[1]
            }
            return v
        },
    },
   
    splitFormat(num, fractionDigits) {
        if (!fractionDigits) fractionDigits = 0
        if (isNaN(num)) return num
        if (num) {
            if (num === '0') {
                return num
            }
            if (fractionDigits === 0) {
                return parseInt(editE(num))
            }
            if (editE(num).toString().indexOf('.') > -1) {
                let digit = editE(num).toString().split('.')
                if (digit[1].length < fractionDigits) {
                    let digitResult = ''
                    for (let i = 0; i < fractionDigits - digit[1].length; i++) {
                        digitResult += '0'
                    }
                    return num + digitResult
                } else {
                    let digitResult = digit[1].substring(0, fractionDigits)
                    return digit[0] + '.' + digitResult
                }
            } else {
                let digitResult = '.'
                for (let i = 0; i < fractionDigits; i++) {
                    digitResult += '0'
                }
                return editE(num) + digitResult
            }
        } else {
            return num
        }
    },
    splitFormatWithThousands(num, fractionDigits) {
        const formatAmount = (num) => num.replace(/\B(?=(\d{3})+(?!\d))/g, ',')

        if (!fractionDigits) fractionDigits = 0
        if (isNaN(num)) return num
        if (num) {
            if (num === '0') {
                return num
            }
            if (fractionDigits === 0) {
                return formatAmount(parseInt(editE(num)).toString())
            }
            if (editE(num).indexOf('.') > -1) {
                const digit = editE(num).split('.')

                if (digit[1].length < fractionDigits) {
                    let digitResult = ''
                    for (let i = 0; i < fractionDigits - digit[1].length; i++) {
                        digitResult += '0'
                    }
                    return `${formatAmount(digit[0])}.${digit[1]}${digitResult}`
                } else {
                    const digitResult = digit[1].substring(0, fractionDigits)
                    return formatAmount(digit[0]) + '.' + digitResult
                }
            } else {
                let digitResult = '.'
                for (let i = 0; i < fractionDigits; i++) {
                    digitResult += '0'
                }
                return formatAmount(editE(num)) + digitResult
            }
        } else {
            return num
        }
    },
    getDigit(number = 0, digits = 2, rate = 1, unit = '') {
        const value = Number(number);
        return `${isNaN(value) ? '' : Utils.splitFormatWithThousands(String(value * rate), digits)} ${unit}`;
    },
    //去掉多余的小数位
    splitFormatWithThousandsExcessive(num, fractionDigits) {
        const formatAmount = (num) => num.replace(/\B(?=(\d{3})+(?!\d))/g, ',')

        if (!fractionDigits) fractionDigits = 0
        if (isNaN(num)) return num
        if (num) {
            if (num === '0') {
                return num
            }
            if (fractionDigits === 0) {
                return formatAmount(parseInt(editE(num)).toString())
            }
            if (editE(num).indexOf('.') > -1) {
                const digit = editE(num).split('.')
                let digitResult = '';

                if (digit[1].length < fractionDigits) {
                    digitResult = digit[1].replace(/(0+)$/g,"")
                } else {
                    digitResult = digit[1].substring(0, fractionDigits).replace(/(0+)$/g,"")
                }
                
                const result = digitResult ? '.' + digitResult : ''
                return formatAmount(digit[0]) + result
            } else {//跟上面方法不同处
                return formatAmount(editE(num))
            }
        } else {
            return num
        }
    },
    //计算维持保证金率
    maintenanceMarginRate(bigNumber) {
        if (bigNumber <= 3000000) {
            return '0.0025'
        } else if (3000000 < bigNumber && bigNumber <= 5000000) {
            return '0.005'
        } else if (5000000 < bigNumber && bigNumber <= 8000000) {
            return '0.01'
        } else if (8000000 < bigNumber && bigNumber <= 10000000) {
            return '0.015'
        } else if (10000000 < bigNumber && bigNumber <= 13000000) {
            return '0.02'
        } else if (13000000 < bigNumber && bigNumber <= 15000000) {
            return '0.025'
        } else if (15000000 < bigNumber && bigNumber <= 20000000) {
            return '0.03'
        } else if (20000000 < bigNumber && bigNumber <= 30000000) {
            return '0.035'
        } else if (30000000 < bigNumber && bigNumber <= 50000000) {
            return '0.045'
        } else if (50000000 < bigNumber && bigNumber <= 60000000) {
            return '0.05'
        } else if (60000000 < bigNumber && bigNumber <= 70000000) {
            return '0.06'
        } else if (70000000 < bigNumber && bigNumber <= 80000000) {
            return '0.08'
        } else if (80000000 < bigNumber && bigNumber <= 90000000) {
            return '0.1'
        } else if (90000000 < bigNumber && bigNumber <= 100000000) {
            return '0.2'
        } else if (100000000 < bigNumber && bigNumber <= 300000000) {
            return '0.5'
        } else {
            return '0.5'
        }
    },
    /**
     * 防爆仓限制,如果超出限制则禁止下单,返回true 限制，false不限制 (具体规则查看12种情况文档)
     * id 合约id，positions 合约列表，balance 可用资金，price 委托价，amount 委托数量，value 乘数，index 指数价格，cost * mm 维持保证金，cost 净仓位价值，mm 维持保证金率，buy 买一， sell卖一
     * **/
    operateLimit(
        id,
        positions,
        orderType,
        side,
        balance,
        price,
        amount,
        value,
        taker,
        index,
        mm,
        cost,
        buy,
        sell
    ) {
        buy = buy || 0
        sell = sell || 0
        let typeSide, // 净头寸方向 ，1同2反
            typeValue, // 净头寸值
            newBalance, // 新可用权益
            newDeposit, // 新维持保证金
            sellPosition = {}, // 空仓对象
            buyPosition = {} // 多仓对象
            // 计算净头寸值和方向
        let positionCurrents = positions.filter((item) => {
            return item.contractId.toString() === id.toString()
        })
        if (positionCurrents.length === 0) {
            typeSide = 1
            typeValue = 0
        } else if (positionCurrents.length === 1) {
            typeSide = positionCurrents[0].side === side ? 1 : 2
            typeValue =
                positionCurrents[0].entryPrice * positionCurrents[0].positionQty * taker
            if (typeSide === 1) {
                buyPosition = positionCurrents[0]
            } else {
                sellPosition = positionCurrents[0]
            }
        } else {
            let posSide
            let a =
                positionCurrents[0].entryPrice * positionCurrents[0].positionQty * taker
            let b =
                positionCurrents[1].entryPrice * positionCurrents[1].positionQty * taker
            if (a === b) {
                typeSide = 1
            } else {
                posSide = a > b ? positionCurrents[0].side : positionCurrents[1].side
                typeSide = posSide === side ? 1 : 2
            }
            typeValue = Math.abs(a - b)
            if (positionCurrents[0].side === 1) {
                buyPosition = positionCurrents[0]
            } else {
                sellPosition = positionCurrents[0]
            }
            if (positionCurrents[1].side === 1) {
                buyPosition = positionCurrents[1]
            } else {
                sellPosition = positionCurrents[1]
            }
        }
        // 12种情况计算是否限制下单
        if (orderType === 1) {
            // 若此委托单为限价委托买单
            if (side === 1) {
                // 净头寸方向相同
                if (typeSide === 1) {
                    newBalance =
                        balance -
                        2 * price * amount * value * taker +
                        (index - price) * amount * value
                    newDeposit = cost * mm + price * amount * value * mm
                    return newBalance < newDeposit
                } else {
                    // 净头寸方向相反
                    // 若净头寸量大于等于该委托单量
                    if (typeValue >= amount) {
                        newBalance =
                            balance -
                            2 * price * amount * value * taker +
                            (index - price) * amount * value
                        newDeposit = cost * mm
                        return newBalance < newDeposit
                    } else {
                        // 若净头寸量小于该委托单量
                        let a = 0,
                            b = 0
                        if (sellPosition.entryPrice) {
                            a =
                                sellPosition.entryPrice * sellPosition.positionQty * value * mm
                        }
                        if (buyPosition.entryPrice) {
                            b = buyPosition.entryPrice * buyPosition.positionQty * value * mm
                        }
                        newBalance =
                            balance -
                            2 * price * amount * value * taker +
                            (index - price) * amount * value
                        newDeposit = cost * mm - a + b + price * amount * value * mm
                        return newBalance < newDeposit
                    }
                }
            } else {
                // 若该合约的净头寸方向和该委托单方向相同
                if (typeSide === 1) {
                    newBalance =
                        balance -
                        2 * price * amount * value * taker +
                        (price - index) * amount * value
                    newDeposit = cost * mm + price * amount * value * mm
                    return newBalance < newDeposit
                } else {
                    // 若该合约的净头寸方向和该委托单方向相反
                    if (typeValue >= amount) {
                        newBalance =
                            balance -
                            2 * price * amount * value * taker +
                            (price - index) * amount * value
                        newDeposit = cost * mm
                        return newBalance < newDeposit
                    } else {
                        let a = 0,
                            b = 0
                        if (sellPosition.entryPrice) {
                            a =
                                sellPosition.entryPrice * sellPosition.positionQty * value * mm
                        }
                        if (buyPosition.entryPrice) {
                            b = buyPosition.entryPrice * buyPosition.positionQty * value * mm
                        }
                        newBalance =
                            balance -
                            2 * price * amount * value * taker +
                            (price - index) * amount * value
                        newDeposit = cost * mm - b + a + price * amount * value * mm
                        return newBalance < newDeposit
                    }
                }
            }
        } else {
            // 若此委托单为市价委托买单
            if (side === 1) {
                // 若该合约的净头寸方向和该委托单方向相同
                if (typeSide === 1) {
                    newBalance =
                        balance -
                        2 * sell * amount * value * taker +
                        (index - sell) * amount * value
                    newDeposit = cost * mm + price * amount * value * mm
                    return newBalance < newDeposit
                } else {
                    // 若该合约的净头寸方向和该委托单方向相反
                    if (typeValue >= amount) {
                        // 若净头寸量大于等于该委托单量
                        newBalance =
                            balance -
                            2 * sell * amount * value * taker +
                            (index - sell) * amount * value
                        newDeposit = cost * mm
                        return newBalance < newDeposit
                    } else {
                        // 若净头寸量小于该委托单量
                        let a = 0,
                            b = 0
                        if (sellPosition.entryPrice) {
                            a =
                                sellPosition.entryPrice * sellPosition.positionQty * value * mm
                        }
                        if (buyPosition.entryPrice) {
                            b = buyPosition.entryPrice * buyPosition.positionQty * value * mm
                        }
                        newBalance =
                            balance -
                            2 * sell * amount * value * taker +
                            (index - sell) * amount * value
                        newDeposit = cost * mm - a + b + sell * amount * value * mm
                    }
                }
            } else {
                // 若此委托单为市价委托卖单
                if (typeSide === 1) {
                    // 若该合约的净头寸方向和该委托单方向相同
                    newBalance =
                        balance -
                        2 * buy * amount * value * taker +
                        (buy - index) * amount * value
                    newDeposit = cost * mm + price * amount * value * mm
                    return newBalance < newDeposit
                } else {
                    // 若该合约的净头寸方向和该委托单方向相反
                    if (typeValue >= amount) {
                        // 若净头寸量大于等于该委托单量
                        newBalance =
                            balance -
                            2 * buy * amount * value * taker +
                            (buy - index) * amount * value
                        newDeposit = cost * mm
                        return newBalance < newDeposit
                    } else {
                        // 若净头寸量小于该委托单量
                        let a = 0,
                            b = 0
                        if (sellPosition.entryPrice) {
                            a =
                                sellPosition.entryPrice * sellPosition.positionQty * value * mm
                        }
                        if (buyPosition.entryPrice) {
                            b = buyPosition.entryPrice * buyPosition.positionQty * value * mm
                        }
                        newBalance =
                            balance -
                            2 * buy * amount * value * taker +
                            (buy - index) * amount * value
                        newDeposit = cost * mm - b + a + buy * amount * value * mm
                        return newBalance < newDeposit
                    }
                }
            }
        }
    },
}
export default Utils