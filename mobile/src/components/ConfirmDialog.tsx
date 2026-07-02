import { Modal, View, Text, Pressable, StyleSheet } from 'react-native'
import { colors, space, font, radius, TAP_MIN } from '../theme'

interface ConfirmDialogProps {
  visible: boolean
  message: string
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog({ visible, message, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.overlay} onPress={onCancel}>
        <Pressable style={styles.dialog} onPress={() => {}}>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.actions}>
            <Pressable style={[styles.btn, styles.btnSecondary]} onPress={onCancel}>
              <Text style={styles.btnSecondaryText}>キャンセル</Text>
            </Pressable>
            <Pressable style={[styles.btn, styles.btnDanger]} onPress={onConfirm}>
              <Text style={styles.btnDangerText}>OK</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.md,
  },
  dialog: {
    backgroundColor: colors.bg,
    borderRadius: radius.lg,
    padding: space.lg,
    maxWidth: 360,
    width: '100%',
  },
  message: {
    marginBottom: space.lg,
    fontSize: font.md,
    lineHeight: font.md * 1.6,
    color: colors.fg,
  },
  actions: {
    flexDirection: 'row',
    gap: space.md,
    justifyContent: 'flex-end',
  },
  btn: {
    minHeight: TAP_MIN,
    minWidth: 100,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.md,
  },
  btnSecondary: {
    backgroundColor: colors.bgSecondary,
    borderWidth: 2,
    borderColor: colors.border,
  },
  btnSecondaryText: {
    color: colors.fg,
    fontWeight: '600',
    fontSize: font.md,
  },
  btnDanger: {
    backgroundColor: colors.danger,
  },
  btnDangerText: {
    color: colors.dangerFg,
    fontWeight: '600',
    fontSize: font.md,
  },
})
