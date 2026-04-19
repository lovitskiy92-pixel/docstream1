-- Drop old function and recreate with additional fields
DROP FUNCTION IF EXISTS public.get_lecturer_profiles();

CREATE FUNCTION public.get_lecturer_profiles()
RETURNS TABLE (
  id uuid,
  full_name text,
  email text,
  phone text,
  avatar_url text,
  specialty_id uuid,
  bio text,
  education text,
  workplace text,
  job_position text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id, p.full_name, p.email, p.phone, p.avatar_url, p.specialty_id, p.bio, p.education, p.workplace, p."position"
  FROM public.profiles p
  WHERE p.full_name IS NOT NULL
    AND public.has_role(p.id, 'lecturer');
$$;