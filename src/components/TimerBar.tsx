import type { StopwatchStatus } from '../hooks/useStopwatch'
import { formatHMS } from '../lib/time'

interface TimerBarProps {
  status: StopwatchStatus
  displaySec: number
  onStart: () => void
  onStop: () => void
  onResume: () => void
  onSave: () => void
  onRequestReset: () => void
  canSave: boolean
  isUpdate: boolean
  elapsedError?: string
}

export default function TimerBar({
  status,
  displaySec,
  onStart,
  onStop,
  onResume,
  onSave,
  onRequestReset,
  canSave,
  isUpdate,
  elapsedError,
}: TimerBarProps) {
  return (
    <div className="timer-bar">
      <div className={`timer-display ${status === 'running' ? 'running' : ''}`}>
        {formatHMS(displaySec)}
      </div>
      {elapsedError && <p className="error-msg center">{elapsedError}</p>}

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
                {isUpdate ? '更新' : '保存'}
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
