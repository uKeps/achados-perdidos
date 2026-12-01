import { Router } from 'express';
import * as reivindicacaoController from '../controllers/reivindicacaoController.js';
import { exigirDonoDoItem, podeReivindicar, podeDecidir } from '../middlewares/permissoes.js';
import { validarResposta, validarDecisao } from '../middlewares/validacoes.js';

export const reivindicacaoRoutes = Router();

reivindicacaoRoutes.post(
  '/itens/:id/reivindicacoes',
  podeReivindicar,
  validarResposta,
  reivindicacaoController.criar,
);
reivindicacaoRoutes.get(
  '/itens/:id/reivindicacoes',
  exigirDonoDoItem,
  reivindicacaoController.listarDoItem,
);
reivindicacaoRoutes.get('/reivindicacoes/minhas', reivindicacaoController.listarMinhas);
reivindicacaoRoutes.patch(
  '/reivindicacoes/:id',
  podeDecidir,
  validarDecisao,
  reivindicacaoController.decidir,
);
