import type { Request } from 'express';

export interface JwtUser {
  userId: number;
  username: string;
  email: string;
}

export interface AuthRequest extends Request {
  user?: JwtUser;
}

export interface ChatCompletionResult {
  content: string;
  model: string;
}

export interface GeneratedImageResult {
  model: string;
  prompt: string;
  images: Array<{
    url: string;
    revisedPrompt?: string;
  }>;
}
