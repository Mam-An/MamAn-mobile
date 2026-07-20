import axiosClient from './axiosClient';

export interface CalmMusicTrack {
  id: string;
  titleVi: string;
  hasLyrics: boolean;
  category: string;
  publicUrl: string;
  storagePath: string;
  originalName?: string;
  isFree: boolean;
  pointCost: number;
  isUnlocked: boolean;
  createdAt: string;
}

export interface UserPointsInfo {
  totalPoints: number;
  spentPoints: number;
  availablePoints: number;
  unlockedCount: number;
  maxRedeemSongs: number;
  currentPlan: { name: string; code: string; maxRedeemSongs: number } | null;
  recentUnlocks: Array<{
    id: string;
    pointsSpent: number;
    unlockedAt: string;
    track: { id: string; titleVi: string; category: string };
  }>;
}

export async function fetchCalmMusicTracks(params?: {
  category?: string;
  hasLyrics?: boolean;
}): Promise<CalmMusicTrack[]> {
  const { data } = await axiosClient.get<{ data: CalmMusicTrack[]; total: number }>(
    '/calm-music',
    { params }
  );
  return data.data ?? [];
}

export async function fetchMyPoints(): Promise<UserPointsInfo> {
  const { data } = await axiosClient.get<{ data: UserPointsInfo }>('/points/me');
  return data.data;
}

export async function unlockTrack(trackId: string): Promise<{
  remainingPoints: number;
}> {
  const { data } = await axiosClient.post(`/points/unlock/${trackId}`);
  return data.data;
}
