-- Create storage bucket for speaker avatars
INSERT INTO storage.buckets (id, name, public)
VALUES ('speaker-avatars', 'speaker-avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Create RLS policies for speaker avatars
CREATE POLICY "Anyone can view speaker avatars"
ON storage.objects FOR SELECT
USING (bucket_id = 'speaker-avatars');

CREATE POLICY "Admins can upload speaker avatars"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'speaker-avatars' 
  AND (SELECT has_role(auth.uid(), 'admin'::app_role))
);

CREATE POLICY "Admins can update speaker avatars"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'speaker-avatars' 
  AND (SELECT has_role(auth.uid(), 'admin'::app_role))
);

CREATE POLICY "Admins can delete speaker avatars"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'speaker-avatars' 
  AND (SELECT has_role(auth.uid(), 'admin'::app_role))
);

-- Add avatar_url column to profiles table if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'profiles' 
    AND column_name = 'avatar_url'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN avatar_url TEXT;
  END IF;
END $$;