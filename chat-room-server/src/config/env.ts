import { config } from 'dotenv';
import { resolve } from 'path';
import { z } from 'zod';

// Load .env file from the current working directory (chat-room-server)
config({ path: resolve(process.cwd(), '.env') });

// Debug: Log what environment variables are available
console.log('🔍 Environment variables check:');
console.log('Current working directory:', process.cwd());
console.log('Looking for .env file at:', resolve(process.cwd(), '.env'));
console.log('MONGODB_URI:', process.env.MONGODB_URI ? '✅ Set' : '❌ Missing');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? '✅ Set' : '❌ Missing');
console.log('CLIENT_URL:', process.env.CLIENT_URL ? '✅ Set' : '❌ Missing');

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development','production','test']).default('development'),
  PORT: z.coerce.number().int().positive().default(8080),
  CLIENT_URL: z.string().url().default('http://localhost:5174'),
  CORS_ORIGINS: z.string().default('http://localhost:5174'),
  MONGODB_URI: z.string().min(1),
  JWT_SECRET: z.string().min(20), // Reduced from 30 to 20
  STUN_SERVERS: z.string().default('["stun:stun.l.google.com:19302"]')
});

export const env = EnvSchema.parse(process.env);
export const corsOrigins = env.CORS_ORIGINS.split(',').map(s => s.trim());
export const stunServers: string[] = (() => {
  try { return JSON.parse(env.STUN_SERVERS); } catch { return ['stun:stun.l.google.com:19302']; }
})();