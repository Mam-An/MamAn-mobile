import React, { useCallback, useRef, useState, useEffect } from 'react';
import {
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Animated,
  Vibration,
  Modal,
  View,
  Image,
  Alert,
} from 'react-native';
import { AppText as Text } from '../../../components/common/AppText';
import { COLORS } from '../../../constants/colors';
import { useHarvest } from '../hooks/useHarvest';
import { HarvestCelebration } from './HarvestCelebration';

interface HarvestButtonProps {
  plantId: string;
  plantName?: string;
  onHarvestSuccess?: () => void;
}

/**
 * Nút "Thu hoạch hoa" — hiển thị khi cây BLOOMING.
 * Dùng custom confirm modal với mascot farmer thay vì Alert.alert.
 * Dùng Pressable (RN best practice) + built-in Animated.
 */
export const HarvestButton: React.FC<HarvestButtonProps> = ({
  plantId,
  plantName = 'cây',
  onHarvestSuccess,
}) => {
  const {
    harvest,
    isHarvesting,
    showCelebration,
    lastHarvest,
    error,
    dismissCelebration,
  } = useHarvest(plantId);

  const [confirmVisible, setConfirmVisible] = useState(false);

  // Hiển thị lỗi nếu thu hoạch thất bại
  useEffect(() => {
    if (error) Alert.alert('Không thu hoạch được 😔', error);
  }, [error]);

  const scaleAnim = useRef(new Animated.Value(1)).current;

  const runSpring = () => {
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 0.92, useNativeDriver: true, speed: 30, bounciness: 0 }),
      Animated.spring(scaleAnim, { toValue: 1.05, useNativeDriver: true, speed: 20, bounciness: 10 }),
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 4 }),
    ]).start();
  };

  const handleConfirm = useCallback(async () => {
    setConfirmVisible(false);
    runSpring();
    Vibration.vibrate([0, 80, 60, 120]);

    const result = await harvest();
    if (result?.success) {
      setTimeout(() => onHarvestSuccess?.(), 3600);
    }
  }, [harvest, onHarvestSuccess]);

  return (
    <>
      {/* ── Nút chính ── */}
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <Pressable
          style={({ pressed }) => [
            styles.btn,
            pressed && styles.btnPressed,
            isHarvesting && styles.btnDisabled,
          ]}
          onPress={() => setConfirmVisible(true)}
          disabled={isHarvesting}
        >
          {isHarvesting ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.icon}>🌸</Text>
          )}
          <Text style={styles.label}>
            {isHarvesting ? 'Đang thu hoạch...' : 'Thu hoạch hoa'}
          </Text>
        </Pressable>
      </Animated.View>

      {/* ── Custom confirm modal với mascot farmer ── */}
      <Modal
        visible={confirmVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.dialog}>
            {/* Mascot farmer */}
            <Image
              source={require('../../../../assets/farmer.png')}
              style={styles.mascot}
              resizeMode="cover"
            />

            {/* Nội dung thân thiện */}
            <Text style={styles.dialogTitle}>🌸 Hoa đã nở rồi!</Text>
            <Text style={styles.dialogMsg}>
              <Text style={styles.plantNameHighlight}>{plantName}</Text>
              {' '}của bạn đang nở rộ đẹp lắm~ 🌺{'\n'}
              Mình thu hoạch để lưu vào bộ sưu tập nhé?
            </Text>

            {/* Buttons */}
            <View style={styles.btnRow}>
              <Pressable
                style={({ pressed }) => [styles.cancelBtn, pressed && { opacity: 0.7 }]}
                onPress={() => setConfirmVisible(false)}
              >
                <Text style={styles.cancelLabel}>Để thêm tí</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [styles.confirmBtn, pressed && { opacity: 0.85 }]}
                onPress={handleConfirm}
              >
                <Text style={styles.confirmLabel}>Thu hoạch! 🌸</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Celebration modal ── */}
      <HarvestCelebration
        visible={showCelebration}
        harvest={lastHarvest}
        onDismiss={dismissCelebration}
      />
    </>
  );
};

const styles = StyleSheet.create({
  // ── Harvest button ──────────────────────────────────────────────────────────
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 30,
    backgroundColor: '#E8630A',
    shadowColor: '#E8630A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.38,
    shadowRadius: 12,
    elevation: 8,
  },
  btnPressed: {
    opacity: 0.9,
    shadowOpacity: 0.18,
    elevation: 3,
  },
  btnDisabled: {
    opacity: 0.65,
    elevation: 2,
  },
  icon: { fontSize: 20 },
  label: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // ── Custom dialog ───────────────────────────────────────────────────────────
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  dialog: {
    backgroundColor: '#fff',
    borderRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
    alignItems: 'center',
    gap: 10,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 16,
  },
  mascot: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 4,
    borderWidth: 2.5,
    borderColor: COLORS.green.main,
  },
  dialogTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.green.dark,
    textAlign: 'center',
  },
  dialogMsg: {
    fontSize: 14.5,
    color: '#555',
    textAlign: 'center',
    lineHeight: 22,
    marginHorizontal: 4,
  },
  plantNameHighlight: {
    fontWeight: '700',
    color: COLORS.green.main,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
    width: '100%',
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 16,
    backgroundColor: '#F3F7F3',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DFF0E0',
  },
  cancelLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6F8F78',
  },
  confirmBtn: {
    flex: 1.4,
    paddingVertical: 13,
    borderRadius: 16,
    backgroundColor: '#E8630A',
    alignItems: 'center',
    shadowColor: '#E8630A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  confirmLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
});
