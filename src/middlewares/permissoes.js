import * as itemModel from '../models/itemModel.js';
import * as reivindicacaoModel from '../models/reivindicacaoModel.js';

// Estes middlewares rodam antes do controller. Se a pessoa não pode, a requisição para aqui.

export async function exigirDonoOuAdmin(req, res, next) {
  const item = await itemModel.buscarCompleto(req.params.id);
  if (!item) {
    return res.status(404).json({ erro: 'Item não encontrado' });
  }
  if (item.dono_uid !== req.usuario.uid && !req.usuario.admin) {
    return res.status(403).json({ erro: 'Só quem achou o item ou um admin pode fazer isso' });
  }
  req.item = item;
  next();
}

export async function exigirDonoDoItem(req, res, next) {
  const item = await itemModel.buscarCompleto(req.params.id);
  if (!item) {
    return res.status(404).json({ erro: 'Item não encontrado' });
  }
  if (item.dono_uid !== req.usuario.uid) {
    return res.status(403).json({ erro: 'Só quem achou o item pode fazer isso' });
  }
  req.item = item;
  next();
}

export async function podeReivindicar(req, res, next) {
  const item = await itemModel.buscarCompleto(req.params.id);
  if (!item) {
    return res.status(404).json({ erro: 'Item não encontrado' });
  }
  if (item.dono_uid === req.usuario.uid) {
    return res.status(403).json({ erro: 'Você não pode reivindicar um item que você achou' });
  }
  if (item.status !== 'aberto') {
    return res.status(409).json({ erro: 'Item já foi devolvido' });
  }
  req.item = item;
  next();
}

export async function podeDecidir(req, res, next) {
  const reivindicacao = await reivindicacaoModel.buscarComDono(req.params.id);
  if (!reivindicacao) {
    return res.status(404).json({ erro: 'Reivindicação não encontrada' });
  }
  if (reivindicacao.dono_uid !== req.usuario.uid) {
    return res.status(403).json({ erro: 'Só quem achou o item pode decidir' });
  }
  if (reivindicacao.status !== 'pendente') {
    return res.status(409).json({ erro: 'Essa reivindicação já foi decidida' });
  }
  req.reivindicacao = reivindicacao;
  next();
}
