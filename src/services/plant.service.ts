import axiosClient from '../api/axiosClient';
import { VirtualPlant, PlantUpdate, PlantResourceType } from '../types/plant.type';

export interface FlowerTypeGarden {
  id: string;
  name: string;
  address?: string | null;
}

export interface FlowerType {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  defaultDuration?: number;
  stageDurations?: Partial<Record<string, number>>;
  stageImages?: Partial<Record<string, string>>;
  availableCount: number;
  gardens: FlowerTypeGarden[];
}

const mapResources = (p: any): Record<PlantResourceType, number> => ({
  WATER:      p.waterAmount      ?? 0,
  SUNLIGHT:   p.sunlightAmount   ?? 0,
  FERTILIZER: p.fertilizerAmount ?? 0,
  AIR:        p.airAmount        ?? 0,
  LOVE:       p.loveAmount       ?? 0,
  DEW:        p.dewAmount        ?? 0,
});

const mapPlant = (raw: any): VirtualPlant => ({
  ...raw,
  waterAmount:      raw.waterAmount      ?? 0,
  sunlightAmount:   raw.sunlightAmount   ?? 0,
  fertilizerAmount: raw.fertilizerAmount ?? 0,
  airAmount:        raw.airAmount        ?? 0,
  loveAmount:       raw.loveAmount       ?? 0,
  dewAmount:        raw.dewAmount        ?? 0,
  resources: mapResources(raw),
});

export const plantService = {

  getFlowerTypes: async (): Promise<FlowerType[]> => {
    const res = await axiosClient.get<{ data: FlowerType[] }>('/flower-types');
    return res.data.data;
  },

  getZenFlowers: async (): Promise<FlowerType[]> => {
    const res = await axiosClient.get<{ data: FlowerType[] }>('/zen-flowers');
    return res.data.data;
  },

  startVirtualPlant: async (
    flowerTypeId: string,
    nickname?: string,
  ): Promise<{ plant: VirtualPlant; plantMode: 'REAL' | 'FREE' }> => {
    const res = await axiosClient.post<{ data: any; plantMode?: 'REAL' | 'FREE' }>('/virtual-plants/start', {
      flowerTypeId,
      nickname,
    });
    return {
      plant: mapPlant(res.data.data),
      plantMode: res.data.plantMode ?? 'FREE',
    };
  },

  getVirtualPlant: async (): Promise<VirtualPlant> => {
    const res = await axiosClient.get<{ data: any[] }>('/virtual-plants/my');
    const plants = res.data.data;
    if (!plants || plants.length === 0) {
      throw new Error('NO_PLANT');
    }
    const activePlant = plants.find(p => p.status !== 'RESTING');
    if (!activePlant) {
      throw new Error('NO_PLANT');
    }
    return mapPlant(activePlant);
  },

  getMyRealPlants: async (): Promise<VirtualPlant[]> => {
    const res = await axiosClient.get<{ data: any[] }>('/virtual-plants/my');
    const plants = res.data.data;
    if (!plants) return [];
    return plants.filter(p => p.realPlant).map(mapPlant);
  },


  getPlantUpdates: async (virtualPlantId: string): Promise<PlantUpdate[]> => {
    const res = await axiosClient.get<{ data: PlantUpdate[] }>(
      `/virtual-plants/${virtualPlantId}/timeline`,
    );
    return res.data.data;
  },

  carePlant: async (
    virtualPlantId: string,
    resourceType: PlantResourceType,
    amount: number = 5,
  ): Promise<{ plant: VirtualPlant; aiMessage?: string }> => {
    const res = await axiosClient.post<{ data: any; aiMessage?: string }>(
      `/virtual-plants/${virtualPlantId}/care`,
      { resourceType, amount },
    );
    return {
      plant: mapPlant(res.data.data),
      aiMessage: res.data.aiMessage,
    };
  },

  updateNickname: async (
    virtualPlantId: string,
    nickname: string,
  ): Promise<void> => {
    await axiosClient.patch(`/virtual-plants/${virtualPlantId}`, { nickname });
  },
};
