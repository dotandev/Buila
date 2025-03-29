import { useQuery } from "@tanstack/react-query";
import { CONSTANTS, QueryKey } from "@/constants";

export function useGetCompetitionData(competitionId: string) {
  return useQuery({
    queryKey: [QueryKey.Competition, competitionId],
    queryFn: async () => {
      const res = await fetch(`${CONSTANTS.apiEndpoint}competition/${competitionId}`);
      return res.json();
    },
  });
}
