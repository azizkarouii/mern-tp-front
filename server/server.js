import 'dotenv/config'; // Charge GEMINI_API_KEY, MONGODB_URI, JWT_SECRET et CORS_ORIGINS depuis .env
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import articleRoutes from './routes/articleRoutes.js';
import userRoutes from './routes/userRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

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

// Middleware pour parser le corps des requetes en JSON
app.use(express.json());

// 2. Sonde de disponibilite verifiee par Render a chaque deploiement
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: process.env.MONGODB_URI
      ? (mongoose.connection.readyState === 1 ? 'connected' : 'connecting')
      : 'memory-demo',
    uptimeSeconds: Math.floor(process.uptime())
  });
});

app.use('/api/auth', authRoutes); // Routeur Auth (Seance 8)
app.use('/api/ai', aiRoutes); // Routeur IA (/draft & /summarize)
app.use('/api/articles', articleRoutes); // Articles MongoDB
app.use('/api/users', userRoutes); // Utilisateurs MongoDB

app.get('/', (req, res) => {
  res.json({
    message: "Bonjour, je suis l'API du blog - Serveur Modulaire Opérationnel (SoC)"
  });
});

app.get('/about', (req, res) => {
  res.json({
    application: 'API du blog',
    nom: 'Mohamed Aziz Karoui',
    version: '1.0.0'
  });
});

app.post('/contact', (req, res) => {
  const { email, message } = req.body;

  if (!email || !message) {
    return res.status(400).json({
      error: "L'email et le message sont obligatoires"
    });
  }

  res.status(200).json({
    message: 'Merci, votre message a bien été reçu'
  });
});

(async () => {
  try {
    // 1. Établissement de la connexion distante
    await connectDB(process.env.MONGODB_URI);

    // 2. Démarrage de l'écoute du serveur HTTP
    app.listen(PORT, () => {
      console.log(`Serveur MERN en écoute sur http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Erreur critique de démarrage du serveur :', err.message);
    process.exit(1);
  }
})();
