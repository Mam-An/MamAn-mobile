import { AppText as Text } from '../common/AppText';
import React, { memo } from 'react';
import { View, Image, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { CommunityPost, CommunityReactionType } from '../../types/community.type';
import { useTimeTheme } from '../../contexts/TimeThemeContext';
import { formatRelativeTime } from '../../utils/date';
import { Heart } from 'lucide-react-native';

interface Props {
  post: CommunityPost;
  onReact: (type: CommunityReactionType) => void;
  onReport: () => void;
  onDelete?: () => void;
}

export const CommunityPostCard: React.FC<Props> = memo(({ post, onReact, onReport, onDelete }) => {
  const { colors } = useTimeTheme();

  const handleMoreOptions = () => {
    const options: any[] = [];
    
    if (!post.isMine) {
      options.push({ text: 'Báo cáo bài viết', onPress: onReport });
    }

    if (onDelete) {
      options.push({ 
        text: 'Thu hồi bài viết', 
        style: 'destructive', 
        onPress: () => {
          Alert.alert(
            'Mầm hơi tiếc đó 🥺',
            'Bạn có chắc chắn muốn thu hồi khoảnh khắc này khỏi Vườn chung không?',
            [
              { text: 'Để Mầm giữ lại', style: 'cancel' },
              { text: 'Thu hồi', style: 'destructive', onPress: onDelete },
            ]
          );
        }
      });
    }
    
    options.push({ text: 'Hủy', style: 'cancel' });

    Alert.alert('Tùy chọn', 'Bạn muốn làm gì với khoảnh khắc này?', options);
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.shadow }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.avatarCircle, { backgroundColor: colors.primarySoft }]}>
          {post.avatarUrl
            ? <Image source={{ uri: post.avatarUrl }} style={styles.avatar} />
            : <Text style={styles.avatarEmoji}>🌿</Text>
          }
        </View>
        <View style={styles.flex}>
          <Text style={[styles.displayName, { color: colors.text }]} numberOfLines={1}>{post.displayName}</Text>
          {post.taskTitle && (
            <Text style={[styles.taskTitle, { color: colors.primary }]} numberOfLines={1}>📋 {post.taskTitle}</Text>
          )}
          <Text style={[styles.time, { color: colors.textMuted }]}>{formatRelativeTime(post.createdAt)}</Text>
        </View>
        <TouchableOpacity style={styles.moreBtn} onPress={handleMoreOptions} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={[styles.moreDots, { color: colors.textMuted }]}>···</Text>
        </TouchableOpacity>
      </View>

      {/* Image */}
      {post.imageUrl ? (
        <Image
          source={{ uri: post.imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : null}

      {/* Caption */}
      {post.content ? (
        <Text style={[styles.content, { color: colors.text }]}>{post.content}</Text>
      ) : null}

      {/* Reactions */}
      <View style={[styles.reactionRow, { borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => onReact('LOVE')}
          activeOpacity={0.7}
        >
          <Heart 
            size={24} 
            color={post.myReactions?.includes('LOVE') ? '#EF4444' : colors.textMuted} 
            fill={post.myReactions?.includes('LOVE') ? '#EF4444' : 'transparent'} 
          />
          <Text style={[styles.actionCount, { color: post.myReactions?.includes('LOVE') ? '#EF4444' : colors.textMuted }]}>
            {post.reactionCounts?.['LOVE'] || 0}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

CommunityPostCard.displayName = 'CommunityPostCard';

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row', alignItems: 'flex-start',
    gap: 10, padding: 14, paddingBottom: 10,
  },
  avatarCircle: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: 'center', alignItems: 'center',
    overflow: 'hidden',
  },
  avatar: { width: 40, height: 40 },
  avatarEmoji: { fontSize: 20 },
  flex: { flex: 1 },
  displayName: { fontSize: 14, fontWeight: '700' },
  taskTitle: { fontSize: 12, marginTop: 2 },
  time: { fontSize: 11, marginTop: 2 },
  moreBtn: { padding: 4 },
  moreDots: { fontSize: 18, letterSpacing: 1 },
  image: { width: '100%', height: 220 },
  content: {
    fontSize: 14,
    lineHeight: 22, paddingHorizontal: 14, paddingVertical: 10,
  },
  reactionRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingHorizontal: 14, paddingVertical: 12,
    gap: 16,
  },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
  },
  actionCount: {
    fontSize: 14, fontWeight: '500',
  },
});
