import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApp } from "../context/AppContext";
import type { MoodLog } from "../lib/mood";

export const moodKeys = {
  all: ["mood"] as const,
  history: ["mood", "history"] as const,
};

/** Full mood history for the signed-in user (GET /mood/history, newest first). */
export const useMoodHistory = () => {
  const { api, token } = useApp();
  return useQuery({
    queryKey: moodKeys.history,
    enabled: !!token,
    staleTime: 60_000,
    queryFn: async () => {
      const res = await api.get<MoodLog[]>("/mood/history");
      return res.data;
    },
  });
};

/** Log a new mood entry (POST /mood) and refresh every mood view. */
export const useLogMood = () => {
  const { api } = useApp();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { mood_score: number; notes?: string }) => {
      const res = await api.post<MoodLog>("/mood", payload);
      return res.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: moodKeys.all }),
  });
};
