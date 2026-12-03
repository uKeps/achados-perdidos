# Achados e Perdidos

API REST de achados e perdidos para o campus. Quem acha um item cadastra uma descrição pública e
um **detalhe secreto** que só o dono de verdade saberia. Quem reivindica o item precisa descrever
esse detalhe, e quem achou aprova ou recusa.

Stack: Node.js, Express 5, PostgreSQL (Docker), Firebase Authentication, JWT.

## Como funciona a autenticação

1. `POST /auth/login` com `{ "email": "...", "senha": "..." }`.
2. A API pergunta ao **Firebase** se o email e a senha estão certos. Se estiverem, devolve **o
   nosso JWT** (válido por 1 hora). No primeiro login o usuário é salvo na tabela `usuarios`.
3. Todas as outras rotas exigem `Authorization: Bearer <nosso JWT>`. O middleware `exigirLogin`
   valida o token e busca o usuário no banco.

O token só diz **quem** é a pessoa. O que ela **pode** fazer (ex.: ser admin) vem sempre do banco,
porque um token pode ter sido alterado no front-end.

## Permissões

As verificações ficam em middlewares (`src/middlewares/permissoes.js`) que rodam **antes** do
controller. Se a pessoa não pode, a requisição para ali com 403.

| Middleware          | Regra                                                       |
| ------------------- | ----------------------------------------------------------- |
| `exigirLogin`       | Tem JWT válido e o usuário existe no banco                  |
| `exigirDonoOuAdmin` | É quem achou o item **ou** é admin (editar e apagar item)   |
| `exigirDonoDoItem`  | É quem achou o item (ver as reivindicações)                 |
| `podeReivindicar`   | Não é quem achou e o item ainda está `aberto`               |
| `podeDecidir`       | É quem achou o item e a reivindicação ainda está `pendente` |

O admin **já nasce cadastrado no banco** pelo `db/seed.sql`. Ninguém vira admin pela API.

## Rodando localmente

Requisitos: Node 20.6+, Docker com Compose.

```bash
cp .env.example .env        # preencha FIREBASE_API_KEY e JWT_SECRET
docker compose up -d        # Postgres na porta 5433, tabelas criadas pelo db/init.sql
npm install
npm run seed                # cadastra o admin (edite o UID em db/seed.sql antes)
npm run dev                 # http://localhost:3000
```

O `db/init.sql` só roda quando o banco é criado pela primeira vez. Se ele mudar, recrie o banco
(isso apaga os dados locais): `docker compose down -v && docker compose up -d`.

Para ver as tabelas: `docker compose exec db psql -U app -d achados_perdidos -c '\dt'`.

A `FIREBASE_API_KEY` é a **Chave de API da Web**, em Configurações do projeto no console do
Firebase. Os usuários são criados no console, em Authentication > Usuários.

## Front-end

Uma página simples em `frontend/` (HTML, CSS e JavaScript puro, sem instalar nada) que usa a API:
login, cadastrar item, listar, reivindicar, aprovar/recusar e apagar.

Com a API rodando, abra `frontend/index.html` no navegador (ou use a extensão Live Server do VS
Code). O endereço da API fica na primeira linha de `frontend/script.js`.

O token fica guardado só na aba. Para testar com duas contas ao mesmo tempo, abra a página em outra
aba e entre com a outra conta.

## Rotas

| Método | Caminho                     | Quem                          | O quê                                                          |
| ------ | --------------------------- | ----------------------------- | -------------------------------------------------------------- |
| POST   | `/auth/login`               | qualquer um                   | `{ email, senha }` → `{ token }`                               |
| GET    | `/itens?status=aberto`      | logado                        | Lista itens (`status` opcional: `aberto`/`devolvido`)          |
| GET    | `/itens/:id`                | logado                        | Um item (nunca mostra o detalhe secreto)                       |
| POST   | `/itens`                    | logado                        | `{ titulo, local, detalheSecreto, descricao?, encontradoEm? }` |
| PUT    | `/itens/:id`                | quem achou ou admin           | Mesmo corpo do POST                                            |
| DELETE | `/itens/:id`                | quem achou ou admin           | Apaga o item e suas reivindicações                             |
| POST   | `/itens/:id/reivindicacoes` | qualquer um, menos quem achou | `{ resposta, contato? }`                                       |
| GET    | `/itens/:id/reivindicacoes` | quem achou                    | Reivindicações + detalhe secreto, para comparar                |
| PATCH  | `/reivindicacoes/:id`       | quem achou                    | `{ status: "aprovada" \| "recusada" }`                         |
| GET    | `/reivindicacoes/minhas`    | logado                        | Minhas reivindicações e o status delas                         |

Aprovar uma reivindicação marca o item como `devolvido` e recusa as outras pendentes, tudo numa
única transação.

## Estrutura

```
src/
├── config/        # conexão com o Postgres e com o Firebase
├── middlewares/   # exigirLogin, permissoes, validacoes e tratarErros
├── models/        # só SQL: falam com o banco, não conhecem req/res
├── controllers/   # só pedem ao model e devolvem a resposta
├── routes/        # ligam cada URL aos middlewares e ao controller
├── utils/         # criar e abrir o JWT (biblioteca jose)
├── app.js         # monta o Express: rotas públicas, exigirLogin, rotas protegidas
└── server.js      # sobe o servidor
frontend/          # página simples que consome a API
```

Uma requisição percorre: `exigirLogin` → middlewares de permissão → validação → controller →
model → banco. Se qualquer middleware barrar, o controller nem é chamado.

## Contribuindo

- Formate antes de commitar: `npm run format`.
- Commits seguem o [Conventional Commits](https://www.conventionalcommits.org/pt-br/), com a
  descrição em português: `feat: adiciona listagem de reivindicações`,
  `fix: recusa resposta vazia`, `docs: ...`, `refactor: ...`, `chore: ...`.
- O trabalho acontece em branches (`feat/...`, `fix/...`) que entram via pull request.
- O `ROADMAP.md` é o único lugar para o que está em andamento, o que vem depois e os débitos
  conhecidos. Atualize no mesmo commit do trabalho.
