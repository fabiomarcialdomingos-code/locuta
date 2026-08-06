ALTER TABLE public.daily_polls ALTER COLUMN day DROP NOT NULL;
ALTER TABLE public.daily_polls ALTER COLUMN week_start SET NOT NULL;