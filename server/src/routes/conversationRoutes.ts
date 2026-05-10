import { Router } from 'express';
import {
  deleteConversation,
  getConversationDetail,
  listConversations,
} from '../controllers/conversationController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

router.use(authMiddleware);
router.get('/', listConversations);
router.get('/:id', getConversationDetail);
router.delete('/:id', deleteConversation);

export default router;
