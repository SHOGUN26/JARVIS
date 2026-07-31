import express from 'express';
import { uploadDocument, listerDocuments, obtenirDocument, supprimerDocument } from '../controllers/documentController.js';import { authMiddleware } from '../middlewares/authMiddleware.js';
import upload from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.post('/upload', authMiddleware, upload.single('document'), uploadDocument);
router.get('/', authMiddleware, listerDocuments);
router.get('/:id_document', authMiddleware, obtenirDocument);
router.delete('/:id_document', authMiddleware, supprimerDocument);

export default router;