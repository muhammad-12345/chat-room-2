import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { env } from "../config/env.js";

export async function signup(email: string, password: string, displayName: string) {
  const exists = await User.findOne({ email });
  if (exists) throw new Error("Email in use");
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ email, passwordHash, displayName });
  return sign(user.id, user.email);
}

export async function login(email: string, password: string) {
  const user = await User.findOne({ email });
  if (!user) throw new Error("Invalid credentials");
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new Error("Invalid credentials");
  return sign(user.id, user.email);
}

function sign(uid: string, email: string) {
  const token = jwt.sign({ uid, email }, env.JWT_SECRET, { expiresIn: "7d" });
  return { token };
}
