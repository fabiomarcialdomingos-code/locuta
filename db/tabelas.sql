-- Tabelas novas do Locuta. Só acrescenta: nenhuma tabela atual é alterada.
-- Pode ser rodado mais de uma vez.

-- Conteúdo programado. dia = data em Brasília; na enquete é a segunda-feira da
-- semana e no teste é o primeiro dia do mês.
CREATE TABLE IF NOT EXISTS site_agenda (
  tipo text NOT NULL CHECK (tipo IN ('pergunta', 'desafio', 'piada', 'enquete', 'teste')),
  dia date NOT NULL,
  conteudo jsonb NOT NULL,
  PRIMARY KEY (tipo, dia)
);

-- Respostas da pergunta do dia: uma por pessoa por dia.
CREATE TABLE IF NOT EXISTS site_respostas_dia (
  dia date NOT NULL,
  anon_id text NOT NULL,
  pergunta_id text NOT NULL,
  opcao text NOT NULL,
  acertou_palpite boolean,
  uf char(2),
  criado_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (dia, anon_id)
);
CREATE INDEX IF NOT EXISTS site_respostas_dia_pergunta ON site_respostas_dia (pergunta_id, uf);

-- Testes de sotaque concluídos. uf_real e acertou servem para calibrar o teste.
CREATE TABLE IF NOT EXISTS site_testes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  anon_id text NOT NULL,
  edicao text NOT NULL,
  respostas jsonb NOT NULL,
  areas text[] NOT NULL,
  veio_de_cartao boolean NOT NULL DEFAULT false,
  uf_real char(2),
  acertou boolean,
  criado_em timestamptz NOT NULL DEFAULT now()
);
