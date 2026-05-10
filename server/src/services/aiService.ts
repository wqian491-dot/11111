import { env } from '../config/env';
import { ChatCompletionResult, GeneratedImageResult } from '../types/api';

interface MessageInput {
  role: 'user' | 'assistant';
  content: string;
}

interface RuntimeAiOptions {
  apiKey?: string;
  model?: string;
  size?: string;
}

const buildMessages = (messages: MessageInput[]) => [
  {
    role: 'system',
    content:
      '你是一个中文 AI 助手。请优先基于系统提供的实时信息和联网检索结果回答；如果结果不足，要明确说明不确定性，但不要假装无法联网。',
  },
  ...messages,
];

const normalizeApiKey = (value?: string) => {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === 'your-deepseek-api-key') {
    return '';
  }
  return trimmed;
};

const resolveApiKey = (options?: RuntimeAiOptions) =>
  normalizeApiKey(options?.apiKey) || normalizeApiKey(env.openAiApiKey);

const buildAuthHeaders = (apiKey: string) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${apiKey}`,
});

const normalizeImageUrl = (item: { url?: string; b64_json?: string }) => {
  if (item.url) {
    return item.url;
  }

  if (item.b64_json) {
    return `data:image/png;base64,${item.b64_json}`;
  }

  return '';
};

export const validateAiConnection = async (options?: RuntimeAiOptions) => {
  const apiKey = resolveApiKey(options);

  if (!apiKey) {
    return {
      ok: false,
      message: '未检测到有效的 DeepSeek API Key',
      model: env.defaultModel,
    };
  }

  const response = await fetch(`${env.openAiBaseUrl}/models`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek 连接失败: ${response.status} ${errorText}`);
  }

  return {
    ok: true,
    message: 'DeepSeek 已连接',
    model: env.defaultModel,
  };
};

export const generateChatCompletion = async (
  messages: MessageInput[],
  model?: string,
  options?: RuntimeAiOptions,
): Promise<ChatCompletionResult> => {
  const apiKey = resolveApiKey(options);

  if (!apiKey) {
    const lastUserMessage =
      [...messages].reverse().find((item) => item.role === 'user')?.content ?? '';

    return {
      content: `当前还没有配置 AI 服务密钥。你刚刚发送的是：${lastUserMessage}`,
      model: model || env.defaultModel,
    };
  }

  const response = await fetch(`${env.openAiBaseUrl}/chat/completions`, {
    method: 'POST',
    headers: buildAuthHeaders(apiKey),
    body: JSON.stringify({
      model: model || env.defaultModel,
      messages: buildMessages(messages),
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`AI 接口调用失败: ${response.status} ${errorText}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    model?: string;
  };

  return {
    content: data.choices?.[0]?.message?.content?.trim() || 'AI 未返回内容',
    model: data.model || model || env.defaultModel,
  };
};

export const streamChatCompletion = async (
  messages: MessageInput[],
  onChunk: (text: string) => void,
  model?: string,
  options?: RuntimeAiOptions,
): Promise<ChatCompletionResult> => {
  const apiKey = resolveApiKey(options);

  if (!apiKey) {
    const fallback = await generateChatCompletion(messages, model, options);
    onChunk(fallback.content);
    return fallback;
  }

  const response = await fetch(`${env.openAiBaseUrl}/chat/completions`, {
    method: 'POST',
    headers: buildAuthHeaders(apiKey),
    body: JSON.stringify({
      model: model || env.defaultModel,
      messages: buildMessages(messages),
      temperature: 0.7,
      stream: true,
    }),
  });

  if (!response.ok || !response.body) {
    const errorText = await response.text();
    throw new Error(`AI 流式接口调用失败: ${response.status} ${errorText}`);
  }

  const decoder = new TextDecoder();
  const reader = response.body.getReader();
  let buffer = '';
  let content = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;

      const payload = trimmed.replace(/^data:\s*/, '');
      if (payload === '[DONE]') continue;

      try {
        const json = JSON.parse(payload) as {
          model?: string;
          choices?: Array<{
            delta?: { content?: string };
          }>;
        };

        const chunkText = json.choices?.[0]?.delta?.content ?? '';
        if (chunkText) {
          content += chunkText;
          onChunk(chunkText);
        }
      } catch {
        continue;
      }
    }
  }

  return {
    content: content || 'AI 未返回内容',
    model: model || env.defaultModel,
  };
};

export const generateImages = async (
  prompt: string,
  options?: RuntimeAiOptions,
): Promise<GeneratedImageResult> => {
  const apiKey = resolveApiKey(options);

  if (!apiKey) {
    throw new Error('请先配置可用的图片模型 API Key');
  }

  const response = await fetch(`${env.openAiBaseUrl}/images/generations`, {
    method: 'POST',
    headers: buildAuthHeaders(apiKey),
    body: JSON.stringify({
      model: options?.model || env.imageModel,
      prompt,
      size: options?.size || env.imageSize,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`图片生成失败: ${response.status} ${errorText}`);
  }

  const data = (await response.json()) as {
    data?: Array<{
      url?: string;
      b64_json?: string;
      revised_prompt?: string;
    }>;
    model?: string;
  };

  const images =
    data.data
      ?.map((item) => ({
        url: normalizeImageUrl(item),
        revisedPrompt: item.revised_prompt,
      }))
      .filter((item) => item.url) ?? [];

  if (images.length === 0) {
    throw new Error('图片模型未返回可展示的图片内容');
  }

  return {
    model: data.model || options?.model || env.imageModel,
    prompt,
    images,
  };
};
