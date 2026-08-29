import type { MeasurementRecord } from '../types'
import { formatHMS } from '../lib/time'

interface ResultCardProps {
  record: MeasurementRecord
}

export default function ResultCard({ record }: ResultCardProps) {
  const {
    uphPerPerson,
    throughputPerHour,
    workers,
    elapsedSec,
    quantity,
    orders,
    avgOrderQuantity,
    ordersPerHour,
  } = record

  return (
    <div className="result-card">
      <div className="result-main">
        <span className="result-label">1人あたり 点数UPH</span>
        <span className="result-value">{uphPerPerson.toFixed(1)}</span>
        <span className="result-unit">点/時</span>
      </div>

      {ordersPerHour != null && (
        <div className="result-orders">
          <div className="result-orders-main">
            <span className="result-label">1人あたり オーダーUPH</span>
            <span className="result-orders-value">
              {ordersPerHour.toFixed(1)} <span className="result-orders-unit">オーダー/時</span>
            </span>
          </div>
        </div>
      )}

      <div className="result-details">
        <div className="result-row">
          <span>総処理能力</span>
          <span>{throughputPerHour.toFixed(1)} 点/時</span>
        </div>
        <div className="result-row">
          <span>オーダー数</span>
          <span>{orders != null ? `${orders} オーダー` : '—'}</span>
        </div>
        <div className="result-row">
          <span>受注点数</span>
          <span>{quantity} 点</span>
        </div>
        <div className="result-row">
          <span>作業者人数</span>
          <span>{workers} 人</span>
        </div>
        <div className="result-row">
          <span>経過時間</span>
          <span>{formatHMS(elapsedSec)}（{elapsedSec}秒）</span>
        </div>
        {avgOrderQuantity != null && (
          <div className="result-row">
            <span>平均注文点数（自動算出）</span>
            <span>{avgOrderQuantity.toFixed(1)} 点/オーダー</span>
          </div>
        )}
      </div>

      <p className="result-note">※ {workers}名が計測時間中ずっと同時稼働していたとみなして算出</p>
    </div>
  )
}
