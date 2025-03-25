import { Router } from 'express';
import { SuiClient, Ed25519Keypair } from '@mysten/sui/client';
import { MoveContractService } from '../services/moveContractService';
import { Express } from 'express';

const router = Router();


const providerUrl = 'https://fullnode.mainnet.sui.io'; 
const packageId = '0x123456789abcdefgh'; 
const moduleName = 'competition_module'; 

const moveContractService = new MoveContractService(providerUrl, packageId, moduleName);

const keypair = Ed25519Keypair.generate();
const sender = keypair.getPublicKey().toSuiAddress(); 
export function setCompetitionRoutes(app: Express) {
    router.post('/competitions', async (req, res) => {
        try {
            const competitionData = req.body;
            const result = await moveContractService.createCompetition(competitionData, '0x...');
            res.status(201).json(result);
        } catch (error) {
            res.status(500).json({ message: "", error });
        }
    });

    router.get('/competitions/:id', async (req, res) => {
        try {
            const competitionId = req.params.id;
            const competition = await moveContractService.getCompetition(competitionId);
            res.status(200).json(competition);
        } catch (error) {
            res.status(500).json({ message: "", error });
        }
    });

    app.use('/api', router);
}