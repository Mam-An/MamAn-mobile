import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, Animated, Modal, Image,
} from 'react-native';
import { plantFeedbackApi, PlantComment } from '../../api/plantFeedback.api';
import { useTimeTheme } from '../../contexts/TimeThemeContext';
import { useAuth } from '../../hooks/useAuth';
import { COLORS } from '../../constants/colors';
import { Heart } from 'lucide-react-native';

interface Props {
  plantId: string;
  updateDate: string | Date;
}

export function PlantReactionBadge({ plantId }: { plantId: string }) {
  const { colors } = useTimeTheme();
  const [myReaction, setMyReaction] = useState<string | null>(null);
  const [reactions, setReactions] = useState<Record<string, number>>({});
  
  React.useEffect(() => {
    plantFeedbackApi.getReactions(plantId).then((res) => {
      setReactions(res.data);
      setMyReaction(res.myReaction);
    }).catch(() => {});
  }, [plantId]);

  const handleReact = async () => {
    const isChanging = myReaction !== '❤️';
    setMyReaction(isChanging ? '❤️' : null);
    setReactions((prev) => {
      const next = { ...prev };
      if (myReaction) {
        next[myReaction] = Math.max(0, (next[myReaction] ?? 1) - 1);
        if (next[myReaction] === 0) delete next[myReaction];
      }
      if (isChanging) {
        next['❤️'] = (next['❤️'] ?? 0) + 1;
      }
      return next;
    });

    try {
      await plantFeedbackApi.react(plantId, '❤️');
    } catch {}
  };

  return (
    <TouchableOpacity
      style={styles.floatingActionBtn}
      onPress={handleReact}
      activeOpacity={0.8}
    >
      <Heart 
        size={18} 
        color={myReaction === '❤️' ? '#EF4444' : '#4B5563'} 
        fill={myReaction === '❤️' ? '#EF4444' : 'transparent'} 
      />
      {!!reactions['❤️'] && (
        <Text style={[styles.floatingActionCount, { color: myReaction === '❤️' ? '#EF4444' : '#4B5563' }]}>
          {reactions['❤️']}
        </Text>
      )}
    </TouchableOpacity>
  );
}

