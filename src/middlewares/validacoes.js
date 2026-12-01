export function validarItem(req, res, next) {
  const dados = req.body || {};
  if (!dados.titulo || !dados.detalheSecreto || !dados.local) {
    return res.status(400).json({ erro: 'titulo, detalheSecreto e local são obrigatórios' });
  }
  next();
}

export function validarResposta(req, res, next) {
  const dados = req.body || {};
  if (!dados.resposta) {
    return res.status(400).json({ erro: 'resposta é obrigatória' });
  }
  next();
}

export function validarDecisao(req, res, next) {
  const dados = req.body || {};
  if (dados.status !== 'aprovada' && dados.status !== 'recusada') {
    return res.status(400).json({ erro: "status deve ser 'aprovada' ou 'recusada'" });
  }
  next();
}
