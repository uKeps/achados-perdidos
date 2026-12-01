import { pool } from '../config/db.js';

export async function buscarPorUid(uid) {
  const resultado = await pool.query('SELECT uid, email, admin FROM usuarios WHERE uid = $1', [
    uid,
  ]);
  return resultado.rows[0];
}

// Cria o usuário no primeiro login. Se ele já existe, só atualiza o email (o admin não muda).
export async function salvar(uid, email) {
  await pool.query(
    `INSERT INTO usuarios (uid, email) VALUES ($1, $2)
     ON CONFLICT (uid) DO UPDATE SET email = $2`,
    [uid, email],
  );
}
