import React, { useEffect, useRef } from 'react';
import {
  View, StyleSheet, Modal, Image, TouchableOpacity, Animated, Easing, Vibration,
} from 'react-native';
import { AppText as Text } from '../../../components/common/AppText';
import { COLORS } from '../../../constants/colors';
import { HarvestRecord } from '../types/harvest.types';

interface HarvestCelebrationProps {
  visible: boolean;
  harvest: HarvestRecord | null;
  onDismiss: () => void;
}

/**
 * Modal ăn mừng sau khi thu hoạch thành công.
 * Tự động đóng sau 3.5 giây, hoặc user chạm vào để đóng sớm.
 * Dùng React Native built-in Animated (không cần reanimated).
 */
export const HarvestCelebration: React.FC<HarvestCelebrationProps> = ({
  visible,
  harvest,
  onDismiss,
}) => {
  const scaleAnim   = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const emojiYAnim  = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    if (visible) {
      Vibration.vibrate([0, 60, 40, 100, 40, 80]);

      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          damping: 12,
          stiffness: 100,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 280,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(200),
          Animated.spring(emojiYAnim, {
            toValue: 0,
            damping: 8,
            stiffness: 80,
            useNativeDriver: true,
          }),
        ]),
      ]).start();

      const timer = setTimeout(onDismiss, 3500);
      return () => clearTimeout(timer);
    } else {
      // Reset về trạng thái ban đầu khi đóng
      scaleAnim.setValue(0);
      opacityAnim.setValue(0);
      emojiYAnim.setValue(30);
    }
  }, [visible]);

  if (!harvest) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onDismiss}
      >
        <Animated.View
          style={[
            styles.card,
            {
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            },
          ]}
        >
          {/* Ảnh hoa nếu có, hoặc fallback emoji */}
          <Animated.View
            style={[styles.emojiWrap, { transform: [{ translateY: emojiYAnim }] }]}
          >
            {harvest.flowerImageUrl ? (
              <Image
                source={{ uri: harvest.flowerImageUrl }}
                style={styles.flowerImage}
                resizeMode="contain"
              />
            ) : (
              <Text style={styles.bigEmoji}>🌸</Text>
            )}
          </Animated.View>

          <Text style={styles.title}>Thu hoạch thành công!</Text>
          <Text style={styles.flowerName}>{harvest.flowerName}</Text>

          {harvest.nickname && (
            <Text style={styles.nickname}>"{harvest.nickname}"</Text>
          )}

          <Text style={styles.days}>
            🌱 Được chăm sóc trong {harvest.growthDays} ngày
          </Text>

          <Text style={styles.hint}>
            Hoa đã được thêm vào bộ sưu tập của bạn 🌺
          </Text>

          <View style={styles.divider} />

          <Text style={styles.tapHint}>Chạm để tiếp tục</Text>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 28,
    paddingVertical: 36,
    paddingHorizontal: 28,
    alignItems: 'center',
    gap: 8,
    width: '100%',
    shadowColor: COLORS.green.main,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  },
  emojiWrap: { marginBottom: 8 },
  bigEmoji: { fontSize: 72 },
  flowerImage: { width: 120, height: 120, borderRadius: 60 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.green.dark },
  flowerName: { fontSize: 18, fontWeight: '700', color: COLORS.green.main },
  nickname: { fontSize: 14, color: '#888', fontStyle: 'italic' },
  days: { fontSize: 13, color: '#666', marginTop: 4 },
  hint: { fontSize: 13, color: '#888', textAlign: 'center', lineHeight: 20 },
  divider: { height: 1, backgroundColor: '#f0f0f0', width: '80%', marginVertical: 8 },
  tapHint: { fontSize: 12, color: COLORS.text.muted },
});
