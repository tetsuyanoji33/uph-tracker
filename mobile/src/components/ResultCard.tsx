import { View, Text, StyleSheet } from 'react-native'
import { formatHMS } from '../lib/time'
import { colors, space, font, radius } from '../theme'

interface ResultCardProps {
  uphPerPerson: number
  throughputPerHour: number
  workers: number
  elapsedSec: number
  quantity: number
  avgOrderQuantity: number | null
  ordersPerHour: number | null
}

export default function ResultCard({
  uphPerPerson,
  throughputPerHour,
  workers,
  elapsedSec,
  quantity,
  avgOrderQuantity,
  ordersPerHour,
}: ResultCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.main}>
        <Text style={styles.label}>1人あたり UPH</Text>
        <Text style={styles.value}>{uphPerPerson.toFixed(1)}</Text>
      </View>

      <View style={styles.details}>
        <Row label="総処理能力" value={`${throughputPerHour.toFixed(1)} 点/時`} />
        <Row label="作業人数" value={`${workers} 人`} />
        <Row label="経過時間" value={`${formatHMS(elapsedSec)}（${elapsedSec}秒）`} />
        <Row label="点数" value={`${quantity} 点`} />
      </View>

      {ordersPerHour != null && avgOrderQuantity != null && (
        <View style={styles.orders}>
          <View style={styles.ordersMain}>
            <Text style={styles.label}>1人あたり 対応件数</Text>
            <Text style={styles.ordersValue}>
              {ordersPerHour.toFixed(1)} <Text style={styles.ordersUnit}>件/時</Text>
            </Text>
          </View>
          <Row label="平均注文点数" value={`${avgOrderQuantity} 点/件`} />
        </View>
      )}

      <Text style={styles.note}>※ {workers}名が計測時間中ずっと同時稼働していたとみなして算出</Text>
    </View>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowText}>{label}</Text>
      <Text style={styles.rowText}>{value}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgSecondary,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: radius.lg,
    padding: space.md,
    marginBottom: space.lg,
  },
  main: {
    alignItems: 'center',
    marginBottom: space.md,
  },
  label: {
    fontSize: font.sm,
    color: colors.fgSecondary,
    marginBottom: space.xs,
  },
  value: {
    fontSize: font.xxxl,
    fontWeight: '700',
    color: colors.primary,
  },
  details: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: space.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: space.xs,
  },
  rowText: {
    fontSize: font.sm,
    color: colors.fg,
  },
  orders: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: space.sm,
    paddingTop: space.sm,
  },
  ordersMain: {
    alignItems: 'center',
    marginBottom: space.sm,
  },
  ordersValue: {
    fontSize: font.xxl,
    fontWeight: '700',
    color: colors.success,
  },
  ordersUnit: {
    fontSize: font.md,
    fontWeight: '400',
  },
  note: {
    fontSize: font.xs,
    color: colors.fgSecondary,
    marginTop: space.sm,
  },
})
