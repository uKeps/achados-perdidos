import * as itemModel from '../models/itemModel.js';

// Os middlewares já validaram os dados e as permissões.
// O controller só pede para o model e devolve a resposta.

export async function listar(req, res) {
  const itens = await itemModel.listar(req.query.status);
  res.json(itens);
}

export async function buscar(req, res) {
  const item = await itemModel.buscarPorId(req.params.id);
  if (!item) {
    return res.status(404).json({ erro: 'Item não encontrado' });
  }
  res.json(item);
}

export async function criar(req, res) {
  const item = await itemModel.criar(req.body, req.usuario.uid);
  res.status(201).json(item);
}

export async function atualizar(req, res) {
  const item = await itemModel.atualizar(req.params.id, req.body);
  res.json(item);
}

export async function remover(req, res) {
  await itemModel.remover(req.params.id);
  res.status(204).end();
}
