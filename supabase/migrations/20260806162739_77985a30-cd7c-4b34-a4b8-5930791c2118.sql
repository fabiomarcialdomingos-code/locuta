CREATE TABLE public.daily_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day date NOT NULL UNIQUE,
  phrase text NOT NULL,
  correct_option text NOT NULL,
  options text[] NOT NULL,
  explanation text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT ON public.daily_challenges TO anon;
GRANT SELECT ON public.daily_challenges TO authenticated;
GRANT ALL ON public.daily_challenges TO service_role;

ALTER TABLE public.daily_challenges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read daily challenges"
  ON public.daily_challenges
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE TABLE public.challenge_streaks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  anon_id text NOT NULL,
  streak integer NOT NULL DEFAULT 0,
  last_played date,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (anon_id)
);

GRANT SELECT, INSERT, UPDATE ON public.challenge_streaks TO anon;
GRANT SELECT, INSERT, UPDATE ON public.challenge_streaks TO authenticated;
GRANT ALL ON public.challenge_streaks TO service_role;

ALTER TABLE public.challenge_streaks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own streak"
  ON public.challenge_streaks
  FOR ALL
  TO anon, authenticated
  USING (anon_id = current_setting('app. anon_id', true))
  WITH CHECK (anon_id = current_setting('app. anon_id', true));

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_daily_challenges_updated_at
  BEFORE UPDATE ON public.daily_challenges
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_challenge_streaks_updated_at
  BEFORE UPDATE ON public.challenge_streaks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();