import type { MeasurementRecord } from '../types'
import { formatHMS } from '../lib/time'
import { round1 } from '../domain/uph'

interface HistoryListProps {
  records: MeasurementRecord[]
  onDelete: (id: string) => void
}

export default function HistoryList({ records, onDelete }: HistoryListProps) {
  if (records.length === 0) {
    return <p className="history-empty">本日の記録はまだありません</p>
  }

  const avgUph = round1(
    records.reduce((sum, r) => sum + r.uphPerPerson, 0) / records.length
  )

  return (
    <div className="history">
      <div className="history-header">
        <h2>本日の記録（{records.length}件）</h2>
        <span className="history-avg">平均点数UPH: {avgUph.toFixed(1)}</span>
      </div>
      <p className="history-avg-note">※ 各レコードの点数UPHの単純平均（加重平均ではありません）</p>
      <ul className="history-list">
        {records.map((r) => {
          const time = new Date(r.startedAt).toLocaleTimeString('ja-JP', {
            hour: '2-digit',
            minute: '2-digit',
          })
          return (
            <li key={r.id} className="history-item">
              <div className="history-item-top">
                <span className="history-time">{time}</span>
                <span className="history-task">{r.taskName}</span>
                <span className="history-uph">{r.uphPerPerson.toFixed(1)} 点/時</span>
              </div>
              <div className="history-item-bottom">
                {r.orders != null && <span>{r.orders}オーダー</span>}
                <span>{r.quantity}点</span>
                <span>{r.workers}人</span>
                <span>{formatHMS(r.elapsedSec)}</span>
                {r.ordersPerHour != null && <span>{r.ordersPerHour.toFixed(1)}オーダー/時</span>}
                {r.memo && <span className="history-memo">{r.memo}</span>}
                <button
                  type="button"
                  className="btn-delete"
                  onClick={() => onDelete(r.id)}
                >
                  削除
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
