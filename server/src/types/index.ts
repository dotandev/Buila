export interface User {
    id: string;
    username: string;
    email: string;
    passwordHash: string;
}

export interface Competition {
    id: string;
    name: string;
    description: string;
    startDate: Date;
    endDate: Date;
    participants: User[];
}

export interface ZkLoginResponse {
    success: boolean;
    message?: string;
    user?: User;
}

export interface CompetitionCreationData {
    name: string;
    description: string;
    startDate: Date;
    endDate: Date;
}