CREATE POLICY "Direct table access denied for challenge_streaks"
  ON public.challenge_streaks
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);