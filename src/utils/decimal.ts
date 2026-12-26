import Decimal from 'decimal.js'

Decimal.set({ toExpNeg: -30, toExpPos: 30 })

export const add = (num, num1) => {
  return new Decimal(num).add(new Decimal(num1))
}

export const sub = (num, num1) => {
  return new Decimal(num).sub(new Decimal(num1))
}

export const mul = (num, num1) => {
  return new Decimal(num).mul(new Decimal(num1))
}

export const div = (num, num1) => {
  return new Decimal(num).div(new Decimal(num1))
}

export const editE = (num) => {
  return new Decimal(num).toString()
}
