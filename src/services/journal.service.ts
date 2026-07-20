import axiosClient from '../api/axiosClient';
import { MoodJournal, MoodType } from '../types/journal.type';

export const journalService = {

  getMyJournals: async (page = 1, limit = 20): Promise<MoodJournal[]> => {
    const response = await axiosClient.get('/mood-journals/my', {
      params: { page, limit }
    });

    return response.data?.data || response.data || [];
  },

  createJournal: async (mood: MoodType, note: string): Promise<MoodJournal> => {
    const response = await axiosClient.post('/mood-journals', {
      mood,
      note: note.trim() || undefined,
    });

    return response.data?.metadata || response.data;
  },
};
