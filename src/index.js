import express from 'express';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import documentRoutes from './routes/documentRoutes.js';
import resumeRoutes from './routes/resumeRoute.js';
import ficheRoutes from './routes/ficheRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json()); // indispensable pour lire req.body en JSON
app.use(express.static('public'));

app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/fiches', ficheRoutes);

app.get('/', (req, res) => {
  res.redirect('/html/index.html');
});

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});