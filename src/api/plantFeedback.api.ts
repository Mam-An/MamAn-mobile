import axiosClient from './axiosClient';

export interface PlantReactionSummary {
  data: Record<string, number>;
  myReaction: string | null;
  total: number;
}

export interface PlantComment {
  id: string;
  content: string;
  createdAt: string;
  user: { id: string; name: string; avatarUrl: string | null };
}

export const plantFeedbackApi = {

  getReactions: async (plantId: string): Promise<PlantReactionSummary> => {
    const res = await axiosClient.get<PlantReactionSummary>(`/real-plants/${plantId}/reactions`);
    return res.data;
  },

  react: async (plantId: string, emoji: string) => {
    const res = await axiosClient.post(`/real-plants/${plantId}/react`, { emoji });
    return res.data;
  },

  getComments: async (plantId: string, page = 1): Promise<{ data: PlantComment[]; meta: any }> => {
    const res = await axiosClient.get(`/real-plants/${plantId}/comments`, { params: { page, limit: 20 } });
    return res.data;
  },

  addComment: async (plantId: string, content: string) => {
    const res = await axiosClient.post(`/real-plants/${plantId}/comments`, { content });
    return res.data;
  },
  deleteComment: async (plantId: string, commentId: string) => {
    const res = await axiosClient.delete(`/real-plants/${plantId}/comments/${commentId}`);
    return res.data;
  },
};
