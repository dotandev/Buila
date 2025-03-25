import { Request, Response } from 'express';
import { ZkLoginService } from '../services/zkLoginService';


export class AuthController {
    private zkLoginService: ZkLoginService;

    constructor(zkLoginService: ZkLoginService) {
        this.zkLoginService = zkLoginService;
    }

    public async register(req: Request, res: Response): Promise<void> {
        try {
            const userData = req.body;
            const result = await this.zkLoginService.register(userData.username, userData.password);
            res.status(201).json(result);
        } catch (error) {
            res.status(500).json({ message: "", error });
        }
    }

    public async login(req: Request, res: Response): Promise<void> {
        try {
            const { username, password } = req.body;
            const result = await this.zkLoginService.login(username, password);
            res.status(200).json(result);
        } catch (error) {
            res.status(401).json({ message: "", error });
        }
    }

    public async logout(req: any, res: Response): Promise<void> {
        try {
            await this.zkLoginService.logout(req.user);
            res.status(200).json({ message: 'Logged out successfully' });
        } catch (error) {
            res.status(500).json({ message: "", error });
        }
    }
}