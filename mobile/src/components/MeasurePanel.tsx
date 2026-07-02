import { useState } from 'react'
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native'
import type { StopwatchStatus } from '../hooks/useStopwatch'
import { formatHMS } from '../lib/time'
import { colors, space, font, radius, TAP_MIN } from '../theme'

const TASK_TEMPLATES = ['ピッキング', '検品', '梱包', 'その他']

interface MeasurePanelProps {
  status: StopwatchStatus
  displaySec: number
  onStart: () => void
  onStop: () => void
  onResume: () => void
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
    <View>
      {/* 作業名 */}
      <View style={styles.field}>
        <Text style={styles.label}>作業名</Text>
        <View style={styles.templates}>
          {TASK_TEMPLATES.map((t) => {
            const active = (taskName === t && !customTask) || (t === 'その他' && customTask)
            return (
              <Pressable
                key={t}
                style={[styles.taskBtn, active && styles.taskBtnActive]}
                onPress={() => handleTemplateSelect(t)}
              >
                <Text style={[styles.taskBtnText, active && styles.taskBtnTextActive]}>{t}</Text>
              </Pressable>
            )
          })}
        </View>
        {customTask && (
          <TextInput
            style={styles.input}
            placeholder="作業名を入力"
            placeholderTextColor={colors.fgSecondary}
            value={taskName}
            onChangeText={onTaskNameChange}
          />
        )}
      </View>

      {/* 点数 */}
      <View style={styles.field}>
        <Text style={styles.label}>点数</Text>
        <TextInput
          style={[styles.input, errors.quantity && styles.inputError]}
          placeholder="処理した数量"
          placeholderTextColor={colors.fgSecondary}
          keyboardType="number-pad"
          value={quantity}
          onChangeText={onQuantityChange}
        />
        {errors.quantity ? <Text style={styles.errorMsg}>{errors.quantity}</Text> : null}
      </View>

      {/* 作業人数 */}
      <View style={styles.field}>
        <Text style={styles.label}>作業人数</Text>
        <View style={styles.stepper}>
          <Pressable style={styles.stepperBtn} onPress={handleWorkersDecrement}>
            <Text style={styles.stepperBtnText}>−</Text>
          </Pressable>
          <TextInput
            style={[styles.stepperInput, errors.workers && styles.inputError]}
            keyboardType="number-pad"
            value={workers}
            onChangeText={onWorkersChange}
          />
          <Pressable style={styles.stepperBtn} onPress={handleWorkersIncrement}>
            <Text style={styles.stepperBtnText}>＋</Text>
          </Pressable>
        </View>
        {errors.workers ? <Text style={styles.errorMsg}>{errors.workers}</Text> : null}
      </View>

      {/* 平均注文点数 */}
      <View style={styles.field}>
        <Text style={styles.label}>平均注文点数（任意）</Text>
        <TextInput
          style={[styles.input, errors.avgOrderQuantity && styles.inputError]}
          placeholder="1注文あたりの平均点数"
          placeholderTextColor={colors.fgSecondary}
          keyboardType="decimal-pad"
          value={avgOrderQuantity}
          onChangeText={onAvgOrderQuantityChange}
        />
        {errors.avgOrderQuantity ? <Text style={styles.errorMsg}>{errors.avgOrderQuantity}</Text> : null}
      </View>

      {/* メモ */}
      <View style={styles.field}>
        <Text style={styles.label}>メモ</Text>
        <TextInput
          style={styles.input}
          placeholder="任意"
          placeholderTextColor={colors.fgSecondary}
          value={memo}
          onChangeText={onMemoChange}
        />
      </View>

      {/* タイマー */}
      <Text style={styles.timer}>{formatHMS(displaySec)}</Text>
      {errors.elapsedSec ? <Text style={[styles.errorMsg, styles.center]}>{errors.elapsedSec}</Text> : null}

      {/* 操作ボタン */}
      <View style={styles.actions}>
        {status === 'idle' && (
          <Pressable style={[styles.btnLarge, styles.btnPrimary]} onPress={onStart}>
            <Text style={styles.btnLargeText}>Start</Text>
          </Pressable>
        )}
        {status === 'running' && (
          <>
            <Pressable style={[styles.btnLarge, styles.btnDanger]} onPress={onStop}>
              <Text style={styles.btnLargeText}>Stop</Text>
            </Pressable>
            <Pressable style={[styles.btnLarge, styles.btnSecondary]} onPress={onRequestReset}>
              <Text style={styles.btnSecondaryText}>Reset</Text>
            </Pressable>
          </>
        )}
        {status === 'stopped' && (
          <>
            <Pressable style={[styles.btnLarge, styles.btnPrimary]} onPress={onResume}>
              <Text style={styles.btnLargeText}>Resume</Text>
            </Pressable>
            <Pressable style={[styles.btnLarge, styles.btnSecondary]} onPress={onRequestReset}>
              <Text style={styles.btnSecondaryText}>Reset</Text>
            </Pressable>
          </>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  field: {
    marginBottom: space.md,
  },
  label: {
    fontSize: font.sm,
    fontWeight: '600',
    marginBottom: space.xs,
    color: colors.fgSecondary,
  },
  input: {
    minHeight: TAP_MIN,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.md,
    fontSize: font.lg,
    backgroundColor: colors.bg,
    color: colors.fg,
  },
  inputError: {
    borderColor: colors.error,
  },
  errorMsg: {
    color: colors.error,
    fontSize: font.sm,
    marginTop: space.xs,
  },
  center: {
    textAlign: 'center',
  },
  templates: {
    flexDirection: 'row',
    gap: space.sm,
    flexWrap: 'wrap',
    marginBottom: space.sm,
  },
  taskBtn: {
    minHeight: 40,
    paddingVertical: space.xs,
    paddingHorizontal: space.md,
    backgroundColor: colors.bgSecondary,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.md,
    justifyContent: 'center',
  },
  taskBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  taskBtnText: {
    fontSize: font.sm,
    color: colors.fg,
    fontWeight: '600',
  },
  taskBtnTextActive: {
    color: colors.primaryFg,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  stepperBtn: {
    width: TAP_MIN,
    height: TAP_MIN,
    backgroundColor: colors.bgSecondary,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnText: {
    fontSize: font.xl,
    color: colors.fg,
    fontWeight: '600',
  },
  stepperInput: {
    width: 80,
    minHeight: TAP_MIN,
    textAlign: 'center',
    fontSize: font.xl,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.bg,
    color: colors.fg,
  },
  timer: {
    textAlign: 'center',
    fontSize: font.xxxl,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    paddingVertical: space.lg,
    letterSpacing: 2,
    color: colors.fg,
  },
  actions: {
    flexDirection: 'row',
    gap: space.md,
    marginBottom: space.lg,
  },
  btnLarge: {
    flex: 1,
    minHeight: 56,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.md,
  },
  btnLargeText: {
    fontSize: font.lg,
    fontWeight: '600',
    color: colors.primaryFg,
  },
  btnPrimary: {
    backgroundColor: colors.primary,
  },
  btnDanger: {
    backgroundColor: colors.danger,
  },
  btnSecondary: {
    backgroundColor: colors.bgSecondary,
    borderWidth: 2,
    borderColor: colors.border,
  },
  btnSecondaryText: {
    fontSize: font.lg,
    fontWeight: '600',
    color: colors.fg,
  },
})
