import { useMeasurement } from './hooks/useMeasurement'
import MeasurePanel from './components/MeasurePanel'
import TimerBar from './components/TimerBar'
import ResultCard from './components/ResultCard'
import HistoryList from './components/HistoryList'
import ConfirmDialog from './components/ConfirmDialog'

function App() {
  const m = useMeasurement()

  return (
    <div>
      <h1 className="app-title">UPH計測ツール</h1>

      <MeasurePanel
        taskName={m.taskName}
        onTaskNameChange={m.setTaskName}
        orders={m.orders}
        onOrdersChange={m.handleOrdersChange}
        quantity={m.quantity}
        onQuantityChange={m.handleQuantityChange}
        workers={m.workers}
        onWorkersChange={m.handleWorkersChange}
        memo={m.memo}
        onMemoChange={m.setMemo}
        liveAvgOrderQuantity={m.liveAvgOrderQuantity}
        errors={m.errors}
      />

      {m.lastResult && <ResultCard record={m.lastResult} />}

      <HistoryList records={m.todayRecords} onDelete={m.handleDeleteRequest} />

      <TimerBar
        status={m.stopwatch.status}
        displaySec={m.stopwatch.status === 'stopped' ? m.stopwatch.elapsedSec : m.stopwatch.displaySec}
        onStart={m.handleStart}
        onStop={m.handleStop}
        onResume={m.handleResume}
        onSave={m.handleSave}
        onRequestReset={m.handleRequestReset}
        canSave={m.canSave}
        isUpdate={m.isUpdate}
        elapsedError={m.errors.elapsedSec}
      />

      {m.confirmDialog && (
        <ConfirmDialog
          message={m.confirmDialog.message}
          onConfirm={m.confirmDialog.onConfirm}
          onCancel={m.dismissConfirmDialog}
        />
      )}

      {m.saveError && (
        <div className="toast-error">保存に失敗しました。端末の空き容量を確認してください。</div>
      )}
    </div>
  )
}

export default App
