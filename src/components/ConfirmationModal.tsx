import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

interface ConfirmationModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText: string;

  // Red destructive action for Delete.
  // Logout remains blue.
  destructive?: boolean;

  onCancel: () => void;
  onConfirm: () => void;
}

const ConfirmationModal = ({
  visible,
  title,
  message,
  confirmText,
  destructive = false,
  onCancel,
  onConfirm,
}: ConfirmationModalProps) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          {/* Action icon */}
          <View
            style={[
              styles.iconContainer,
              destructive
                ? styles.deleteIconContainer
                : styles.logoutIconContainer,
            ]}
          >
            <Text style={styles.icon}>{destructive ? '🗑' : '↪'}</Text>
          </View>

          {/* Modal title */}
          <Text style={styles.title}>{title}</Text>

          {/* Confirmation message */}
          <Text style={styles.message}>{message}</Text>

          {/* Action buttons */}
          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityLabel="Cancel"
              style={({ pressed }) => [
                styles.cancelButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.cancelText}>CANCEL</Text>
            </Pressable>

            <Pressable
              onPress={onConfirm}
              accessibilityRole="button"
              accessibilityLabel={confirmText}
              style={({ pressed }) => [
                styles.confirmButton,
                destructive ? styles.deleteButton : styles.logoutButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.confirmText}>{confirmText}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ConfirmationModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },

  modal: {
    width: '100%',
    maxWidth: 380,

    backgroundColor: '#FFFFFF',

    borderRadius: 22,

    paddingHorizontal: 24,
    paddingTop: 26,
    paddingBottom: 20,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.18,
    shadowRadius: 20,

    elevation: 10,
  },

  iconContainer: {
    width: 58,
    height: 58,
    borderRadius: 29,

    alignItems: 'center',
    justifyContent: 'center',

    alignSelf: 'center',

    marginBottom: 16,
  },

  deleteIconContainer: {
    backgroundColor: '#FEF2F2',
  },

  logoutIconContainer: {
    backgroundColor: '#EFF6FF',
  },

  icon: {
    fontSize: 26,
  },

  title: {
    color: '#0F172A',
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 10,
  },

  message: {
    color: '#64748B',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 24,
  },

  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 8,
  },

  cancelButton: {
    minHeight: 46,
    paddingHorizontal: 18,
    borderRadius: 12,

    alignItems: 'center',
    justifyContent: 'center',
  },

  cancelText: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.3,
  },

  confirmButton: {
    minHeight: 46,
    paddingHorizontal: 20,
    borderRadius: 12,

    alignItems: 'center',
    justifyContent: 'center',
  },

  deleteButton: {
    backgroundColor: '#DC2626',
  },

  logoutButton: {
    backgroundColor: '#2563EB',
  },

  confirmText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.3,
  },

  pressed: {
    opacity: 0.72,
  },
});
