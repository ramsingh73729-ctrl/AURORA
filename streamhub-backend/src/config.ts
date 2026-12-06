import { z } from 'zod';
const envSchema = z.object({
  NODE_ENV: z.enum(['development','test','production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  APP_ORIGIN: z.string().url(),
  ACCESS_TOKEN_SECRET: z.string().min(32),
  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535),
  SMTP_SECURE: z.enum(['true','false']).default('false').transform(x=>x==='true'),
  SMTP_USER: z.string().default(''),
  SMTP_PASSWORD: z.string().default(''),
  SMTP_FROM: z.string().email(),
  GOOGLE_CLIENT_ID: z.string().default(''),
  GOOGLE_CLIENT_SECRET: z.string().default(''),
  API_ORIGIN: z.string().url().optional(),
});
export type AppConfig = z.infer<typeof envSchema>;
export function parseConfig(input: NodeJS.ProcessEnv): AppConfig {
  const result=envSchema.safeParse(input);
  if (!result.success) throw new Error(`Invalid configuration: ${result.error.issues.map(x=>x.path.join('.')+': '+x.message).join('; ')}`);
  const origin = new URL(result.data.APP_ORIGIN);
  if (origin.origin !== result.data.APP_ORIGIN) throw new Error('APP_ORIGIN must be an exact origin without a path or trailing slash');
  if (result.data.NODE_ENV==='production' && origin.protocol!=='https:') throw new Error('Production APP_ORIGIN must use HTTPS');
  if(Boolean(result.data.GOOGLE_CLIENT_ID)!==Boolean(result.data.GOOGLE_CLIENT_SECRET))throw new Error('Both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are required to enable Google login');
  if(result.data.GOOGLE_CLIENT_ID && !result.data.API_ORIGIN)throw new Error('API_ORIGIN is required when Google login is enabled');
  if(result.data.API_ORIGIN){
    const apiOrigin=new URL(result.data.API_ORIGIN);
    if(apiOrigin.origin!==result.data.API_ORIGIN || (result.data.NODE_ENV==='production' && apiOrigin.protocol!=='https:'))throw new Error('API_ORIGIN must be an exact HTTPS origin in production');
  }
  return result.data;
}
