import { AppText as Text } from '../../src/components/common/AppText';
import React, { useCallback, useRef, useState } from 'react';
import {
  View, FlatList, TouchableOpacity, TextInput,
  StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
  Animated, RefreshControl, Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedScreen } from '../../src/components/theme/ThemedScreen';
import { LoadingView } from '../../src/components/common/LoadingView';
import { useTimeTheme } from '../../src/contexts/TimeThemeContext';
import { useAuth } from '../../src/hooks/useAuth';
import { useMyRealPlants } from '../../src/hooks/usePlant';
import { COLORS } from '../../src/constants/colors';
import {
  useMyCompanionship,
  useMyRequest,
  useCompanionRequests,
  useCreateRequest,
  useCancelRequest,
  useMatchRequest,
  useEndCompanionship,
  useCompanionChat,
} from '../../src/hooks/useCompanion';
import type { CompanionMode, CompanionRequest, Companionship } from '../../src/services/companion.service';

// ── Constants ─────────────────────────────────────────────────────

const MODE_INFO: Record<CompanionMode, { label: string; emoji: string; desc: string; color: string }> = {
  SPONSOR_GROWER: {
    label: 'Bảo trợ cây',
    emoji: '🌱',
    desc: 'Bạn muốn theo dõi và đồng hành cùng người đang trồng cây thật',
    color: '#3B82F6',
  },
  GROWER_GROWER: {
    label: 'Cùng trồng cây',
    emoji: '🌿',
    desc: 'Hai người cùng trồng cây thật và chia sẻ hành trình với nhau',
    color: '#22C55E',
  },
  OPEN: {
    label: 'Kết nối mở',
    emoji: '🤝',
    desc: 'Bất kỳ ai muốn tìm bạn đồng hành qua cây xanh',
    color: '#A855F7',
  },
};

// ── Avatar Component ──────────────────────────────────────────────

