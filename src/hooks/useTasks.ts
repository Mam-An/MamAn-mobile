import { useCallback, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { taskService, CompleteTaskResponse } from '../services/task.service';
import { CareTask, SelectedImage } from '../types/task.type';
import { ShareBonusInfo } from '../components/task/TaskCompleteModal';
import i18n from '../i18n';

export const useTasks = () => {
  const qc = useQueryClient();
  const processingIds = useRef<Set<string>>(new Set());

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks', new Date().toDateString()],
    queryFn: taskService.getTasks,
    staleTime: (() => {
      const now = new Date();
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      return midnight.getTime() - now.getTime();
    })(),
  });

  const completeTask = useCallback(
    async (input: {
      task: CareTask;
      note?: string;
      photo?: SelectedImage;
      shareToCommunity?: boolean;
      visibility?: 'PUBLIC' | 'ANONYMOUS';
      virtualPlantId?: string;
    }): Promise<{ response: CompleteTaskResponse; shareBonus?: ShareBonusInfo } | null> => {
      const { task, note, photo, shareToCommunity, visibility, virtualPlantId } = input;

      if (task.completedToday) return null;
      if (processingIds.current.has(task.id)) return null;

      if (task.verifyType === 'PHOTO_REQUIRED' && !photo) {
        throw new Error(i18n.t('tasks.photoRequiredError'));
      }

      processingIds.current.add(task.id);

      const queryKey = ['tasks', new Date().toDateString()];
      qc.setQueryData<CareTask[]>(queryKey, (prev = []) =>
        prev.map((t) => (t.id === task.id ? { ...t, completedToday: true } : t)),
      );

      try {
        const result = await taskService.completeTaskWithFormData({
          careTaskId: task.id,
          virtualPlantId,
          note,
          photo,
          shareToCommunity,
          visibility,
        });

        qc.invalidateQueries({ queryKey: ['virtualPlant'] });
        qc.invalidateQueries({ queryKey: ['plantUpdates'] });
        if (result.communityPost) {
          qc.invalidateQueries({ queryKey: ['communityPosts'] });
        }

        const shareBonus: ShareBonusInfo | undefined = result.shareBonus
          ? { resourceType: result.shareBonus.resourceType as any, bonusAmount: result.shareBonus.bonusAmount }
          : undefined;

        return { response: result, shareBonus };
      } catch (err) {

        qc.setQueryData<CareTask[]>(queryKey, (prev = []) =>
          prev.map((t) => (t.id === task.id ? { ...t, completedToday: false } : t)),
        );
        throw err;
      } finally {
        processingIds.current.delete(task.id);
      }
    },
    [tasks, qc],
  );

  const pendingTasks = tasks.filter((t) => !t.completedToday);
  const completedTasks = tasks.filter((t) => t.completedToday);

  return { tasks, pendingTasks, completedTasks, isLoading, completeTask };
};
