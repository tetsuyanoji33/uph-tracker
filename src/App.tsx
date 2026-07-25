import { useMeasurement } from './hooks/useMeasurement'
import MeasurePanel from './components/MeasurePanel'
import ResultCard from './components/ResultCard'
import HistoryList from './components/HistoryList'
import ConfirmDialog from './components/ConfirmDialog'

function App() {
  const m = useMeasurement()

  return (
    <div>
      <h1 className="app-title">UPH計測ツール</h1>

      <MeasurePanel
        status={m.stopwatch.status}
        displaySec={m.stopwatch.status === 'stopped' ? m.stopwatch.elapsedSec : m.stopwatch.displaySec}
        onStart={m.handleStart}
        onStop={m.handleStop}
        onResume={m.handleResume}
        onSave={m.handleSave}
        canSave={m.canSave}
        onRequestReset={m.handleRequestReset}
        taskName={m.taskName}
        onTaskNameChange={m.setTaskName}
        quantity={m.quantity}
        onQuantityChange={m.handleQuantityChange}
        workers={m.workers}
        onWorkersChange={m.handleWorkersChange}
        memo={m.memo}
        onMemoChange={m.setMemo}
        avgOrderQuantity={m.avgOrderQuantity}
        onAvgOrderQuantityChange={m.handleAvgOrderQuantityChange}
        errors={m.errors}
      />

      {m.lastResult && (
        <ResultCard
          uphPerPerson={m.lastResult.uphPerPerson}
          throughputPerHour={m.lastResult.throughputPerHour}
          workers={m.lastResult.workers}
          elapsedSec={m.lastResult.elapsedSec}
          quantity={m.lastResult.quantity}
          avgOrderQuantity={m.liveAvgOrderQuantity}
          ordersPerHour={m.liveOrdersPerHour}
        />
      )}

      <HistoryList records={m.todayRecords} onDelete={m.handleDeleteRequest} />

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
