import { formatHMS } from '../lib/time'

interface ResultCardProps {
  uphPerPerson: number
  throughputPerHour: number
  workers: number
  elapsedSec: number
  quantity: number
}

export default function ResultCard({
  uphPerPerson,
  throughputPerHour,
  workers,
  elapsedSec,
  quantity,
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
      <p className="result-note">※ {workers}名が計測時間中ずっと同時稼働していたとみなして算出</p>
    </div>
  )
}
