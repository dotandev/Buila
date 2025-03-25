import { Router } from 'express';
import { AuthController } from 'controllers/authController';
import { ZkLoginService } from 'services/zkLoginService';

const router = Router();
const zkLoginService = new ZkLoginService();
const authController = new AuthController(zkLoginService);

export function setAuthRoutes(app: Router) {
    app.post('/login', authController.login.bind(authController.login));
    app.post('/register', authController.register.bind(authController.register));
}