export function PlantFeedbackSection({ plantId, updateDate }: Props) {
  const { colors } = useTimeTheme();
  const { user } = useAuth();

  const [comments, setComments]       = useState<PlantComment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [isLoading, setIsLoading]     = useState(false);
  const [isSending, setIsSending]     = useState(false);
  const [loaded, setLoaded]           = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting]   = useState(false);

  // Load on mount (lazy)
  const loadData = useCallback(async () => {
    if (loaded) return;
    setIsLoading(true);
    try {
      const commentRes = await plantFeedbackApi.getComments(plantId);
      setComments(commentRes.data);
      setLoaded(true);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, [plantId, loaded]);

  React.useEffect(() => { loadData(); }, [loadData]);

  // ── Comment ─────────────────────────────────────────────────────────────
  const handleSendComment = async () => {
    const text = commentText.trim();
    if (!text) return;
    if (text.length > 500) {
      return;
    }
    setIsSending(true);
    try {
      const res = await plantFeedbackApi.addComment(plantId, text);
      setComments((prev) => [res.data, ...prev]);
      setCommentText('');
    } catch {
      // fallback
    } finally {
      setIsSending(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCommentId) return;
    setIsDeleting(true);
    try {
      await plantFeedbackApi.deleteComment(plantId, deletingCommentId);
      setComments((prev) => prev.filter((c) => c.id !== deletingCommentId));
      setDeletingCommentId(null);
    } catch {
      // fallback
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={COLORS.green.main} />
      </View>
    );
  }

  const hasCommentedOnLatestUpdate = comments.some(
    (c) => c.user.id === user?.id && new Date(c.createdAt) >= new Date(updateDate)
  );

  return (
    <View style={styles.container}>
      {/* ── Comment Input (Only if haven't commented on this update) ── */}
      {!hasCommentedOnLatestUpdate && (
        <View style={[styles.inputRow, { borderColor: colors.border, backgroundColor: colors.background }]}>
          <TextInput
            style={[styles.input, { color: colors.text }]}
            placeholder="Nhắn gửi điều gì đó cho nhà vườn..."
            placeholderTextColor={colors.textMuted}
            value={commentText}
            onChangeText={setCommentText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[
              styles.sendBtn,
              { backgroundColor: commentText.trim() ? COLORS.green.main : COLORS.green[100] },
            ]}
            onPress={handleSendComment}
            disabled={isSending || !commentText.trim()}
          >
            {isSending
              ? <ActivityIndicator size="small" color="#fff" />
              : <Text style={styles.sendBtnText}>Gửi</Text>
            }
          </TouchableOpacity>
        </View>
      )}

      {/* ── Comment List ── */}
      {comments.length > 0 && (
        <View style={styles.commentList}>
          {comments.slice(0, 5).map((c) => (
            <View key={c.id} style={[styles.commentItem, { backgroundColor: colors.background }]}>
              <View style={styles.commentHeader}>
                <Text style={[styles.commentUser, { color: COLORS.green.dark }]}>
                  {c.user.name}
                </Text>
                {c.user.id === user?.id && (
                  <TouchableOpacity onPress={() => setDeletingCommentId(c.id)} style={styles.deleteBtn}>
                    <Text style={[styles.deleteDot, { color: colors.textMuted }]}>⋮</Text>
                  </TouchableOpacity>
                )}
              </View>
              <Text style={[styles.commentContent, { color: colors.text }]}>{c.content}</Text>
              <Text style={[styles.commentTime, { color: colors.textMuted }]}>
                {new Date(c.createdAt).toLocaleDateString('vi-VN')}
              </Text>
            </View>
          ))}
          {comments.length > 5 && (
            <Text style={[styles.moreText, { color: colors.textMuted }]}>
              + {comments.length - 5} bình luận khác
            </Text>
          )}
        </View>
      )}

      {/* ── Mascot Delete Modal ── */}
      <Modal
        transparent
        visible={!!deletingCommentId}
        animationType="fade"
        onRequestClose={() => setDeletingCommentId(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <Image
              source={require('../../../assets/thinking.png')}
              style={styles.modalMascot}
              resizeMode="contain"
            />
            <Text style={[styles.modalTitle, { color: colors.text }]}>Mầm hơi tiếc đó 🥺</Text>
            <Text style={[styles.modalDesc, { color: colors.textMuted }]}>
              Bạn có thực sự muốn thu hồi lời nhắn yêu thương này không?
            </Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: colors.surfaceSoft }]}
                onPress={() => setDeletingCommentId(null)}
                disabled={isDeleting}
              >
                <Text style={[styles.modalBtnText, { color: colors.text }]}>Để Mầm giữ lại</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: COLORS.danger }]}
                onPress={handleConfirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={[styles.modalBtnText, { color: '#fff' }]}>Thu hồi</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 4,
  },
  center: { padding: 24, alignItems: 'center' },

  floatingActionBtn: {
    position: 'absolute',
    top: 12, right: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 20,
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 8,
    gap: 6,
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 6, shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  floatingActionCount: {
    fontSize: 13, fontWeight: '700',
  },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderWidth: 1,
    borderRadius: 12,
    padding: 8,
    gap: 8,
    marginBottom: 12,
  },
  input: { flex: 1, fontSize: 14, lineHeight: 20, minHeight: 36, maxHeight: 100 },
  sendBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    minWidth: 56,
    alignItems: 'center',
  },
  sendBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },

  commentList: { gap: 8 },
  commentItem: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  commentUser: { fontSize: 12, fontWeight: '700' },
  deleteBtn: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  deleteDot: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  commentContent: { fontSize: 13, lineHeight: 19 },
  commentTime: { fontSize: 11 },
  moreText: { fontSize: 12, textAlign: 'center', marginTop: 4 },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    maxWidth: 320,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  modalMascot: {
    width: 80,
    height: 80,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalDesc: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
