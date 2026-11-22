import { pool } from '../config/db.js';

// detalhe_secreto nunca entra aqui: só quem achou o item conhece.
const COLUNAS_PUBLICAS = 'id, dono_uid, titulo, descricao, local, encontrado_em, status, criado_em';

export async function listar(status = null) {
  const { rows } = await pool.query(
    `SELECT ${COLUNAS_PUBLICAS} FROM itens
     WHERE $1::text IS NULL OR status = $1
     ORDER BY criado_em DESC`,
    [status],
  );
  return rows;
}

export async function buscarPorId(id) {
  const { rows } = await pool.query(`SELECT ${COLUNAS_PUBLICAS} FROM itens WHERE id = $1`, [id]);
  return rows[0];
}

// Inclui o detalhe secreto. Uso interno: o controller decide o que pode sair na resposta.
export async function buscarCompleto(id) {
  const { rows } = await pool.query('SELECT * FROM itens WHERE id = $1', [id]);
  return rows[0];
}

export async function criar(item, donoUid) {
  const { rows } = await pool.query(
    `INSERT INTO itens (titulo, descricao, detalhe_secreto, local, encontrado_em, dono_uid)
     VALUES ($1, $2, $3, $4, COALESCE($5, CURRENT_DATE), $6)
     RETURNING ${COLUNAS_PUBLICAS}`,
    [item.titulo, item.descricao, item.detalheSecreto, item.local, item.encontradoEm, donoUid],
  );
  return rows[0];
}

export async function atualizar(id, donoUid, item) {
  const { rows } = await pool.query(
    `UPDATE itens
     SET titulo = $1, descricao = $2, detalhe_secreto = $3, local = $4,
         encontrado_em = COALESCE($5, encontrado_em)
     WHERE id = $6 AND dono_uid = $7
     RETURNING ${COLUNAS_PUBLICAS}`,
    [item.titulo, item.descricao, item.detalheSecreto, item.local, item.encontradoEm, id, donoUid],
  );
  return rows[0];
}

export async function remover(id, donoUid) {
  const { rowCount } = await pool.query('DELETE FROM itens WHERE id = $1 AND dono_uid = $2', [
    id,
    donoUid,
  ]);
  return rowCount > 0;
}
