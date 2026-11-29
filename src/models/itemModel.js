import { pool } from '../config/db.js';

// detalhe_secreto nunca entra aqui: só quem achou o item conhece.
const COLUNAS_PUBLICAS = 'id, dono_uid, titulo, descricao, local, encontrado_em, status, criado_em';

export async function listar(status) {
  if (status) {
    const resultado = await pool.query(
      `SELECT ${COLUNAS_PUBLICAS} FROM itens WHERE status = $1 ORDER BY criado_em DESC`,
      [status],
    );
    return resultado.rows;
  }

  const resultado = await pool.query(
    `SELECT ${COLUNAS_PUBLICAS} FROM itens ORDER BY criado_em DESC`,
  );
  return resultado.rows;
}

export async function buscarPorId(id) {
  const resultado = await pool.query(`SELECT ${COLUNAS_PUBLICAS} FROM itens WHERE id = $1`, [id]);
  return resultado.rows[0];
}

// Inclui o detalhe secreto. Usado só pelos middlewares de permissão.
export async function buscarCompleto(id) {
  const resultado = await pool.query('SELECT * FROM itens WHERE id = $1', [id]);
  return resultado.rows[0];
}

export async function criar(dados, donoUid) {
  const resultado = await pool.query(
    `INSERT INTO itens (titulo, descricao, detalhe_secreto, local, encontrado_em, dono_uid)
     VALUES ($1, $2, $3, $4, COALESCE($5, CURRENT_DATE), $6)
     RETURNING ${COLUNAS_PUBLICAS}`,
    [dados.titulo, dados.descricao, dados.detalheSecreto, dados.local, dados.encontradoEm, donoUid],
  );
  return resultado.rows[0];
}

export async function atualizar(id, dados) {
  const resultado = await pool.query(
    `UPDATE itens
     SET titulo = $1, descricao = $2, detalhe_secreto = $3, local = $4,
         encontrado_em = COALESCE($5, encontrado_em)
     WHERE id = $6
     RETURNING ${COLUNAS_PUBLICAS}`,
    [dados.titulo, dados.descricao, dados.detalheSecreto, dados.local, dados.encontradoEm, id],
  );
  return resultado.rows[0];
}

export async function remover(id) {
  await pool.query('DELETE FROM itens WHERE id = $1', [id]);
}
