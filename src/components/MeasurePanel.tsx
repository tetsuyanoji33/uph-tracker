import { useState } from 'react'
import type { StopwatchStatus } from '../hooks/useStopwatch'
import { formatHMS } from '../lib/time'

const TASK_TEMPLATES = ['ピッキング', '検品', '梱包', 'その他']

interface MeasurePanelProps {
  status: StopwatchStatus
  displaySec: number
  onStart: () => void
  onStop: () => void
  onResume: () => void
  onSave: () => void
  canSave: boolean
  taskName: string
  onTaskNameChange: (v: string) => void
  quantity: string
  onQuantityChange: (v: string) => void
  workers: string
  onWorkersChange: (v: string) => void
  memo: string
  onMemoChange: (v: string) => void
  avgOrderQuantity: string
  onAvgOrderQuantityChange: (v: string) => void
  errors: { quantity?: string; workers?: string; elapsedSec?: string; avgOrderQuantity?: string }
  onRequestReset: () => void
}

export default function MeasurePanel({
  status,
  displaySec,
  onStart,
  onStop,
  onResume,
  onSave,
  canSave,
  taskName,
  quantity,
  onQuantityChange,
  workers,
  onWorkersChange,
  memo,
  onMemoChange,
  onTaskNameChange,
  avgOrderQuantity,
  onAvgOrderQuantityChange,
  errors,
  onRequestReset,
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
        <label className="field-label">点数</label>
        <input
          type="text"
          inputMode="numeric"
          className={`field-input ${errors.quantity ? 'input-error' : ''}`}
          placeholder="処理した数量"
          value={quantity}
          onChange={(e) => onQuantityChange(e.target.value)}
        />
        {errors.quantity && <p className="error-msg">{errors.quantity}</p>}
      </div>

      <div className="field">
        <label className="field-label">作業人数</label>
        <div className="stepper">
          <button type="button" className="stepper-btn" onClick={handleWorkersDecrement}>−</button>
          <input
            type="text"
            inputMode="numeric"
            className={`stepper-input ${errors.workers ? 'input-error' : ''}`}
            value={workers}
            onChange={(e) => onWorkersChange(e.target.value)}
          />
          <button type="button" className="stepper-btn" onClick={handleWorkersIncrement}>＋</button>
        </div>
        {errors.workers && <p className="error-msg">{errors.workers}</p>}
      </div>

      <div className="field">
        <label className="field-label">平均注文点数（任意）</label>
        <input
          type="text"
          inputMode="decimal"
          className={`field-input ${errors.avgOrderQuantity ? 'input-error' : ''}`}
          placeholder="1注文あたりの平均点数"
          value={avgOrderQuantity}
          onChange={(e) => onAvgOrderQuantityChange(e.target.value)}
        />
        {errors.avgOrderQuantity && <p className="error-msg">{errors.avgOrderQuantity}</p>}
      </div>

      <div className="field">
        <label className="field-label">メモ</label>
        <input
          type="text"
          className="field-input"
          placeholder="任意"
          value={memo}
          onChange={(e) => onMemoChange(e.target.value)}
        />
      </div>

      <div className="timer-display">{formatHMS(displaySec)}</div>
      {errors.elapsedSec && <p className="error-msg center">{errors.elapsedSec}</p>}

      <div className="action-buttons">
        {status === 'idle' && (
          <button type="button" className="btn-primary btn-large" onClick={onStart}>
            Start
          </button>
        )}
        {status === 'running' && (
          <>
            <button type="button" className="btn-danger btn-large" onClick={onStop}>
              Stop
            </button>
            <button type="button" className="btn-secondary btn-large" onClick={onRequestReset}>
              Reset
            </button>
          </>
        )}
        {status === 'stopped' && (
          <>
            {canSave && (
              <button type="button" className="btn-primary btn-large" onClick={onSave}>
                保存
              </button>
            )}
            <button
              type="button"
              className={`${canSave ? 'btn-secondary' : 'btn-primary'} btn-large`}
              onClick={onResume}
            >
              Resume
            </button>
            <button type="button" className="btn-secondary btn-large" onClick={onRequestReset}>
              Reset
            </button>
          </>
        )}
      </div>
    </div>
  )
}
