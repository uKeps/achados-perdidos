import jwt from 'jsonwebtoken';
import { firebaseAuth } from '../config/firebase.js';
import * as usuarioModel from '../models/usuarioModel.js';

export async function login(req, res) {
  const idToken = req.body && req.body.idToken;
  if (!idToken) {
    return res.status(400).json({ erro: 'idToken é obrigatório' });
  }

  let usuarioFirebase;
  try {
    usuarioFirebase = await firebaseAuth.verifyIdToken(idToken);
  } catch (erro) {
    return res.status(401).json({ erro: 'Token do Firebase inválido' });
  }

  await usuarioModel.salvar(usuarioFirebase.uid, usuarioFirebase.email);

  const token = jwt.sign(
    { sub: usuarioFirebase.uid, email: usuarioFirebase.email },
    process.env.JWT_SECRET,
    { expiresIn: '1h' },
  );
  res.json({ token });
}
