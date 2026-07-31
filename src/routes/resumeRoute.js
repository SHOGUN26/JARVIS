import express from 'express';
import { creerResume } from '../controllers/resumeController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/:id_document', authMiddleware, creerResume);

export default router;