import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { app } from '../src/app.js';
import { pool } from '../src/config/db.js';

let server;
let baseUrl;

before(() => {
  server = app.listen(0);
  baseUrl = `http://localhost:${server.address().port}`;
});

after(async () => {
  server.close();
  await pool.end();
});

function api(metodo, caminho, uid, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (uid) {
    // Assina o nosso JWT direto, assim o teste não depende do Firebase.
    const token = jwt.sign({ sub: uid, email: `${uid}@teste.com` }, process.env.JWT_SECRET);
    headers.Authorization = `Bearer ${token}`;
  }
  return fetch(baseUrl + caminho, { method: metodo, headers, body: body && JSON.stringify(body) });
}

test('recusa requisição sem token', async () => {
  assert.equal((await api('GET', '/itens')).status, 401);
});

test('fluxo de reivindicação: segredo fica escondido e só quem achou decide', async () => {
  const criarRes = await api('POST', '/itens', 'achou', {
    titulo: 'Garrafa azul',
    local: 'Bloco C',
    detalheSecreto: 'adesivo embaixo',
  });
  assert.equal(criarRes.status, 201);
  const item = await criarRes.json();
  assert.equal(item.detalhe_secreto, undefined);

  const itemPublico = await (await api('GET', `/itens/${item.id}`, 'dono')).json();
  assert.equal(itemPublico.detalhe_secreto, undefined);

  const propria = await api('POST', `/itens/${item.id}/reivindicacoes`, 'achou', { resposta: 'x' });
  assert.equal(propria.status, 400);

  const reivRes = await api('POST', `/itens/${item.id}/reivindicacoes`, 'dono', {
    resposta: 'tem um adesivo',
  });
  assert.equal(reivRes.status, 201);
  const reivindicacao = await reivRes.json();

  assert.equal((await api('GET', `/itens/${item.id}/reivindicacoes`, 'estranho')).status, 403);
  const estranhoDecide = await api('PATCH', `/reivindicacoes/${reivindicacao.id}`, 'estranho', {
    status: 'aprovada',
  });
  assert.equal(estranhoDecide.status, 403);

  const aprovar = await api('PATCH', `/reivindicacoes/${reivindicacao.id}`, 'achou', {
    status: 'aprovada',
  });
  assert.equal(aprovar.status, 200);
  const devolvido = await (await api('GET', `/itens/${item.id}`, 'dono')).json();
  assert.equal(devolvido.status, 'devolvido');

  const decidirDeNovo = await api('PATCH', `/reivindicacoes/${reivindicacao.id}`, 'achou', {
    status: 'recusada',
  });
  assert.equal(decidirDeNovo.status, 409);

  assert.equal((await api('DELETE', `/itens/${item.id}`, 'estranho')).status, 404);
  assert.equal((await api('DELETE', `/itens/${item.id}`, 'achou')).status, 204);
});
