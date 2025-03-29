import { CONSTANTS, QueryKey } from "@/constants";
// import { useGasCoin } from "@/hooks/useGetGasCoin";
import { useTransactionExecution } from "@/hooks/useTransactionExecution";
import { ApiCompetitionObject } from "@/types/types";
import { useCurrentAccount } from "@mysten/dapp-kit";
// import { CoinStruct, SuiObjectData } from "@mysten/sui/client";
import { Transaction } from "@mysten/sui/transactions";
import { useMutation, useQueryClient } from "@tanstack/react-query";

/**
 * Builds and executes the PTB to create a Competition.
 */



export function useCreateCompetitionMutation() {
    const currentAccount = useCurrentAccount();
    const executeTransaction = useTransactionExecution();
    console.log("address", currentAccount?.address)
    // const { data: gasCoin } = useGasCoin(currentAccount?.address);

    // console.log("gascoin", gasCoin)

    // if (!gasCoin || !gasCoin.coinObjectId || !gasCoin.version || !gasCoin.digest) {
    //     throw new Error("Invalid gas coin data");
    // }

    // let theGasCoin = {
    //     objectId: gasCoin?.coinObjectId,
    //     balance: gasCoin?.balance as string,
    //     version: gasCoin?.version || 0,  
    //     digest: gasCoin?.digest || "",  
    // };
    

    return useMutation({
        mutationFn: async ({
            metadata,
            // maxParticipants,
            // prizeDistribution,
        }: {
            metadata: Uint8Array;
            maxParticipants: number;
            prizeDistribution: number[];
        }) => {
            if (!currentAccount?.address)
                throw new Error("You need to connect your wallet!");

            const txb = new Transaction();
            txb.setGasBudget(8_000_000);

            // txb.setGasPayment([theGasCoin]);
            
            txb.moveCall({
                target: `${CONSTANTS.competitionContract.packageId}::competitions::create_competition`,
                arguments: [
                    txb.pure.vector('u8', metadata), // Fix: Added "u8" as the type
                    // txb.pure(metadata),
                    txb.pure.u64(100),
                    // txb.pure.u64(maxParticipants),
                    txb.pure.vector("u64", [50,30,20]), // Fix: Added "u64" as the type
                    // txb.pure.vector("u64", prizeDistribution.map(Number)), // Fix: Added "u64" as the type
                ],
            });

            return executeTransaction(txb);
        },
    });
}


/**
 * Builds and executes the PTB to register a participant.
 */
// export function useRegisterParticipantMutation() {
//     const currentAccount = useCurrentAccount();
//     const executeTransaction = useTransactionExecution();

//     return useMutation({
//         mutationFn: async ({ competition }: { competition: ApiCompetitionObject }) => {
//             if (!currentAccount?.address)
//                 throw new Error("You need to connect your wallet!");

//             const txb = new Transaction();
//             txb.moveCall({
//                 target: `${CONSTANTS.competitionContract.packageId}::competitions::register`,
//                 arguments: [txb.object(competition.id)],
//             });

//             return executeTransaction(txb);
//         },
//     });
// }

// export function useRegisterParticipantMutation() {
//     const currentAccount = useCurrentAccount();
//     const executeTransaction = useTransactionExecution();

//     return useMutation({
//         mutationFn: async () => {
//             if (!currentAccount?.address)
//                 throw new Error("You need to connect your wallet!");

//             const txb = new Transaction();
//             txb.moveCall({
//                 target: `${CONSTANTS.competitionContract.packageId}::competitions::register`,
//                 arguments: [
//                     txb.object("0xd0a0a336f7b0cd305c85b6a011a983604747841e7936ddba6aaec47f4b64a2ac"), // Hardcoded competition ID
//                 ],
//             });

//             return executeTransaction(txb);
//         },
//     });
// }

