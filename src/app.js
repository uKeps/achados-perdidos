import express from 'express';
import cors from 'cors';
import { exigirLogin } from './middlewares/exigirLogin.js';
import { tratarErros } from './middlewares/tratarErros.js';
import { authRoutes } from './routes/authRoutes.js';
import { itemRoutes } from './routes/itemRoutes.js';
import { reivindicacaoRoutes } from './routes/reivindicacaoRoutes.js';

export const app = express();

// Libera o acesso à API a partir de outras origens (front-end, clientes HTTP no navegador).
app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);

// Toda rota abaixo desta linha exige um JWT válido.
app.use(exigirLogin);
app.use('/itens', itemRoutes);
app.use(reivindicacaoRoutes);

app.use(tratarErros);
