import { Router } from 'express';
import { getProfile, login, register, validateApiKey } from '../controllers/authController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authMiddleware, getProfile);
router.get('/validate-key', validateApiKey);

export default router;
