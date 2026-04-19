-- Add bio field to profiles table for speaker information
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS bio text;

COMMENT ON COLUMN public.profiles.bio IS 'Additional information about the speaker/user';