import { z } from "zod";

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().positive().default(8080),   // ← coerce + number default
  CLIENT_URL: z.string().url(),
  CORS_ORIGINS: z.string(),                                 // comma-separated
  MONGODB_URI: z.string().min(1),
  JWT_SECRET: z.string().min(30),
  STUN_SERVERS: z.string().default('["stun:stun.l.google.com:19302"]') // keep as JSON string in env
});

export const env = EnvSchema.parse(process.env);

export const corsOrigins = env.CORS_ORIGINS.split(",").map(s => s.trim());

export const stunServers: string[] = (() => {
  try { return JSON.parse(env.STUN_SERVERS) } 
  catch { return ["stun:stun.l.google.com:19302"]; }
})();
