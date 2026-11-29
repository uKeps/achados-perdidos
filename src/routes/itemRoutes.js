import { Router } from 'express';
import * as itemController from '../controllers/itemController.js';
import { exigirDonoOuAdmin } from '../middlewares/permissoes.js';
import { validarItem } from '../middlewares/validacoes.js';

export const itemRoutes = Router();

// Ordem: primeiro os middlewares (permissão, validação), por último o controller.
itemRoutes.get('/', itemController.listar);
itemRoutes.get('/:id', itemController.buscar);
itemRoutes.post('/', validarItem, itemController.criar);
itemRoutes.put('/:id', exigirDonoOuAdmin, validarItem, itemController.atualizar);
itemRoutes.delete('/:id', exigirDonoOuAdmin, itemController.remover);
