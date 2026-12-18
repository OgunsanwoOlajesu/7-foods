import { Router } from "express";
import {validate} from "../shared/validate";
import {authenticate} from "../auth/auth.middleware";
import { AuthController } from "../auth/auth.controller";
import { loginSchema, registerSchema } from "../auth/auth.schema";
import { AuthService } from "../auth/auth.service";
import { refreshSchema } from "../auth/auth.schema";
import { RefreshTokenRepository } from "../auth/refreshToken.repository";
import { TokenService } from "../auth/token.service";
import { UserRepository } from "../repositories/user.repository";


const userRepository = new UserRepository();
const tokenService = new TokenService(new RefreshTokenRepository());
const authService = new AuthService(userRepository, tokenService); 
// they are called at the same time because every function must run on the same call during login operations
const authController = new AuthController(authService)

export const authRoutes = Router()
authRoutes.post('/register', validate(registerSchema), authController.register)
authRoutes.post('/login', validate(loginSchema), authController.login)
authRoutes.post('/refresh', validate(refreshSchema), authController.refresh)
authRoutes.post('/logout', authController.logout)
authRoutes.get('/me', authenticate, authController.me)
// test all routes as assignment