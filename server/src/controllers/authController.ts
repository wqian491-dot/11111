import bcrypt from 'bcryptjs';
import { Request, Response } from 'express';
import { isDatabaseAvailable, pool } from '../config/db';
import { validateAiConnection } from '../services/aiService';
import { asyncHandler } from '../utils/asyncHandler';
import { signToken } from '../utils/jwt';
import { AuthRequest } from '../types/api';
import { memoryStore } from '../services/memoryStore';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { username, email, password } = req.body as {
    username?: string;
    email?: string;
    password?: string;
  };

  if (!username || !email || !password) {
    return res.status(400).json({ message: 'username、email、password 必填' });
  }

  if (!isDatabaseAvailable()) {
    const user = await memoryStore.createUser(username, email, password);
    const token = signToken({ userId: user.id, username: user.username, email: user.email });
    return res.status(201).json({
      message: '注册成功（本地模式）',
      data: {
        token,
        user: { id: user.id, username: user.username, email: user.email },
      },
    });
  }

  const [existing] = await pool.query(
    'SELECT id FROM users WHERE email = ? OR username = ? LIMIT 1',
    [email, username],
  );

  if ((existing as unknown[]).length > 0) {
    return res.status(409).json({ message: '用户名或邮箱已存在' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
    [username, email, passwordHash],
  );

  const userId = (result as { insertId: number }).insertId;
  const token = signToken({ userId, username, email });

  res.status(201).json({
    message: '注册成功',
    data: {
      token,
      user: { id: userId, username, email },
    },
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { account, password } = req.body as {
    account?: string;
    password?: string;
  };

  if (!account || !password) {
    return res.status(400).json({ message: 'account 和 password 必填' });
  }

  if (!isDatabaseAvailable()) {
    const user = await memoryStore.findUserByAccount(account);
    if (!user) {
      return res.status(401).json({ message: '账号或密码错误' });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ message: '账号或密码错误' });
    }

    const token = signToken({
      userId: user.id,
      username: user.username,
      email: user.email,
    });

    return res.json({
      message: '登录成功（本地模式）',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
        },
      },
    });
  }

  const [rows] = await pool.query(
    'SELECT id, username, email, password_hash FROM users WHERE email = ? OR username = ? LIMIT 1',
    [account, account],
  );

  const user = (rows as Array<{
    id: number;
    username: string;
    email: string;
    password_hash: string;
  }>)[0];

  if (!user) {
    return res.status(401).json({ message: '账号或密码错误' });
  }

  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) {
    return res.status(401).json({ message: '账号或密码错误' });
  }

  const token = signToken({
    userId: user.id,
    username: user.username,
    email: user.email,
  });

  res.json({
    message: '登录成功',
    data: {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    },
  });
});

export const getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!isDatabaseAvailable()) {
    const user = memoryStore.findUserById(req.user!.userId);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    return res.json({
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        created_at: user.createdAt,
      },
    });
  }

  const [rows] = await pool.query(
    'SELECT id, username, email, created_at FROM users WHERE id = ? LIMIT 1',
    [req.user!.userId],
  );

  const user = (rows as Array<{
    id: number;
    username: string;
    email: string;
    created_at: string;
  }>)[0];

  res.json({
    data: user,
  });
});

export const validateApiKey = asyncHandler(async (req: AuthRequest, res: Response) => {
  const runtimeApiKey = String(req.headers['x-api-key'] ?? '').trim() || undefined;
  const result = await validateAiConnection({ apiKey: runtimeApiKey });
  res.json({
    data: result,
  });
});
