import { useState, useCallback, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { harvestPlant, getMyFlowerGarden } from '../../../api/harvest.api';
import { FlowerGardenData, HarvestRecord } from '../types/harvest.types';

// ── useHarvest: quản lý logic thu hoạch một cây ──────────────────────────────
export function useHarvest(plantId: string | undefined) {
  const qc = useQueryClient();
  const [isHarvesting, setIsHarvesting] = useState(false);
  const [lastHarvest, setLastHarvest] = useState<HarvestRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);

  /**
   * Gọi API thu hoạch. Chỉ hợp lệ khi cây đang BLOOMING.
   * Sau khi thành công → hiển thị màn hình ăn mững 3 giây.
   */
  const harvest = useCallback(async () => {
    if (!plantId || isHarvesting) return null;
    setError(null);
    setIsHarvesting(true);
    try {
      const res = await harvestPlant(plantId);
      console.log('[useHarvest] harvest response:', JSON.stringify(res));
      setLastHarvest(res.harvest);
      setShowCelebration(true);

      // Xóa cache cây ngay lập tức → kích hoạt refetch → getVirtualPlant sẽ thấy
      // cây đang RESTING → throw NO_PLANT → home hiện màn hình chọn cây mới
      qc.removeQueries({ queryKey: ['virtualPlant'] });

      return res;
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ??
        err?.response?.data?.error ??
        err?.message ??
        'Không thể thu hoạch lúc này';
      console.error('[useHarvest] harvest error:', err?.response?.status, JSON.stringify(err?.response?.data));
      setError(msg);
      return null;
    } finally {
      setIsHarvesting(false);
    }
  }, [plantId, isHarvesting, qc]);

  const dismissCelebration = useCallback(() => setShowCelebration(false), []);

  return {
    harvest,
    isHarvesting,
    lastHarvest,
    error,
    showCelebration,
    dismissCelebration,
  };
}

// ── useFlowerGarden: lấy toàn bộ bộ sưu tập vườn hoa ────────────────────────
export function useFlowerGarden() {
  const [data, setData] = useState<FlowerGardenData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    setError(null);
    try {
      const res = await getMyFlowerGarden();
      setData(res);
    } catch {
      setError('Không thể tải vườn hoa. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    await load(true);
    setIsRefreshing(false);
  }, [load]);

  useEffect(() => { load(); }, [load]);

  return { data, isLoading, isRefreshing, error, refresh };
}
