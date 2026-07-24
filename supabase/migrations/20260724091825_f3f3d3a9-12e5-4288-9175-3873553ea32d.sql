
-- =========================================================
-- 1) dictionary_words
-- =========================================================
CREATE TABLE public.dictionary_words (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  word text NOT NULL,
  region text NOT NULL,
  state_uf text,
  meaning text NOT NULL,
  example text,
  likes_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX dictionary_words_word_lower_idx ON public.dictionary_words (lower(word));

GRANT SELECT ON public.dictionary_words TO anon, authenticated;
GRANT ALL ON public.dictionary_words TO service_role;

ALTER TABLE public.dictionary_words ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read dictionary" ON public.dictionary_words FOR SELECT USING (true);

-- =========================================================
-- 2) dictionary_likes
-- =========================================================
CREATE TABLE public.dictionary_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  word_id uuid NOT NULL REFERENCES public.dictionary_words(id) ON DELETE CASCADE,
  anon_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(word_id, anon_id)
);

GRANT SELECT, INSERT, DELETE ON public.dictionary_likes TO anon, authenticated;
GRANT ALL ON public.dictionary_likes TO service_role;

ALTER TABLE public.dictionary_likes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read likes" ON public.dictionary_likes FOR SELECT USING (true);
CREATE POLICY "anon insert like" ON public.dictionary_likes FOR INSERT
  WITH CHECK (char_length(anon_id) BETWEEN 8 AND 64);
CREATE POLICY "anon delete own like" ON public.dictionary_likes FOR DELETE
  USING (char_length(anon_id) BETWEEN 8 AND 64);

-- trigger to keep dictionary_words.likes_count in sync
CREATE OR REPLACE FUNCTION public.sync_dictionary_likes_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.dictionary_words SET likes_count = likes_count + 1 WHERE id = NEW.word_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.dictionary_words SET likes_count = GREATEST(likes_count - 1, 0) WHERE id = OLD.word_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

CREATE TRIGGER dictionary_likes_count_ins
AFTER INSERT ON public.dictionary_likes
FOR EACH ROW EXECUTE FUNCTION public.sync_dictionary_likes_count();

CREATE TRIGGER dictionary_likes_count_del
AFTER DELETE ON public.dictionary_likes
FOR EACH ROW EXECUTE FUNCTION public.sync_dictionary_likes_count();

-- =========================================================
-- 3) translations (cache + seed)
-- =========================================================
CREATE TABLE public.translations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phrase_normalized text NOT NULL,
  accent_id text NOT NULL,
  mode text NOT NULL DEFAULT 'default',
  original text NOT NULL,
  translated text NOT NULL,
  source text NOT NULL DEFAULT 'seed',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(phrase_normalized, accent_id, mode)
);
CREATE INDEX translations_lookup_idx ON public.translations(phrase_normalized, accent_id, mode);

GRANT SELECT ON public.translations TO anon, authenticated;
GRANT ALL ON public.translations TO service_role;

ALTER TABLE public.translations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read translations" ON public.translations FOR SELECT USING (true);

-- =========================================================
-- 4) translation_usage
-- =========================================================
CREATE TABLE public.translation_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  anon_id text NOT NULL,
  day date NOT NULL DEFAULT CURRENT_DATE,
  count integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(anon_id, day)
);

GRANT SELECT ON public.translation_usage TO anon, authenticated;
GRANT ALL ON public.translation_usage TO service_role;

ALTER TABLE public.translation_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read own usage" ON public.translation_usage FOR SELECT USING (true);

-- =========================================================
-- 5) suggestions: add city + state_uf
-- =========================================================
ALTER TABLE public.suggestions
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS state_uf text;

