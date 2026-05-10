import { NextFunction, Response } from 'express';
import { AuthRequest } from '../types/api';
import { verifyToken } from '../utils/jwt';

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: '未登录或 token 缺失' });
  }

  try {
    const token = authHeader.replace('Bearer ', '').trim();
    req.user = verifyToken(token);
    next();
  } catch {
    return res.status(401).json({ message: 'token 无效或已过期' });
  }
};
