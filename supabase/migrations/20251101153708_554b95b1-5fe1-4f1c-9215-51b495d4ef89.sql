-- Create a helper RPC to fetch public lecturer profiles without exposing user_roles directly
CREATE OR REPLACE FUNCTION public.get_lecturer_profiles()
RETURNS TABLE (
  id uuid,
  full_name text,
  email text,
  phone text,
  avatar_url text,
  specialty_id uuid
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id, p.full_name, p.email, p.phone, p.avatar_url, p.specialty_id
  FROM public.profiles p
  WHERE p.full_name IS NOT NULL
    AND public.has_role(p.id, 'lecturer');
$$;