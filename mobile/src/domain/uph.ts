export function round1(x: number): number {
  return Math.round(x * 10) / 10
}

export function calcThroughputPerHour(quantity: number, elapsedSec: number): number {
  return round1(quantity / (elapsedSec / 3600))
}

export function calcUphPerPerson(quantity: number, workers: number, elapsedSec: number): number {
  return round1(quantity / (elapsedSec / 3600) / workers)
}

export function calcOrdersPerHour(uphPerPerson: number, avgOrderQuantity: number): number {
  return round1(uphPerPerson / avgOrderQuantity)
}
