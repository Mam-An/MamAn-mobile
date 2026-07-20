import { useState, useEffect, useCallback, useRef } from 'react';
import { Achievement, UnlockNotification } from '../types/achievement.types';
import { achievementApi, mapApiToAchievement } from '../../../services/achievement.service';

export function useAchievements() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [isLoading, setIsLoading]       = useState(true);
  const [notification, setNotification] = useState<UnlockNotification | null>(null);
  const [unlockedCount, setUnlockedCount] = useState(0);
  const [totalCount, setTotalCount]       = useState(0);

  const notifTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!notification) return;
    if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
    notifTimerRef.current = setTimeout(() => setNotification(null), 4000);
    return () => {
      if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
    };
  }, [notification]);

  const applyAchievements = useCallback((items: Achievement[]) => {
    const sorted = [...items].sort((a, b) =>
      (b.unlocked ? 1 : 0) - (a.unlocked ? 1 : 0),
    );
    setAchievements(sorted);
    setUnlockedCount(sorted.filter((a) => a.unlocked).length);
    setTotalCount(sorted.length);
  }, []);

  useEffect(() => {
    let cancelled = false;

    achievementApi.getMyAchievements()
      .then((res) => {
        if (cancelled) return;
        applyAchievements(res.data.map(mapApiToAchievement));
        setIsLoading(false);
      })
      .catch(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, [applyAchievements]);

  const getAchievements = useCallback(() => achievements, [achievements]);

  const getUnlockedAchievements = useCallback((): Achievement[] => {
    return achievements
      .filter((a) => a.unlocked)
      .sort((a, b) => {
        if (!a.unlockedAt || !b.unlockedAt) return 0;
        return new Date(b.unlockedAt).getTime() - new Date(a.unlockedAt).getTime();
      });
  }, [achievements]);

  const refreshFromServer = useCallback(async (): Promise<void> => {
    try {
      const res = await achievementApi.refreshProgress();

      applyAchievements(res.data.map(mapApiToAchievement));

      if (res.newlyUnlocked.length > 0) {
        const first = res.newlyUnlocked[0]!;
        setNotification({
          achievementId: first.id,
          emoji: first.emoji,
          title: first.title,
          message: `${first.emoji} Bạn vừa mở khóa "${first.title}"`,
        });
      }
    } catch (err) {

      console.warn('[useAchievements] refreshFromServer failed:', err);
    }
  }, [applyAchievements]);

  const checkUnlock = useCallback(() => refreshFromServer(), [refreshFromServer]);

  const updateProgress = useCallback(
    async (_key: string, _value: number): Promise<UnlockNotification | null> => {
      await refreshFromServer();
      return notification;
    },
    [refreshFromServer, notification],
  );

  const incrementProgress = useCallback(
    async (_key: string, _delta?: number): Promise<UnlockNotification | null> => {
      await refreshFromServer();
      return notification;
    },
    [refreshFromServer, notification],
  );

  const dismissNotification = useCallback(() => {
    if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
    setNotification(null);
  }, []);

  return {
    achievements,
    isLoading,
    notification,

    getAchievements,
    getUnlockedAchievements,

    refreshFromServer,
    updateProgress,
    incrementProgress,
    checkUnlock,

    dismissNotification,

    unlockedCount,
    totalCount,
  };
}
