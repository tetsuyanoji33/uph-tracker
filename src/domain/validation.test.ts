import { describe, it, expect } from 'vitest'
import { validateQuantity, validateOrders, validateWorkers, validateElapsedSec, validateAll } from './validation'

describe('validateQuantity', () => {
  it('正常値: 1', () => {
    expect(validateQuantity(1)).toBeNull()
  })

  it('正常値: 大きい値', () => {
    expect(validateQuantity(99999)).toBeNull()
  })

  it('0はエラー', () => {
    expect(validateQuantity(0)).toBe('受注点数は1以上で入力してください')
  })

  it('負の値はエラー', () => {
    expect(validateQuantity(-1)).toBe('受注点数は1以上で入力してください')
  })

  it('小数はエラー', () => {
    expect(validateQuantity(1.5)).toBe('受注点数は整数で入力してください')
  })

  it('NaNはエラー', () => {
    expect(validateQuantity(NaN)).toBe('受注点数を入力してください')
  })

  it('Infinityはエラー', () => {
    expect(validateQuantity(Infinity)).toBe('受注点数を入力してください')
  })
})

describe('validateOrders', () => {
  it('正常値: 1', () => {
    expect(validateOrders(1)).toBeNull()
  })

  it('正常値: 大きい値', () => {
    expect(validateOrders(9999)).toBeNull()
  })

  it('0はエラー', () => {
    expect(validateOrders(0)).toBe('オーダー数は1以上で入力してください')
  })

  it('負の値はエラー', () => {
    expect(validateOrders(-3)).toBe('オーダー数は1以上で入力してください')
  })

  it('小数はエラー', () => {
    expect(validateOrders(2.5)).toBe('オーダー数は整数で入力してください')
  })

  it('NaNはエラー', () => {
    expect(validateOrders(NaN)).toBe('オーダー数を入力してください')
  })

  it('Infinityはエラー', () => {
    expect(validateOrders(Infinity)).toBe('オーダー数を入力してください')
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
    expect(validateWorkers(0)).toBe('作業者人数は1以上で入力してください')
  })

  it('負の値はエラー', () => {
    expect(validateWorkers(-1)).toBe('作業者人数は1以上で入力してください')
  })

  it('小数はエラー', () => {
    expect(validateWorkers(2.5)).toBe('作業者人数は整数で入力してください')
  })

  it('NaNはエラー', () => {
    expect(validateWorkers(NaN)).toBe('作業者人数を入力してください')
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

describe('validateAll', () => {
  it('すべて正常なら valid: true', () => {
    const result = validateAll(340, 100, 5, 1800)
    expect(result.valid).toBe(true)
    expect(result.errors).toEqual({})
  })

  it('1オーダー1点でも正常', () => {
    const result = validateAll(100, 100, 1, 60)
    expect(result.valid).toBe(true)
  })

  it('受注点数のみエラー', () => {
    const result = validateAll(0, 10, 5, 1800)
    expect(result.valid).toBe(false)
    expect(result.errors.quantity).toBeTruthy()
    expect(result.errors.orders).toBeUndefined()
    expect(result.errors.workers).toBeUndefined()
    expect(result.errors.elapsedSec).toBeUndefined()
  })

  it('オーダー数のみエラー', () => {
    const result = validateAll(100, 0, 5, 1800)
    expect(result.valid).toBe(false)
    expect(result.errors.orders).toBeTruthy()
    expect(result.errors.quantity).toBeUndefined()
  })

  it('受注点数がオーダー数を下回る場合はエラー', () => {
    const result = validateAll(50, 100, 2, 600)
    expect(result.valid).toBe(false)
    expect(result.errors.quantity).toBe('受注点数はオーダー数以上で入力してください')
    expect(result.errors.orders).toBeUndefined()
  })

  it('個別エラーがある場合は交差検証で上書きしない', () => {
    const result = validateAll(NaN, 100, 2, 600)
    expect(result.errors.quantity).toBe('受注点数を入力してください')
  })

  it('複数エラー', () => {
    const result = validateAll(0, 0, 0, 0)
    expect(result.valid).toBe(false)
    expect(result.errors.quantity).toBeTruthy()
    expect(result.errors.orders).toBeTruthy()
    expect(result.errors.workers).toBeTruthy()
    expect(result.errors.elapsedSec).toBeTruthy()
  })
})
