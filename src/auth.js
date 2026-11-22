import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID });

export const authRouter = Router();

authRouter.post('/login', async (req, res) => {
  const { idToken } = req.body ?? {};
  if (!idToken) return res.status(400).json({ erro: 'idToken é obrigatório' });

  let usuarioFirebase;
  try {
    usuarioFirebase = await getAuth().verifyIdToken(idToken);
  } catch {
    return res.status(401).json({ erro: 'Token do Firebase inválido' });
  }

  const token = jwt.sign(
    { sub: usuarioFirebase.uid, email: usuarioFirebase.email },
    process.env.JWT_SECRET,
    { expiresIn: '1h' },
  );
  res.json({ token });
});

export function exigirLogin(req, res, next) {
  const [tipo, token] = req.headers.authorization?.split(' ') ?? [];
  if (tipo !== 'Bearer' || !token) return res.status(401).json({ erro: 'Token ausente' });

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    next();
  } catch {
    res.status(401).json({ erro: 'Token inválido ou expirado' });
  }
}
