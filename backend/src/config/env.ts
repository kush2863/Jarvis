import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).default('3001'),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  RATE_LIMIT_MAX: z.string().transform(Number).default('100'),
  GEMINI_API_KEY: z.string().min(1, 'GEMINI_API_KEY is required'),
  DEEPGRAM_API_KEY: z.string().min(1, 'DEEPGRAM_API_KEY is required'),
  ELEVEN_LABS_API_KEY: z.string().min(1, 'ELEVEN_LABS_API_KEY is required'),
  ELEVEN_LABS_VOICE_ID: z.string().default('pNInz6obpgDQGcFmaJgB'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),

  // Composio (Tool Router)
  COMPOSIO_API_KEY: z.string().min(1, 'COMPOSIO_API_KEY is required'),
  COMPOSIO_BASE_URL: z.string().url().default('https://backend.composio.dev'),

  // Tool Execution Security
  TOOL_MAX_ITERATIONS: z.string().transform(Number).default('5'),
  TOOL_RATE_LIMIT_PER_MINUTE: z.string().transform(Number).default('30'),
  ALLOWED_TOOL_CATEGORIES: z.string().default('all'),

  // Voice Confirmation (for write operations)
  VOICE_CONFIRMATION_ENABLED: z.string().transform((v) => v === 'true').default('true'),
  VOICE_CONFIRM_PHRASES: z.string().default('yes,go ahead,proceed,do it,confirm,sure,okay,ok'),
  VOICE_REJECT_PHRASES: z.string().default('no,cancel,stop,dont,nevermind,never mind,nope'),

  // User Session
  DEFAULT_USER_ID: z.string().default('default_user'),

  // RAG & Embeddings (OpenAI)
  OPENAI_API_KEY: z.string().min(1, 'OPENAI_API_KEY is required'),

  // Supabase (pgvector & Auth)
  SUPABASE_URL: z.string().url('SUPABASE_URL is required'),
  SUPABASE_SERVICE_KEY: z.string().min(1, 'SUPABASE_SERVICE_KEY is required'),
  SUPABASE_ANON_KEY: z.string().min(1, 'SUPABASE_ANON_KEY is required'),
  SUPABASE_JWT_SECRET: z.string().min(1, 'SUPABASE_JWT_SECRET is required'),

  // Kimi K2.5 via Moonshot API
  MOONSHOT_API_KEY: z.string().min(1, 'MOONSHOT_API_KEY is required'),

  // RAG Settings
  RAG_TOP_K: z.string().transform(Number).default('3'),
  RAG_THRESHOLD: z.string().transform(Number).default('0.7'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.format());
  process.exit(1);
}

export const env = parsed.data;
