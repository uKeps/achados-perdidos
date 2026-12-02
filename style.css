// Endereço da API. Se ela estiver em outro lugar, é só trocar aqui.
const API = 'http://localhost:3000';

// O token fica guardado só nesta aba. Assim dá para abrir outra aba e entrar com outra conta.
let token = sessionStorage.getItem('token');

// Faz a requisição já mandando o token e devolve o JSON da resposta.
// Se a API devolver erro, mostra o status e a mensagem dela na tela e retorna null.
async function chamarApi(metodo, caminho, corpo) {
  let resposta;
  try {
    resposta = await fetch(API + caminho, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
      },
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch (erro) {
    mostrarMensagem('Não foi possível conectar à API. Ela está rodando?', true);
    return null;
  }

  // 204 não tem corpo (é a resposta do DELETE).
  if (resposta.status === 204) {
    return true;
  }

  const dados = await resposta.json();

  // Token vencido (dura 1h): volta para a tela de login.
  if (resposta.status === 401 && caminho !== '/auth/login') {
    sair();
  }
  if (!resposta.ok) {
    mostrarMensagem(resposta.status + ' - ' + dados.erro, true);
    return null;
  }
  return dados;
}

function mostrarMensagem(texto, erro) {
  const mensagem = document.getElementById('mensagem');
  mensagem.textContent = texto;
  mensagem.className = erro ? 'erro' : 'sucesso';
}

// Impede que um texto digitado por alguém vire HTML na página.
function escapar(texto) {
  const div = document.createElement('div');
  div.textContent = texto ?? '';
  return div.innerHTML;
}

// O banco devolve a data como 2026-12-01T03:00:00.000Z. Aqui vira 01/12/2026.
function formatarData(data) {
  return data.slice(0, 10).split('-').reverse().join('/');
}

function valorDoCampo(id) {
  return document.getElementById(id).value;
}

// ---------- Login ----------

document.getElementById('form-login').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const email = valorDoCampo('email');
  const dados = await chamarApi('POST', '/auth/login', { email, senha: valorDoCampo('senha') });
  if (!dados) return;

  token = dados.token;
  sessionStorage.setItem('token', token);
  sessionStorage.setItem('email', email);
  mostrarMensagem('Login feito!');
  mostrarApp();
});

function sair() {
  token = null;
  sessionStorage.clear();
  document.getElementById('tela-app').hidden = true;
  document.getElementById('tela-login').hidden = false;
}

document.getElementById('botao-sair').addEventListener('click', () => {
  sair();
  mostrarMensagem('Você saiu.');
});

function mostrarApp() {
  document.getElementById('tela-login').hidden = true;
  document.getElementById('tela-app').hidden = false;
  document.getElementById('usuario-logado').textContent = sessionStorage.getItem('email');
  atualizarTudo();
}

function atualizarTudo() {
  carregarItens();
  carregarMinhasReivindicacoes();
}

document.getElementById('botao-atualizar').addEventListener('click', atualizarTudo);

// ---------- Itens ----------

async function carregarItens() {
  const status = valorDoCampo('filtro-status');
  const itens = await chamarApi('GET', status ? '/itens?status=' + status : '/itens');
  if (!itens) return;

  const lista = document.getElementById('lista-itens');
  if (itens.length === 0) {
    lista.innerHTML = '<p>Nenhum item.</p>';
    return;
  }

  // Os botões aparecem para todo mundo. Quem decide se a pessoa pode é a API (403).
  lista.innerHTML = itens
    .map(
      (item) => `
      <div class="card">
        <h3>${escapar(item.titulo)} <span class="status ${item.status}">${item.status}</span></h3>
        <p>${escapar(item.descricao)}</p>
        <p>Local: ${escapar(item.local)} · Achado em ${formatarData(item.encontrado_em)}</p>
        <input id="resposta-${item.id}" placeholder="É seu? Descreva um detalhe que prove" />
        <input id="contato-${item.id}" placeholder="Seu contato, ex.: WhatsApp (opcional)" />
        <button onclick="reivindicar(${item.id})">É meu!</button>
        <button onclick="verReivindicacoes(${item.id})">Ver reivindicações</button>
        <button onclick="apagarItem(${item.id})">Apagar</button>
      </div>`,
    )
    .join('');
}

