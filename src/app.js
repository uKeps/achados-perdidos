import express from 'express';
import { authRouter, exigirLogin } from './auth.js';
import { itensRouter } from './itens.js';
import { reivindicacoesRouter } from './reivindicacoes.js';

export const app = express();

app.use(express.json());

app.use('/auth', authRouter);

// Toda rota abaixo desta linha exige um JWT válido.
app.use(exigirLogin);
app.use('/itens', itensRouter);
app.use(reivindicacoesRouter);

app.use((err, req, res, next) => {
  // Códigos do Postgres: 22xxx = dado inválido (ex.: id "abc"), 23514 = CHECK falhou, 23505 = duplicado.
  if (err.code?.startsWith('22') || err.code === '23514') {
    return res.status(400).json({ erro: 'Dados inválidos' });
  }
  if (err.code === '23505') return res.status(409).json({ erro: 'Registro já existe' });
  if (err.status && err.status < 500) return res.status(err.status).json({ erro: err.message });

  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor' });
});
