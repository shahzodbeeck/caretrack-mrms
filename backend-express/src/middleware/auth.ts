import { NextFunction, Request, Response } from "express";
import { prisma } from "../config/prisma";
import { verifyToken } from "../utils/jwt";

/** Pull "Bearer <t>" or "JWT <t>" out of the Authorization header. */
function extractToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (!token) return null;
  if (!["bearer", "jwt", "token"].includes(scheme.toLowerCase())) return null;
  return token;
}

/**
 * Soft authentication: if a valid access token is present, attach req.user.
 * Never rejects — pair with requireAuth to gate a route.
 */
export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (!token) return next();
  try {
    const payload = verifyToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.user_id },
      include: { userJobs: { include: { job: true } } },
    });
    if (user) {
      req.user = {
        id: user.id,
        username: user.username,
        name: user.name,
        surname: user.surname,
        branchId: user.branchId,
        roles: user.userJobs.map((uj) => uj.job.name),
      };
    }
  } catch {
    // invalid/expired token — leave req.user undefined
  }
  next();
}

/** Hard gate: 401 unless an authenticated user is attached. */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ detail: "Authentication credentials were not provided." });
  }
  next();
}
