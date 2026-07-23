
-- Poll votes: one vote per anon visitor per day
CREATE TABLE public.poll_votes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  day DATE NOT NULL DEFAULT CURRENT_DATE,
  option TEXT NOT NULL,
  anon_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (day, anon_id)
);
CREATE INDEX poll_votes_day_option_idx ON public.poll_votes (day, option);

GRANT SELECT, INSERT ON public.poll_votes TO anon;
GRANT SELECT, INSERT ON public.poll_votes TO authenticated;
GRANT ALL ON public.poll_votes TO service_role;

ALTER TABLE public.poll_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read poll votes"
  ON public.poll_votes FOR SELECT
  USING (true);

CREATE POLICY "Anyone can cast a vote"
  ON public.poll_votes FOR INSERT
  WITH CHECK (char_length(anon_id) BETWEEN 8 AND 64 AND char_length(option) BETWEEN 1 AND 40);

-- Interaja! responses
CREATE TABLE public.interactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  day DATE NOT NULL DEFAULT CURRENT_DATE,
  prompt TEXT NOT NULL,
  response TEXT NOT NULL,
  anon_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX interactions_day_created_idx ON public.interactions (day, created_at DESC);

GRANT SELECT, INSERT ON public.interactions TO anon;
GRANT SELECT, INSERT ON public.interactions TO authenticated;
GRANT ALL ON public.interactions TO service_role;

ALTER TABLE public.interactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read interactions"
  ON public.interactions FOR SELECT
  USING (true);

CREATE POLICY "Anyone can send an interaction"
  ON public.interactions FOR INSERT
  WITH CHECK (
    char_length(anon_id) BETWEEN 8 AND 64
    AND char_length(response) BETWEEN 1 AND 280
    AND char_length(prompt) BETWEEN 1 AND 200
  );
