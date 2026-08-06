DROP POLICY IF EXISTS "Users can manage their own streak" ON public.challenge_streaks;

REVOKE ALL ON public.challenge_streaks FROM anon;
REVOKE ALL ON public.challenge_streaks FROM authenticated;

CREATE OR REPLACE FUNCTION public.get_streak(_anon_id text)
RETURNS TABLE(streak integer, last_played date)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT s.streak, s.last_played
  FROM public.challenge_streaks s
  WHERE s.anon_id = _anon_id
    AND char_length(_anon_id) BETWEEN 8 AND 64;
$$;

CREATE OR REPLACE FUNCTION public.upsert_streak(_anon_id text, _streak integer, _last_played date)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF char_length(_anon_id) < 8 OR char_length(_anon_id) > 64 THEN
    RAISE EXCEPTION 'invalid anon id';
  END IF;
  INSERT INTO public.challenge_streaks (anon_id, streak, last_played)
  VALUES (_anon_id, _streak, _last_played)
  ON CONFLICT (anon_id)
  DO UPDATE SET streak = EXCLUDED.streak, last_played = EXCLUDED.last_played;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_streak(text) TO anon;
GRANT EXECUTE ON FUNCTION public.get_streak(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.upsert_streak(text, integer, date) TO anon;
GRANT EXECUTE ON FUNCTION public.upsert_streak(text, integer, date) TO authenticated;