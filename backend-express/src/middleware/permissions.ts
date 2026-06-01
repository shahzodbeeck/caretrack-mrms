import { NextFunction, Request, Response } from "express";

const ADMIN_ROLES = ["admin", "mainAdmin"];
const CLINICIAN_ROLES = ["clinician", "operator", "doctor"];
const RECEPTION_ROLES = ["reception"];
const READ_METHODS = ["GET", "HEAD", "OPTIONS"];

function hasAny(roles: string[] | undefined, allowed: string[]): boolean {
  return !!roles && roles.some((r) => allowed.includes(r));
}

/** Administrators only (full access). Mirrors config.permissions.IsAdministrator. */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.user) return res.status(401).json({ detail: "Not authenticated." });
  if (!hasAny(req.user.roles, ADMIN_ROLES)) {
    return res.status(403).json({ detail: "Administrator role required." });
  }
  next();
}

/** Admin or reception — front-desk roles that can register patients. */
export function requireAdminOrReception(req: Request, res: Response, next: NextFunction) {
  if (!req.user) return res.status(401).json({ detail: "Not authenticated." });
  if (!hasAny(req.user.roles, [...ADMIN_ROLES, ...RECEPTION_ROLES])) {
    return res.status(403).json({ detail: "Only administrators or reception can register patients." });
  }
  next();
}

/**
 * Admin → full access. Clinician → read + update (GET/PATCH/PUT) but no create/delete.
 * Mirrors config.permissions.IsAdminOrReadOnlyClinician.
 */
export function adminOrReadOnlyClinician(req: Request, res: Response, next: NextFunction) {
  if (!req.user) return res.status(401).json({ detail: "Not authenticated." });

  if (hasAny(req.user.roles, ADMIN_ROLES)) return next();

  if (hasAny(req.user.roles, CLINICIAN_ROLES)) {
    if (READ_METHODS.includes(req.method) || ["PATCH", "PUT"].includes(req.method)) {
      return next();
    }
    return res.status(403).json({ detail: "Clinicians cannot create or delete records." });
  }

  return res.status(403).json({ detail: "You do not have permission to perform this action." });
}
