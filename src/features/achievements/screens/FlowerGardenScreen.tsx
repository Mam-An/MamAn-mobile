import React, { useCallback } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity,
  RefreshControl, Image,
} from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText as Text } from '../../../components/common/AppText';
import { ThemedScreen } from '../../../components/theme/ThemedScreen';
import { LoadingView } from '../../../components/common/LoadingView';
import { useTimeTheme } from '../../../contexts/TimeThemeContext';
import { COLORS } from '../../../constants/colors';
import { useFlowerGarden } from '../hooks/useHarvest';
import { FlowerSpeciesCard } from '../components/FlowerSpeciesCard';
import { FlowerSpecies } from '../types/harvest.types';

/**
 * Màn hình Vườn Hoa — bộ sưu tập loài hoa đã từng thu hoạch.
 * Route: /flower-garden  (app/flower-garden.tsx export default FlowerGardenScreen)
 */
export function FlowerGardenScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTimeTheme();
  const { data, isLoading, isRefreshing, error, refresh } = useFlowerGarden();

  const handleSpeciesPress = useCallback((species: FlowerSpecies) => {
    // TODO: push sang màn hình chi tiết loài hoa nếu cần
    // router.push({ pathname: '/flower-species/[id]', params: { id: species.flowerTypeId } });
  }, []);

  if (isLoading) return <LoadingView message="Đang tải vườn hoa..." />;

  const species = data?.species ?? [];
  const totalHarvested = data?.totalHarvested ?? 0;
  const uniqueCount = data?.uniqueSpeciesCount ?? 0;

  return (
    <ThemedScreen showNightEffects avoidKeyboard={false}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            tintColor={COLORS.green.main}
          />
        }
      >
        {/* ── Header ── */}
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ChevronLeft size={28} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Image 
              source={require('../../../../assets/vuon_hoa.png')} 
              style={styles.headerImage} 
              resizeMode="contain" 
            />
            <Text style={[styles.headerTitle, { color: colors.text }]}>Vườn Hoa của tôi</Text>
            <Text style={[styles.headerSub, { color: colors.textMuted }]}>
              Những loài hoa bạn đã yêu thương và thu hoạch
            </Text>
          </View>
          <View style={{ width: 40 }} />
        </View>

        {/* ── Stats tổng quan ── */}
        <View style={[styles.statsRow]}>
          <View style={[styles.statBox, { backgroundColor: COLORS.green[50], borderColor: COLORS.green[200] }]}>
            <Text style={styles.statNumber}>{totalHarvested}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Lần thu hoạch</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: COLORS.green[50], borderColor: COLORS.green[200] }]}>
            <Text style={styles.statNumber}>{uniqueCount}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Loài hoa</Text>
          </View>
        </View>

        {/* ── Error state ── */}
        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={refresh}>
              <Text style={{ color: COLORS.green.main, fontWeight: '600' }}>Thử lại</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── Empty state ── */}
        {!error && species.length === 0 && (
          <View style={styles.emptyBox}>
            <Image 
              source={require('../../../../assets/vuon_hoa.png')} 
              style={styles.emptyImage} 
              resizeMode="contain" 
            />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              Vườn hoa đang chờ bạn
            </Text>
            <Text style={[styles.emptyHint, { color: colors.textMuted }]}>
              Khi cây của bạn nở hoa, hãy thu hoạch để lưu vào đây nhé!
            </Text>
          </View>
        )}

        {/* ── Danh sách loài hoa ── */}
        {species.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              🌸 Bộ sưu tập hoa
            </Text>
            {species.map((s, idx) => (
              <FlowerSpeciesCard
                key={s.flowerTypeId}
                species={s}
                isFirst={idx === 0}
                onPress={handleSpeciesPress}
              />
            ))}
          </>
        )}

        {/* ── Footer ── */}
        <View style={styles.footerQuote}>
          <Text style={[styles.footerText, { color: colors.textMuted }]}>
            "Mỗi bông hoa là một chặng đường bạn đã kiên trì." 🌸
          </Text>
        </View>
      </ScrollView>
    </ThemedScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20 },

  header: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 20 },
  backBtn: { padding: 4, width: 40 },
  headerCenter: { flex: 1, alignItems: 'center', gap: 8 },
  headerImage: { width: 120, height: 120, marginBottom: 4 },
  headerTitle: { fontSize: 22, fontWeight: '700', textAlign: 'center' },
  headerSub: { fontSize: 13, textAlign: 'center', lineHeight: 20 },

  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  statBox: {
    flex: 1, borderRadius: 16, borderWidth: 1,
    padding: 16, alignItems: 'center', gap: 4,
  },
  statNumber: { fontSize: 28, fontWeight: '800', color: COLORS.green.main },
  statLabel: { fontSize: 12, fontWeight: '500' },

  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },

  emptyBox: { alignItems: 'center', paddingVertical: 48, gap: 12 },
  emptyImage: { width: 100, height: 100, marginBottom: 8, opacity: 0.8 },
  emptyTitle: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  emptyHint: { fontSize: 14, textAlign: 'center', lineHeight: 22, maxWidth: 260 },

  errorBox: { alignItems: 'center', padding: 20, gap: 8 },
  errorText: { color: '#ef4444', fontSize: 14, textAlign: 'center' },

  footerQuote: { marginTop: 16, alignItems: 'center', paddingVertical: 8 },
  footerText: { fontSize: 13, fontStyle: 'italic', textAlign: 'center' },
});
