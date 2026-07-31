import express from 'express';
import { register, login, monProfil, modifierProfil } from '../controllers/authController.js';import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authMiddleware, monProfil);
router.put('/me', authMiddleware, modifierProfil);

export default router;