import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';

type Role = 'user' | 'assistant';

interface StoredImageAsset {
  url: string;
  revisedPrompt?: string;
}

interface MemoryUser {
  id: number;
  username: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

interface MemoryConversation {
  id: number;
  userId: number;
  title: string;
  model: string | null;
  preview: string | null;
  createdAt: string;
  updatedAt: string;
}

interface MemoryMessage {
  id: number;
  conversationId: number;
  role: Role;
  content: string;
  images?: StoredImageAsset[];
  createdAt: string;
}

interface PersistedState {
  users: MemoryUser[];
  conversations: MemoryConversation[];
  messages: MemoryMessage[];
  userIdSeed: number;
  conversationIdSeed: number;
  messageIdSeed: number;
}

const dataDir = path.resolve(process.cwd(), 'server', 'data');
const dataFile = path.join(dataDir, 'memory-store.json');

const defaultState = (): PersistedState => ({
  users: [],
  conversations: [],
  messages: [],
  userIdSeed: 1,
  conversationIdSeed: 1,
  messageIdSeed: 1,
});

const ensureDataFile = () => {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify(defaultState(), null, 2), 'utf-8');
  }
};

const loadState = (): PersistedState => {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(dataFile, 'utf-8');
    return JSON.parse(raw) as PersistedState;
  } catch {
    return defaultState();
  }
};

let state = loadState();

const saveState = () => {
  ensureDataFile();
  fs.writeFileSync(dataFile, JSON.stringify(state, null, 2), 'utf-8');
};

const nowIso = () => new Date().toISOString();

const ensureDefaultAccount = () => {
  const existing = state.users.find(
    (user) => user.username === 'lumina' || user.email === 'lumina@example.com',
  );
  if (existing) {
    return;
  }

  state.users.push({
    id: state.userIdSeed++,
    username: 'lumina',
    email: 'lumina@example.com',
    passwordHash: bcrypt.hashSync('Lumina123456', 10),
    createdAt: nowIso(),
  });
  saveState();
};

ensureDefaultAccount();

export const memoryStore = {
  async createUser(username: string, email: string, password: string) {
    const existing = state.users.find((user) => user.username === username || user.email === email);
    if (existing) {
      throw new Error('用户名或邮箱已存在');
    }

    const user: MemoryUser = {
      id: state.userIdSeed++,
      username,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      createdAt: nowIso(),
    };

    state.users.push(user);
    saveState();
    return user;
  },

  async findUserByAccount(account: string) {
    return state.users.find((user) => user.email === account || user.username === account) || null;
  },

  findUserById(id: number) {
    return state.users.find((user) => user.id === id) || null;
  },

  listConversations(userId: number, keyword = '') {
    const normalized = keyword.trim().toLowerCase();
    return state.conversations
      .filter((conversation) => conversation.userId === userId)
      .filter((conversation) => {
        if (!normalized) return true;
        return (
          conversation.title.toLowerCase().includes(normalized) ||
          (conversation.preview || '').toLowerCase().includes(normalized)
        );
      })
      .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))
      .map((conversation) => ({
        id: conversation.id,
        title: conversation.title,
        model: conversation.model,
        preview: conversation.preview,
        updated_at: conversation.updatedAt,
      }));
  },

  getConversation(userId: number, conversationId: number) {
    const conversation = state.conversations.find(
      (item) => item.id === conversationId && item.userId === userId,
    );
    if (!conversation) return null;

    const conversationMessages = state.messages
      .filter((message) => message.conversationId === conversationId)
      .sort((a, b) => a.id - b.id)
      .map((message) => ({
        id: message.id,
        role: message.role,
        content: message.content,
        images: message.images,
        created_at: message.createdAt,
      }));

    return {
      conversation: {
        id: conversation.id,
        title: conversation.title,
        model: conversation.model,
        preview: conversation.preview,
        created_at: conversation.createdAt,
        updated_at: conversation.updatedAt,
      },
      messages: conversationMessages,
    };
  },

  deleteConversation(userId: number, conversationId: number) {
    const index = state.conversations.findIndex(
      (item) => item.id === conversationId && item.userId === userId,
    );
    if (index === -1) return false;

    state.conversations.splice(index, 1);
    state.messages = state.messages.filter((message) => message.conversationId !== conversationId);
    saveState();
    return true;
  },

  ensureConversation(
    userId: number,
    conversationId: number | undefined,
    firstMessage: string,
    model?: string,
  ) {
    if (conversationId) {
      const existing = state.conversations.find(
        (conversation) => conversation.id === conversationId && conversation.userId === userId,
      );
      if (!existing) {
        throw new Error('会话不存在');
      }
      return existing.id;
    }

    const timestamp = nowIso();
    const conversation: MemoryConversation = {
      id: state.conversationIdSeed++,
      userId,
      title: firstMessage.trim().slice(0, 50) || '新对话',
      model: model || null,
      preview: firstMessage.trim().slice(0, 120),
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    state.conversations.push(conversation);
    saveState();
    return conversation.id;
  },

  listMessageHistory(conversationId: number) {
    return state.messages
      .filter((message) => message.conversationId === conversationId)
      .sort((a, b) => a.id - b.id)
      .map((message) => ({
        role: message.role,
        content: message.content,
        images: message.images,
      }));
  },

  addMessage(
    conversationId: number,
    role: Role,
    content: string,
    images?: StoredImageAsset[],
  ) {
    const message: MemoryMessage = {
      id: state.messageIdSeed++,
      conversationId,
      role,
      content,
      images,
      createdAt: nowIso(),
    };
    state.messages.push(message);
    saveState();
    return message.id;
  },

  updateConversationAfterReply(
    conversationId: number,
    userMessage: string,
    assistantContent: string,
    model: string,
  ) {
    const conversation = state.conversations.find((item) => item.id === conversationId);
    if (!conversation) return;

    conversation.title = userMessage.trim().slice(0, 50) || '新对话';
    conversation.model = model;
    conversation.preview = assistantContent.slice(0, 120);
    conversation.updatedAt = nowIso();
    saveState();
  },
};
