import pool from '../db/index.js';
import { extraireTexte } from '../services/extractionService.js';
import { genererFiche } from '../services/resumeService.js';

export const creerFiche = async (req, res) => {
  try {
    const { id_document } = req.params;
    const { titre } = req.body || {};

    const docResult = await pool.query(
      'SELECT * FROM documents WHERE id_document = $1 AND id_utilisateur = $2',
      [id_document, req.utilisateur.id_utilisateur]
    );

    if (docResult.rows.length === 0) {
      return res.status(404).json({ error: 'Document introuvable' });
    }

    const document = docResult.rows[0];

    const texte = await extraireTexte(document.url_fichier, document.nom_fichier);
    const contenuFiche = await genererFiche(texte);

    const result = await pool.query(
      `INSERT INTO fiches_revision (titre, contenu, id_document)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [titre || document.titre, contenuFiche, id_document]
    );

    res.status(201).json(result.rows[0]);

  } catch (err) {
    console.error(err);
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Une fiche existe déjà pour ce document' });
    }
    res.status(500).json({ error: 'Erreur serveur' });
  }
};