function CompanionAvatar({
  user, size = 44,
}: { user: { fullName: string | null; avatarUrl: string | null }; size?: number }) {
  const initial = (user.fullName ?? '🌿')[0].toUpperCase();
  if (user.avatarUrl) {
    return (
      <Image
        source={{ uri: user.avatarUrl }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
    );
  }
  return (
    <View style={{
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: COLORS.green.main,
      justifyContent: 'center', alignItems: 'center',
    }}>
      <Text style={{ color: '#fff', fontWeight: '700', fontSize: size * 0.4 }}>{initial}</Text>
    </View>
  );
}

// ── STATE 1: No request, no companionship — Find a companion ──────

function FindCompanionScreen() {
  const { colors } = useTimeTheme();
  const [selectedMode, setSelectedMode] = useState<CompanionMode | null>(null);
  const [selectedRealPlantId, setSelectedRealPlantId] = useState<string | null>(null);
  const [moodNote, setMoodNote] = useState('');
  const [filterMode, setFilterMode] = useState<CompanionMode | undefined>();
  const [tab, setTab] = useState<'browse' | 'create'>('browse');

  const { data: myRealPlants = [] } = useMyRealPlants();
  const createRequest = useCreateRequest();
  const matchRequest = useMatchRequest();
  const { data: requestsData, isLoading, refetch, isRefetching } = useCompanionRequests(filterMode);
  const requests: CompanionRequest[] = requestsData?.data ?? [];

  const handleCreate = useCallback(async () => {
    if (!selectedMode) return;
    try {
      await createRequest.mutateAsync({
        mode: selectedMode,
        moodNote: moodNote.trim() || undefined,
        realPlantId: selectedRealPlantId || undefined,
      });
      Alert.alert('🌿 Đã đăng yêu cầu!', 'Đang chờ bạn đồng hành… Khi có người ghép nối, bạn sẽ nhận thông báo!');
      setMoodNote('');
      setSelectedRealPlantId(null);
      setTab('browse');
    } catch (err: any) {
      Alert.alert('Lỗi', err?.response?.data?.message ?? 'Không thể tạo yêu cầu');
    }
  }, [selectedMode, moodNote, selectedRealPlantId, createRequest]);

  const handleMatch = useCallback((req: CompanionRequest) => {
    Alert.alert(
      `Ghép nối với ${req.user.fullName ?? 'người này'}?`,
      req.moodNote ? `"${req.moodNote}"` : 'Bắt đầu hành trình cây xanh cùng nhau!',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: '🌿 Ghép nối!', onPress: async () => {
            try {
              await matchRequest.mutateAsync(req.id);
            } catch (err: any) {
              Alert.alert('Lỗi', err?.response?.data?.message ?? 'Không thể ghép nối');
            }
          },
        },
      ],
    );
  }, [matchRequest]);

  return (
    <View style={{ flex: 1 }}>
      {/* Tab selector */}
      <View style={[styles.tabRow, { backgroundColor: colors.surface }]}>
        <TouchableOpacity
          style={[styles.tabBtn, tab === 'browse' && { borderBottomColor: COLORS.green.main, borderBottomWidth: 2 }]}
          onPress={() => setTab('browse')}
        >
          <Text style={[styles.tabBtnText, tab === 'browse' && { color: COLORS.green.main }]}>
            🔍 Tìm bạn
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, tab === 'create' && { borderBottomColor: COLORS.green.main, borderBottomWidth: 2 }]}
          onPress={() => setTab('create')}
        >
          <Text style={[styles.tabBtnText, tab === 'create' && { color: COLORS.green.main }]}>
            ✍️ Đăng yêu cầu
          </Text>
        </TouchableOpacity>
      </View>

      {tab === 'browse' ? (
        /* Browse người đang chờ */
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={COLORS.green.main} />}
          ListHeaderComponent={
            <View style={{ marginBottom: 16 }}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Người đang tìm bạn đồng hành 🌻
              </Text>
              <Text style={[styles.sectionSub, { color: colors.textMuted }]}>
                Nhấn vào một người để bắt đầu kết nối qua cây
              </Text>
              {/* Filter */}
              <View style={styles.filterRow}>
                {([undefined, 'SPONSOR_GROWER', 'GROWER_GROWER', 'OPEN'] as (CompanionMode | undefined)[]).map((m) => {
                  const info = m ? MODE_INFO[m] : null;
                  const active = filterMode === m;
                  return (
                    <TouchableOpacity
                      key={m ?? 'all'}
                      style={[styles.filterChip, active && { backgroundColor: COLORS.green.main }]}
                      onPress={() => setFilterMode(m)}
                    >
                      <Text style={[styles.filterText, active && { color: '#fff' }]}>
                        {info ? `${info.emoji} ${info.label}` : '🌍 Tất cả'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              {isLoading
                ? <ActivityIndicator color={COLORS.green.main} />
                : <>
                  <Text style={styles.emptyEmoji}>🌱</Text>
                  <Text style={[styles.emptyTitle, { color: colors.text }]}>Chưa có ai đang chờ</Text>
                  <Text style={[styles.emptySub, { color: colors.textMuted }]}>
                    Bạn có thể đăng yêu cầu để mọi người tìm đến bạn
                  </Text>
                  <TouchableOpacity style={styles.primaryBtn} onPress={() => setTab('create')}>
                    <Text style={styles.primaryBtnText}>✍️ Đăng yêu cầu</Text>
                  </TouchableOpacity>
                </>
              }
            </View>
          }
          renderItem={({ item }) => {
            const modeInfo = MODE_INFO[item.mode];
            return (
              <TouchableOpacity
                style={[styles.requestCard, { backgroundColor: colors.surface }]}
                onPress={() => handleMatch(item)}
                activeOpacity={0.8}
              >
                <View style={styles.requestCardInner}>
                  <CompanionAvatar user={item.user} size={48} />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={[styles.userName, { color: colors.text }]}>
                      {item.user.fullName ?? 'Người ẩn danh'}
                    </Text>
                    <View style={[styles.modeChip, { backgroundColor: modeInfo.color + '20' }]}>
                      <Text style={[styles.modeText, { color: modeInfo.color }]}>
                        {modeInfo.emoji} {modeInfo.label}
                      </Text>
                    </View>
                    {item.moodNote ? (
                      <Text style={[styles.moodNote, { color: colors.textMuted }]} numberOfLines={2}>
                        💬 {item.moodNote}
                      </Text>
                    ) : null}
                    {item.realPlant ? (
                      <Text style={[styles.moodNote, { color: COLORS.green.dark, marginTop: 4, fontWeight: '600' }]} numberOfLines={1}>
                        🌻 Đang trồng: {item.realPlant.flowerType.name}
                      </Text>
                    ) : null}
                  </View>
                  <View style={styles.connectArrow}>
                    <Text style={{ color: COLORS.green.main, fontSize: 20 }}>🌿</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        />
      ) : (
        /* Tạo yêu cầu */
        <FlatList
          data={[]}
          renderItem={null}
          contentContainerStyle={{ padding: 16, paddingBottom: 60 }}
          ListHeaderComponent={
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Bạn muốn tìm kiểu bạn nào? 🌿
              </Text>
              <Text style={[styles.sectionSub, { color: colors.textMuted }]}>
                Hãy cho mọi người biết bạn đang tìm điều gì
              </Text>

              {/* Mode picker */}
              <View style={{ gap: 10, marginTop: 16 }}>
                {(Object.entries(MODE_INFO) as [CompanionMode, typeof MODE_INFO[CompanionMode]][]).map(([mode, info]) => (
                  <TouchableOpacity
                    key={mode}
                    style={[
                      styles.modeCard,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                      selectedMode === mode && { borderColor: info.color, borderWidth: 2 },
                    ]}
                    onPress={() => setSelectedMode(mode)}
                    activeOpacity={0.8}
                  >
                    <Text style={{ fontSize: 32 }}>{info.emoji}</Text>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={[styles.modeName, { color: colors.text }]}>{info.label}</Text>
                      <Text style={[styles.modeDesc, { color: colors.textMuted }]}>{info.desc}</Text>
                    </View>
                    {selectedMode === mode && (
                      <View style={[styles.checkCircle, { backgroundColor: info.color }]}>
                        <Text style={{ color: '#fff', fontWeight: '700' }}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              {/* Real Plant selector */}
              {(selectedMode === 'SPONSOR_GROWER' || selectedMode === 'GROWER_GROWER') && myRealPlants.length > 0 && (
                <View style={{ marginTop: 20 }}>
                  <Text style={[styles.inputLabel, { color: colors.text }]}>
                    Chọn cây đính kèm 🌻 (tuỳ chọn)
                  </Text>
                  <Text style={[styles.sectionSub, { color: colors.textMuted, marginBottom: 12 }]}>
                    Người khác sẽ thấy cây bạn đang trồng
                  </Text>
                  <FlatList
                    data={myRealPlants}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(p) => p.id}
                    renderItem={({ item: p }) => {
                      const isSelected = selectedRealPlantId === p.realPlant!.id;
                      return (
                        <TouchableOpacity
                          style={[
                            styles.plantSelectCard,
                            { backgroundColor: colors.surface, borderColor: colors.border },
                            isSelected && { borderColor: COLORS.green.main, borderWidth: 2, backgroundColor: COLORS.green[50] }
                          ]}
                          onPress={() => setSelectedRealPlantId(isSelected ? null : p.realPlant!.id)}
                          activeOpacity={0.8}
                        >
                          <Image
                            source={{ uri: p.flowerType.imageUrl || 'https://via.placeholder.com/150' }}
                            style={{ width: 60, height: 60, borderRadius: 30, marginBottom: 8 }}
                          />
                          <Text style={[styles.plantSelectName, { color: colors.text }]} numberOfLines={1}>
                            {p.flowerType.name}
                          </Text>
                          {isSelected && (
                            <View style={styles.plantSelectCheck}>
                              <Text style={{ color: '#fff', fontSize: 10, fontWeight: 'bold' }}>✓</Text>
                            </View>
                          )}
                        </TouchableOpacity>
                      );
                    }}
                    contentContainerStyle={{ gap: 12 }}
                  />
                </View>
              )}

              {/* Mood note */}
              <View style={{ marginTop: 20 }}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>
                  Lời nhắn cho bạn tương lai 💭 (tuỳ chọn)
                </Text>
                <TextInput
                  style={[styles.moodInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }]}
                  placeholder="Ví dụ: Mình đang buồn và muốn có người cùng nhìn cây lớn mỗi ngày..."
                  placeholderTextColor={colors.textMuted}
                  multiline
                  numberOfLines={3}
                  value={moodNote}
                  onChangeText={setMoodNote}
                  maxLength={300}
                />
                <Text style={[styles.charCount, { color: colors.textMuted }]}>{moodNote.length}/300</Text>
              </View>

              {/* Submit */}
              <TouchableOpacity
                style={[styles.primaryBtn, { marginTop: 24, opacity: selectedMode ? 1 : 0.4 }]}
                onPress={handleCreate}
                disabled={!selectedMode || createRequest.isPending}
              >
                {createRequest.isPending
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={styles.primaryBtnText}>🌿 Đăng yêu cầu tìm bạn</Text>
                }
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </View>
  );
}

// ── STATE 2: Has pending request ──────────────────────────────────

function WaitingScreen({ request }: { request: CompanionRequest }) {
  const { colors } = useTimeTheme();
  const cancelRequest = useCancelRequest();
  const modeInfo = MODE_INFO[request.mode];
  const elapsed = Math.round((Date.now() - new Date(request.createdAt).getTime()) / 60000);

  const handleCancel = () => {
    Alert.alert('Huỷ yêu cầu?', 'Bạn sẽ cần tạo lại nếu muốn tiếp tục tìm bạn.', [
      { text: 'Không', style: 'cancel' },
      {
        text: 'Huỷ yêu cầu', style: 'destructive',
        onPress: () => cancelRequest.mutate(),
      },
    ]);
  };

  return (
    <View style={[styles.centeredWrap, { backgroundColor: colors.background }]}>
      <View style={styles.waitingCard}>
        <Text style={styles.waitingEmoji}>⏳</Text>
        <Text style={[styles.waitingTitle, { color: colors.text }]}>Đang tìm bạn đồng hành…</Text>
        <View style={[styles.modeChip, { backgroundColor: modeInfo.color + '20', alignSelf: 'center', marginVertical: 8 }]}>
          <Text style={[styles.modeText, { color: modeInfo.color }]}>
            {modeInfo.emoji} {modeInfo.label}
          </Text>
        </View>
        {request.moodNote && (
          <Text style={[styles.moodNote, { color: colors.textMuted, textAlign: 'center' }]}>
            "{request.moodNote}"
          </Text>
        )}
        <Text style={[styles.waitingTime, { color: colors.textMuted }]}>
          Đã đăng {elapsed < 1 ? 'vừa xong' : `${elapsed} phút trước`}
        </Text>
        <Text style={[styles.waitingSub, { color: colors.textMuted }]}>
          Yêu cầu của bạn đã hiển thị với mọi người 🌻{'\n'}Khi có người ghép nối, bạn sẽ nhận thông báo!
        </Text>
        <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel} disabled={cancelRequest.isPending}>
          <Text style={styles.cancelBtnText}>Huỷ yêu cầu</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ── STATE 3: Active companionship — Chat + Info ───────────────────

function ActiveCompanionshipScreen({ companionship, userId }: { companionship: Companionship; userId?: string }) {
  const { colors } = useTimeTheme();
  const insets = useSafeAreaInsets();
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);
  const endCompanionship = useEndCompanionship();

  const partner = companionship.user1.id === userId ? companionship.user2 : companionship.user1;
  const modeInfo = MODE_INFO[companionship.mode];

  const { messages, isConnected, isLoadingHistory, sendMessage, markRead } = useCompanionChat({
    companionshipId: companionship.id,
    onEnded: ({ reason }) => {
      Alert.alert('🍂 Kết nối đã kết thúc', reason ?? 'Bạn cây của bạn đã kết thúc hành trình.');
    },
  });

  // Mark read when screen is visible
  React.useEffect(() => {
    markRead();
  }, [markRead]);

  const handleSend = useCallback(async () => {
    if (!inputText.trim()) return;
    const text = inputText.trim();
    setInputText('');
    try {
      await sendMessage(text);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    } catch {
      Alert.alert('Lỗi', 'Không thể gửi tin nhắn, thử lại nhé');
      setInputText(text);
    }
  }, [inputText, sendMessage]);

  const handleEnd = () => {
    Alert.alert(
      '🍂 Kết thúc kết nối?',
      'Bạn sẽ không thể tiếp tục nhắn tin sau khi kết thúc.',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Kết thúc', style: 'destructive',
          onPress: () => endCompanionship.mutate(undefined),
        },
      ],
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={[styles.chatHeader, { backgroundColor: colors.surface }]}>
        <CompanionAvatar user={partner} size={40} />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={[styles.chatPartnerName, { color: colors.text }]}>
            {partner.fullName ?? 'Bạn cây'}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={[styles.dot, { backgroundColor: isConnected ? COLORS.green.main : COLORS.text.muted }]} />
            <Text style={[styles.chatStatus, { color: colors.textMuted }]}>
              {isConnected ? 'Đang kết nối' : 'Đang tải...'}
            </Text>
            <Text style={[styles.modeText, { color: modeInfo.color }]}>
              · {modeInfo.emoji} {modeInfo.label}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={handleEnd} style={styles.endBtn}>
          <Text style={styles.endBtnText}>Kết thúc</Text>
        </TouchableOpacity>
      </View>

      {/* Shared plant banner */}
      {companionship.realPlant && (
        <View style={[styles.plantBanner, { backgroundColor: COLORS.green[100] }]}>
          <Text style={styles.plantBannerText}>
            🌸 Đang theo dõi cây: {companionship.realPlant.flowerType.name} ({companionship.realPlant.code})
          </Text>
        </View>
      )}

      {/* Messages */}
      {isLoadingHistory ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator color={COLORS.green.main} />
          <Text style={[{ marginTop: 12, color: colors.textMuted }]}>Đang tải tin nhắn...</Text>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 8 }}
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
          ListEmptyComponent={
            <View style={styles.chatEmptyWrap}>
              <Text style={{ fontSize: 48 }}>🌿</Text>
              <Text style={[styles.chatEmptyTitle, { color: colors.text }]}>
                Bắt đầu hành trình cây xanh cùng nhau!
              </Text>
              <Text style={[styles.chatEmptySub, { color: colors.textMuted }]}>
                Hãy gửi tin nhắn đầu tiên 🌱
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const isMe = item.senderId === userId;
            return (
              <View style={[styles.msgRow, isMe ? styles.msgRowMe : styles.msgRowThem]}>
                {!isMe && (
                  <CompanionAvatar user={item.sender} size={28} />
                )}
                <View style={[
                  styles.msgBubble,
                  isMe
                    ? [styles.msgBubbleMe, { backgroundColor: COLORS.green.main }]
                    : [styles.msgBubbleThem, { backgroundColor: colors.surface }],
                ]}>
                  <Text style={[styles.msgText, isMe ? { color: '#fff' } : { color: colors.text }]}>
                    {item.content}
                  </Text>
                  <Text style={[styles.msgTime, { color: isMe ? 'rgba(255,255,255,0.7)' : colors.textMuted }]}>
                    {new Date(item.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    {isMe && (item.isRead ? ' ✓✓' : ' ✓')}
                  </Text>
                </View>
              </View>
            );
          }}
          ItemSeparatorComponent={() => <View style={{ height: 4 }} />}
        />
      )}

      {/* Input */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={insets.bottom + 60}
      >
        <View style={[styles.inputBar, { backgroundColor: colors.surface, paddingBottom: insets.bottom + 8 }]}>
          <TextInput
            style={[styles.chatInput, { color: colors.text, backgroundColor: colors.background, borderColor: colors.border }]}
            placeholder="Nhắn gì đó với bạn cây... 🌿"
            placeholderTextColor={colors.textMuted}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={1000}
            onSubmitEditing={handleSend}
          />
          <TouchableOpacity
            style={[styles.sendBtn, { opacity: inputText.trim() ? 1 : 0.4 }]}
            onPress={handleSend}
            disabled={!inputText.trim()}
          >
            <Text style={styles.sendBtnText}>🌿</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

// ── Main Companion Screen ─────────────────────────────────────────

export default function CompanionScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTimeTheme();
  const { user } = useAuth();

  const { data: companionshipData, isLoading: loadingC } = useMyCompanionship();
  const { data: requestData, isLoading: loadingR } = useMyRequest();

  const companionship = companionshipData?.data;
  const myRequest = requestData?.data;

  const userId = user?.id;


  if (loadingC || loadingR) return <LoadingView message="Đang tải..." />;

  return (
    <ThemedScreen showNightEffects avoidKeyboard={false}>
      {/* Screen Header */}
      <View style={[styles.screenHeader, { paddingTop: 16 }]}>
        <Text style={[styles.screenTitle, { color: colors.text }]}>🤝 Bạn Cây</Text>
        <Text style={[styles.screenSub, { color: colors.textMuted }]}>
          Kết nối qua cây xanh · chữa lành tâm lý
        </Text>
      </View>

      {/* Render correct state */}
      {companionship ? (
        // State 3: Đang có companionship active
        <ActiveCompanionshipScreen companionship={companionship} userId={userId} />
      ) : myRequest ? (
        // State 2: Đang có request PENDING
        <WaitingScreen request={myRequest} />
      ) : (
        // State 1: Chưa có gì — tìm bạn
        <FindCompanionScreen />
      )}
    </ThemedScreen>
  );
}

// ── Styles ────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screenHeader: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  screenTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text.primary },
  screenSub: { fontSize: 13, color: COLORS.text.muted, marginTop: 2 },

  tabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tabBtn: {
    flex: 1, paddingVertical: 12, alignItems: 'center',
  },
  tabBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.text.muted },

  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 4 },
  sectionSub: { fontSize: 13, lineHeight: 20 },

  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  filterChip: {
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1, borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  filterText: { fontSize: 12, fontWeight: '600', color: COLORS.text.secondary },

  requestCard: {
    borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  requestCardInner: { flexDirection: 'row', alignItems: 'center' },
  userName: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  modeChip: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, marginBottom: 4 },
  modeText: { fontSize: 11, fontWeight: '700' },
  moodNote: { fontSize: 12, lineHeight: 18 },
  connectArrow: { marginLeft: 8 },

  modeCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: COLORS.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 6, elevation: 2,
  },
  modeName: { fontSize: 15, fontWeight: '700', marginBottom: 2 },
  modeDesc: { fontSize: 12, lineHeight: 18 },
  checkCircle: {
    width: 24, height: 24, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
  },

  plantSelectCard: {
    width: 100, padding: 12, borderRadius: 16,
    borderWidth: 1, alignItems: 'center',
    position: 'relative',
  },
  plantSelectName: {
    fontSize: 12, fontWeight: '600', textAlign: 'center',
  },
  plantSelectCheck: {
    position: 'absolute', top: 6, right: 6,
    backgroundColor: COLORS.green.main,
    width: 18, height: 18, borderRadius: 9,
    justifyContent: 'center', alignItems: 'center',
  },

  inputLabel: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  moodInput: {
    borderRadius: 12, borderWidth: 1,
    padding: 12, fontSize: 14, lineHeight: 20,
    textAlignVertical: 'top', minHeight: 80,
  },
  charCount: { textAlign: 'right', fontSize: 11, marginTop: 4 },

  primaryBtn: {
    backgroundColor: COLORS.green.main, borderRadius: 14,
    paddingVertical: 14, alignItems: 'center',
  },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  emptyWrap: { alignItems: 'center', paddingTop: 60, gap: 12 },
  emptyEmoji: { fontSize: 56 },
  emptyTitle: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  emptySub: { fontSize: 13, textAlign: 'center', lineHeight: 20, paddingHorizontal: 32 },

  centeredWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  waitingCard: { alignItems: 'center', gap: 10, width: '100%' },
  waitingEmoji: { fontSize: 56 },
  waitingTitle: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
  waitingTime: { fontSize: 12 },
  waitingSub: { fontSize: 13, textAlign: 'center', lineHeight: 20, paddingHorizontal: 16 },
  cancelBtn: {
    marginTop: 16, paddingHorizontal: 24, paddingVertical: 10,
    borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.danger,
  },
  cancelBtnText: { color: COLORS.danger, fontWeight: '700' },

  chatHeader: {
    flexDirection: 'row', alignItems: 'center', padding: 12,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  chatPartnerName: { fontSize: 15, fontWeight: '700' },
  chatStatus: { fontSize: 12 },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
  endBtn: {
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 10, borderWidth: 1, borderColor: COLORS.danger,
  },
  endBtnText: { color: COLORS.danger, fontSize: 12, fontWeight: '600' },

  plantBanner: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  plantBannerText: { fontSize: 12, color: COLORS.green.dark, fontWeight: '600' },

  chatEmptyWrap: { alignItems: 'center', paddingTop: 60, gap: 10 },
  chatEmptyTitle: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  chatEmptySub: { fontSize: 13, textAlign: 'center' },

  msgRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 4 },
  msgRowMe: { justifyContent: 'flex-end' },
  msgRowThem: { justifyContent: 'flex-start', gap: 6 },
  msgBubble: { maxWidth: '72%', borderRadius: 16, padding: 10 },
  msgBubbleMe: { borderBottomRightRadius: 4 },
  msgBubbleThem: { borderBottomLeftRadius: 4 },
  msgText: { fontSize: 14, lineHeight: 20 },
  msgTime: { fontSize: 10, marginTop: 3, textAlign: 'right' },

  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end',
    paddingHorizontal: 12, paddingTop: 10,
    gap: 8, borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  chatInput: {
    flex: 1, borderRadius: 20, borderWidth: 1,
    paddingHorizontal: 14, paddingVertical: 10,
    fontSize: 14, maxHeight: 100,
  },
  sendBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.green.main,
    justifyContent: 'center', alignItems: 'center',
  },
  sendBtnText: { fontSize: 20 },
});
