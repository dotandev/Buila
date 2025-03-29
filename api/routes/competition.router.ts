import { Router } from 'express';
import { AuthMiddleware } from '../helpers/auth';
import { CompetitionController } from '../controllers/competitions.controller';


const authMiddleware = new AuthMiddleware();
const authenticateUser = authMiddleware.authenticateUser;
const competitionController = new CompetitionController();
export const competitionRouter = Router();

competitionRouter.get('/all', competitionController.getAllCompetitions);
competitionRouter.get('/specific/:id', competitionController.getCompetitionById);
competitionRouter.post('/', authenticateUser, competitionController.createCompetition);
competitionRouter.post('/:competitionId/register', authenticateUser, competitionController.registerParticipant);
competitionRouter.post('/:competitionId/winners', authenticateUser, competitionController.declareWinners);
competitionRouter.post('/:competitionId/close', authenticateUser, competitionController.closeCompetition);



