// Augments Express Request with the authenticated user attached by the auth middleware.

export interface AuthUser {
  id: number;
  username: string;
  name: string;
  surname: string;
  branchId: number | null;
  roles: string[];
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};
