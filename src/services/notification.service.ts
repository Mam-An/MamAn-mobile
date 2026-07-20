import axiosClient from '../api/axiosClient';
import { Notification } from '../types/notification.type';

export const notificationService = {

  getNotifications: async (): Promise<Notification[]> => {
    const res = await axiosClient.get<{ data: Notification[] }>('/notifications/my');
    return res.data.data;
  },

  markAsRead: async (id: string): Promise<void> => {
    await axiosClient.patch(`/notifications/${id}/read`);
  },

  markAllAsRead: async (): Promise<void> => {
    await axiosClient.patch('/notifications/read-all');
  },
};
