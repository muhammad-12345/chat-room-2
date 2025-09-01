import type { Request, Response } from "express";
import * as svc from "../services/auth.service.js";

export async function postSignup(req: Request, res: Response) {
  const { email, password, displayName } = req.body;
  const { token } = await svc.signup(email, password, displayName);
  res.cookie("token", token, { httpOnly: true, sameSite: "lax", secure: false }); // set secure=true in prod+HTTPS
  res.status(201).json({ ok: true });
}

export async function postLogin(req: Request, res: Response) {
  const { email, password } = req.body;
  const { token } = await svc.login(email, password);
  res.cookie("token", token, { httpOnly: true, sameSite: "lax", secure: false });
  res.json({ ok: true });
}

export async function postLogout(_req: Request, res: Response) {
  res.clearCookie("token");
  res.json({ ok: true });
}

export async function getMe(req: Request, res: Response) {
  res.json({ user: (req as any).user });
}
