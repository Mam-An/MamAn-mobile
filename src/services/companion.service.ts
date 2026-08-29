import axiosClient from '../api/axiosClient';

// ── Types ─────────────────────────────────────────────────────────

export type CompanionMode = 'SPONSOR_GROWER' | 'GROWER_GROWER' | 'OPEN';
export type CompanionRequestStatus = 'PENDING' | 'MATCHED' | 'CANCELLED';
export type CompanionshipStatus = 'ACTIVE' | 'ENDED';

export interface CompanionUser {
  id: string;
  fullName: string | null;
  avatarUrl: string | null;
}

export interface CompanionRequest {
  id: string;
  userId: string;
  user: CompanionUser;
  mode: CompanionMode;
  moodNote: string | null;
  status: CompanionRequestStatus;
  companionshipId: string | null;
  realPlant?: CompanionSharedPlant | null;
  createdAt: string;
  updatedAt: string;
}

export interface CompanionSharedPlant {
  id: string;
  code: string;
  status: string;
  flowerType: { id: string; name: string; imageUrl: string | null };
  garden: { id: string; name: string };
}

export interface Companionship {
  id: string;
  user1: CompanionUser;
  user2: CompanionUser;
  mode: CompanionMode;
  status: CompanionshipStatus;
  realPlant: CompanionSharedPlant | null;
  startedAt: string;
  endedAt: string | null;
  endReason: string | null;
  unreadCount?: number;
}

export interface CompanionMessage {
  id: string;
  companionshipId: string;
  senderId: string;
  sender: CompanionUser;
  content: string;
  isRead: boolean;
  createdAt: string;
}

export interface CompanionMessagePayload {
  id: string;
  companionshipId: string;
  senderId: string;
  senderName: string | null;
  senderAvatar: string | null;
  content: string;
  isRead: boolean;
  createdAt: string;
}

// ── Service ───────────────────────────────────────────────────────

export const companionService = {

  createRequest: async (data: { mode: CompanionMode; moodNote?: string; realPlantId?: string }) => {
    const res = await axiosClient.post<{ message: string; data: CompanionRequest }>(
      '/companion/request', data,
    );
    return res.data;
  },

  listRequests: async (params?: { mode?: CompanionMode; page?: number; limit?: number }) => {
    const res = await axiosClient.get<{ data: CompanionRequest[]; pagination: any }>(
      '/companion/requests', { params },
    );
    return res.data;
  },

  cancelRequest: async () => {
    const res = await axiosClient.delete<{ message: string }>('/companion/request');
    return res.data;
  },

  matchRequest: async (requestId: string) => {
    const res = await axiosClient.post<{ message: string; data: Companionship }>(
      `/companion/match/${requestId}`,
    );
    return res.data;
  },

  getMyCompanionship: async () => {
    const res = await axiosClient.get<{ data: Companionship | null; message?: string }>(
      '/companion/my',
    );
    return res.data;
  },

  getMyRequest: async () => {
    const res = await axiosClient.get<{ data: CompanionRequest | null }>('/companion/my/request');
    return res.data;
  },

  endCompanionship: async (reason?: string) => {
    const res = await axiosClient.delete<{ message: string }>('/companion/my', {
      data: { reason },
    });
    return res.data;
  },

  sharePlant: async (realPlantId: string | null) => {
    const res = await axiosClient.patch<{ message: string; data: Companionship }>(
      '/companion/my/share-plant', { realPlantId },
    );
    return res.data;
  },

  getMessages: async (params?: { page?: number; limit?: number }) => {
    const res = await axiosClient.get<{ data: CompanionMessage[]; pagination: any }>(
      '/companion/messages', { params },
    );
    return res.data;
  },

  sendMessage: async (content: string) => {
    const res = await axiosClient.post<{ data: CompanionMessage }>(
      '/companion/messages', { content },
    );
    return res.data;
  },

  markMessagesRead: async () => {
    const res = await axiosClient.patch<{ message: string }>('/companion/messages/read');
    return res.data;
  },
};
