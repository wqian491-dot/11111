import { Router } from 'express';
import { generateImageMessage, sendMessage, streamMessage } from '../controllers/chatController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

router.post('/messages', authMiddleware, sendMessage);
router.post('/messages/stream', authMiddleware, streamMessage);
router.post('/images', authMiddleware, generateImageMessage);

export default router;
