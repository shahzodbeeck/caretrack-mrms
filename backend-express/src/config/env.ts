import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT ?? 8000),
  jwtSecret: process.env.JWT_SECRET ?? "change-me",
  accessTokenLifetimeMin: Number(process.env.ACCESS_TOKEN_LIFETIME_MIN ?? 60),
  refreshTokenLifetimeDays: Number(process.env.REFRESH_TOKEN_LIFETIME_DAYS ?? 1),
};
