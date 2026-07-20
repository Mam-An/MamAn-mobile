export type AchievementCategory =
  | 'TREE_CARE'
  | 'WELLNESS'
  | 'JOURNAL'
  | 'JOURNEY';

export type ProgressKey =
  | 'carePlantCount'
  | 'resourceFeedCount'
  | 'zenSessionCount'
  | 'zenTotalMinutes'
  | 'journalCount'
  | 'journalDays'
  | 'streakDays';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  category: AchievementCategory;
  requirement: string;
  progressKey: ProgressKey;
  currentProgress: number;
  targetProgress: number;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface StoredProgressMap {
  [progressKey: string]: number;
}

export interface StoredUnlockMap {
  [achievementId: string]: string;
}

export interface AchievementStorage {
  progress: StoredProgressMap;
  unlocked: StoredUnlockMap;
  lastUpdated: string;
}

export interface UnlockNotification {
  achievementId: string;
  emoji: string;
  title: string;
  message: string;
}
