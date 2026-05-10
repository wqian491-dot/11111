import dotenv from 'dotenv';

dotenv.config();

const requireEnv = (name: string, fallback?: string) => {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

export const env = {
  port: Number(process.env.PORT ?? 4000),
  jwtSecret: requireEnv('JWT_SECRET', 'change-me-in-production'),
  dbHost: requireEnv('DB_HOST', '127.0.0.1'),
  dbPort: Number(process.env.DB_PORT ?? 3306),
  dbUser: requireEnv('DB_USER', 'root'),
  dbPassword: process.env.DB_PASSWORD ?? '',
  dbName: requireEnv('DB_NAME', 'lumina_ai'),
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:3000',
  openAiApiKey: process.env.OPENAI_API_KEY ?? '',
  openAiBaseUrl: process.env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1',
  defaultModel: process.env.DEFAULT_MODEL ?? 'deepseek-v4-flash',
  imageModel: process.env.IMAGE_MODEL ?? 'gpt-image-1',
  imageSize: process.env.IMAGE_SIZE ?? '1024x1024',
};
