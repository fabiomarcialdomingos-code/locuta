REVOKE EXECUTE ON FUNCTION public.my_dictionary_likes(text) FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.toggle_dictionary_like(uuid, text) FROM authenticated;
REVOKE ALL ON FUNCTION public.sync_dictionary_likes_count() FROM PUBLIC, anon, authenticated;