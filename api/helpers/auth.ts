import { Request, Response, NextFunction } from 'express';

export class AuthMiddleware {
	public async authenticateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
		const token = req.headers.authorization;
		if (!token) {
			res.status(401).json({ error: 'Unauthorized' });
			return; // ✅ Ensure function exits
		}
		if (token !== 'Bearer ' + process.env.API_KEY) {
			res.status(403).json({ error: 'Forbidden' });
			return; // ✅ Ensure function exits
		}
		next();
	}
}
