import type { Request, Response, NextFunction } from "express";
import { authenticateRequest } from "./kimi/auth.js";
import { verifyLocalToken } from "./local-auth.js";
import { ErrorMessages } from "./contracts/constants.js";

export interface AuthenticatedRequest extends Request {
  user?: any;
}

export async function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  // Try OAuth session cookie first
  try {
    const user = await authenticateRequest(req);
    if (user) {
      req.user = user;
      return next();
    }
  } catch (err) {
    // Session cookie failed
  }

  // Try x-auth-token header
  const token = req.headers["x-auth-token"] as string;
  if (token) {
    try {
      const user = await verifyLocalToken(token);
      if (user) {
        req.user = user;
        return next();
      }
    } catch (err) {
      // Local token failed
    }
  }

  next();
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: ErrorMessages.unauthenticated });
  }
  next();
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ error: ErrorMessages.insufficientRole });
  }
  next();
}
