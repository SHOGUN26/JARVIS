import express from 'express';
import { creerFiche } from '../controllers/ficheController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/:id_document', authMiddleware, creerFiche);

export default router;