import { Router } from 'express';
import { pool } from './db.js';

export const itensRouter = Router();

// detalhe_secreto nunca entra aqui: só quem achou o item conhece.
const COLUNAS_PUBLICAS = 'id, dono_uid, titulo, descricao, local, encontrado_em, status, criado_em';

function lerItem(body) {
  const { titulo, descricao = null, detalheSecreto, local, encontradoEm = null } = body ?? {};
  if (!titulo || !detalheSecreto || !local) return null;
  return [titulo, descricao, detalheSecreto, local, encontradoEm];
}

const CAMPOS_OBRIGATORIOS = { erro: 'titulo, detalheSecreto e local são obrigatórios' };

itensRouter.get('/', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT ${COLUNAS_PUBLICAS} FROM itens
     WHERE $1::text IS NULL OR status = $1
     ORDER BY criado_em DESC`,
    [req.query.status ?? null],
  );
  res.json(rows);
});

itensRouter.get('/:id', async (req, res) => {
  const { rows } = await pool.query(`SELECT ${COLUNAS_PUBLICAS} FROM itens WHERE id = $1`, [
    req.params.id,
  ]);
  if (!rows[0]) return res.status(404).json({ erro: 'Item não encontrado' });
  res.json(rows[0]);
});

itensRouter.post('/', async (req, res) => {
  const item = lerItem(req.body);
  if (!item) return res.status(400).json(CAMPOS_OBRIGATORIOS);

  const { rows } = await pool.query(
    `INSERT INTO itens (titulo, descricao, detalhe_secreto, local, encontrado_em, dono_uid)
     VALUES ($1, $2, $3, $4, COALESCE($5, CURRENT_DATE), $6)
     RETURNING ${COLUNAS_PUBLICAS}`,
    [...item, req.usuario.sub],
  );
  res.status(201).json(rows[0]);
});

itensRouter.put('/:id', async (req, res) => {
  const item = lerItem(req.body);
  if (!item) return res.status(400).json(CAMPOS_OBRIGATORIOS);

  const { rows } = await pool.query(
    `UPDATE itens
     SET titulo = $1, descricao = $2, detalhe_secreto = $3, local = $4,
         encontrado_em = COALESCE($5, encontrado_em)
     WHERE id = $6 AND dono_uid = $7
     RETURNING ${COLUNAS_PUBLICAS}`,
    [...item, req.params.id, req.usuario.sub],
  );
  if (!rows[0]) return res.status(404).json({ erro: 'Item não encontrado ou não é seu' });
  res.json(rows[0]);
});

itensRouter.delete('/:id', async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM itens WHERE id = $1 AND dono_uid = $2', [
    req.params.id,
    req.usuario.sub,
  ]);
  if (rowCount === 0) return res.status(404).json({ erro: 'Item não encontrado ou não é seu' });
  res.status(204).end();
});
