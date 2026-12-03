import * as reivindicacaoModel from '../models/reivindicacaoModel.js';

// Os middlewares já validaram os dados e as permissões.
// O controller só pede para o model e devolve a resposta.

export async function criar(req, res) {
  const reivindicacao = await reivindicacaoModel.criar(
    req.item.id,
    req.usuario.uid,
    req.body.resposta,
    req.body.contato,
  );
  res.status(201).json(reivindicacao);
}

export async function listarDoItem(req, res) {
  const reivindicacoes = await reivindicacaoModel.listarPorItem(req.item.id);
  res.json({ detalheSecreto: req.item.detalhe_secreto, reivindicacoes });
}

export async function listarMinhas(req, res) {
  const reivindicacoes = await reivindicacaoModel.listarDoUsuario(req.usuario.uid);
  res.json(reivindicacoes);
}

export async function decidir(req, res) {
  await reivindicacaoModel.decidir(req.reivindicacao, req.body.status);
  res.json({ id: req.reivindicacao.id, status: req.body.status });
}
