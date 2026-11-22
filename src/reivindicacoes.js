import { Router } from 'express';
import { pool } from './db.js';

export const reivindicacoesRouter = Router();

reivindicacoesRouter.post('/itens/:id/reivindicacoes', async (req, res) => {
  const { resposta } = req.body ?? {};
  if (!resposta) return res.status(400).json({ erro: 'resposta é obrigatória' });

  const { rows } = await pool.query('SELECT dono_uid, status FROM itens WHERE id = $1', [
    req.params.id,
  ]);
  const item = rows[0];
  if (!item) return res.status(404).json({ erro: 'Item não encontrado' });
  if (item.dono_uid === req.usuario.sub) {
    return res.status(400).json({ erro: 'Você não pode reivindicar um item que você achou' });
  }
  if (item.status !== 'aberto') return res.status(409).json({ erro: 'Item já foi devolvido' });

  const { rows: criada } = await pool.query(
    `INSERT INTO reivindicacoes (item_id, reivindicante_uid, reivindicante_email, resposta)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [req.params.id, req.usuario.sub, req.usuario.email, resposta],
  );
  res.status(201).json(criada[0]);
});

reivindicacoesRouter.get('/itens/:id/reivindicacoes', async (req, res) => {
  const { rows } = await pool.query('SELECT dono_uid, detalhe_secreto FROM itens WHERE id = $1', [
    req.params.id,
  ]);
  const item = rows[0];
  if (!item) return res.status(404).json({ erro: 'Item não encontrado' });
  if (item.dono_uid !== req.usuario.sub) {
    return res.status(403).json({ erro: 'Só quem achou o item pode ver as reivindicações' });
  }

  const { rows: reivindicacoes } = await pool.query(
    'SELECT * FROM reivindicacoes WHERE item_id = $1 ORDER BY criado_em',
    [req.params.id],
  );
  res.json({ detalheSecreto: item.detalhe_secreto, reivindicacoes });
});

reivindicacoesRouter.get('/reivindicacoes/minhas', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT r.id, r.item_id, i.titulo, r.resposta, r.status, r.criado_em
     FROM reivindicacoes r
     JOIN itens i ON i.id = r.item_id
     WHERE r.reivindicante_uid = $1
     ORDER BY r.criado_em DESC`,
    [req.usuario.sub],
  );
  res.json(rows);
});

reivindicacoesRouter.patch('/reivindicacoes/:id', async (req, res) => {
  const { status } = req.body ?? {};
  if (status !== 'aprovada' && status !== 'recusada') {
    return res.status(400).json({ erro: "status deve ser 'aprovada' ou 'recusada'" });
  }

  const { rows } = await pool.query(
    `SELECT r.item_id, i.dono_uid
     FROM reivindicacoes r
     JOIN itens i ON i.id = r.item_id
     WHERE r.id = $1`,
    [req.params.id],
  );
  const reivindicacao = rows[0];
  if (!reivindicacao) return res.status(404).json({ erro: 'Reivindicação não encontrada' });
  if (reivindicacao.dono_uid !== req.usuario.sub) {
    return res.status(403).json({ erro: 'Só quem achou o item pode decidir' });
  }

  // Aprovar mexe em duas tabelas, então roda numa transação: ou tudo ou nada.
  // As condições "AND status = ..." impedem duas aprovações do mesmo item ao mesmo tempo.
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const decidida = await client.query(
      "UPDATE reivindicacoes SET status = $1 WHERE id = $2 AND status = 'pendente'",
      [status, req.params.id],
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
    if (!ok) {
      return res.status(409).json({ erro: 'Reivindicação já decidida ou item já devolvido' });
    }
    res.json({ id: Number(req.params.id), status });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
});
