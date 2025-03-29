import { useCurrentAccount } from "@mysten/dapp-kit";
import { Button } from "@radix-ui/themes";
import { ArrowDownIcon, ArrowUpIcon, CheckCircledIcon } from "@radix-ui/react-icons";
// import { CONSTANTS, QueryKey } from "@/constants";
import { ExplorerLink } from "../ExplorerLink";
// import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { ApiCompetitionObject } from "@/types/types";
import { useGetCompetitionData } from "@/hooks/useGetCompetitionData";
import { useRegisterForCompetitionMutation, useSetWinnersMutation } from "@/mutations/competition";

/**
 * A component that displays a competition's details and allows user interactions.
 */
export function Competition({ competition }: { competition: ApiCompetitionObject }) {
  const account = useCurrentAccount();
  const [isToggled, setIsToggled] = useState(false);

  const { data: competitionData } = useGetCompetitionData(competition.competitionId);

  const registerMutation = useRegisterForCompetitionMutation();
  const setWinnersMutation = useSetWinnersMutation();

  const isOrganizer = competitionData?.organizer === account?.address;
  const isParticipant = competitionData?.participants.includes(account?.address);
  const canRegister = competitionData?.is_open && !isParticipant;
  const canSetWinners = isOrganizer && !competitionData?.is_open;

  return (
    <div className="p-4 border rounded-lg shadow-sm">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold">{competitionData?.metadata?.name || "Competition"}</h2>
        <Button
          className="cursor-pointer bg-transparent text-black"
          onClick={() => setIsToggled(!isToggled)}
        >
          Details {isToggled ? <ArrowUpIcon /> : <ArrowDownIcon />}
        </Button>
      </div>

      <p className="text-sm text-gray-600">
        Organizer: <ExplorerLink id={competitionData?.organizer} isAddress />
      </p>

      <p className="text-sm">
        Participants: {competitionData?.participants.length} / {competitionData?.max_participants}
      </p>

      <p className="text-sm">
        Prize Pool: {competitionData?.prize_pool} SUI
      </p>

      {isToggled && (
        <div className="mt-4 border-t pt-3">
          <h3 className="text-md font-semibold">Prizes</h3>
          <ul className="list-disc pl-5">
            {competitionData?.prize_distribution.map((amount: any, index: any) => (
              <li key={index}>
                {index + 1} Place: {amount} SUI
              </li>
            ))}
          </ul>

          <h3 className="text-md font-semibold mt-3">Participants</h3>
          <ul className="list-disc pl-5">
            {competitionData?.participants.map((address: any, index: any) => (
              <li key={index}>
                <ExplorerLink id={address} isAddress />
              </li>
            ))}
          </ul>

          {competitionData?.winners.length > 0 && (
            <>
              <h3 className="text-md font-semibold mt-3">Winners</h3>
              <ul className="list-disc pl-5 text-green-600">
                {competitionData?.winners.map((winner: any, index: any) => (
                  <li key={index}>
                    {index + 1} Place: <ExplorerLink id={winner} isAddress />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      <div className="flex gap-3 mt-4">
        {canRegister && (
          <Button
            color="blue"
            disabled={registerMutation.isPending}
            onClick={() => registerMutation.mutate({ competitionId: competition.competitionId })}
          >
            Register
          </Button>
        )}

        {canSetWinners && (
          <Button
            color="green"
            disabled={setWinnersMutation.isPending}
            onClick={() =>
              setWinnersMutation.mutate({ competitionId: competition.competitionId, winners: [] })
            }
          >
            <CheckCircledIcon />
            Set Winners
          </Button>
        )}
      </div>
    </div>
  );
}
