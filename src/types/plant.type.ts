export type PlantStatus = "SEED" | "SPROUT" | "GROWING" | "BUDDING" | "BLOOMING" | "RESTING";

export type PlantResourceType = "WATER" | "SUNLIGHT" | "FERTILIZER" | "AIR" | "LOVE" | "DEW";

export interface VirtualPlant {
  id: string;
  nickname?: string;
  status: PlantStatus;
  growthPoint: number;
  streakCount: number;
  createdAt: string;
  lastCaredAt?: string;

  waterAmount: number;
  sunlightAmount: number;
  fertilizerAmount: number;
  airAmount: number;
  loveAmount: number;
  dewAmount: number;

  resources: Record<PlantResourceType, number>;

  flowerType: {
    id: string;
    name: string;
    imageUrl?: string;
    stageImages?: Partial<Record<PlantStatus, string>>;
    stageDurations?: Partial<Record<PlantStatus, number>>;
  };
  realPlant?: {
    id: string;
    code: string;
    status: PlantStatus;
  };
}

export interface PlantUpdate {
  id: string;
  imageUrl: string;
  status: PlantStatus;
  note?: string;
  healthNote?: string;
  createdAt: string;
}
