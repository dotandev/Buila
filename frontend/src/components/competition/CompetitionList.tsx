import { useInfiniteQuery } from "@tanstack/react-query";
import { CONSTANTS, QueryKey } from "@/constants";
import { Competition } from "./Competition";
import { InfiniteScrollArea } from "@/components/InfiniteScrollArea";
import { constructUrlSearchParams, getNextPageParam } from "@/utils/helpers";
import { ApiCompetitionObject, CompetitionListingQuery } from "@/types/types";
import { useState } from "react";
import { TextField } from "@radix-ui/themes";
import { useRegisterParticipantMutation } from "@/mutations/competition";


export function CompetitionList({
  params,
  enableSearch,
}: {
  params: CompetitionListingQuery;
  enableSearch?: boolean;
}) {
  const [competitionId, setCompetitionId] = useState("");

  const { data, fetchNextPage, hasNextPage, isLoading, isFetchingNextPage } =
    useInfiniteQuery({
      initialPageParam: null,
      queryKey: [QueryKey.Competition, params, competitionId],
      queryFn: async ({ pageParam }) => {
        const response = await fetch(
          CONSTANTS.apiEndpoint +
          "competitions/all" + 
          constructUrlSearchParams({
            ...params,
            ...(pageParam ? { cursor: pageParam as string } : {}),
            ...(competitionId ? { competitionId } : {}),
          })
        );
        console.log("Response:", response);
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        if (response.status === 204) {
          return { data: [], nextCursor: null };
        }
        return response.json();
      },
      select: (data) => data.pages.flatMap((page) => page.data),
      getNextPageParam,
    });

  const registerMutation = useRegisterParticipantMutation();

  const handleRegister = async () => {
    try {
      await registerMutation.mutateAsync();
      alert("Successfully registered!");
    } catch (err) {
      alert(`Registration failed: ${err}`);
    }
  };

  return (
    <div>
      {enableSearch && (
        <TextField.Root
          placeholder="Search by competition ID"
          value={competitionId}
          onChange={(e) => setCompetitionId(e.target.value)}
        />
      )}
      <InfiniteScrollArea
        loadMore={() => fetchNextPage()}
        hasNextPage={hasNextPage}
        loading={isFetchingNextPage || isLoading}
      >
        {data?.map((competition: ApiCompetitionObject) => (
          <div key={competition.id} className="border p-4 rounded-lg shadow-md">
            <Competition competition={competition} />
            <button
              onClick={() => handleRegister()}
              className="mt-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400"
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? "Registering..." : "Register"}
            </button>
          </div>
        ))}
      </InfiniteScrollArea>
      <button
        onClick={() => handleRegister()}
        className="mt-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400"
        disabled={registerMutation.isPending}
      >
        {registerMutation.isPending ? "Registering..." : "Register"}
      </button>
    </div>
  );
}
