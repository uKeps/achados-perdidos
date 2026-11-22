// Códigos do Postgres: 22xxx = dado inválido (ex.: id "abc"), 23514 = CHECK falhou, 23505 = duplicado.
export function tratarErros(err, req, res, next) {
  if (err.code?.startsWith('22') || err.code === '23514') {
    return res.status(400).json({ erro: 'Dados inválidos' });
  }
  if (err.code === '23505') return res.status(409).json({ erro: 'Registro já existe' });
  if (err.status && err.status < 500) return res.status(err.status).json({ erro: err.message });

  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor' });
}
