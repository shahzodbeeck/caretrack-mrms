import jwt from "jsonwebtoken";
import { env } from "../config/env";

export interface TokenPayload {
  user_id: number;
  token_type: "access" | "refresh";
}

export function signAccessToken(userId: number): string {
  return jwt.sign({ user_id: userId, token_type: "access" }, env.jwtSecret, {
    expiresIn: `${env.accessTokenLifetimeMin}m`,
  });
}

export function signRefreshToken(userId: number): string {
  return jwt.sign({ user_id: userId, token_type: "refresh" }, env.jwtSecret, {
    expiresIn: `${env.refreshTokenLifetimeDays}d`,
  });
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, env.jwtSecret) as TokenPayload;
}
