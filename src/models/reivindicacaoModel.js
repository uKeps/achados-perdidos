import { pool } from '../config/db.js';

export async function criar({ itemId, uid, email, resposta }) {
  const { rows } = await pool.query(
    `INSERT INTO reivindicacoes (item_id, reivindicante_uid, reivindicante_email, resposta)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [itemId, uid, email, resposta],
  );
  return rows[0];
}

export async function listarPorItem(itemId) {
  const { rows } = await pool.query(
    'SELECT * FROM reivindicacoes WHERE item_id = $1 ORDER BY criado_em',
    [itemId],
  );
  return rows;
}

export async function listarDoUsuario(uid) {
  const { rows } = await pool.query(
    `SELECT r.id, r.item_id, i.titulo, r.resposta, r.status, r.criado_em
     FROM reivindicacoes r
     JOIN itens i ON i.id = r.item_id
     WHERE r.reivindicante_uid = $1
     ORDER BY r.criado_em DESC`,
    [uid],
  );
  return rows;
}

export async function buscarComDono(id) {
  const { rows } = await pool.query(
    `SELECT r.id, r.item_id, i.dono_uid
     FROM reivindicacoes r
     JOIN itens i ON i.id = r.item_id
     WHERE r.id = $1`,
    [id],
  );
  return rows[0];
}

// Aprovar mexe em duas tabelas, então roda numa transação: ou tudo ou nada.
// As condições "AND status = ..." impedem duas aprovações do mesmo item ao mesmo tempo.
// Retorna false se a reivindicação já tinha sido decidida ou o item já foi devolvido.
export async function decidir(reivindicacao, status) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const decidida = await client.query(
      "UPDATE reivindicacoes SET status = $1 WHERE id = $2 AND status = 'pendente'",
      [status, reivindicacao.id],
    );
    let ok = decidida.rowCount === 1;

    if (ok && status === 'aprovada') {
      const devolvido = await client.query(
        "UPDATE itens SET status = 'devolvido' WHERE id = $1 AND status = 'aberto'",
        [reivindicacao.item_id],
      );
      ok = devolvido.rowCount === 1;
      await client.query(
        "UPDATE reivindicacoes SET status = 'recusada' WHERE item_id = $1 AND status = 'pendente'",
        [reivindicacao.item_id],
      );
    }

    await client.query(ok ? 'COMMIT' : 'ROLLBACK');
    return ok;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
