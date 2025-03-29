import { useCurrentAccount, useSuiClientQuery } from "@mysten/dapp-kit";
import { SuiObjectDisplay } from "@/components/SuiObjectDisplay";
import { Button } from "@radix-ui/themes";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CheckCircledIcon,
  Cross1Icon,
} from "@radix-ui/react-icons";
import { CONSTANTS, QueryKey } from "@/constants";
import { ExplorerLink } from "../ExplorerLink";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ApiCompetitionObject } from "@/types/types";
import { useGetLockedObject } from "@/hooks/useGetLockedObject";
import { useCreateCompetitionMutation } from "@/mutations/competition";

export function CreateCompetition({ competition }: { competition: ApiCompetitionObject }) {
  const account = useCurrentAccount();
  const [isExpanded, setIsExpanded] = useState(false);

  const suiObject = useSuiClientQuery("getObject", {
    id: competition?.competitionId,
    options: { showDisplay: true, showType: true },
  });

  const lockedData = useQuery({
    queryKey: [QueryKey.Locked, competition.competitionId],
    queryFn: async () => {
      const res = await fetch(`${CONSTANTS.apiEndpoint}locked?keyId=${competition.competitionId}`);
      return res.json();
    },
    select: (data) => data.data[0],
    enabled: competition.isOpen,
  });

  const { data: suiLockedObject } = useGetLockedObject({
    lockedId: lockedData.data?.objectId,
  });

  const createCompetitionMutation = useCreateCompetitionMutation();

  const handleCreateCompetition = async () => {
    try {
      await createCompetitionMutation.mutateAsync({
        metadata: new Uint8Array(), 
        maxParticipants: 100, 
        prizeDistribution: [50, 30, 20],
      });
    } catch (error) {
      console.error("Error creating competition:", error);
    }
  };

  const getLabel = () => {
    if (!competition.isOpen) return "Closed";
    if (competition.organizer === account?.address) return "You organized this";
    if (competition.participants.includes(account?.address!)) return "You joined";
    return "Open Competition";
  };

  const getLabelClasses = () => {
    if (!competition.isOpen) return "text-red-500";
    if (competition.organizer === account?.address)
      return "bg-blue-50 rounded px-3 py-1 text-sm text-blue-500";
    if (competition.participants.includes(account?.address!))
      return "bg-green-50 rounded px-3 py-1 text-sm text-green-700";
    return "text-gray-500";
  };

  return (
    <SuiObjectDisplay
      object={suiObject.data?.data!}
      label={getLabel()}
      labelClasses={getLabelClasses()}
    >
      <div className="p-4 flex flex-wrap gap-3 transition-all duration-300">
        <p className="text-sm flex items-center gap-2">
          <ExplorerLink id={competition.competitionId} isAddress={false} />
        </p>
        <Button
          className="ml-auto bg-transparent text-black"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          Details {isExpanded ? <ArrowUpIcon /> : <ArrowDownIcon />}
        </Button>

        {isExpanded && lockedData.data && (
          <div className="w-full min-w-[340px] transition-opacity duration-500 ease-in-out opacity-100">
            {suiLockedObject?.data && (
              <div className="flex items-center gap-2">
                <p className="text-xs">Locked by:</p>
                {/* <ExplorerLink id={suiLockedObject.data?.creator!} isAddress /> */}
              </div>
            )}

            {!lockedData.data.deleted && competition.participants.includes(account?.address!) && (
              <div className="text-right mt-5">
                <p className="text-xs pb-3">
                  You are a participant. The prize pool is <b>{competition.prizePool}</b>.
                </p>
                <Button className="cursor-pointer">
                  <CheckCircledIcon /> View Competition
                </Button>
              </div>
            )}

            {lockedData.data.deleted && !competition.isOpen && (
              <p className="text-red-500 text-sm py-2 flex items-center gap-3">
                <Cross1Icon />
                Competition data is unavailable.
              </p>
            )}
          </div>
        )}
      </div>

      {competition.organizer === account?.address && (
        <div className="mt-4">
          <Button
            className="bg-blue-500 text-white px-4 py-2 rounded-md"
            onClick={handleCreateCompetition}
            disabled={createCompetitionMutation.isPending}
          >
            {createCompetitionMutation.isPending ? "Creating..." : "Create Competition"}
          </Button>

          {createCompetitionMutation.isError && (
            <p className="text-red-500 mt-2">Error creating competition!</p>
          )}

          {createCompetitionMutation.isSuccess && (
            <p className="text-green-500 mt-2">Competition created successfully!</p>
          )}
        </div>
      )}
    </SuiObjectDisplay>
  );
}