document.getElementById('filtro-status').addEventListener('change', carregarItens);

document.getElementById('form-item').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const item = await chamarApi('POST', '/itens', {
    titulo: valorDoCampo('titulo'),
    descricao: valorDoCampo('descricao'),
    detalheSecreto: valorDoCampo('detalheSecreto'),
    local: valorDoCampo('local'),
    encontradoEm: valorDoCampo('encontradoEm') || null,
  });
  if (!item) return;

  evento.target.reset();
  mostrarMensagem('Item cadastrado!');
  carregarItens();
});

async function apagarItem(itemId) {
  const apagou = await chamarApi('DELETE', `/itens/${itemId}`);
  if (!apagou) return;

  document.getElementById('painel-reivindicacoes').hidden = true;
  mostrarMensagem('Item apagado.');
  carregarItens();
}

// ---------- Reivindicações ----------

async function reivindicar(itemId) {
  // Se a resposta estiver vazia, a API devolve 400 (validarResposta).
  const resposta = valorDoCampo('resposta-' + itemId);

  const contato = valorDoCampo('contato-' + itemId);
  const dados = await chamarApi('POST', `/itens/${itemId}/reivindicacoes`, { resposta, contato });
  if (!dados) return;

  mostrarMensagem('Reivindicação enviada! Agora quem achou o item decide.');
  carregarMinhasReivindicacoes();
}

async function verReivindicacoes(itemId) {
  const dados = await chamarApi('GET', `/itens/${itemId}/reivindicacoes`);
  if (!dados) return;

  document.getElementById('painel-reivindicacoes').hidden = false;
  document.getElementById('detalhe-secreto').textContent = dados.detalheSecreto;

  const lista = document.getElementById('lista-reivindicacoes');
  if (dados.reivindicacoes.length === 0) {
    lista.innerHTML = '<p>Ninguém reivindicou ainda.</p>';
    return;
  }

  lista.innerHTML = dados.reivindicacoes
    .map(
      (reivindicacao) => `
      <div class="card">
        <p><strong>${escapar(reivindicacao.reivindicante_email)}</strong> disse:
          "${escapar(reivindicacao.resposta)}"</p>
        <p>Contato: ${escapar(reivindicacao.contato || 'não informado')}</p>
        <p><span class="status ${reivindicacao.status}">${reivindicacao.status}</span></p>
        <button onclick="decidir(${reivindicacao.id}, 'aprovada', ${itemId})">Aprovar</button>
        <button onclick="decidir(${reivindicacao.id}, 'recusada', ${itemId})">Recusar</button>
      </div>`,
    )
    .join('');
}

async function decidir(reivindicacaoId, status, itemId) {
  const dados = await chamarApi('PATCH', `/reivindicacoes/${reivindicacaoId}`, { status });
  if (!dados) return;

  mostrarMensagem('Reivindicação ' + status + '!');
  verReivindicacoes(itemId);
  carregarItens();
}

async function carregarMinhasReivindicacoes() {
  const reivindicacoes = await chamarApi('GET', '/reivindicacoes/minhas');
  if (!reivindicacoes) return;

  const lista = document.getElementById('minhas-reivindicacoes');
  if (reivindicacoes.length === 0) {
    lista.innerHTML = '<p>Você ainda não reivindicou nada.</p>';
    return;
  }

  lista.innerHTML = reivindicacoes
    .map(
      (reivindicacao) => `
      <div class="card">
        <p><strong>${escapar(reivindicacao.titulo)}</strong>:
          "${escapar(reivindicacao.resposta)}"</p>
        <p><span class="status ${reivindicacao.status}">${reivindicacao.status}</span></p>
      </div>`,
    )
    .join('');
}

// Se já tinha feito login nesta aba, entra direto.
if (token) {
  mostrarApp();
}
