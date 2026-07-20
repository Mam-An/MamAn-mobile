export type HarvestStatus = 'PENDING' | 'HARVESTED';

export interface HarvestRecord {
  id: string;
  plantId: string;
  flowerTypeId: string;
  flowerName: string;
  flowerImageUrl?: string;
  harvestedAt: string;
  nickname?: string;
  growthDays: number;
}

export interface FlowerSpecies {
  flowerTypeId: string;
  flowerName: string;
  flowerImageUrl?: string;
  harvestCount: number;
  firstHarvestedAt: string;
  latestHarvestedAt: string;
}

export interface FlowerGardenData {
  totalHarvested: number;
  uniqueSpeciesCount: number;
  species: FlowerSpecies[];
  recentHarvests: HarvestRecord[];
}

export interface HarvestRequest {
  plantId: string;
}

export interface HarvestResponse {
  success: boolean;
  harvest: HarvestRecord;
  message: string;
}
