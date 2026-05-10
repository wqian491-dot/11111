import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import authRoutes from './routes/authRoutes';
import chatRoutes from './routes/chatRoutes';
import conversationRoutes from './routes/conversationRoutes';
import { errorMiddleware } from './middlewares/errorMiddleware';
import { isDatabaseAvailable } from './config/db';

export const app = express();

app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
  }),
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ message: 'ok', database: isDatabaseAvailable() ? 'mysql' : 'memory' });
});

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/conversations', conversationRoutes);

app.use(errorMiddleware);
