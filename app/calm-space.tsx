import { AppText as Text } from '../src/components/common/AppText';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet, StatusBar, Platform, Modal, Image } from 'react-native';
import { RefreshCw, ChevronLeft } from 'lucide-react-native';

const MASCOT_IMAGES = {
  thinking: require('../assets/thinking.png'),
};
import { router, useFocusEffect } from 'expo-router';
import { FocusSessionOption } from '../src/types/focusSession.type';
import { FOCUS_SESSION_OPTIONS, getFocusSessionEmoji } from '../src/constants/focusSessions';
import { COLORS } from '../src/constants/colors';
import { useFocusSession } from '../src/hooks/useFocusSession';
import { useCalmMusic } from '../src/hooks/useCalmMusic';
import { useVirtualPlant } from '../src/hooks/usePlant';
import { useZenPlant } from '../src/hooks/useZenPlant';
import { FocusSessionCard } from '../src/components/focus/FocusSessionCard';
import { GrowingPlant } from '../src/components/focus/GrowingPlant';
import { FocusTimer } from '../src/components/focus/FocusTimer';
import { FocusCompleteModal } from '../src/components/focus/FocusCompleteModal';
import { ThemedScreen } from '../src/components/theme/ThemedScreen';
import { useTimeTheme } from '../src/contexts/TimeThemeContext';
import { getColorsByPeriod } from '../src/constants/timeThemes';
import { calmSessionStore } from '../src/store/calmSessionStore';
import { backgroundMusicControl } from '../src/utils/backgroundMusicControl';

