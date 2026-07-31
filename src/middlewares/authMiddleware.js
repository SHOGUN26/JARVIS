import jwt from 'jsonwebtoken';

export const authMiddleware = (req, res, next) => {
  // 1. Récupérer le header Authorization
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'Token manquant' });
  }

  // 2. Le header est de la forme "Bearer <token>", on extrait juste le token
  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token manquant' });
  }

  try {
    // 3. Vérifier et décoder le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Attacher les infos utilisateur à la requête pour les controllers suivants
    req.utilisateur = decoded;

    next(); // on laisse passer vers le controller

  } catch (err) {
    return res.status(401).json({ error: 'Token invalide ou expiré' });
  }
};