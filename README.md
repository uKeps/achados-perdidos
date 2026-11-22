# Achados e Perdidos

API REST de achados e perdidos para o campus. Quem acha um item cadastra uma descrição pública e
um **detalhe secreto** que só o dono de verdade saberia. Quem reivindica o item precisa descrever
esse detalhe, e quem achou aprova ou recusa.

Stack: Node.js, Express 5, PostgreSQL (Docker), Firebase Authentication, JWT.

## Como funciona a autenticação

1. O usuário faz login no Firebase (email/senha) e recebe um **ID token** do Firebase.
2. `POST /auth/login` com esse token. A API valida com o `firebase-admin` e devolve **o nosso
   JWT** (HS256, válido por 1 hora).
3. Todas as outras rotas exigem `Authorization: Bearer <nosso JWT>`. O campo `sub` é o id do
   usuário.

## Rodando localmente

Requisitos: Node 22+, Docker com Compose.

```bash
cp .env.example .env        # preencha FIREBASE_PROJECT_ID e JWT_SECRET
docker compose up -d        # Postgres na porta 5432, tabelas criadas pelo db/init.sql
npm install
npm run dev                 # http://localhost:3000
npm test                    # precisa do banco rodando
```

### Pegando um ID token do Firebase para testar

No console do Firebase: ative o login por **Email/Senha**, crie um usuário e copie a **Chave de
API da Web** em Configurações do projeto. Depois:

```bash
curl -s "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=CHAVE_API_WEB" \
  -H 'Content-Type: application/json' \
  -d '{"email":"usuario@exemplo.com","password":"senha123","returnSecureToken":true}'
```

O campo `idToken` da resposta é o que vai no `POST /auth/login`.

## Rotas

| Método | Caminho                     | Quem                          | O quê                                                          |
| ------ | --------------------------- | ----------------------------- | -------------------------------------------------------------- |
| POST   | `/auth/login`               | qualquer um                   | `{ idToken }` → `{ token }`                                    |
| GET    | `/itens?status=aberto`      | logado                        | Lista itens (`status` opcional: `aberto`/`devolvido`)          |
| GET    | `/itens/:id`                | logado                        | Um item (nunca mostra o detalhe secreto)                       |
| POST   | `/itens`                    | logado                        | `{ titulo, local, detalheSecreto, descricao?, encontradoEm? }` |
| PUT    | `/itens/:id`                | quem achou                    | Mesmo corpo do POST                                            |
| DELETE | `/itens/:id`                | quem achou                    | Apaga o item e suas reivindicações                             |
| POST   | `/itens/:id/reivindicacoes` | qualquer um, menos quem achou | `{ resposta }`                                                 |
| GET    | `/itens/:id/reivindicacoes` | quem achou                    | Reivindicações + detalhe secreto, para comparar                |
| PATCH  | `/reivindicacoes/:id`       | quem achou                    | `{ status: "aprovada" \| "recusada" }`                         |
| GET    | `/reivindicacoes/minhas`    | logado                        | Minhas reivindicações e o status delas                         |

Aprovar uma reivindicação marca o item como `devolvido` e recusa as outras pendentes, tudo numa
única transação.

## Estrutura

```
src/
├── config/        # conexão com o Postgres e inicialização do Firebase
├── middlewares/   # exigirLogin (valida o JWT) e tratarErros
├── models/        # só SQL: falam com o banco, não conhecem req/res
├── controllers/   # validam a entrada, checam permissão e escolhem o status HTTP
├── routes/        # ligam cada URL ao seu controller
├── app.js         # monta o Express: rotas públicas, exigirLogin, rotas protegidas
└── server.js      # sobe o servidor
```

Uma requisição percorre: `routes` → `middlewares` → `controllers` → `models` → banco.

## Contribuindo

- Formate antes de commitar: `npm run format`.
- Commits seguem o [Conventional Commits](https://www.conventionalcommits.org/pt-br/), com a
  descrição em português: `feat: adiciona listagem de reivindicações`,
  `fix: recusa resposta vazia`, `docs: ...`, `refactor: ...`, `test: ...`, `chore: ...`.
- O trabalho acontece em branches (`feat/...`, `fix/...`) que entram via pull request.
- O `ROADMAP.md` é o único lugar para o que está em andamento, o que vem depois e os débitos
  conhecidos. Atualize no mesmo commit do trabalho.
