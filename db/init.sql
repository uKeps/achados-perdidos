CREATE TABLE itens (
  id SERIAL PRIMARY KEY,
  dono_uid TEXT NOT NULL,
  titulo TEXT NOT NULL,
  descricao TEXT,
  detalhe_secreto TEXT NOT NULL,
  local TEXT NOT NULL,
  encontrado_em DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'aberto' CHECK (status IN ('aberto', 'devolvido')),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE reivindicacoes (
  id SERIAL PRIMARY KEY,
  item_id INTEGER NOT NULL REFERENCES itens (id) ON DELETE CASCADE,
  reivindicante_uid TEXT NOT NULL,
  reivindicante_email TEXT,
  resposta TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'aprovada', 'recusada')),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (item_id, reivindicante_uid)
);