export function useRegisterParticipantMutation() {
    const currentAccount = useCurrentAccount();
    const executeTransaction = useTransactionExecution();

    return useMutation({
        mutationFn: async () => {
            if (!currentAccount?.address)
                throw new Error("You need to connect your wallet!");

            const txb = new Transaction();
            txb.moveCall({
                target: `${CONSTANTS.competitionContract.packageId}::competitions::register`,
                arguments: [
                    txb.objectRef({
                        objectId: "0xd0a0a336f7b0cd305c85b6a011a983604747841e7936ddba6aaec47f4b64a2ac",
                        version: 1,
                        digest: "AgLH6b83Dg2FUUQHd1DTPfiYS6iWzN798Ai34aQ6UNT8",
                    }), // Passing mutable reference
                    // txb.pure('address', address)
                ],
            });

            return executeTransaction(txb);
        },
        onSuccess: (data) => {
            console.log("Successfully registered:", data);
        },
        onError: (error) => {
            console.error("Registration failed:", error);
        },
    });
}



/**
 * Builds and executes the PTB to cancel a Competition.
 */
export function useCancelCompetitionMutation() {
    const currentAccount = useCurrentAccount();
    const executeTransaction = useTransactionExecution();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ competition }: { competition: ApiCompetitionObject }) => {
            if (!currentAccount?.address)
                throw new Error("You need to connect your wallet!");

            const txb = new Transaction();
            txb.moveCall({
                target: `${CONSTANTS.competitionContract.packageId}::competitions::cancel_competition`,
                arguments: [txb.object(competition.id)],
            });

            return executeTransaction(txb);
        },

        onSuccess: () => {
            setTimeout(() => {
                queryClient.invalidateQueries({ queryKey: [QueryKey.Competition] });
            }, 1_000);
        },
    });
}


export function useRegisterForCompetitionMutation() {
  return useMutation({
    mutationFn: async ({ competitionId }: { competitionId: string }) => {
      const res = await fetch(`${CONSTANTS.apiEndpoint}competition/register`, {
        method: "POST",
        body: JSON.stringify({ competitionId }),
        headers: { "Content-Type": "application/json" },
      });
      return res.json();
    },
  });
}

export function useSetWinnersMutation() {
  return useMutation({
    mutationFn: async ({ competitionId, winners }: { competitionId: string; winners: string[] }) => {
      const res = await fetch(`${CONSTANTS.apiEndpoint}competition/set-winners`, {
        method: "POST",
        body: JSON.stringify({ competitionId, winners }),
        headers: { "Content-Type": "application/json" },
      });
      return res.json();
    },
  });
}



/**
 * Builds and executes the PTB to declare winners of a Competition.
 */

// export function useDeclareWinnersMutation() {
//     const currentAccount = useCurrentAccount();
//     const client = useSuiClient();
//     const executeTransaction = useTransactionExecution();
//     const queryClient = useQueryClient();

//     return useMutation({
//         mutationFn: async ({
//             competition,
//             winners,
//         }: {
//             competition: ApiCompetitionObject;
//             winners: string[]; // List of winner addresses
//         }) => {
//             if (!currentAccount?.address)
//                 throw new Error("You need to connect your wallet!");

//             const txb = new Transaction();

//             txb.moveCall({
//                 target: `${CONSTANTS.competitionContract.packageId}::competitions::declare_winners`,
//                 arguments: [
//                     txb.object(competition.objectId),
//                     txb.pure.vector("address", winners);

//             return executeTransaction(txb);
//         },

//         onSuccess: () => {
//             setTimeout(() => {
//                 queryClient.invalidateQueries({ queryKey: [QueryKey.Competition] });
//             }, 1_000);
//         },
//     });
// }




// import { CONSTANTS, QueryKey } from "@/constants";
// import { useTransactionExecution } from "@/hooks/useTransactionExecution";
// import { ApiCompetitionObject, ApiLockedObject } from "@/types/types";
// import { useCurrentAccount, useSuiClient } from "@mysten/dapp-kit";
// import { SuiObjectData } from "@mysten/sui/client";
// import { Transaction } from "@mysten/sui/transactions";
// import { useMutation, useQueryClient } from "@tanstack/react-query";

