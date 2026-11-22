import * as Item from '../models/itemModel.js';
import * as Reivindicacao from '../models/reivindicacaoModel.js';

export async function criar(req, res) {
  const { resposta } = req.body ?? {};
  if (!resposta) return res.status(400).json({ erro: 'resposta é obrigatória' });

  const item = await Item.buscarPorId(req.params.id);
  if (!item) return res.status(404).json({ erro: 'Item não encontrado' });
  if (item.dono_uid === req.usuario.sub) {
    return res.status(400).json({ erro: 'Você não pode reivindicar um item que você achou' });
  }
  if (item.status !== 'aberto') return res.status(409).json({ erro: 'Item já foi devolvido' });

  const criada = await Reivindicacao.criar({
    itemId: item.id,
    uid: req.usuario.sub,
    email: req.usuario.email,
    resposta,
  });
  res.status(201).json(criada);
}

export async function listarDoItem(req, res) {
  const item = await Item.buscarCompleto(req.params.id);
  if (!item) return res.status(404).json({ erro: 'Item não encontrado' });
  if (item.dono_uid !== req.usuario.sub) {
    return res.status(403).json({ erro: 'Só quem achou o item pode ver as reivindicações' });
  }

  const reivindicacoes = await Reivindicacao.listarPorItem(item.id);
  res.json({ detalheSecreto: item.detalhe_secreto, reivindicacoes });
}

export async function listarMinhas(req, res) {
  res.json(await Reivindicacao.listarDoUsuario(req.usuario.sub));
}

export async function decidir(req, res) {
  const { status } = req.body ?? {};
  if (status !== 'aprovada' && status !== 'recusada') {
    return res.status(400).json({ erro: "status deve ser 'aprovada' ou 'recusada'" });
  }

  const reivindicacao = await Reivindicacao.buscarComDono(req.params.id);
  if (!reivindicacao) return res.status(404).json({ erro: 'Reivindicação não encontrada' });
  if (reivindicacao.dono_uid !== req.usuario.sub) {
    return res.status(403).json({ erro: 'Só quem achou o item pode decidir' });
  }

  const ok = await Reivindicacao.decidir(reivindicacao, status);
  if (!ok) return res.status(409).json({ erro: 'Reivindicação já decidida ou item já devolvido' });
  res.json({ id: reivindicacao.id, status });
}
