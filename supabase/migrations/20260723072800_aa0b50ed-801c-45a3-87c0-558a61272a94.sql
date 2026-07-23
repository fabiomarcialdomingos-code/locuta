
CREATE TABLE public.suggestions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('giria','piada','traducao')),
  word TEXT NOT NULL CHECK (char_length(word) BETWEEN 1 AND 80),
  region TEXT,
  meaning TEXT CHECK (meaning IS NULL OR char_length(meaning) <= 280),
  status TEXT NOT NULL DEFAULT 'Em análise',
  anon_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.suggestions TO anon, authenticated;
GRANT ALL ON public.suggestions TO service_role;

ALTER TABLE public.suggestions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read suggestions" ON public.suggestions FOR SELECT USING (true);
CREATE POLICY "public insert suggestions" ON public.suggestions FOR INSERT WITH CHECK (true);
