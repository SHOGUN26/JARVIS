import pool from '../db/index.js';
import { extraireTexte } from '../services/extractionService.js';
import { genererResume } from '../services/resumeService.js';

export const creerResume = async (req, res) => {
  try {
    const { id_document } = req.params;

    // 1. Récupérer le document en base (et vérifier qu'il appartient bien à l'utilisateur connecté)
    const docResult = await pool.query(
      'SELECT * FROM documents WHERE id_document = $1 AND id_utilisateur = $2',
      [id_document, req.utilisateur.id_utilisateur]
    );

    if (docResult.rows.length === 0) {
      return res.status(404).json({ error: 'Document introuvable' });
    }

    const document = docResult.rows[0];

    // 2. Extraire le texte du fichier
    const texte = await extraireTexte(document.url_fichier, document.nom_fichier);

    // 3. Générer le résumé via Gemini
    const contenuResume = await genererResume(texte);

    // 4. Insérer le résumé en base
    const result = await pool.query(
      `INSERT INTO resumes (contenu, id_document)
       VALUES ($1, $2)
       RETURNING *`,
      [contenuResume, id_document]
    );

    res.status(201).json(result.rows[0]);

  } catch (err) {
    console.error(err);
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Un résumé existe déjà pour ce document' });
    }
    res.status(500).json({ error: 'Erreur serveur' });
  }
};