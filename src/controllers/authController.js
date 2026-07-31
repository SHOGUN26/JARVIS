import bcrypt from 'bcrypt';
import pool from '../db/index.js';
import jwt from 'jsonwebtoken';

export const register = async (req, res) => {
  try {
    const { nom, email, mot_de_passe } = req.body;

    // 1. Vérifier que les champs obligatoires sont présents
    if (!nom || !email || !mot_de_passe) {
      return res.status(400).json({ error: 'Tous les champs sont obligatoires' });
    }

    // 2. Hasher le mot de passe (10 = saltRounds)
    const hash = await bcrypt.hash(mot_de_passe, 10);

    // 3. Insérer l'utilisateur en base
    const result = await pool.query(
      `INSERT INTO utilisateurs (nom, email, mot_de_passe)
       VALUES ($1, $2, $3)
       RETURNING id_utilisateur, nom, email, date_creation`,
      [nom, email, hash]
    );

    // 4. Renvoyer l'utilisateur créé (jamais le hash !)
    res.status(201).json(result.rows[0]);

  } catch (err) {
    console.error(err);
    // Cas fréquent : email déjà utilisé (contrainte UNIQUE violée)
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Cet email est déjà utilisé' });
    }
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, mot_de_passe } = req.body;

    // 1. Vérifier que les champs sont présents
    if (!email || !mot_de_passe) {
      return res.status(400).json({ error: 'Email et mot de passe requis' });
    }

    // 2. Chercher l'utilisateur par email
    const result = await pool.query(
      'SELECT * FROM utilisateurs WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    const utilisateur = result.rows[0];

    // 3. Comparer le mot de passe fourni avec le hash stocké
    const motDePasseValide = await bcrypt.compare(mot_de_passe, utilisateur.mot_de_passe);

    if (!motDePasseValide) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    // 4. Générer le token JWT
    const token = jwt.sign(
      { id_utilisateur: utilisateur.id_utilisateur, email: utilisateur.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // 5. Renvoyer le token (jamais le mot de passe/hash)
    res.status(200).json({
      token,
      utilisateur: {
        id_utilisateur: utilisateur.id_utilisateur,
        nom: utilisateur.nom,
        email: utilisateur.email
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const monProfil = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id_utilisateur, nom, email, date_creation FROM utilisateurs WHERE id_utilisateur = $1',
      [req.utilisateur.id_utilisateur]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Utilisateur introuvable' });
    }

    res.status(200).json(result.rows[0]);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};
export const modifierProfil = async (req, res) => {
  try {
    const { nom, email, ancien_mot_de_passe, nouveau_mot_de_passe } = req.body;
    const idUtilisateur = req.utilisateur.id_utilisateur;

    // 1. Récupérer l'utilisateur actuel (utile pour vérifier l'ancien mot de passe)
    const userResult = await pool.query(
      'SELECT * FROM utilisateurs WHERE id_utilisateur = $1',
      [idUtilisateur]
    );

    const utilisateur = userResult.rows[0];

    // 2. Si changement de mot de passe demandé, vérifier l'ancien
    let nouveauHash = utilisateur.mot_de_passe;

    if (nouveau_mot_de_passe) {
      if (!ancien_mot_de_passe) {
        return res.status(400).json({ error: 'Ancien mot de passe requis pour le changer' });
      }

      const motDePasseValide = await bcrypt.compare(ancien_mot_de_passe, utilisateur.mot_de_passe);

      if (!motDePasseValide) {
        return res.status(401).json({ error: 'Ancien mot de passe incorrect' });
      }

      nouveauHash = await bcrypt.hash(nouveau_mot_de_passe, 10);
    }

    // 3. Mettre à jour (garde les valeurs actuelles si non fournies)
    const result = await pool.query(
      `UPDATE utilisateurs
       SET nom = $1, email = $2, mot_de_passe = $3
       WHERE id_utilisateur = $4
       RETURNING id_utilisateur, nom, email, date_creation`,
      [nom || utilisateur.nom, email || utilisateur.email, nouveauHash, idUtilisateur]
    );

    res.status(200).json(result.rows[0]);

  } catch (err) {
    console.error(err);
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Cet email est déjà utilisé' });
    }
    res.status(500).json({ error: 'Erreur serveur' });
  }
};