export default function CalmSpace() {
  const {
    selectedOption, selectedDuration, status,
    remainingSeconds, completedSeconds, progress,
    startSession, pauseSession, resumeSession, cancelSession, resetSession,
  } = useFocusSession();

  const {
    selectedTrack, isPlaying,
    selectTrack, togglePlayPause, stopAndClear,
  } = useCalmMusic();

  const isNight = true;
  const colors = getColorsByPeriod('NIGHT');

  const { plant, addResource } = useVirtualPlant();
  const { selectedFlowerType, flowerTypes, selectZenPlant } = useZenPlant();

  const [activeType, setActiveType] = useState<string | null>(null);
  const [pendingDuration, setPendingDuration] = useState<Record<string, number>>({});
  const [showExitModal, setShowExitModal] = useState(false);

  // Tắt nhạc nền ngay khi vào Vườn Yên
  useEffect(() => {
    backgroundMusicControl.pause();
    return () => {
      // Khi rời khỏi màn hình mà không đang phát calm music, khôi phục nhạc nền
      backgroundMusicControl.resume();
    };
  }, []);

  // ── Reward ──────────────────────────────────────────────────────────────────
  const actualReward = useCallback(() => {
    if (!selectedOption) return { amount: 0, growth: 0 };
    const minDuration = selectedOption.durations[0] || 60;
    const ratio = selectedDuration > 0 ? (selectedDuration / minDuration) : 1;
    const scaledAmount = Math.max(1, Math.floor(selectedOption.rewardAmount * ratio));
    const scaledGrowth = Math.max(1, Math.floor(selectedOption.growthReward * ratio));
    if (status === 'COMPLETED') return { amount: scaledAmount, growth: scaledGrowth };
    if (status === 'PARTIAL') return {
      amount: Math.max(1, Math.floor(scaledAmount / 2)),
      growth: Math.max(1, Math.floor(scaledGrowth / 2)),
    };
    return { amount: 0, growth: 0 };
  }, [selectedOption, selectedDuration, status]);

  useEffect(() => {
    if (status === 'COMPLETED' || status === 'PARTIAL') {
      const { amount } = actualReward();
      if (selectedOption && amount > 0) addResource(selectedOption.rewardResource, amount);
    }
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps

  // Dừng nhạc khi session kết thúc
  useEffect(() => {
    if (status === 'COMPLETED' || status === 'CANCELLED') stopAndClear();
  }, [status, stopAndClear]);

  const statusRef = useRef(status);
  statusRef.current = status;

  // Ref lưu các hàm mới nhất để useFocusEffect dùng mà không cần re-create
  const pauseRef = useRef(pauseSession);
  const selectTrackRef = useRef(selectTrack);
  const startSessionRef = useRef(startSession);
  const selectZenPlantRef = useRef(selectZenPlant);
  useEffect(() => { pauseRef.current = pauseSession; }, [pauseSession]);
  useEffect(() => { selectTrackRef.current = selectTrack; }, [selectTrack]);
  useEffect(() => { startSessionRef.current = startSession; }, [startSession]);
  useEffect(() => { selectZenPlantRef.current = selectZenPlant; }, [selectZenPlant]);

  useFocusEffect(useCallback(() => {
    // Khi quay lại từ music-select: kiểm tra session đã xác nhận chưa
    const session = calmSessionStore.get();
    if (session?.confirmed) {
      if (session.isUpdateOnly) {
        selectTrackRef.current(session.selectedTrack);
        calmSessionStore.clear();
      } else if (session.option) {
        const option = FOCUS_SESSION_OPTIONS.find(o => o.type === session.option!.type) ?? session.option;
        if (session.zenPlantId) selectZenPlantRef.current(session.zenPlantId);
        selectTrackRef.current(session.selectedTrack);
        startSessionRef.current(option, session.duration || 60);
        setActiveType(null);
        calmSessionStore.clear();
      }
    } else if (session?.isUpdateOnly) {
      // Người dùng vào đổi nhạc nhưng bấm back không xác nhận -> xóa store
      calmSessionStore.clear();
    }

    return () => {
      // Chỉ pause khi THẬT SỰ rời khỏi màn hình (không phải khi deps thay đổi)
      if (statusRef.current === 'RUNNING') pauseRef.current();
    };
  // deps rỗng: effect chỉ setup 1 lần, cleanup chỉ fire khi unfocus thật
  }, []));

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleStart = (option: FocusSessionOption) => {
    const duration = pendingDuration[option.type] ?? option.durations[0]!;
    calmSessionStore.setPending(option, duration);
    // Đi qua zen-setup (chọn cây) trước, sau đó zen-setup → music-select
    router.push('/zen-setup' as any);
  };

  const handleGoHome = () => { resetSession(); router.back(); };
  const handleResume = () => { setShowExitModal(false); resumeSession(); };
  const handleBackPress = () => {
    if (status === 'RUNNING' || status === 'PAUSED') {
      if (status === 'RUNNING') pauseSession();
      setShowExitModal(true);
    } else {
      router.back();
    }
  };

  const isRunning = status === 'RUNNING' || status === 'PAUSED';
  const isFinished = status === 'COMPLETED' || status === 'PARTIAL' || status === 'CANCELLED';
  const reward = actualReward();
  const nightIntensity = selectedOption?.type === 'STUDY' ? 'low' : 'normal';

  // ── Step 2: Timer screen ──────────────────────────────────────────────────
  if (isRunning) {
    return (
      <ThemedScreen showNightEffects nightEffectIntensity={nightIntensity} avoidKeyboard={false} forceNightMode={true}>
        <StatusBar barStyle="light-content" />

        <View style={styles.runHeader}>
          <TouchableOpacity style={[styles.backBtnCircle, { backgroundColor: colors.surfaceSoft }]} onPress={handleBackPress}>
            <ChevronLeft size={22} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.modeLabelContainer}>
            <View style={[styles.modeLabelPill, { backgroundColor: colors.surfaceSoft, borderColor: colors.border }]}>
              <Text style={styles.modeLabelEmoji}>{selectedOption ? getFocusSessionEmoji(selectedOption.type) : '🌿'}</Text>
              <Text style={[styles.modeLabel, { color: colors.text }]} numberOfLines={1}>{selectedOption?.label}</Text>
            </View>
          </View>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.runBody}>
          <GrowingPlant progress={progress} status={'GROWING'} flowerType={selectedFlowerType} />
          <FocusTimer
            remainingSeconds={remainingSeconds}
            totalSeconds={selectedDuration}
            progress={progress}
            sessionType={selectedOption!.type}
            isPaused={status === 'PAUSED'}
            colors={colors}
            isNight={isNight}
          />
        </View>

        {/* Mini Music Bar */}
        {selectedTrack && (
          <View style={[styles.musicBar, { backgroundColor: colors.surfaceSoft, borderColor: colors.border }]}>
            <TouchableOpacity style={styles.musicBarRow} onPress={togglePlayPause} activeOpacity={0.8}>
              <Text style={styles.musicBarIcon}>{isPlaying ? '🎵' : '⏸'}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.musicBarTitle, { color: colors.text }]} numberOfLines={1}>{selectedTrack.titleVi}</Text>
                <Text style={[styles.musicBarSub, { color: colors.textMuted }]}>{selectedTrack.hasLyrics ? 'Có lời' : 'Không lời'} · {selectedTrack.category}</Text>
              </View>
              <TouchableOpacity onPress={() => {
                calmSessionStore.setUpdateOnly(selectedTrack);
                router.push('/music-select' as any);
              }} style={[styles.changeMusicBtn, { backgroundColor: colors.surface }]}>
                <RefreshCw size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.runControls}>
          <TouchableOpacity style={[styles.ctrlBtn, styles.ctrlBtnPause, { backgroundColor: colors.surfaceSoft }]} onPress={status === 'RUNNING' ? pauseSession : resumeSession}>
            <Text style={[styles.ctrlBtnPauseText, { color: colors.text }]}>{status === 'RUNNING' ? 'Tạm dừng  ⏸' : 'Tiếp tục  ▶'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.ctrlBtn, styles.ctrlBtnEnd, { backgroundColor: 'transparent', borderColor: colors.border }]} onPress={() => { if (status === 'RUNNING') pauseSession(); setShowExitModal(true); }}>
            <Text style={[styles.ctrlBtnEndText, { color: colors.textMuted }]}>Kết thúc</Text>
          </TouchableOpacity>
        </View>

        <Modal visible={showExitModal} transparent animationType="fade">
          <View style={styles.confirmOverlay}>
            <View style={[styles.confirmSheet, { backgroundColor: colors.surface }]}>
              <View style={[styles.mascotWrap, { backgroundColor: colors.surfaceSoft }]}>
                <Image source={MASCOT_IMAGES.thinking} style={styles.mascotImg} resizeMode="contain" />
              </View>
              <Text style={[styles.confirmTitle, { color: colors.text }]}>Mầm An đang đợi bạn</Text>
              <Text style={[styles.confirmMsg, { color: colors.text }]}>
                Khoảng thời gian nhỏ nhoi này cũng rất đáng quý. Bạn có chắc chắn muốn kết thúc sớm không?
              </Text>
              <TouchableOpacity style={[styles.confirmStay, { backgroundColor: colors.primary }]} onPress={handleResume}>
                <Text style={styles.confirmStayText}>Ở lại với cây</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.confirmLeave, { borderColor: colors.border }]} onPress={() => { setShowExitModal(false); cancelSession(); }}>
                <Text style={[styles.confirmLeaveText, { color: colors.textMuted }]}>Kết thúc phiên</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </ThemedScreen>
    );
  }

  // ── Step 1: Chọn chế độ ──────────────────────────────────────────────────
  return (
    <ThemedScreen showNightEffects nightEffectIntensity="normal" forceNightMode={true}>
      <StatusBar barStyle="light-content" />
      <FocusCompleteModal visible={isFinished} status={status as any} option={selectedOption} actualRewardAmount={reward.amount} actualGrowthReward={reward.growth} plant={plant} onGoHome={handleGoHome} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ChevronLeft size={22} color={colors.text} />
          <Text style={[styles.backBtnText, { color: colors.text }]}>Quay lại</Text>
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: colors.text }]}>Góc yên 🌿</Text>
        <View style={{ width: 80 }} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.intro, isNight && { color: colors.textMuted }]}>
          Thở, thư giãn hoặc học cùng Mầm An.{'\n'}Cây sẽ lớn lên theo từng phút bạn dành cho bản thân.
        </Text>

        {/* Cây đang chọn */}
        <TouchableOpacity
          style={[styles.zenPlantSelector, { backgroundColor: colors.surfaceSoft, borderColor: colors.border }]}
          onPress={() => {
            // Cho phép đổi cây ngay ở đây mà không cần bắt đầu session
            router.push('/zen-setup' as any);
          }}
          activeOpacity={0.75}
        >
          <Text style={styles.zenPlantEmoji}>🌿</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.zenPlantLabel, { color: colors.textMuted }]}>Cây thư giãn đang chọn</Text>
            <Text style={[styles.zenPlantName, { color: colors.text }]}>
              {selectedFlowerType?.name ?? 'Nhấn để chọn cây'}
            </Text>
          </View>
          <Text style={[styles.zenPlantChange, { color: colors.primary }]}>Đổi ›</Text>
        </TouchableOpacity>

        {FOCUS_SESSION_OPTIONS.map((opt) => (
          <FocusSessionCard
            key={opt.type}
            option={opt}
            isSelected={activeType === opt.type}
            selectedDuration={pendingDuration[opt.type] ?? 0}
            onSelectDuration={(d) => { setActiveType(opt.type); setPendingDuration((p) => ({ ...p, [opt.type]: d })); }}
            onStart={() => handleStart(opt)}
            colors={colors}
          />
        ))}
        <View style={{ height: 48 }} />
      </ScrollView>
    </ThemedScreen>
  );
}

