import * as Item from '../models/itemModel.js';

function lerItem(body) {
  const { titulo, descricao = null, detalheSecreto, local, encontradoEm = null } = body ?? {};
  if (!titulo || !detalheSecreto || !local) return null;
  return { titulo, descricao, detalheSecreto, local, encontradoEm };
}

const CAMPOS_OBRIGATORIOS = { erro: 'titulo, detalheSecreto e local são obrigatórios' };
const NAO_E_SEU = { erro: 'Item não encontrado ou não é seu' };

export async function listar(req, res) {
  res.json(await Item.listar(req.query.status));
}

export async function buscar(req, res) {
  const item = await Item.buscarPorId(req.params.id);
  if (!item) return res.status(404).json({ erro: 'Item não encontrado' });
  res.json(item);
}

export async function criar(req, res) {
  const item = lerItem(req.body);
  if (!item) return res.status(400).json(CAMPOS_OBRIGATORIOS);
  res.status(201).json(await Item.criar(item, req.usuario.sub));
}

export async function atualizar(req, res) {
  const item = lerItem(req.body);
  if (!item) return res.status(400).json(CAMPOS_OBRIGATORIOS);

  const atualizado = await Item.atualizar(req.params.id, req.usuario.sub, item);
  if (!atualizado) return res.status(404).json(NAO_E_SEU);
  res.json(atualizado);
}

export async function remover(req, res) {
  const removido = await Item.remover(req.params.id, req.usuario.sub);
  if (!removido) return res.status(404).json(NAO_E_SEU);
  res.status(204).end();
}
