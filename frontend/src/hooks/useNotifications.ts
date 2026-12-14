import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApp } from "../context/AppContext";

export interface AppNotification {
  id: number;
  user_id: number;
  title: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

const KEY = ["notifications"] as const;

/** GET /notifications — system notifications sent to this user by an administrator. */
export const useNotifications = () => {
  const { api, token } = useApp();
  return useQuery({
    queryKey: KEY,
    enabled: !!token,
    staleTime: 60_000,
    refetchInterval: 120_000,
    queryFn: async () => (await api.get<AppNotification[]>("/notifications")).data,
  });
};

/** PUT /notifications/{id}/read */
export const useMarkNotificationRead = () => {
  const { api } = useApp();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => (await api.put<AppNotification>(`/notifications/${id}/read`)).data,
    onSuccess: (updated) => {
      queryClient.setQueryData<AppNotification[]>(KEY, (prev) => prev?.map((n) => (n.id === updated.id ? updated : n)));
    },
  });
};
