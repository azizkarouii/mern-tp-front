import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../middleware/authMiddleware.js';

const router = express.Router();

// Compte test pre-enregistre : etudiant@polytecsousse.tn / mern2026
const users = [
  {
    id: 'u1',
    name: 'Etudiant Polytech',
    email: 'etudiant@polytecsousse.tn',
    passwordHash: bcrypt.hashSync('mern2026', 10),
    role: 'author'
  }
];

const signUser = (user) => {
  const token = jwt.sign({ id: user.id, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: '2h' });
  return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
};

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Tous les champs sont obligatoires.' });
  }
  if (users.find((u) => u.email === email)) {
    return res.status(400).json({ message: 'Cet email est deja enregistre.' });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = { id: `u${Date.now()}`, name, email, passwordHash, role: 'author' };
  users.push(newUser);
  res.status(201).json(signUser(newUser));
});

router.post('/login', async (req, res) => {
  const user = users.find((u) => u.email === req.body.email);
  if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
    return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
  }
  res.status(200).json(signUser(user));
});

export default router;
