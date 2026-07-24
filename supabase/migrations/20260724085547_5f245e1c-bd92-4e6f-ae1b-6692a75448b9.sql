DROP POLICY IF EXISTS "public insert suggestions" ON public.suggestions;

CREATE POLICY "Anyone can submit a suggestion"
ON public.suggestions
FOR INSERT
TO public
WITH CHECK (
  char_length(anon_id) >= 8 AND char_length(anon_id) <= 64
  AND kind IN ('giria', 'piada', 'traducao', 'expressao', 'outro')
  AND char_length(word) >= 1 AND char_length(word) <= 80
  AND (region IS NULL OR char_length(region) <= 40)
  AND (meaning IS NULL OR char_length(meaning) <= 500)
);