ALTER TABLE public.daily_polls ADD COLUMN IF NOT EXISTS week_start date;
CREATE INDEX IF NOT EXISTS idx_daily_polls_week_start ON public.daily_polls(week_start);