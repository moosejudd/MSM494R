import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertScoreInput, type ScoreResponse } from "@shared/routes";

export function useScores() {
  return useQuery({
    queryKey: [api.scores.list.path],
    queryFn: async () => {
      const res = await fetch(api.scores.list.path);
      if (!res.ok) throw new Error("Failed to fetch leaderboard");
      const data = await res.json();
      // Using z.array(z.custom<...>) in schema, need to validate manually if strict
      // For now, trusting the backend type or simple validation
      return api.scores.list.responses[200].parse(data);
    },
  });
}

export function useSubmitScore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (scoreData: InsertScoreInput) => {
      const validated = api.scores.create.input.parse(scoreData);
      const res = await fetch(api.scores.create.path, {
        method: api.scores.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });
      
      if (!res.ok) {
        if (res.status === 400) {
           const err = api.scores.create.responses[400].parse(await res.json());
           throw new Error(err.message);
        }
        throw new Error("Failed to submit score");
      }
      
      return api.scores.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.scores.list.path] });
    },
  });
}
