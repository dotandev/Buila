import { useQuery } from "@tanstack/react-query";
import { useSuiClient } from "@mysten/dapp-kit";

export function useGasCoin(address?: string) {
    const client = useSuiClient();

    return useQuery({
        queryKey: ["gasCoin", address],
        queryFn: async () => {
            if (!address) throw new Error("Wallet address is required");

            const coins = await client.getCoins({
                owner: address,
                coinType: "0x2::sui::SUI", // Fetch SUI gas coins
            });
            console.log("coins", coins)

            if (!coins.data.length) throw new Error("No gas coin available");

            return coins.data[0]; // Return first available gas coin
        },
        enabled: !!address, // Only run if address is available
    });
}
