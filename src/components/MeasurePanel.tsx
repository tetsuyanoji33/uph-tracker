import { useState } from 'react'

const TASK_TEMPLATES = ['ピッキング', '検品', '梱包', 'その他']

interface MeasurePanelProps {
  taskName: string
  onTaskNameChange: (v: string) => void
  orders: string
  onOrdersChange: (v: string) => void
  quantity: string
  onQuantityChange: (v: string) => void
  workers: string
  onWorkersChange: (v: string) => void
  memo: string
  onMemoChange: (v: string) => void
  liveAvgOrderQuantity: number | null
  errors: { quantity?: string; orders?: string; workers?: string }
}

export default function MeasurePanel({
  taskName,
  onTaskNameChange,
  orders,
  onOrdersChange,
  quantity,
  onQuantityChange,
  workers,
  onWorkersChange,
  memo,
  onMemoChange,
  liveAvgOrderQuantity,
  errors,
}: MeasurePanelProps) {
  const [customTask, setCustomTask] = useState(false)

  const handleTemplateSelect = (name: string) => {
    if (name === 'その他') {
      setCustomTask(true)
      onTaskNameChange('')
    } else {
      setCustomTask(false)
      onTaskNameChange(name)
    }
  }

  const handleWorkersDecrement = () => {
    const n = parseInt(workers, 10)
    if (!isNaN(n) && n > 1) onWorkersChange(String(n - 1))
  }

  const handleWorkersIncrement = () => {
    const n = parseInt(workers, 10)
    if (!isNaN(n)) onWorkersChange(String(n + 1))
    else onWorkersChange('1')
  }

  return (
    <div className="measure-panel">
      <div className="field">
        <label className="field-label">作業名</label>
        <div className="task-templates">
          {TASK_TEMPLATES.map((t) => (
            <button
              key={t}
              type="button"
              className={`task-btn ${taskName === t && !customTask ? 'active' : ''} ${t === 'その他' && customTask ? 'active' : ''}`}
              onClick={() => handleTemplateSelect(t)}
            >
              {t}
            </button>
          ))}
        </div>
        {customTask && (
          <input
            type="text"
            className="field-input"
            placeholder="作業名を入力"
            value={taskName}
            onChange={(e) => onTaskNameChange(e.target.value)}
          />
        )}
      </div>

      <div className="field">
        <label className="field-label" htmlFor="orders">オーダー数</label>
        <input
          id="orders"
          type="text"
          inputMode="numeric"
          className={`field-input ${errors.orders ? 'input-error' : ''}`}
          placeholder="処理したオーダー数"
          value={orders}
          onChange={(e) => onOrdersChange(e.target.value)}
        />
        {errors.orders && <p className="error-msg">{errors.orders}</p>}
      </div>

      <div className="field">
        <label className="field-label" htmlFor="quantity">受注点数</label>
        <input
          id="quantity"
          type="text"
          inputMode="numeric"
          className={`field-input ${errors.quantity ? 'input-error' : ''}`}
          placeholder="処理した合計点数"
          value={quantity}
          onChange={(e) => onQuantityChange(e.target.value)}
        />
        {errors.quantity && <p className="error-msg">{errors.quantity}</p>}
        {liveAvgOrderQuantity != null && !errors.quantity && !errors.orders && (
          <p className="field-hint">平均 {liveAvgOrderQuantity.toFixed(1)} 点/オーダー</p>
        )}
      </div>

      <div className="field">
        <label className="field-label">作業者人数</label>
        <div className="stepper">
          <button type="button" className="stepper-btn" onClick={handleWorkersDecrement} aria-label="作業者人数を減らす">−</button>
          <input
            type="text"
            inputMode="numeric"
            aria-label="作業者人数"
            className={`stepper-input ${errors.workers ? 'input-error' : ''}`}
            value={workers}
            onChange={(e) => onWorkersChange(e.target.value)}
          />
          <button type="button" className="stepper-btn" onClick={handleWorkersIncrement} aria-label="作業者人数を増やす">＋</button>
        </div>
        {errors.workers && <p className="error-msg">{errors.workers}</p>}
      </div>

      <div className="field">
        <label className="field-label" htmlFor="memo">メモ</label>
        <input
          id="memo"
          type="text"
          className="field-input"
          placeholder="任意"
          value={memo}
          onChange={(e) => onMemoChange(e.target.value)}
        />
      </div>
    </div>
  )
}
