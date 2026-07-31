import path from 'path';
import cloudinary from '../config/cloudinary.js';
import pool from '../db/index.js';
import { corrigerEncodage } from '../utils/encodage.js';

export const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Aucun fichier reçu' });
    }
    req.file.originalname = corrigerEncodage(req.file.originalname);
    const titre = path.basename(req.file.originalname, path.extname(req.file.originalname));

    const resultatCloudinary = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { resource_type: 'raw', folder: 'jarvis-documents' },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });

    const result = await pool.query(
      `INSERT INTO documents (titre, nom_fichier, url_fichier, id_utilisateur)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [titre, req.file.originalname, resultatCloudinary.secure_url, req.utilisateur.id_utilisateur]
    );

    res.status(201).json(result.rows[0]);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const listerDocuments = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM documents WHERE id_utilisateur = $1 ORDER BY date_ajout DESC',
      [req.utilisateur.id_utilisateur]
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const obtenirDocument = async (req, res) => {
  try {
    const { id_document } = req.params;

    const docResult = await pool.query(
      'SELECT * FROM documents WHERE id_document = $1 AND id_utilisateur = $2',
      [id_document, req.utilisateur.id_utilisateur]
    );

    if (docResult.rows.length === 0) {
      return res.status(404).json({ error: 'Document introuvable' });
    }

    const resumeResult = await pool.query(
      'SELECT * FROM resumes WHERE id_document = $1',
      [id_document]
    );

    const ficheResult = await pool.query(
      'SELECT * FROM fiches_revision WHERE id_document = $1',
      [id_document]
    );

    res.status(200).json({
      document: docResult.rows[0],
      resume: resumeResult.rows[0] || null,
      fiche: ficheResult.rows[0] || null,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};
export const supprimerDocument = async (req, res) => {
  try {
    const { id_document } = req.params;

    const result = await pool.query(
      'DELETE FROM documents WHERE id_document = $1 AND id_utilisateur = $2 RETURNING *',
      [id_document, req.utilisateur.id_utilisateur]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Document introuvable' });
    }

    res.status(200).json({ message: 'Document supprimé avec succès' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};