-- =========================================================
-- 6) Seed dictionary_words
-- =========================================================
INSERT INTO public.dictionary_words (word, region, state_uf, meaning, example) VALUES
('Mermão','Carioca','RJ','Forma carinhosa de chamar alguém. Usado entre amigos.','E aí mermão, beleza?'),
('Suave','Carioca','RJ','Tranquilo, sem problema.','Suave na nave, irmão.'),
('Maneiro','Carioca','RJ','Legal, bacana, interessante.','Que rolê maneiro!'),
('Caraca','Carioca','RJ','Expressão de espanto.','Caraca, que susto!'),
('Sinistro','Carioca','RJ','Muito bom ou muito ruim, depende do contexto.','Aquele show foi sinistro!'),
('Oxente','Nordestino','PE','Expressão de surpresa ou espanto.','Oxente! Que isso?'),
('Arretado','Nordestino','PE','Muito bom, incrível, sensacional.','Essa comida tá arretada!'),
('Vixe','Nordestino','BA','Expressão de surpresa ou receio.','Vixe, complicou.'),
('Visse','Nordestino','PE','Contração de "viu?", pedido de confirmação.','Vou ali rapidinho, visse?'),
('Massa','Nordestino','PE','Muito bom, legal.','Que ideia massa!'),
('Painho','Nordestino','BA','Pai, forma carinhosa.','Painho chegou!'),
('Meu rei','Nordestino','CE','Forma carinhosa de chamar alguém.','E aí meu rei, tudo bom?'),
('Uai','Mineirês','MG','Expressão de espanto ou dúvida.','Uai, cadê o trem?'),
('Trem','Mineirês','MG','Coisa, objeto qualquer.','Passa esse trem aí.'),
('Sô','Mineirês','MG','Vocativo, semelhante a "cara".','Cê tá bão, sô?'),
('Nossa senhora','Mineirês','MG','Expressão de espanto.','Nossa senhora, que susto!'),
('Trem bão','Mineirês','MG','Coisa boa, situação ótima.','Café com pão de queijo é trem bão!'),
('Bah','Gaúcho','RS','Expressão de admiração ou surpresa.','Bah, que baita ideia!'),
('Tchê','Gaúcho','RS','Vocativo carinhoso.','E aí tchê, tri legal!'),
('Tri','Gaúcho','RS','Muito, muito bom.','Isso é tri legal.'),
('Guri','Gaúcho','RS','Menino, jovem.','Aquele guri é gente boa.'),
('Prenda','Gaúcho','RS','Menina, moça bonita.','Que prenda simpática.'),
('Mano','Paulistês','SP','Forma carinhosa de chamar amigo.','E aí mano, beleza?'),
('Meu','Paulistês','SP','Vocativo informal.','Fala meu, tudo certo?'),
('Trampo','Paulistês','SP','Trabalho, serviço.','Tô indo pro trampo.'),
('Da hora','Paulistês','SP','Legal, muito bom.','Esse tênis é da hora!'),
('Zoar','Paulistês','SP','Brincar, tirar sarro.','Para de me zoar.'),
('Balada','Paulistês','SP','Festa, boate.','Bora pra balada?'),
('Égua','Amazônida','PA','Expressão de espanto.','Égua, que calor!'),
('Maninho','Amazônida','PA','Irmão, amigo.','E aí maninho, tá tranquilo?'),
('Tu','Amazônida','PA','Forma comum de tratamento.','Tu vai lá?'),
('Rebolar','Amazônida','AM','Se virar, dar um jeito.','Tem que rebolar pra dar certo.'),
('Mah rapaz','Paraibês','PB','Expressão de surpresa ou vocativo.','Mah rapaz, que coisa!'),
('Cabra','Paraibês','PB','Cara, sujeito.','Aquele cabra é bom demais.'),
('Brabo','Geral',NULL,'Algo impressionante ou muito bom.','Esse jogo foi brabo!'),
('Rolê','Geral',NULL,'Passeio, saída, programa.','Bora dar um rolê?'),
('Firmeza','Geral',NULL,'Confirmação, tudo bem.','Firmeza, combinado.'),
('De boa','Geral',NULL,'Tranquilo, sem problema.','Tô de boa aqui.'),
('Zueira','Geral',NULL,'Brincadeira, zoação.','Isso é zueira, relaxa.'),
('Quebrada','Geral',NULL,'Bairro, região onde se mora.','Voltei pra quebrada.');

-- =========================================================
-- 7) Seed translations (frases comuns × 6 sotaques)
-- =========================================================
-- accent_id: carioca, nordestino, mineires, gaucho, paulista, baianes
INSERT INTO public.translations (phrase_normalized, accent_id, mode, original, translated, source) VALUES
('e ai amigo tudo bem','carioca','default','E aí amigo, tudo bem?','E aí mermão, suave irmão?','seed'),
('e ai amigo tudo bem','nordestino','default','E aí amigo, tudo bem?','Oxente meu rei, tá bom visse?','seed'),
('e ai amigo tudo bem','mineires','default','E aí amigo, tudo bem?','Uai sô, cê tá bão?','seed'),
('e ai amigo tudo bem','gaucho','default','E aí amigo, tudo bem?','Bah tchê, tá tri?','seed'),
('e ai amigo tudo bem','paulista','default','E aí amigo, tudo bem?','E aí mano, tudo tranquilo?','seed'),
('e ai amigo tudo bem','baianes','default','E aí amigo, tudo bem?','E aí meu rei, tá de boa?','seed'),

('bom dia','carioca','default','Bom dia','Bom dia, irmão!','seed'),
('bom dia','nordestino','default','Bom dia','Bom dia, meu rei!','seed'),
('bom dia','mineires','default','Bom dia','Bão dia, sô!','seed'),
('bom dia','gaucho','default','Bom dia','Bom dia, tchê!','seed'),
('bom dia','paulista','default','Bom dia','Bom dia, mano!','seed'),
('bom dia','baianes','default','Bom dia','Bom dia, meu rei!','seed'),

('vamos beber uma cerveja','carioca','default','Vamos beber uma cerveja','Bora tomar uma breja, mermão!','seed'),
('vamos beber uma cerveja','nordestino','default','Vamos beber uma cerveja','Bora tomar uma gelada, visse?','seed'),
('vamos beber uma cerveja','mineires','default','Vamos beber uma cerveja','Bora tomar uma gelada, sô!','seed'),
('vamos beber uma cerveja','gaucho','default','Vamos beber uma cerveja','Bah tchê, bora numa gelada!','seed'),
('vamos beber uma cerveja','paulista','default','Vamos beber uma cerveja','Bora tomar uma breja, mano!','seed'),
('vamos beber uma cerveja','baianes','default','Vamos beber uma cerveja','Bora numa gelada, meu rei!','seed'),

('que legal','carioca','default','Que legal','Que maneiro!','seed'),
('que legal','nordestino','default','Que legal','Que massa!','seed'),
('que legal','mineires','default','Que legal','Que trem bão!','seed'),
('que legal','gaucho','default','Que legal','Que tri!','seed'),
('que legal','paulista','default','Que legal','Que da hora!','seed'),
('que legal','baianes','default','Que legal','Massa demais, painho!','seed'),

('nao acredito','carioca','default','Não acredito','Caraca, sério?','seed'),
('nao acredito','nordestino','default','Não acredito','Oxente, é sério?','seed'),
('nao acredito','mineires','default','Não acredito','Uai, sério mesmo, sô?','seed'),
('nao acredito','gaucho','default','Não acredito','Bah, tu tá me tirando!','seed'),
('nao acredito','paulista','default','Não acredito','Sério mesmo, meu?','seed'),
('nao acredito','baianes','default','Não acredito','Vixe, sério mesmo?','seed');
