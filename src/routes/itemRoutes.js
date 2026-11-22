import { Router } from 'express';
import * as itemController from '../controllers/itemController.js';

export const itemRoutes = Router();

itemRoutes.get('/', itemController.listar);
itemRoutes.get('/:id', itemController.buscar);
itemRoutes.post('/', itemController.criar);
itemRoutes.put('/:id', itemController.atualizar);
itemRoutes.delete('/:id', itemController.remover);
