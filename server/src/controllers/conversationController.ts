import { Response } from 'express';
import { isDatabaseAvailable, pool } from '../config/db';
import { AuthRequest } from '../types/api';
import { asyncHandler } from '../utils/asyncHandler';
import { memoryStore } from '../services/memoryStore';

export const listConversations = asyncHandler(async (req: AuthRequest, res: Response) => {
  const keyword = String(req.query.keyword ?? '').trim();

  if (!isDatabaseAvailable()) {
    return res.json({
      data: memoryStore.listConversations(req.user!.userId, keyword),
    });
  }

  const params: Array<string | number> = [req.user!.userId];
  let sql = `
      SELECT id, title, model, preview, updated_at
      FROM conversations
      WHERE user_id = ?
    `;

  if (keyword) {
    sql += ' AND (title LIKE ? OR preview LIKE ?)';
    params.push(`%${keyword}%`, `%${keyword}%`);
  }

  sql += ' ORDER BY updated_at DESC';

  const [rows] = await pool.query(sql, params);
  res.json({ data: rows });
});

export const getConversationDetail = asyncHandler(async (req: AuthRequest, res: Response) => {
  const conversationId = Number(req.params.id);

  if (!isDatabaseAvailable()) {
    const detail = memoryStore.getConversation(req.user!.userId, conversationId);
    if (!detail) {
      return res.status(404).json({ message: '会话不存在' });
    }
    return res.json({ data: detail });
  }

  const [conversations] = await pool.query(
    'SELECT id, title, model, preview, created_at, updated_at FROM conversations WHERE id = ? AND user_id = ? LIMIT 1',
    [conversationId, req.user!.userId],
  );

  const conversation = (conversations as unknown[])[0];
  if (!conversation) {
    return res.status(404).json({ message: '会话不存在' });
  }

  const [messages] = await pool.query(
    'SELECT id, role, content, created_at FROM messages WHERE conversation_id = ? ORDER BY id ASC',
    [conversationId],
  );

  res.json({
    data: {
      conversation,
      messages,
    },
  });
});

export const deleteConversation = asyncHandler(async (req: AuthRequest, res: Response) => {
  const conversationId = Number(req.params.id);

  if (!isDatabaseAvailable()) {
    const deleted = memoryStore.deleteConversation(req.user!.userId, conversationId);
    if (!deleted) {
      return res.status(404).json({ message: '会话不存在' });
    }
    return res.json({ message: '删除成功' });
  }

  const [result] = await pool.query('DELETE FROM conversations WHERE id = ? AND user_id = ?', [
    conversationId,
    req.user!.userId,
  ]);

  const affectedRows = (result as { affectedRows: number }).affectedRows;
  if (!affectedRows) {
    return res.status(404).json({ message: '会话不存在' });
  }

  res.json({ message: '删除成功' });
});
