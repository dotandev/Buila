import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '../db';
import {
    formatPaginatedResponse,
    parseWhereStatement,
    WhereParam,
    WhereParamTypes,
} from '../utils/api-queries';

export class CompetitionController {
    public async getAllCompetitions(req: Request, res: Response) {
        const acceptedQueries: WhereParam[] = [
            { key: 'cancelled', type: WhereParamTypes.BOOLEAN },
            { key: 'swapped', type: WhereParamTypes.BOOLEAN },
            { key: 'recipient', type: WhereParamTypes.STRING },
            { key: 'sender', type: WhereParamTypes.STRING },
            { key: 'organizer', type: WhereParamTypes.STRING },
        ];

        try {
            const competitions = await prisma.competition.findMany({
                include: { participants: true, winners: true },
                take: 10,
                orderBy: { id: 'asc' },
                cursor: req.query.cursor
                    ? {
                        id: String(req.query.cursor),
                        competition_id: String(req.query.competition_id),
                    }
                    : undefined,
                skip: req.query.cursor ? 1 : undefined,
                where: parseWhereStatement(req.query, acceptedQueries) ?? {},
            });

             res.status(200).json(formatPaginatedResponse(competitions));
        } catch (error) {
            console.error(error);
             res.status(500).json({ error: (error as Error).message });
        }
    }

    public async getCompetitionById(req: Request, res: Response) {
        const { id } = req.params;

        try {
            const competition = await prisma.competition.findUnique({
                where: { id },
            });

            if (!competition) {
                 res.status(404).json({ error: 'Competition not found' });
            }

             res.status(200).json(competition);
        } catch (error) {
            console.error(error);
             res.status(500).json({ error: (error as Error).message });
        }
    }

    public async createCompetition(req: any, res: Response) {
        const { metadata, max_participants, prize_distribution } = req.body;

        try {
            const total_prizes = prize_distribution.reduce((sum: number, prize: number) => sum + prize, 0);
            if (total_prizes !== 100) {
                 res.status(400).json({ error: "Total prize distribution must sum to 100%" });
            }

            const newCompetition = await prisma.competition.create({
                data: {
                    competition_id: uuidv4(),  
                    metadata,
                    max_participants,
                    prize_distribution,
                    participants: { create: [] },
                    winners: { create: [] },
                    prize_pool: total_prizes,
                    is_open: true,
                    organizer: req.user.id,
                },
            });

             res.status(201).json(newCompetition);
        } catch (error) {
            console.error(error);
             res.status(400).json({ error: (error as Error).message });
        }
    }

    public async registerParticipant(req: any, res: Response) {
        const { competitionId } = req.params;
        const participant = req.user.id;

        try {
            const competition = await prisma.competition.findUnique({
                include: { participants: true, winners: true },
                where: { id: competitionId }
            }) as any;


            if (!competition) {
                 res.status(404).json({ error: 'Competition not found' });
            }

            if (!competition.is_open) {
                 res.status(400).json({ error: 'Competition is closed' });
            }

            if (competition.participants?.some((p: any) => p.id === participant)) {
                 res.status(400).json({ error: 'Already registered' });
            }



            if (competition.participants.length >= competition.max_participants) {
                 res.status(400).json({ error: 'Competition is full' });
            }

            const updatedCompetition = await prisma.competition.update({
                where: { id: competitionId },
                data: {
                    participants: {
                        connect: { id: participant },
                    },
                },
            });

             res.status(200).json(updatedCompetition);
        } catch (error) {
            console.error(error);
             res.status(500).json({ error: (error as Error).message });
        }
    }

    public async declareWinners(req: any, res: Response) {
        const { competitionId } = req.params;
        const { winners } = req.body;

        try {
            const competition = await prisma.competition.findUnique({
                include: { participants: true, winners: true },
                where: { id: competitionId }
            });

            if (!competition) {
                 res.status(404).json({ error: 'Competition not found' });
            }

            if (competition?.organizer !== req.user.id) {
                 res.status(403).json({ error: 'Only the organizer can set winners' });
            }

            const prize_distribution: number[] = Array.isArray(competition?.prize_distribution)
                ? competition.prize_distribution as number[]
                : [];

            const total_prizes = prize_distribution.reduce((sum, prize) => sum + prize, 0);

            if (winners.length !== prize_distribution.length) {
                 res.status(400).json({ error: 'Winners count must match prize distribution' });
            }

            const updatedCompetition = await prisma.competition.update({
                where: { id: competitionId },
                data: {
                    winners: {
                        connect: winners.map((winnerId: string) => ({ id: winnerId })),
                    },
                },
            });

             res.status(200).json(updatedCompetition);
        } catch (error) {
            console.error(error);
             res.status(500).json({ error: (error as Error).message });
        }
    }


    public async closeCompetition(req: any, res: Response) {
        const { competitionId } = req.params;

        try {
            const competition = await prisma.competition.findUnique({ where: { id: competitionId } });

            if (!competition) {
                 res.status(404).json({ error: 'Competition not found' });
            }

            if (competition?.organizer !== req.user.id) {
                 res.status(403).json({ error: 'Only the organizer can close the competition' });
            }

            const updatedCompetition = await prisma.competition.update({
                where: { id: competitionId },
                data: { is_open: false },
            });

             res.status(200).json(updatedCompetition);
        } catch (error) {
            console.error(error);
             res.status(500).json({ error: (error as Error).message });
        }
    }
}
