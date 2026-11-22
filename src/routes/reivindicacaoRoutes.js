import { Router } from 'express';
import * as reivindicacaoController from '../controllers/reivindicacaoController.js';

export const reivindicacaoRoutes = Router();

reivindicacaoRoutes.post('/itens/:id/reivindicacoes', reivindicacaoController.criar);
reivindicacaoRoutes.get('/itens/:id/reivindicacoes', reivindicacaoController.listarDoItem);
reivindicacaoRoutes.get('/reivindicacoes/minhas', reivindicacaoController.listarMinhas);
reivindicacaoRoutes.patch('/reivindicacoes/:id', reivindicacaoController.decidir);
