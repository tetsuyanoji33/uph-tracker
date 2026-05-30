import { describe, it, expect } from 'vitest'
import { validateQuantity, validateWorkers, validateElapsedSec, validateAvgOrderQuantity, validateAll } from './validation'

describe('validateQuantity', () => {
  it('正常値: 1', () => {
    expect(validateQuantity(1)).toBeNull()
  })

  it('正常値: 大きい値', () => {
    expect(validateQuantity(99999)).toBeNull()
  })

  it('0はエラー', () => {
    expect(validateQuantity(0)).toBe('点数は1以上で入力してください')
  })

  it('負の値はエラー', () => {
    expect(validateQuantity(-1)).toBe('点数は1以上で入力してください')
  })

  it('小数はエラー', () => {
    expect(validateQuantity(1.5)).toBe('点数は整数で入力してください')
  })

  it('NaNはエラー', () => {
    expect(validateQuantity(NaN)).toBe('点数を入力してください')
  })

  it('Infinityはエラー', () => {
    expect(validateQuantity(Infinity)).toBe('点数を入力してください')
  })
})

describe('validateWorkers', () => {
  it('正常値: 1', () => {
    expect(validateWorkers(1)).toBeNull()
  })

  it('正常値: 10', () => {
    expect(validateWorkers(10)).toBeNull()
  })

  it('0はエラー', () => {
    expect(validateWorkers(0)).toBe('作業人数は1以上で入力してください')
  })

  it('負の値はエラー', () => {
    expect(validateWorkers(-1)).toBe('作業人数は1以上で入力してください')
  })

  it('小数はエラー', () => {
    expect(validateWorkers(2.5)).toBe('作業人数は整数で入力してください')
  })

  it('NaNはエラー', () => {
    expect(validateWorkers(NaN)).toBe('作業人数を入力してください')
  })
})

describe('validateElapsedSec', () => {
  it('正常値: 1', () => {
    expect(validateElapsedSec(1)).toBeNull()
  })

  it('正常値: 3600', () => {
    expect(validateElapsedSec(3600)).toBeNull()
  })

  it('0はエラー', () => {
    expect(validateElapsedSec(0)).toBe('計測時間が短すぎます（1秒以上必要です）')
  })

  it('負の値はエラー', () => {
    expect(validateElapsedSec(-1)).toBe('計測時間が短すぎます（1秒以上必要です）')
  })

  it('NaNはエラー', () => {
    expect(validateElapsedSec(NaN)).toBe('計測時間が不正です')
  })
})

describe('validateAvgOrderQuantity', () => {
  it('正常値: 5', () => {
    expect(validateAvgOrderQuantity(5)).toBeNull()
  })

  it('正常値: 小数 2.5', () => {
    expect(validateAvgOrderQuantity(2.5)).toBeNull()
  })

  it('0はエラー', () => {
    expect(validateAvgOrderQuantity(0)).toBe('平均注文点数は0より大きい値で入力してください')
  })

  it('負の値はエラー', () => {
    expect(validateAvgOrderQuantity(-1)).toBe('平均注文点数は0より大きい値で入力してください')
  })

  it('NaNはエラー', () => {
    expect(validateAvgOrderQuantity(NaN)).toBe('平均注文点数を入力してください')
  })
})

describe('validateAll', () => {
  it('すべて正常なら valid: true', () => {
    const result = validateAll(100, 5, 1800)
    expect(result.valid).toBe(true)
    expect(result.errors).toEqual({})
  })

  it('点数のみエラー', () => {
    const result = validateAll(0, 5, 1800)
    expect(result.valid).toBe(false)
    expect(result.errors.quantity).toBeTruthy()
    expect(result.errors.workers).toBeUndefined()
    expect(result.errors.elapsedSec).toBeUndefined()
  })

  it('複数エラー', () => {
    const result = validateAll(0, 0, 0)
    expect(result.valid).toBe(false)
    expect(result.errors.quantity).toBeTruthy()
    expect(result.errors.workers).toBeTruthy()
    expect(result.errors.elapsedSec).toBeTruthy()
  })
})
