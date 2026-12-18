import { createHash, randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import type { StringValue } from "ms";
import { AppError } from '../shared/AppErrors';
import type { RefreshTokenRepository } from './refreshToken.repository';

export type TokenUser = {
  id: string;
  role: string;
};

export class TokenService {
  constructor(private readonly refreshTokens: RefreshTokenRepository) {}

  private static hash(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  async issueTokens(user: TokenUser) {
    const accessToken = jwt.sign(
      { id: user.id, role: user.role },
      env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_TTL as StringValue },
    );

    const refreshToken = randomBytes(48).toString('base64url');
    const expiresAt = new Date(
      Date.now() + env.JWT_REFRESH_TTL_SECONDS * 1000,
    );

    await this.refreshTokens.create({
      user: user.id,
      tokenHash: TokenService.hash(refreshToken),
      expiresAt,
    });

    return { accessToken, refreshToken };
  }

  static verifyAccessToken(token: string): TokenUser {
    try {
      const payload = jwt.verify(
        token,
        env.JWT_ACCESS_SECRET,
      ) as TokenUser;

      return { id: payload.id, role: payload.role };
    } catch {
      throw new AppError('Invalid or expired token', 401);
    }
  }

  async useRefreshToken(refreshToken: string): Promise<string> {
    const record = await this.refreshTokens.consume(
      TokenService.hash(refreshToken),
    );

    if (!record) {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    return String(record.user);
  }

  async revokeRefreshToken(refreshToken: string): Promise<void> {
    await this.refreshTokens.deleteByHash(
      TokenService.hash(refreshToken),
    );
  }
}

