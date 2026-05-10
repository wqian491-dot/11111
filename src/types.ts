export type View = 'chat' | 'history' | 'projects' | 'archive' | 'settings' | 'help' | 'account';

export interface ChatSource {
  title: string;
  snippet: string;
  url: string;
}

export interface GeneratedImageAsset {
  url: string;
  revisedPrompt?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  usedSearch?: boolean;
  sources?: ChatSource[];
  images?: GeneratedImageAsset[];
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: number;
  model: string;
  preview?: string;
  tags?: string[];
}

export interface Model {
  id: string;
  name: string;
  description: string;
  tag: string;
  icon: string;
}

export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  plan: 'free' | 'pro' | 'enterprise';
  renewalDate?: string;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
}
