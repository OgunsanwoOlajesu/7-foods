// import bcrypt from "bcryptjs";
// import jwt from "jsonwebtoken";
// import { env } from "../config/env";
// import {  ConflictError, NotFoundError } from "../shared/AppErrors";
// import { UserRepository } from "../repositories/user.repository";

// export class AuthService {
//   constructor(private users: UserRepository) {}
//   private makeToken(user: { id: string; role: string }): string {
//     return jwt.sign({ id: user.id, role: user.role }, env.JWT_ACCESS_SECRET, {
//       expiresIn: "1d",
//     });
//   }

//   async register(input: { name: string; email: string; password: string }) {
//     const existing = await this.users.findByEmail(input.email);
//     if (existing) {
//       throw new ConflictError("Email already registered");
//     }
//     const hashedPassword = await bcrypt.hash(input.password, 10);
//     const user = await this.users.create({
//       ...input,
//       password: hashedPassword,
//     });
//     return { user, token: this.makeToken(user) };
//   }

//   async login (email: string, password: string){
//     const user = await this.users.findByEmailWithPassword(email);
//     const passwordIsRight = user ? await bcrypt.compare(password, user.password): false;
//     if(!user || !passwordIsRight){

//     }
//   }

//   async getMe(userId: string) {
//     const user = await this.users.findById(userId);
//     if (!user) {
//       throw new NotFoundError("User");
//     }
//     return user;
//   }
// }

import bcrypt from "bcryptjs";
import { AppError } from "../shared/AppErrors";
import { TokenService } from "./token.service";
import { UserRepository } from "../repositories/user.repository";

// The SERVICE holds the rules. It talks to repositories, never to req or res.
// Look at the constructor: the service is HANDED the helpers it needs.
export class AuthService {
  constructor(
    private users: UserRepository,
    private tokens: TokenService,
  ) {}

  // Create a new account, and log the person in straight away.
  async register(input: {
    name: string;
    email: string;
    password: string;
    role: "customer" | "seller";
  }) {
    const existing = await this.users.findByEmail(input.email); // is the email already used?
    if (existing) {
      throw new AppError("Email already registered", 409);
    }

    const hashedPassword = await bcrypt.hash(input.password, 10); // NEVER store the real password
    const user = await this.users.create({
      ...input,
      password: hashedPassword,
    });

    const tokens = await this.tokens.issueTokens({
      id: user.id,
      role: user.role,
    });
    return { user, ...tokens };
  }

  // Check the email and password, then give back both tokens.
  async login(email: string, password: string) {
    const user = await this.users.findByEmailWithPassword(email);
    const passwordIsRight = user
      ? await bcrypt.compare(password, user.password)
      : false;

    // Same message for "no such email" and "wrong password", so attackers learn nothing.
    if (!user || !passwordIsRight) {
      throw new AppError("Invalid email or password", 401);
    }

    const tokens = await this.tokens.issueTokens({
      id: user.id,
      role: user.role,
    });
    return { user, ...tokens };
  }

  // Trade a refresh token for a NEW pair of tokens ("rotation": the old refresh token dies).
  async refresh(refreshToken: string) {
    const userId = await this.tokens.useRefreshToken(refreshToken);
    const user = await this.users.findById(userId);
    if (!user) {
      throw new AppError("Account no longer exists", 401);
    }
    return this.tokens.issueTokens({ id: user.id, role: user.role });
  }

  // Logout = destroy the refresh token.
  async logout(refreshToken: string) {
    await this.tokens.revokeRefreshToken(refreshToken);
  }

  // Find the logged-in user by id.
  async getMe(userId: string) {
    const user = await this.users.findById(userId);
    if (!user) {
      throw new AppError("User not found", 404);
    }
    return user;
  }
}