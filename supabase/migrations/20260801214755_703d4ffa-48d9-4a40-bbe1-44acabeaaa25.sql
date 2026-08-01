
-- 1) JOKES ------------------------------------------------------------------
CREATE TABLE public.jokes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  text text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.jokes TO anon, authenticated;
GRANT ALL ON public.jokes TO service_role;
ALTER TABLE public.jokes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read jokes" ON public.jokes FOR SELECT USING (is_active);

INSERT INTO public.jokes (text) VALUES
('Fui começar dieta hoje... mas achei melhor começar amanhã pra não ir com pressa.'),
('O cara era tão preguiçoso que bocejava antes de dormir.'),
('Abri a geladeira só pra ver se a luz tava funcionando... missão cumprida.'),
('Meu despertador e eu temos um acordo: ele grita, eu ignoro.'),
('Comprei um livro sobre organização. Até hoje não sei onde guardei.'),
('Corri atrás do ônibus e ganhei: agora tenho fôlego e nenhum ônibus.'),
('Meu wifi tem mais quedas que eu na academia.'),
('Falei que ia dormir cedo. O celular ouviu e riu.'),
('Comecei a economizar: agora só gasto o que tenho e o que não tenho.'),
('Segunda-feira devia vir com botão de soneca.'),
('Fui na padaria comprar pão e voltei com metade dele comida.'),
('Meu plano de treino é perfeito: começa sempre na próxima semana.');

-- 2) DAILY POLLS -------------------------------------------------------------
CREATE TABLE public.daily_polls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day date NOT NULL UNIQUE,
  question text NOT NULL,
  options text[] NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.daily_polls TO anon, authenticated;
GRANT ALL ON public.daily_polls TO service_role;
ALTER TABLE public.daily_polls ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read polls" ON public.daily_polls FOR SELECT USING (true);

INSERT INTO public.daily_polls (day, question, options) VALUES
(CURRENT_DATE, 'Qual sotaque é o mais engraçado?', ARRAY['Carioca','Mineiro','Baiano','Gaúcho']),
(CURRENT_DATE + 1, 'Qual gíria você mais usa no dia a dia?', ARRAY['Mano','Uai','Oxente','Tchê']),
(CURRENT_DATE + 2, 'Qual região tem o sotaque mais bonito?', ARRAY['Norte','Nordeste','Sudeste','Sul']);

-- 3) DICTIONARY LIKES HARDENING ---------------------------------------------
DROP POLICY IF EXISTS "anon delete own like" ON public.dictionary_likes;
DROP POLICY IF EXISTS "anon insert like" ON public.dictionary_likes;
DROP POLICY IF EXISTS "public read likes" ON public.dictionary_likes;
REVOKE ALL ON public.dictionary_likes FROM anon, authenticated;
GRANT ALL ON public.dictionary_likes TO service_role;

DROP TRIGGER IF EXISTS trg_sync_dictionary_likes_count ON public.dictionary_likes;
CREATE TRIGGER trg_sync_dictionary_likes_count
AFTER INSERT OR DELETE ON public.dictionary_likes
FOR EACH ROW EXECUTE FUNCTION public.sync_dictionary_likes_count();

CREATE OR REPLACE FUNCTION public.toggle_dictionary_like(_word_id uuid, _anon_id text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _exists boolean;
BEGIN
  IF char_length(_anon_id) < 8 OR char_length(_anon_id) > 64 THEN
    RAISE EXCEPTION 'invalid anon id';
  END IF;
  SELECT EXISTS(SELECT 1 FROM public.dictionary_likes WHERE word_id = _word_id AND anon_id = _anon_id)
    INTO _exists;
  IF _exists THEN
    DELETE FROM public.dictionary_likes WHERE word_id = _word_id AND anon_id = _anon_id;
    RETURN false;
  ELSE
    INSERT INTO public.dictionary_likes (word_id, anon_id) VALUES (_word_id, _anon_id);
    RETURN true;
  END IF;
END;
$$;
GRANT EXECUTE ON FUNCTION public.toggle_dictionary_like(uuid, text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.my_dictionary_likes(_anon_id text)
RETURNS TABLE(word_id uuid)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT l.word_id FROM public.dictionary_likes l
  WHERE l.anon_id = _anon_id AND char_length(_anon_id) BETWEEN 8 AND 64;
$$;
GRANT EXECUTE ON FUNCTION public.my_dictionary_likes(text) TO anon, authenticated;

-- 4) TRANSLATION USAGE -------------------------------------------------------
DROP POLICY IF EXISTS "read own usage" ON public.translation_usage;
REVOKE ALL ON public.translation_usage FROM anon, authenticated;
GRANT ALL ON public.translation_usage TO service_role;

-- 5) SUGGESTIONS MODERATION --------------------------------------------------
ALTER TABLE public.suggestions
  ADD COLUMN IF NOT EXISTS moderated_at timestamptz;
ALTER TABLE public.suggestions
  DROP CONSTRAINT IF EXISTS suggestions_status_check;
ALTER TABLE public.suggestions
  ADD CONSTRAINT suggestions_status_check
  CHECK (status IN ('Em análise', 'Aprovada', 'Recusada'));
DROP POLICY IF EXISTS "public read suggestions" ON public.suggestions;
CREATE POLICY "public read approved suggestions" ON public.suggestions
  FOR SELECT USING (status = 'Aprovada');
