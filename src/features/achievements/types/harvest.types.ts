// ── Trạng thái thu hoạch của một cây hoa ─────────────────────────────────────
export type HarvestStatus = 'PENDING' | 'HARVESTED';

// ── Một bản ghi thu hoạch (server trả về) ────────────────────────────────────
export interface HarvestRecord {
  id: string;
  plantId: string;           // ID của VirtualPlant
  flowerTypeId: string;
  flowerName: string;
  flowerImageUrl?: string;   // Ảnh đại diện loại hoa
  harvestedAt: string;       // ISO date — khi user bấm thu hoạch
  nickname?: string;         // Tên thân mật của cây
  growthDays: number;        // Số ngày từ khi trồng đến khi thu hoạch
}

// ── Thành tựu vườn hoa — gom theo loài hoa ────────────────────────────────────
export interface FlowerSpecies {
  flowerTypeId: string;
  flowerName: string;
  flowerImageUrl?: string;
  harvestCount: number;      // Đã thu hoạch bao nhiêu lần loài này
  firstHarvestedAt: string;  // Lần đầu tiên thu hoạch
  latestHarvestedAt: string; // Lần gần nhất
}

// ── Dữ liệu trả về cho màn hình Vườn Hoa ─────────────────────────────────────
export interface FlowerGardenData {
  totalHarvested: number;          // Tổng số lần thu hoạch
  uniqueSpeciesCount: number;      // Số loài hoa khác nhau đã trồng
  species: FlowerSpecies[];        // Danh sách loài
  recentHarvests: HarvestRecord[]; // 10 lần thu hoạch gần nhất
}

// ── Request body để gọi API thu hoạch ────────────────────────────────────────
export interface HarvestRequest {
  plantId: string;
}

// ── Response từ API thu hoạch ─────────────────────────────────────────────────
export interface HarvestResponse {
  success: boolean;
  harvest: HarvestRecord;
  message: string; // "🌸 Thu hoạch thành công!"
}
