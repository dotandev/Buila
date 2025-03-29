export type ApiLockedObject = {
  id?: string;
  objectId: string;
  keyId: string;
  creator?: string;
  itemId: string;
  deleted: boolean;
};

export type ApiEscrowObject = {
  id: string;
  objectId: string;
  sender: string;
  recipient: string;
  keyId: string;
  itemId: string;
  swapped: boolean;
  cancelled: boolean;
};

export type EscrowListingQuery = {
  escrowId?: string;
  sender?: string;
  recipient?: string;
  cancelled?: string;
  swapped?: string;
  limit?: string;
};

export type LockedListingQuery = {
  deleted?: string;
  keyId?: string;
  limit?: string;
};


export type ApiCompetitionObject = {
  id: string;
  competitionId: string;
  organizer: string;
  metadata: string; // JSON-encoded metadata
  maxParticipants: number;
  prizeDistribution: number[]; // Prize structure (1st place, 2nd place, etc.)
  participants: string[];
  winners: string[];
  prizePool: number;
  isOpen: boolean;
};


export type CompetitionListingQuery = {
  competitionId?: string;
  organizer?: string;
  participant?: string;
  isOpen?: boolean;
  limit?: number;
};


