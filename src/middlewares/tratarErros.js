// O Express só reconhece um tratador de erros se ele tiver os 4 parâmetros.
export function tratarErros(erro, req, res, next) {
  // Erros do Postgres que começam com 22 são dado inválido, ex.: id "abc" onde esperava número.
  if (erro.code && erro.code.startsWith('22')) {
    return res.status(400).json({ erro: 'Dados inválidos' });
  }
  // 23505 = violou um UNIQUE, ex.: reivindicar o mesmo item duas vezes.
  if (erro.code === '23505') {
    return res.status(409).json({ erro: 'Registro já existe' });
  }
  // JSON mal formatado no corpo da requisição.
  if (erro.status === 400) {
    return res.status(400).json({ erro: 'JSON inválido' });
  }

  console.error(erro);
  res.status(500).json({ erro: 'Erro interno do servidor' });
}
