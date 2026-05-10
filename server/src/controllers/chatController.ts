import { Response } from 'express';
import { isDatabaseAvailable, pool } from '../config/db';
import {
  generateChatCompletion,
  generateImages,
  streamChatCompletion,
} from '../services/aiService';
import { memoryStore } from '../services/memoryStore';
import { buildRealtimeContext } from '../services/webContextService';
import { AuthRequest } from '../types/api';
import { asyncHandler } from '../utils/asyncHandler';

interface SendMessageBody {
  conversationId?: number;
  message?: string;
  model?: string;
  regenerate?: boolean;
}

interface GenerateImageBody {
  conversationId?: number;
  prompt?: string;
  model?: string;
  size?: string;
}

const ensureConversation = async (
  userId: number,
  conversationId: number | undefined,
  message: string,
  model?: string,
) => {
  if (!isDatabaseAvailable()) {
    return memoryStore.ensureConversation(userId, conversationId, message, model);
  }

  let activeConversationId = conversationId;

  if (activeConversationId) {
    const [ownedRows] = await pool.query(
      'SELECT id FROM conversations WHERE id = ? AND user_id = ? LIMIT 1',
      [activeConversationId, userId],
    );

    if ((ownedRows as unknown[]).length === 0) {
      throw new Error('会话不存在');
    }
  } else {
    const title = message.trim().slice(0, 50);
    const [createConversationResult] = await pool.query(
      'INSERT INTO conversations (user_id, title, model, preview) VALUES (?, ?, ?, ?)',
      [userId, title || '新对话', model || null, message.trim().slice(0, 120)],
    );
    activeConversationId = (createConversationResult as { insertId: number }).insertId;
  }

  return activeConversationId;
};

const loadHistory = async (conversationId: number) => {
  if (!isDatabaseAvailable()) {
    return memoryStore.listMessageHistory(conversationId);
  }

  const [historyRows] = await pool.query(
    'SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY id ASC',
    [conversationId],
  );

  return (historyRows as Array<{ role: 'user' | 'assistant'; content: string }>).map((item) => ({
    role: item.role,
    content: item.content,
  }));
};

const addUserMessage = async (conversationId: number, message: string) => {
  if (!isDatabaseAvailable()) {
    memoryStore.addMessage(conversationId, 'user', message);
    return;
  }

  await pool.query('INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?)', [
    conversationId,
    'user',
    message,
  ]);
};

const persistAssistantMessage = async (
  conversationId: number,
  userMessage: string,
  assistantContent: string,
  model: string,
  images?: Array<{ url: string; revisedPrompt?: string }>,
) => {
  const contentToStore = images?.length
    ? JSON.stringify({
        text: assistantContent,
        images,
      })
    : assistantContent;

  if (!isDatabaseAvailable()) {
    const messageId = memoryStore.addMessage(conversationId, 'assistant', contentToStore, images);
    memoryStore.updateConversationAfterReply(conversationId, userMessage, assistantContent, model);
    return messageId;
  }

  const [assistantResult] = await pool.query(
    'INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?)',
    [conversationId, 'assistant', contentToStore],
  );

  await pool.query(
    'UPDATE conversations SET title = ?, model = ?, preview = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [userMessage.trim().slice(0, 50) || '新对话', model, assistantContent.slice(0, 120), conversationId],
  );

  return (assistantResult as { insertId: number }).insertId;
};

const buildEnhancedMessage = async (message: string) => {
  const realtimeContext = await buildRealtimeContext(message.trim());
  return {
    enhancedMessage: `【系统提供的实时信息】\n${realtimeContext.contextText}\n\n【用户原始问题】\n${message.trim()}`,
    metadata: realtimeContext,
  };
};

export const sendMessage = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { conversationId, message, model } = req.body as SendMessageBody;
  const runtimeApiKey = String(req.headers['x-api-key'] ?? '').trim() || undefined;

  if (!message?.trim()) {
    return res.status(400).json({ message: 'message 不能为空' });
  }

  const activeConversationId = await ensureConversation(req.user!.userId, conversationId, message, model);
  const history = await loadHistory(activeConversationId);

  await addUserMessage(activeConversationId, message.trim());
  const { enhancedMessage, metadata } = await buildEnhancedMessage(message.trim());

  const completion = await generateChatCompletion(
    [...history, { role: 'user', content: enhancedMessage }],
    model,
    { apiKey: runtimeApiKey },
  );

  const assistantMessageId = await persistAssistantMessage(
    activeConversationId,
    message,
    completion.content,
    completion.model,
  );

  res.status(201).json({
    message: '发送成功',
    data: {
      conversationId: activeConversationId,
      assistantMessage: {
        id: assistantMessageId,
        role: 'assistant',
        content: completion.content,
        model: completion.model,
        usedSearch: metadata.usedSearch,
        sources: metadata.sources,
      },
    },
  });
});

export const streamMessage = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { conversationId, message, model } = req.body as SendMessageBody;
  const runtimeApiKey = String(req.headers['x-api-key'] ?? '').trim() || undefined;

  if (!message?.trim()) {
    return res.status(400).json({ message: 'message 不能为空' });
  }

  const activeConversationId = await ensureConversation(req.user!.userId, conversationId, message, model);
  const history = await loadHistory(activeConversationId);

  await addUserMessage(activeConversationId, message.trim());
  const { enhancedMessage, metadata } = await buildEnhancedMessage(message.trim());

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
  });

  let fullContent = '';

  const completion = await streamChatCompletion(
    [...history, { role: 'user', content: enhancedMessage }],
    (chunk) => {
      fullContent += chunk;
      res.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`);
    },
    model,
    { apiKey: runtimeApiKey },
  );

  const assistantMessageId = await persistAssistantMessage(
    activeConversationId,
    message,
    completion.content || fullContent,
    completion.model,
  );

  res.write(
    `data: ${JSON.stringify({
      type: 'done',
      conversationId: activeConversationId,
      assistantMessage: {
        id: assistantMessageId,
        role: 'assistant',
        content: completion.content || fullContent,
        model: completion.model,
        usedSearch: metadata.usedSearch,
        sources: metadata.sources,
      },
    })}\n\n`,
  );
  res.end();
});

export const generateImageMessage = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { conversationId, prompt, model, size } = req.body as GenerateImageBody;
  const runtimeApiKey = String(req.headers['x-api-key'] ?? '').trim() || undefined;

  if (!prompt?.trim()) {
    return res.status(400).json({ message: 'prompt 不能为空' });
  }

  const activeConversationId = await ensureConversation(req.user!.userId, conversationId, prompt, model);
  await addUserMessage(activeConversationId, prompt.trim());

  const result = await generateImages(prompt.trim(), {
    apiKey: runtimeApiKey,
    model,
    size,
  });

  const assistantText = `我根据你的描述生成了 ${result.images.length} 张图片，你可以直接预览或继续让我修改风格、构图、颜色和细节。`;
  const assistantMessageId = await persistAssistantMessage(
    activeConversationId,
    prompt,
    assistantText,
    result.model,
    result.images,
  );

  res.status(201).json({
    message: '图片生成成功',
    data: {
      conversationId: activeConversationId,
      assistantMessage: {
        id: assistantMessageId,
        role: 'assistant',
        content: assistantText,
        model: result.model,
        images: result.images,
      },
    },
  });
});