const styles = StyleSheet.create({
  zenPlantSelector: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.green[50], borderRadius: 14,
    paddingHorizontal: 14, paddingVertical: 12,
    marginBottom: 12, marginTop: 4,
    borderWidth: 1, borderColor: COLORS.green[200],
  },
  zenPlantEmoji: { fontSize: 22 },
  zenPlantLabel: { fontSize: 11, color: COLORS.text.muted, marginBottom: 2 },
  zenPlantName: { fontSize: 15, fontWeight: '600', color: COLORS.green.dark },
  zenPlantChange: { fontSize: 18, color: COLORS.green.main, fontWeight: '600' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, justifyContent: 'space-between' },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 4, paddingRight: 8 },
  backBtnText: { fontSize: 15, color: COLORS.green.dark, fontWeight: '600' },
  screenTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text.primary },
  content: { padding: 20, gap: 16 },
  intro: { fontSize: 14, color: COLORS.text.secondary, lineHeight: 24, textAlign: 'center', marginBottom: 4 },

  runHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, gap: 12 },
  backBtnCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  modeLabelContainer: { flex: 1, alignItems: 'center' },
  modeLabelPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1,
  },
  modeLabelEmoji: { fontSize: 16 },
  modeLabel: { fontSize: 15, fontWeight: '600', color: COLORS.text.primary },
  musicBtn: { alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.green[50], borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6, minWidth: 72, gap: 2 },
  musicIcon: { fontSize: 18 },
  musicLabel: { fontSize: 10, color: COLORS.text.muted, fontWeight: '500' },

  runBody: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, paddingHorizontal: 24, paddingBottom: 4 },

  musicBar: { marginHorizontal: 20, backgroundColor: COLORS.green[50], borderRadius: 16, padding: 12, borderWidth: 1, borderColor: COLORS.green[200], gap: 10, marginBottom: 4 },
  musicBarRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  musicBarIcon: { fontSize: 18 },
  musicBarTitle: { fontSize: 13, fontWeight: '600', color: COLORS.text.primary },
  musicBarSub: { fontSize: 11, color: COLORS.text.muted, marginTop: 1 },
  changeMusicBtn: { backgroundColor: COLORS.green[100], borderRadius: 20, width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },

  runControls: { flexDirection: 'row', paddingHorizontal: 24, paddingBottom: Platform.OS === 'android' ? 64 : 48, paddingTop: 12, gap: 12 },
  ctrlBtn: { flex: 1, height: 50, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  ctrlBtnPause: { backgroundColor: COLORS.green[100] },
  ctrlBtnPauseText: { color: COLORS.green.dark, fontWeight: '700', fontSize: 14 },
  ctrlBtnEnd: { borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.surface },
  ctrlBtnEndText: { color: COLORS.text.muted, fontSize: 14, fontWeight: '500' },

  confirmOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 28 },
  confirmSheet: { borderRadius: 24, padding: 32, width: '100%', alignItems: 'center', gap: 12, elevation: 10, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 20, shadowOffset: { width: 0, height: 10 } },
  mascotWrap: { width: 100, height: 100, marginTop: -50, marginBottom: 8, borderRadius: 50, justifyContent: 'center', alignItems: 'center', elevation: 5, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  mascotImg: { width: 90, height: 90 },
  confirmTitle: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  confirmMsg: { fontSize: 13, textAlign: 'center', lineHeight: 22 },
  confirmStay: { width: '100%', height: 48, backgroundColor: COLORS.green.main, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginTop: 4 },
  confirmStayText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  confirmLeave: { width: '100%', height: 44, borderRadius: 14, borderWidth: 1.5, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center' },
  confirmLeaveText: { color: COLORS.text.muted, fontSize: 14, fontWeight: '500' },
});
