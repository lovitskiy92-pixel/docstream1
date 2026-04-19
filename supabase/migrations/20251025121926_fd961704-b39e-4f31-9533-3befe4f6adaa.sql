-- Додати нові поля до таблиці profiles для студентів
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS education text,
ADD COLUMN IF NOT EXISTS workplace text,
ADD COLUMN IF NOT EXISTS position text;

-- Додати коментарі для опису полів
COMMENT ON COLUMN public.profiles.education IS 'Освіта студента';
COMMENT ON COLUMN public.profiles.workplace IS 'Місце роботи';
COMMENT ON COLUMN public.profiles.position IS 'Займана посада';
