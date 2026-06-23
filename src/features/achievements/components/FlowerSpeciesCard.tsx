import React from 'react';
import { View, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { AppText as Text } from '../../../components/common/AppText';
import { COLORS } from '../../../constants/colors';
import { useTimeTheme } from '../../../contexts/TimeThemeContext';
import { FlowerSpecies } from '../types/harvest.types';

interface FlowerSpeciesCardProps {
  species: FlowerSpecies;
  isFirst?: boolean;           // Loài đầu tiên = highlight vàng
  onPress?: (species: FlowerSpecies) => void;
}

/**
 * Card hiển thị một loài hoa trong bộ sưu tập.
 * - Ảnh hoa (hoặc emoji fallback)
 * - Tên loài, số lần thu hoạch
 * - "Lần đầu" badge nếu chỉ mới có 1 lần
 */
export const FlowerSpeciesCard: React.FC<FlowerSpeciesCardProps> = ({
  species,
  isFirst = false,
  onPress,
}) => {
  const { colors } = useTimeTheme();
  const { flowerName, flowerImageUrl, harvestCount, firstHarvestedAt } = species;

  const firstDate = new Date(firstHarvestedAt).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: isFirst ? COLORS.yellow[300] ?? '#fcd34d' : colors.border,
          borderWidth: isFirst ? 2 : 1,
        },
      ]}
      onPress={() => onPress?.(species)}
      activeOpacity={0.85}
    >
      {/* Ảnh hoặc emoji */}
      <View style={styles.imageWrap}>
        {flowerImageUrl ? (
          <Image
            source={{ uri: flowerImageUrl }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.imageFallback, { backgroundColor: COLORS.green[50] }]}>
            <Text style={styles.imageFallbackEmoji}>🌸</Text>
          </View>
        )}
        {isFirst && (
          <View style={styles.firstBadge}>
            <Text style={styles.firstBadgeText}>✨</Text>
          </View>
        )}
      </View>

      {/* Thông tin */}
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
          {flowerName}
        </Text>
        <Text style={[styles.count, { color: COLORS.green.main }]}>
          🌸 × {harvestCount} lần thu hoạch
        </Text>
        <Text style={[styles.date, { color: colors.textMuted }]}>
          Lần đầu: {firstDate}
        </Text>
      </View>

      {/* Arrow indicator */}
      <Text style={[styles.arrow, { color: colors.textMuted }]}>›</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
  },
  imageWrap: { position: 'relative' },
  image: {
    width: 60,
    height: 60,
    borderRadius: 14,
  },
  imageFallback: {
    width: 60,
    height: 60,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageFallbackEmoji: { fontSize: 30 },
  firstBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#fef3c7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  firstBadgeText: { fontSize: 12 },
  info: { flex: 1, gap: 3 },
  name: { fontSize: 15, fontWeight: '700' },
  count: { fontSize: 13, fontWeight: '600' },
  date: { fontSize: 11 },
  arrow: { fontSize: 22, fontWeight: '300' },
});
