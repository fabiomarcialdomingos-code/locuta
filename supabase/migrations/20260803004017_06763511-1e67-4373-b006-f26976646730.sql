REVOKE ALL ON FUNCTION public.sync_dictionary_likes_count() FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.my_dictionary_likes(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.toggle_dictionary_like(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.my_dictionary_likes(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.toggle_dictionary_like(uuid, text) TO anon, authenticated;