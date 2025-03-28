import { SuiEvent } from '@mysten/sui/client';
import { Prisma } from '@prisma/client';
import { prisma } from '../db';

type CompetitionEvent = CompetitionCreated | ParticipantRegistered | WinnersDeclared | PrizesDistributed;

type CompetitionCreated = {
    competition_id: string;
    organizer: string;
    max_participants: number;
    prize_pool: number[];
    prize_distribution: number[];
};

type ParticipantRegistered = {
    competition_id: string;
    participant: string;
};

type WinnersDeclared = {
    competition_id: string;
    winners: string[];
};

type PrizesDistributed = {
    competition_id: string;
    winners: string[];
};

export const handleCompetitionObjects = async (events: SuiEvent[], type: string) => {
    const updates: Record<string, Prisma.CompetitionCreateInput> = {};

    for (const event of events) {
        if (!event.type.startsWith(type)) throw new Error('Invalid event module origin');
        const data = event.parsedJson as CompetitionEvent;

        if (!updates[data.competition_id]) {
            updates[data.competition_id] = {
                competition_id: data.competition_id,
                organizer: "",
                metadata: {},  
                max_participants: 0,
                prize_pool: BigInt(0), 
                prize_distribution: [], 
                participants: { create: [] },
                winners: { create: [] } 
            };
        }

        if (event.type.endsWith('::WinnersDeclared')) {
            const { competition_id, winners } = event.parsedJson as WinnersDeclared;

            updates[competition_id].winners = {
                create: winners.map((winner, index) => ({
                    address: winner,
                    position: index + 1 
                }))
            };
            continue;
        }

        if (event.type.endsWith('::PrizesDistributed')) {
            const { competition_id, winners } = event.parsedJson as PrizesDistributed;
            updates[competition_id].prize_distribution = winners; 
            continue;
        }

        if (event.type.endsWith('::ParticipantRegistered')) {
            const { competition_id, participant } = event.parsedJson as ParticipantRegistered;

            if (!updates[competition_id].participants) {
                updates[competition_id].participants = { create: [] };
            }
            (updates[competition_id].participants as any).create.push({ address: participant });

            continue;
        }

        if (event.type.endsWith('::CompetitionCreated')) {
            const { competition_id, organizer, max_participants, prize_pool, prize_distribution } = event.parsedJson as CompetitionCreated;

            updates[competition_id].organizer = organizer;
            updates[competition_id].max_participants = max_participants;
            updates[competition_id].prize_pool = BigInt(prize_pool.reduce((acc, val) => acc + val, 0)); 
            updates[competition_id].prize_distribution = prize_distribution;
        }
    }

    const promises = Object.values(updates).map((update) =>
        prisma.competition.upsert({
            where: { competition_id: update.competition_id },
            create: update,
            update,
        })
    );

    await Promise.all(promises);
};
