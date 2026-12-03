import { pool } from '../config/db.js';

export async function criar(itemId, uid, resposta, contato) {
  const resultado = await pool.query(
    `INSERT INTO reivindicacoes (item_id, reivindicante_uid, resposta, contato)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [itemId, uid, resposta, contato],
  );
  return resultado.rows[0];
}

export async function listarPorItem(itemId) {
  const resultado = await pool.query(
    `SELECT r.id, r.resposta, r.contato, r.status, r.criado_em, u.email AS reivindicante_email
     FROM reivindicacoes r
     JOIN usuarios u ON u.uid = r.reivindicante_uid
     WHERE r.item_id = $1
     ORDER BY r.criado_em`,
    [itemId],
  );
  return resultado.rows;
}

export async function listarDoUsuario(uid) {
  const resultado = await pool.query(
    `SELECT r.id, r.item_id, i.titulo, r.resposta, r.status, r.criado_em
     FROM reivindicacoes r
     JOIN itens i ON i.id = r.item_id
     WHERE r.reivindicante_uid = $1
     ORDER BY r.criado_em DESC`,
    [uid],
  );
  return resultado.rows;
}

export async function buscarComDono(id) {
  const resultado = await pool.query(
    `SELECT r.id, r.item_id, r.status, i.dono_uid
     FROM reivindicacoes r
     JOIN itens i ON i.id = r.item_id
     WHERE r.id = $1`,
    [id],
  );
  return resultado.rows[0];
}

// Aprovar mexe em duas tabelas, então roda numa transação: ou salva tudo, ou nada.
export async function decidir(reivindicacao, status) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('UPDATE reivindicacoes SET status = $1 WHERE id = $2', [
      status,
      reivindicacao.id,
    ]);

    if (status === 'aprovada') {
      await client.query("UPDATE itens SET status = 'devolvido' WHERE id = $1", [
        reivindicacao.item_id,
      ]);
      await client.query(
        "UPDATE reivindicacoes SET status = 'recusada' WHERE item_id = $1 AND status = 'pendente'",
        [reivindicacao.item_id],
      );
    }

    await client.query('COMMIT');
  } catch (erro) {
    await client.query('ROLLBACK');
    throw erro;
  } finally {
    client.release();
  }
}
