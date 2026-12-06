import 'dotenv/config'; // Charge GEMINI_API_KEY et CORS_ORIGINS depuis .env
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import { protect } from './middleware/authMiddleware.js';

const app = express();
const PORT = 5000;

// 1. CORS dynamique : autorise localhost en dev + l'URL Vercel en production
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Origine bloquee par CORS_ORIGINS'));
  }
}));
app.use(express.json());

// 2. Sonde de disponibilite verifiee par Render a chaque deploiement
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: 'memory-demo',
    uptimeSeconds: Math.floor(process.uptime())
  });
});

let articles = [
  {
    id: 1,
    titre: 'Securite Stateless avec JWT',
    auteur: 'Dr. Abdelweheb GUEDDES',
    categorie: 'Cybersecurite',
    contenu: 'Un jeton JWT signe avec HMAC-SHA256 permet au serveur Express de verifier l identite du client sans stocker de session en RAM.'
  },
  {
    id: 2,
    titre: 'Gestion de Session dans Redux Toolkit',
    auteur: 'Ing. Slim',
    categorie: 'Architecture',
    contenu: 'Stocker { user, token } dans un authSlice Redux permet de suivre auth/loginSuccess et auth/logout en direct dans Redux DevTools.'
  },
  {
    id: 3,
    titre: 'Composant Sentinelle ProtectedRoute',
    auteur: 'Dr. Abdelweheb GUEDDES',
    categorie: 'Front-End',
    contenu: 'Un wrapper de 8 lignes lit state.auth.user via useSelector() et redirige les visiteurs non connectes vers /login.'
  }
];

app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);

app.get('/api/articles', (req, res) => res.status(200).json(articles));

app.get('/api/articles/:id', (req, res) => {
  const article = articles.find((a) => a.id === parseInt(req.params.id, 10));
  if (!article) return res.status(404).json({ message: 'Article introuvable.' });
  res.status(200).json(article);
});

app.post('/api/articles', protect, (req, res) => {
  const { titre, categorie, contenu } = req.body;
  if (!titre || !contenu) {
    return res.status(400).json({ message: 'Titre et contenu requis.' });
  }
  const nouvelArticle = {
    id: Date.now(),
    titre,
    categorie: categorie || 'Cybersecurite',
    auteur: req.user.name,
    contenu
  };
  articles = [nouvelArticle, ...articles];
  res.status(201).json(nouvelArticle);
});

app.delete('/api/articles/:id', protect, (req, res) => {
  const id = parseInt(req.params.id, 10);
  articles = articles.filter((a) => a.id !== id);
  res.status(200).json({ message: 'Article supprime.', id });
});

app.listen(PORT, () => {
  console.log(`[API Express + JWT] Serveur actif sur http://localhost:${PORT}`);
  console.log('Compte test : etudiant@polytecsousse.tn / mern2026');
});
