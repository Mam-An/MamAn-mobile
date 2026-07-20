import axiosClient from '../api/axiosClient';
import { tokenStorage } from '../storage/tokenStorage';
import type { User } from '../types/auth.type';

interface LoginResponse {
  message: string;
  accessToken: string;
  refreshToken: string;
  user: User;
}

interface MeResponse {
  user: User;
}

interface RegisterResponse {
  message: string;
  user: User;
}

export const authService = {

  login: async (email: string, password: string): Promise<User> => {
    const res = await axiosClient.post<LoginResponse>('/auth/login', { email, password });
    const { accessToken, refreshToken, user } = res.data;
    if (!accessToken) throw new Error('No access token in login response');

    await tokenStorage.saveTokens(accessToken, refreshToken ?? '');
    return user;
  },

  register: async (email: string, password: string, fullName: string): Promise<void> => {
    await axiosClient.post<RegisterResponse>('/auth/register', {
      email,
      password,
      fullName,
    });

  },

  restoreSession: async (): Promise<User | null> => {
    const token = await tokenStorage.getAccessToken();
    if (!token) return null;
    try {
      const res = await axiosClient.get<MeResponse>('/auth/me');
      return res.data.user;
    } catch {
      await tokenStorage.clearAll();
      return null;
    }
  },

  logout: async (): Promise<void> => {
    try {
      const refreshToken = await tokenStorage.getRefreshToken();

      await axiosClient.post('/auth/logout', refreshToken ? { refreshToken } : {});
    } finally {
      await tokenStorage.clearAll();
    }
  },
};
