import jwt from 'jsonwebtoken';
import * as usuarioModel from '../models/usuarioModel.js';

export async function exigirLogin(req, res, next) {
  const authorization = req.headers.authorization;
  if (!authorization || !authorization.startsWith('Bearer ')) {
    return res.status(401).json({ erro: 'Token ausente' });
  }
  const token = authorization.split(' ')[1];

  let dadosDoToken;
  try {
    dadosDoToken = jwt.verify(token, process.env.JWT_SECRET);
  } catch (erro) {
    return res.status(401).json({ erro: 'Token inválido ou expirado' });
  }

  // O token só diz QUEM é. O que a pessoa pode fazer (ex.: admin) vem sempre do banco.
  const usuario = await usuarioModel.buscarPorUid(dadosDoToken.sub);
  if (!usuario) {
    return res.status(401).json({ erro: 'Usuário não encontrado' });
  }

  req.usuario = usuario;
  next();
}
