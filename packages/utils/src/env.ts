import { z } from 'zod';

/**
 * Strict environment validation (Zero Trust: "Secrets & config").
 * Import `env` anywhere server-side instead of touching `process.env` directly.
 * The app will refuse to boot if a required variable is missing or malformed.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_URL: z.string().url(),

  DATABASE_URL: z.string().min(1),
  DATABASE_SSL: z.coerce.boolean().default(false),

  AUTH_SECRET: z.string().min(32),
  AUTH_URL: z.string().url(),

  JWT_ACCESS_TOKEN_TTL_MIN: z.coerce.number().int().positive().default(20),
  JWT_REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(14),
  JWT_SIGNING_SECRET: z.string().min(32),
  JWT_REFRESH_PEPPER: z.string().min(32),

  WEBAUTHN_RP_ID: z.string().min(1),
  WEBAUTHN_RP_NAME: z.string().min(1),
  WEBAUTHN_ORIGIN: z.string().url(),

  RATE_LIMIT_WINDOW_SECONDS: z.coerce.number().int().positive().default(60),
  RATE_LIMIT_MAX_REQUESTS_PER_TENANT: z.coerce.number().int().positive().default(300),
  RATE_LIMIT_MAX_REQUESTS_PER_USER: z.coerce.number().int().positive().default(120),
  CSRF_SECRET: z.string().min(32),
  CORS_ALLOWED_ORIGINS: z.string().min(1),

  API_KEY_HASH_PEPPER: z.string().min(32),
  REDIS_URL: z.string().min(1),

  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  SENTRY_DSN: z.string().optional().default(''),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | undefined;

/** Validates and returns process.env. Throws with a clear message on first invalid boot. */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  if (cached) return cached;
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }
  cached = parsed.data;
  return cached;
}
