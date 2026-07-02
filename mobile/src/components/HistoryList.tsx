import { View, Text, Pressable, StyleSheet } from 'react-native'
import type { MeasurementRecord } from '../types'
import { formatHMS, formatClock } from '../lib/time'
import { round1 } from '../domain/uph'
import { colors, space, font, radius } from '../theme'

interface HistoryListProps {
  records: MeasurementRecord[]
  onDelete: (id: string) => void
}

export default function HistoryList({ records, onDelete }: HistoryListProps) {
  if (records.length === 0) {
    return <Text style={styles.empty}>本日の記録はまだありません</Text>
  }

  const avgUph = round1(
    records.reduce((sum, r) => sum + r.uphPerPerson, 0) / records.length
  )

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>本日の記録（{records.length}件）</Text>
        <Text style={styles.headerAvg}>平均UPH: {avgUph.toFixed(1)}</Text>
      </View>
      <Text style={styles.avgNote}>※ 各レコードUPHの単純平均（加重平均ではありません）</Text>

      {records.map((r) => (
        <View key={r.id} style={styles.item}>
          <View style={styles.itemTop}>
            <Text style={styles.time}>{formatClock(r.startedAt)}</Text>
            <Text style={styles.task}>{r.taskName}</Text>
            <Text style={styles.uph}>UPH {r.uphPerPerson.toFixed(1)}</Text>
          </View>
          <View style={styles.itemBottom}>
            <Text style={styles.meta}>{r.quantity}点</Text>
            <Text style={styles.meta}>{r.workers}人</Text>
            <Text style={styles.meta}>{formatHMS(r.elapsedSec)}</Text>
            {r.ordersPerHour != null && (
              <Text style={styles.meta}>{r.ordersPerHour.toFixed(1)}件/時</Text>
            )}
            {r.memo ? <Text style={styles.memo}>{r.memo}</Text> : null}
            <Pressable style={styles.deleteBtn} onPress={() => onDelete(r.id)} hitSlop={8}>
              <Text style={styles.deleteText}>削除</Text>
            </Pressable>
          </View>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginTop: space.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: space.xs,
  },
  headerTitle: {
    fontSize: font.md,
    fontWeight: '700',
    color: colors.fg,
  },
  headerAvg: {
    fontSize: font.sm,
    fontWeight: '600',
    color: colors.primary,
  },
  avgNote: {
    fontSize: font.xs,
    color: colors.fgSecondary,
    marginBottom: space.md,
  },
  empty: {
    textAlign: 'center',
    color: colors.fgSecondary,
    paddingVertical: space.xl,
  },
  item: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    marginBottom: space.sm,
  },
  itemTop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: space.sm,
    marginBottom: space.xs,
  },
  time: {
    fontSize: font.sm,
    color: colors.fgSecondary,
  },
  task: {
    fontWeight: '600',
    color: colors.fg,
  },
  uph: {
    marginLeft: 'auto',
    fontWeight: '700',
    color: colors.primary,
  },
  itemBottom: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
    alignItems: 'center',
  },
  meta: {
    fontSize: font.sm,
    color: colors.fgSecondary,
  },
  memo: {
    fontSize: font.sm,
    color: colors.fgSecondary,
    fontStyle: 'italic',
  },
  deleteBtn: {
    marginLeft: 'auto',
    minHeight: 32,
    paddingVertical: space.xs,
    paddingHorizontal: space.sm,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radius.md,
    justifyContent: 'center',
  },
  deleteText: {
    fontSize: font.xs,
    color: colors.danger,
    fontWeight: '600',
  },
})
