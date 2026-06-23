import axiosClient from './axiosClient';
import { HarvestResponse, FlowerGardenData, HarvestRecord } from '../features/achievements/types/harvest.types';

// ── Harvest API ───────────────────────────────────────────────────────────────

/**
 * POST /plants/:plantId/harvest
 * Gọi khi cây đang ở trạng thái BLOOMING và user bấm "Thu hoạch"
 */
export async function harvestPlant(plantId: string): Promise<HarvestResponse> {
  const res = await axiosClient.post<HarvestResponse>(`/virtual-plants/${plantId}/harvest`);
  return res.data;
}

/**
 * GET /users/me/flower-garden
 * Lấy toàn bộ dữ liệu thành tựu vườn hoa của user hiện tại
 */
export async function getMyFlowerGarden(): Promise<FlowerGardenData> {
  const res = await axiosClient.get<FlowerGardenData>('/users/me/flower-garden');
  return res.data;
}

/**
 * GET /users/me/harvests?limit=20&offset=0
 * Lịch sử thu hoạch có phân trang
 */
export async function getHarvestHistory(limit = 20, offset = 0): Promise<HarvestRecord[]> {
  const res = await axiosClient.get<HarvestRecord[]>('/users/me/harvests', {
    params: { limit, offset },
  });
  return res.data;
}
