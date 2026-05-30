import { describe, it, expect } from 'vitest'
import { round1, calcThroughputPerHour, calcUphPerPerson, calcOrdersPerHour } from './uph'

describe('round1', () => {
  it('184.55 → 184.6', () => {
    expect(round1(184.55)).toBe(184.6)
  })

  it('184.54 → 184.5', () => {
    expect(round1(184.54)).toBe(184.5)
  })

  it('整数はそのまま', () => {
    expect(round1(100)).toBe(100)
  })

  it('0 → 0', () => {
    expect(round1(0)).toBe(0)
  })
})

describe('calcThroughputPerHour', () => {
  it('1000点 / 1800秒 → 2000.0', () => {
    expect(calcThroughputPerHour(1000, 1800)).toBe(2000.0)
  })

  it('500点 / 3600秒 → 500.0', () => {
    expect(calcThroughputPerHour(500, 3600)).toBe(500.0)
  })

  it('1点 / 1秒 → 3600.0', () => {
    expect(calcThroughputPerHour(1, 1)).toBe(3600.0)
  })

  it('端数が出るケース', () => {
    expect(calcThroughputPerHour(100, 7)).toBe(51428.6)
  })
})

describe('calcUphPerPerson', () => {
  it('1000点 / 5人 / 1800秒 → 400.0', () => {
    expect(calcUphPerPerson(1000, 5, 1800)).toBe(400.0)
  })

  it('1人のとき総処理能力と同じ', () => {
    expect(calcUphPerPerson(1000, 1, 1800)).toBe(2000.0)
  })

  it('端数が出るケース: 100点 / 3人 / 60秒', () => {
    expect(calcUphPerPerson(100, 3, 60)).toBe(2000.0)
  })

  it('端数が出るケース: 7点 / 3人 / 100秒', () => {
    // 7 / (100/3600) / 3 = 7 * 3600 / 100 / 3 = 84
    expect(calcUphPerPerson(7, 3, 100)).toBe(84.0)
  })

  it('端数四捨五入の確認: 10点 / 3人 / 100秒', () => {
    // 10 * 3600 / 100 / 3 = 120
    expect(calcUphPerPerson(10, 3, 100)).toBe(120.0)
  })
})

describe('calcOrdersPerHour', () => {
  it('UPH400 / 平均5点 → 80.0 件/時', () => {
    expect(calcOrdersPerHour(400, 5)).toBe(80.0)
  })

  it('UPH100 / 平均3点 → 33.3 件/時', () => {
    expect(calcOrdersPerHour(100, 3)).toBe(33.3)
  })

  it('UPH250 / 平均1点 → 250.0 件/時', () => {
    expect(calcOrdersPerHour(250, 1)).toBe(250.0)
  })

  it('小数の平均注文点数: UPH200 / 平均2.5点 → 80.0', () => {
    expect(calcOrdersPerHour(200, 2.5)).toBe(80.0)
  })
})
