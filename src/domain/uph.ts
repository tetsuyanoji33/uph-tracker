export function round1(x: number): number {
  return Math.round(x * 10) / 10
}

export function calcThroughputPerHour(quantity: number, elapsedSec: number): number {
  return round1(quantity / (elapsedSec / 3600))
}

/**
 * 1人あたりの時間あたり処理数。
 * 受注点数を渡せば点数UPH、オーダー数を渡せばオーダーUPHになる。
 */
export function calcUphPerPerson(quantity: number, workers: number, elapsedSec: number): number {
  return round1(quantity / (elapsedSec / 3600) / workers)
}

/** 平均注文点数（受注点数 ÷ オーダー数）。入力値からの派生指標。 */
export function calcAvgOrderQuantity(quantity: number, orders: number): number {
  return round1(quantity / orders)
}
