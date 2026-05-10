import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { JwtUser } from '../types/api';

export const signToken = (payload: JwtUser) =>
  jwt.sign(payload, env.jwtSecret, { expiresIn: '7d' });

export const verifyToken = (token: string) =>
  jwt.verify(token, env.jwtSecret) as JwtUser;
