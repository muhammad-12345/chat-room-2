import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export interface JWTPayload { uid: string; email: string; }

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.token;
  if (!token) return res.sendStatus(401);
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JWTPayload;
    (req as any).user = payload;
    next();
  } catch {
    return res.sendStatus(401);
  }
}
