const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

import type { ChatSource, GeneratedImageAsset } from '../types';

export interface ApiUser {
  id: number;
  username: string;
  email: string;
}

export interface ApiConversationListItem {
  id: number;
  title: string;
  model: string | null;
  preview: string | null;
  updated_at: string;
}

export interface ApiConversationDetailMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
  images?: GeneratedImageAsset[];
}

export interface StreamDonePayload {
  type: 'done';
  conversationId: number;
  assistantMessage: {
    id: number;
    role: 'assistant';
    content: string;
    model: string;
    usedSearch?: boolean;
    sources?: ChatSource[];
    images?: GeneratedImageAsset[];
  };
}

export interface ApiKeyValidationResult {
  ok: boolean;
  message: string;
  model: string;
}

export interface GenerateImagePayload {
  conversationId?: number;
  prompt: string;
  model?: string;
  size?: string;
}

export const authStorage = {
  getToken: () => localStorage.getItem('lumina_token'),
  setToken: (token: string) => localStorage.setItem('lumina_token', token),
  clear: () => localStorage.removeItem('lumina_token'),
};

export const demoStorage = {
  isDemoMode: () => localStorage.getItem('lumina_demo_mode') === '1',
  enable: () => localStorage.setItem('lumina_demo_mode', '1'),
  disable: () => localStorage.removeItem('lumina_demo_mode'),
};

export const apiKeyStorage = {
  get: () => localStorage.getItem('lumina_api_key') || '',
  set: (value: string) => localStorage.setItem('lumina_api_key', value),
  clear: () => localStorage.removeItem('lumina_api_key'),
};

const buildHeaders = (headers?: HeadersInit) => {
  const token = authStorage.getToken();
  const apiKey = apiKeyStorage.get();

  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(apiKey ? { 'x-api-key': apiKey } : {}),
    ...(headers || {}),
  };
};

const request = async <T>(path: string, options: RequestInit = {}) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: buildHeaders(options.headers),
  });

  const data = (await response.json().catch(() => ({}))) as { message?: string };
  if (!response.ok) {
    throw new Error(data.message || '请求失败');
  }
  return data as T;
};

export const apiService = {
  register: (payload: { username: string; email: string; password: string }) =>
    request<{ data: { token: string; user: ApiUser } }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { account: string; password: string }) =>
    request<{ data: { token: string; user: ApiUser } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getProfile: () => request<{ data: ApiUser & { created_at: string } }>('/auth/me'),

  validateApiKey: () =>
    request<{ data: ApiKeyValidationResult }>('/auth/validate-key', {
      method: 'GET',
    }),

  listConversations: (keyword = '') =>
    request<{ data: ApiConversationListItem[] }>(
      `/conversations${keyword ? `?keyword=${encodeURIComponent(keyword)}` : ''}`,
    ),

  getConversation: (id: number) =>
    request<{
      data: {
        conversation: ApiConversationListItem & { created_at: string };
        messages: ApiConversationDetailMessage[];
      };
    }>(`/conversations/${id}`),

  deleteConversation: (id: number) =>
    request<{ message: string }>(`/conversations/${id}`, {
      method: 'DELETE',
    }),

  sendMessage: (payload: { conversationId?: number; message: string; model?: string }) =>
    request<{
      data: {
        conversationId: number;
        assistantMessage: {
          id: number;
          role: 'assistant';
          content: string;
          model: string;
          usedSearch?: boolean;
          sources?: ChatSource[];
          images?: GeneratedImageAsset[];
        };
      };
    }>('/chat/messages', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  generateImage: (payload: GenerateImagePayload) =>
    request<{
      data: {
        conversationId: number;
        assistantMessage: {
          id: number;
          role: 'assistant';
          content: string;
          model: string;
          images: GeneratedImageAsset[];
        };
      };
    }>('/chat/images', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  streamMessage: async (
    payload: { conversationId?: number; message: string; model?: string },
    callbacks: {
      onChunk: (chunk: string) => void;
      onDone: (payload: StreamDonePayload) => void;
    },
    signal?: AbortSignal,
  ) => {
    let response: Response;

    try {
      response = await fetch(`${API_BASE_URL}/chat/messages/stream`, {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify(payload),
        signal,
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw error;
      }

      const fallback = await apiService.sendMessage(payload);
      callbacks.onDone({
        type: 'done',
        conversationId: fallback.data.conversationId,
        assistantMessage: fallback.data.assistantMessage,
      });
      return;
    }

    if (!response.ok || !response.body) {
      const data = (await response.json().catch(() => ({}))) as { message?: string };

      if (response.ok && !response.body) {
        const fallback = await apiService.sendMessage(payload);
        callbacks.onDone({
          type: 'done',
          conversationId: fallback.data.conversationId,
          assistantMessage: fallback.data.assistantMessage,
        });
        return;
      }

      throw new Error(data.message || '流式请求失败');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split('\n\n');
      buffer = events.pop() || '';

      for (const event of events) {
        const line = event.split('\n').find((item) => item.trim().startsWith('data:'));
        if (!line) continue;

        const payloadText = line.replace(/^data:\s*/, '').trim();
        if (!payloadText) continue;

        const parsed = JSON.parse(payloadText) as
          | { type: 'chunk'; content: string }
          | StreamDonePayload;

        if (parsed.type === 'chunk') {
          callbacks.onChunk(parsed.content);
        }

        if (parsed.type === 'done') {
          callbacks.onDone(parsed);
        }
      }
    }
  },
};
