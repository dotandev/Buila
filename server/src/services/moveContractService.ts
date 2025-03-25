import { PaginatedObjectsResponse, SuiClient } from '@mysten/sui/client';
import { Signer } from '@mysten/sui/dist/cjs/cryptography';
import { Transaction } from '@mysten/sui/transactions';

export class MoveContractService {
    private client: SuiClient;
    private packageId: string;
    private moduleName: string;
    private address: string;

    constructor(providerUrl: string, packageId: string, moduleName: string) {
        this.client = new SuiClient({ url: providerUrl });
        this.packageId = packageId;
        this.moduleName = moduleName;
        this.address = '0x...'
    }

    async createCompetition(competitionData: any, sender: Signer): Promise<any> {
        const txb = new Transaction();
        txb.moveCall({
            target: `${this.packageId}::${this.moduleName}::create_competition`,
            arguments: [txb.pure(competitionData)],
        });

        return this.client.signAndExecuteTransaction({ transaction: txb, signer: sender });
    }

    async getCompetition(competitionId: string): Promise<any> {
        return this.client.getObject({ id: competitionId });
    }

    async enterCompetition(competitionId: string, userAddress: string, sender: Signer): Promise<any> {
        const txb = new Transaction();
        txb.moveCall({
            target: `${this.packageId}::${this.moduleName}::enter_competition`,
            arguments: [txb.object(competitionId), txb.object(userAddress)],
        });

        return this.client.signAndExecuteTransaction({ transaction: txb, signer: sender });
    }

    async getCompetitions(): Promise<PaginatedObjectsResponse> {
        return this.client.getOwnedObjects({ owner: this.address });
    }
}
