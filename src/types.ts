export interface MeasurementRecord {
  id: string
  taskName: string
  /** 受注点数 */
  quantity: number
  /** オーダー数。旧バージョンで保存されたレコードは null になり得る */
  orders: number | null
  workers: number
  startedAt: string
  endedAt: string
  elapsedSec: number
  /** 1人あたり 点数/時 */
  uphPerPerson: number
  /** 全員合計 点数/時 */
  throughputPerHour: number
  /** 平均注文点数（受注点数 ÷ オーダー数）の派生値 */
  avgOrderQuantity: number | null
  /** 1人あたり オーダー数/時 */
  ordersPerHour: number | null
  memo: string
  createdAt: string
}