// /**
//  * Builds and executes the PTB to create an Competition.
//  */
// export function useCreateCompetitionMutation() {
//   const currentAccount = useCurrentAccount();
//   const executeTransaction = useTransactionExecution();

//   return useMutation({
//     mutationFn: async ({
//       object,
//       locked,
//     }: {
//       object: SuiObjectData;
//       locked: ApiLockedObject;
//     }) => {
//       if (!currentAccount?.address)
//         throw new Error("You need to connect your wallet!");

//       const txb = new Transaction();
//       txb.moveCall({
//         target: `${CONSTANTS.competitionContract.packageId}::competitions::create_competition`,
//         arguments: [
//           txb.object(object.objectId!),
//           txb.pure.id(locked.keyId),
//           txb.pure.address(locked.creator!),
//         ],
//         typeArguments: [object.type!],
//       });

//       return executeTransaction(txb);
//     },
//   });
// }

// /**
//  * Builds and executes the PTB to cancel an Competition.
//  */
// export function useCancelCompetitionMutation() {
//   const currentAccount = useCurrentAccount();
//   const executeTransaction = useTransactionExecution();
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: async ({
//       competition,
//       suiObject,
//     }: {
//       competition: ApiCompetitionObject;
//       suiObject: SuiObjectData;
//     }) => {
//       if (!currentAccount?.address)
//         throw new Error("You need to connect your wallet!");
//       const txb = new Transaction();

//       const item = txb.moveCall({
//         target: `${CONSTANTS.competitionContract.packageId}::shared::return_to_sender`,
//         arguments: [txb.object(competition.objectId)],
//         typeArguments: [suiObject?.type!],
//       });

//       txb.transferObjects([item], txb.pure.address(currentAccount?.address!));

//       return executeTransaction(txb);
//     },

//     onSuccess: () => {
//       setTimeout(() => {
//         queryClient.invalidateQueries({ queryKey: [QueryKey.Competition] });
//       }, 1_000);
//     },
//   });
// }

// /**
//  * Builds and executes the PTB to accept an Competition.
//  */
// export function useAcceptCompetitionMutation() {
//   const currentAccount = useCurrentAccount();
//   const client = useSuiClient();
//   const executeTransaction = useTransactionExecution();
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: async ({
//       competition,
//       locked,
//     }: {
//       competition: ApiCompetitionObject;
//       locked: ApiLockedObject;
//     }) => {
//       if (!currentAccount?.address)
//         throw new Error("You need to connect your wallet!");
//       const txb = new Transaction();

//       const competitionObject = await client.multiGetObjects({
//         ids: [competition.itemId, locked.itemId],
//         options: {
//           showType: true,
//         },
//       });

//       const competitionType = competitionObject.find(
//         (x) => x.data?.objectId === competition.itemId,
//       )?.data?.type;

//       const lockedType = competitionObject.find(
//         (x) => x.data?.objectId === locked.itemId,
//       )?.data?.type;

//       if (!competitionType || !lockedType) {
//         throw new Error("Failed to fetch types.");
//       }

//       const item = txb.moveCall({
//         target: `${CONSTANTS.competitionContract.packageId}::shared::swap`,
//         arguments: [
//           txb.object(competition.objectId),
//           txb.object(competition.keyId),
//           txb.object(locked.objectId),
//         ],
//         typeArguments: [competitionType, lockedType],
//       });

//       txb.transferObjects([item], txb.pure.address(currentAccount.address));

//       return executeTransaction(txb);
//     },

//     onSuccess: () => {
//       setTimeout(() => {
//         queryClient.invalidateQueries({ queryKey: [QueryKey.Competition] });
//       }, 1_000);
//     },
//   });
// }
