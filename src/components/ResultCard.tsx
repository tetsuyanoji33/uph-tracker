import { formatHMS } from '../lib/time'

interface ResultCardProps {
  uphPerPerson: number
  throughputPerHour: number
  workers: number
  elapsedSec: number
  quantity: number
  avgOrderQuantity: number | null
  ordersPerHour: number | null
}

export default function ResultCard({
  uphPerPerson,
  throughputPerHour,
  workers,
  elapsedSec,
  quantity,
  avgOrderQuantity,
  ordersPerHour,
}: ResultCardProps) {
  return (
    <div className="result-card">
      <div className="result-main">
        <span className="result-label">1人あたり UPH</span>
        <span className="result-value">{uphPerPerson.toFixed(1)}</span>
      </div>
      <div className="result-details">
        <div className="result-row">
          <span>総処理能力</span>
          <span>{throughputPerHour.toFixed(1)} 点/時</span>
        </div>
        <div className="result-row">
          <span>作業人数</span>
          <span>{workers} 人</span>
        </div>
        <div className="result-row">
          <span>経過時間</span>
          <span>{formatHMS(elapsedSec)}（{elapsedSec}秒）</span>
        </div>
        <div className="result-row">
          <span>点数</span>
          <span>{quantity} 点</span>
        </div>
      </div>
      {ordersPerHour != null && avgOrderQuantity != null && (
        <div className="result-orders">
          <div className="result-orders-main">
            <span className="result-label">1人あたり 対応件数</span>
            <span className="result-orders-value">{ordersPerHour.toFixed(1)} <span className="result-orders-unit">件/時</span></span>
          </div>
          <div className="result-row">
            <span>平均注文点数</span>
            <span>{avgOrderQuantity} 点/件</span>
          </div>
        </div>
      )}
      <p className="result-note">※ {workers}名が計測時間中ずっと同時稼働していたとみなして算出</p>
    </div>
  )
}
