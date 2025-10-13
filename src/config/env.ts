import 'dotenv/config';

const { DATABASE_URL, PORT, OPENAI_API_KEY, NODE_ENV } = process.env;

if (!DATABASE_URL) {
  // Fail fast on startup
  throw new Error("Missing DATABASE_URL in environment (.env)");
}

export const env = {
  databaseUrl: DATABASE_URL,
  port: PORT ? Number(PORT) : 3000,
  nodeEnv: (NODE_ENV ?? 'development') as 'development' | 'production' | 'test',
  openaiApiKey: OPENAI_API_KEY ?? null,
};

