import axiosClient from './axiosClient';
import { HarvestResponse, FlowerGardenData, HarvestRecord } from '../features/achievements/types/harvest.types';

export async function harvestPlant(plantId: string): Promise<HarvestResponse> {
  const res = await axiosClient.post<HarvestResponse>(`/virtual-plants/${plantId}/harvest`);
  return res.data;
}

export async function getMyFlowerGarden(): Promise<FlowerGardenData> {
  const res = await axiosClient.get<FlowerGardenData>('/users/me/flower-garden');
  return res.data;
}

export async function getHarvestHistory(limit = 20, offset = 0): Promise<HarvestRecord[]> {
  const res = await axiosClient.get<HarvestRecord[]>('/users/me/harvests', {
    params: { limit, offset },
  });
  return res.data;
}
