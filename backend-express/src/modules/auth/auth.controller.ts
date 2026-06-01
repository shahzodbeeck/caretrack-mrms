import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { asyncHandler } from "../../middleware/error";
import { signAccessToken, signRefreshToken, verifyToken } from "../../utils/jwt";
import { verifyPassword } from "../../utils/password";

const userInclude = {
  branch: true,
  userJobs: { include: { job: true } },
} satisfies Prisma.UserInclude;

type UserRels = Prisma.UserGetPayload<{ include: typeof userInclude }>;

/** Shared user fields returned alongside the tokens (mirrors CustomTokenObtainPairSerializer). */
function userClaims(user: UserRels) {
  return {
    user_id: user.id,
    name: user.name,
    surname: user.surname,
    branch: user.branch?.name ?? null,
    branch_id: user.branch?.id ?? null,
    role: user.userJobs[0]?.job.name ?? "No Role",
    photo: user.photo ?? null,
  };
}

/** POST /api/token/ */
export const obtainToken = asyncHandler(async (req: Request, res: Response) => {
  const { username, password } = req.body ?? {};
  if (!username || !password) {
    return res.status(400).json({ detail: "username and password are required." });
  }

  const user = await prisma.user.findUnique({ where: { username }, include: userInclude });
  if (!user || !(await verifyPassword(password, user.password))) {
    return res.status(401).json({ detail: "No active account found with the given credentials" });
  }

  res.json({
    access: signAccessToken(user.id),
    refresh: signRefreshToken(user.id),
    ...userClaims(user),
  });
});

/** POST /api/token/refresh/ */
export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
  const { refresh } = req.body ?? {};
  if (!refresh) return res.status(401).json({ detail: "No refresh token provided." });

  let userId: number;
  try {
    const payload = verifyToken(refresh);
    if (payload.token_type !== "refresh") throw new Error("wrong token type");
    userId = payload.user_id;
  } catch {
    return res.status(401).json({ detail: "Token is invalid or expired", code: "token_not_valid" });
  }

  const user = await prisma.user.findUnique({ where: { id: userId }, include: userInclude });
  if (!user) return res.status(401).json({ detail: "User not found." });

  res.json({
    access: signAccessToken(user.id),
    refresh: signRefreshToken(user.id),
    message: "Token refreshed successfully",
    ...userClaims(user),
  });
});

/** POST /api/token/verify/ */
export const verifyTokenView = asyncHandler(async (req: Request, res: Response) => {
  const { token } = req.body ?? {};
  try {
    verifyToken(token);
    res.json({});
  } catch {
    res.status(401).json({ detail: "Token is invalid or expired", code: "token_not_valid" });
  }
});
