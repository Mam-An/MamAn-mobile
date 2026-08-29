import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { companionService, type CompanionMode, type CompanionMessage, type CompanionMessagePayload } from '../services/companion.service';
import {
  connectCompanionSocket,
  joinCompanionRoom,
  leaveCompanionRoom,
  disconnectCompanionSocket,
  type CompanionMatchedPayload,
  type CompanionEndedPayload,
} from '../services/companionSocket.service';

// ── Query Keys ────────────────────────────────────────────────────

export const COMPANION_KEYS = {
  myCompanionship: ['companion', 'my'] as const,
  myRequest: ['companion', 'my-request'] as const,
  requests: (mode?: CompanionMode) => ['companion', 'requests', mode] as const,
  messages: ['companion', 'messages'] as const,
};

// ── Hooks ─────────────────────────────────────────────────────────

/** Xem companionship hiện tại */
export const useMyCompanionship = () => {
  return useQuery({
    queryKey: COMPANION_KEYS.myCompanionship,
    queryFn: () => companionService.getMyCompanionship(),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
};

/** Xem request đang PENDING của mình */
export const useMyRequest = () => {
  return useQuery({
    queryKey: COMPANION_KEYS.myRequest,
    queryFn: () => companionService.getMyRequest(),
    staleTime: 30_000,
  });
};

/** Duyệt danh sách người đang chờ ghép */
export const useCompanionRequests = (mode?: CompanionMode) => {
  return useQuery({
    queryKey: COMPANION_KEYS.requests(mode),
    queryFn: () => companionService.listRequests({ mode, limit: 30 }),
    staleTime: 20_000,
    refetchInterval: 30_000,
  });
};

/** Tạo yêu cầu tìm bạn */
export const useCreateRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { mode: CompanionMode; moodNote?: string; realPlantId?: string }) =>
      companionService.createRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: COMPANION_KEYS.myRequest });
      queryClient.invalidateQueries({ queryKey: COMPANION_KEYS.myCompanionship });
    },
  });
};

/** Huỷ yêu cầu */
export const useCancelRequest = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => companionService.cancelRequest(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COMPANION_KEYS.myRequest });
    },
  });
};

/** Chấp nhận ghép nối với người cụ thể */
export const useMatchRequest = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (requestId: string) => companionService.matchRequest(requestId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COMPANION_KEYS.myCompanionship });
      qc.invalidateQueries({ queryKey: COMPANION_KEYS.myRequest });
      qc.invalidateQueries({ queryKey: ['companion', 'requests'] });
    },
  });
};

/** Kết thúc companionship */
export const useEndCompanionship = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reason?: string) => companionService.endCompanionship(reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COMPANION_KEYS.myCompanionship });
    },
  });
};

/** Gửi tin nhắn (REST) */
export const useSendMessage = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (content: string) => companionService.sendMessage(content),
    onSuccess: (data) => {
      // Optimistically add message to cache
      qc.setQueryData<CompanionMessage[]>(COMPANION_KEYS.messages, (old) => {
        if (!old) return [data.data];
        return [...old, data.data];
      });
    },
  });
};

/** Đánh dấu đã đọc */
export const useMarkRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => companionService.markMessagesRead(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COMPANION_KEYS.myCompanionship });
    },
  });
};

// ── Real-time chat hook ───────────────────────────────────────────

interface UseCompanionChatOptions {
  companionshipId: string | null;
  onMatched?: (payload: CompanionMatchedPayload) => void;
  onEnded?: (payload: CompanionEndedPayload) => void;
}

/**
 * Hook kết hợp REST (history) + Socket.IO (real-time) cho chat
 */
export const useCompanionChat = ({
  companionshipId,
  onMatched,
  onEnded,
}: UseCompanionChatOptions) => {
  const qc = useQueryClient();
  const [messages, setMessages] = useState<CompanionMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const mountedRef = useRef(true);

  // Load message history
  const loadHistory = useCallback(async () => {
    if (!companionshipId) return;
    setIsLoadingHistory(true);
    try {
      const res = await companionService.getMessages({ limit: 50 });
      if (mountedRef.current) {
        setMessages(res.data);
      }
    } catch (err) {
      console.error('[CompanionChat] Failed to load history:', err);
    } finally {
      if (mountedRef.current) setIsLoadingHistory(false);
    }
  }, [companionshipId]);

  // Connect Socket.IO when we have a companionshipId
  useEffect(() => {
    if (!companionshipId) return;
    mountedRef.current = true;

    const connect = async () => {
      try {
        await connectCompanionSocket({
          onMessage: (msg: CompanionMessagePayload) => {
            if (!mountedRef.current) return;
            // Convert payload to CompanionMessage format
            const newMsg: CompanionMessage = {
              id: msg.id,
              companionshipId: msg.companionshipId,
              senderId: msg.senderId,
              sender: {
                id: msg.senderId,
                fullName: msg.senderName,
                avatarUrl: msg.senderAvatar,
              },
              content: msg.content,
              isRead: msg.isRead,
              createdAt: msg.createdAt,
            };
            setMessages((prev) => {
              // Avoid duplicates
              if (prev.some((m) => m.id === newMsg.id)) return prev;
              return [...prev, newMsg];
            });
          },
          onMatched: (payload) => {
            qc.invalidateQueries({ queryKey: COMPANION_KEYS.myCompanionship });
            onMatched?.(payload);
          },
          onEnded: (payload) => {
            qc.invalidateQueries({ queryKey: COMPANION_KEYS.myCompanionship });
            onEnded?.(payload);
          },
          onRead: () => {
            // Mark local messages as read
            setMessages((prev) =>
              prev.map((m) => ({ ...m, isRead: true }))
            );
          },
        });

        joinCompanionRoom(companionshipId);
        if (mountedRef.current) setIsConnected(true);

        // Load history after connecting
        await loadHistory();
      } catch (err) {
        console.error('[CompanionChat] Socket connect failed:', err);
      }
    };

    connect();

    return () => {
      mountedRef.current = false;
      if (companionshipId) leaveCompanionRoom(companionshipId);
      disconnectCompanionSocket();
      setIsConnected(false);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companionshipId]);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || !companionshipId) return;
    try {
      // REST call — socket.io will broadcast to both users
      await companionService.sendMessage(content.trim());
    } catch (err) {
      console.error('[CompanionChat] Send failed:', err);
      throw err;
    }
  }, [companionshipId]);

  const markRead = useCallback(async () => {
    try {
      await companionService.markMessagesRead();
      setMessages((prev) => prev.map((m) => ({ ...m, isRead: true })));
      qc.invalidateQueries({ queryKey: COMPANION_KEYS.myCompanionship });
    } catch (err) {
      console.error('[CompanionChat] Mark read failed:', err);
    }
  }, [qc]);

  return {
    messages,
    isConnected,
    isLoadingHistory,
    sendMessage,
    markRead,
    refreshHistory: loadHistory,
  };
};
