# Achados e Perdidos — Roadmap

## Agora

<!-- Em andamento. No máximo 3. Cada um cita sua branch/PR quando tiver. -->

- [ ] N1 — Login real com o Firebase — próximo passo: criar o projeto no Firebase, ativar
      Email/Senha, colocar o `FIREBASE_PROJECT_ID` no `.env`, testar o `POST /auth/login` e
      colocar o UID real do admin no `db/seed.sql` (`npm run seed`)

## Próximos

<!-- Em ordem; o primeiro começa quando "Agora" liberar. No máximo 10. -->

1. Coleção de requisições (Postman ou arquivo `.http`) cobrindo todas as rotas — por quê: demonstração para o professor
2. Cada integrante percorre o `src/` e explica o fluxo de autenticação, os middlewares de permissão e a transação da reivindicação — por quê: o professor vai perguntar

## Débitos

<!-- Problemas conhecidos que estamos aceitando. Nunca apagar em silêncio: resolver ou mover para Concluído. -->

| ID  | Problema                                                                                    | Risco se ignorar                                   | Ideia de correção                               |
| --- | ------------------------------------------------------------------------------------------- | -------------------------------------------------- | ----------------------------------------------- |
| D1  | `GET /itens` não tem paginação                                                              | Resposta cresce com cada item já cadastrado        | Parâmetros `limite`/`pagina` na query           |
| D2  | Nosso JWT não pode ser revogado antes de expirar (1h)                                       | Um token vazado funciona até expirar               | Expiração curta + refresh token, se preciso     |
| D3  | Sem limite de requisições no login e nas reivindicações                                     | Alguém pode criar várias contas e chutar o segredo | `express-rate-limit` nessas rotas               |
| D4  | Sem testes automáticos (removidos por decisão do grupo)                                     | Uma mudança pode quebrar uma rota sem ninguém ver  | Rodar a coleção de requisições antes de cada PR |
| D5  | `encontrado_em` sai como `2026-11-29T03:00:00.000Z` (o `pg` converte DATE em data com fuso) | Confunde quem lê a resposta na demonstração        | Selecionar `encontrado_em::text` no model       |

## Decisões pendentes

<!-- Perguntas que só o grupo decide. Cada uma lista as opções e uma recomendação. -->

- O1 — Publicar na internet? — opções: Render + Neon (grátis) / só local — recomendação:
  Render + Neon, ~30 min de trabalho e conta como requisito opcional

## Ideias

<!-- Sugestões ainda sem compromisso. Baratas de adicionar e de descartar. -->

- Posts de "perdi" (alguém anuncia o que perdeu e quem achou responde) — valor: cobre a outra metade do achados e perdidos
- Página web mínima de login + listagem — valor: demonstração melhor que curl/Postman

## Concluído (recente)

<!-- Últimos ~10, mais novo primeiro, cada um com seu PR/commit. Os antigos: apagar; o git guarda. -->

- 2026-11-29 — Tabela `usuarios` com admin via seed; permissões e validações em middlewares; código simplificado; testes removidos (#2)
- 2026-11-26 — Colega adicionado como colaborador no GitHub
- 2026-11-21 — Código separado em camadas: routes, controllers, models, middlewares e config (#1)
- 2026-11-21 — API inicial: login Firebase → JWT, CRUD de itens, reivindicações com detalhe secreto, testes (commit inicial)
