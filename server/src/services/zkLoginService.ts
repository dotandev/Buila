export class ZkLoginService {
    private users: Map<string, string>; 

    constructor() {
        this.users = new Map();
    }

    public async register(username: string, password: string): Promise<void> {
        if (this.users.has(username)) {
            throw new Error('User already exists');
        }
        // Here you would typically hash the password and store it securely
        this.users.set(username, password);
    }

    public async login(username: string, password: string): Promise<string> {
        const storedPassword = this.users.get(username);
        if (!storedPassword || storedPassword !== password) {
            throw new Error('Invalid username or password');
        }
        return this.generateSessionToken(username);
    }

    private generateSessionToken(username: string): string {
        // generate a secure token
        return `token-${username}`;
    }

    public async verifySession(token: string): Promise<string> {
        const username = token.split('-')[1];
        if (!this.users.has(username)) {
            throw new Error('Invalid session token');
        }
        return username;
    }

    public async logout(token: string): Promise<void> {
        const username = token.split('-')[1];
        this.users.delete(username);
    }

    public async createCompetition(competitionData: any): Promise<any> {
        return competitionData;
    }
}