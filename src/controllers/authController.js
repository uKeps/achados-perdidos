import { signInWithEmailAndPassword } from 'firebase/auth';
import { firebaseAuth } from '../config/firebase.js';
import { criarToken } from '../utils/jwt.js';
import * as usuarioModel from '../models/usuarioModel.js';

export async function login(req, res) {
  const dados = req.body || {};
  if (!dados.email || !dados.senha) {
    return res.status(400).json({ erro: 'email e senha são obrigatórios' });
  }

  // Quem confere o email e a senha é o Firebase (autenticação externa).
  let usuarioFirebase;
  try {
    const credencial = await signInWithEmailAndPassword(firebaseAuth, dados.email, dados.senha);
    usuarioFirebase = credencial.user;
  } catch (erro) {
    return res.status(401).json({ erro: 'Email ou senha inválidos' });
  }

  await usuarioModel.salvar(usuarioFirebase.uid, usuarioFirebase.email);

  const token = await criarToken(usuarioFirebase.uid, usuarioFirebase.email);
  res.json({ token });
}
