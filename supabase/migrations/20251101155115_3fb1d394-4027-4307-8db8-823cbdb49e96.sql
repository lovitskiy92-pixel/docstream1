-- Create table for speaker applications
CREATE TABLE IF NOT EXISTS public.speaker_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  specialty TEXT NOT NULL,
  education TEXT,
  workplace TEXT,
  experience TEXT NOT NULL,
  topics TEXT NOT NULL,
  motivation TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.speaker_applications ENABLE ROW LEVEL SECURITY;

-- Allow anyone to submit applications
CREATE POLICY "Anyone can submit speaker applications"
ON public.speaker_applications
FOR INSERT
TO public
WITH CHECK (true);

-- Only admins can view all applications
CREATE POLICY "Admins can view all applications"
ON public.speaker_applications
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Only admins can update applications
CREATE POLICY "Admins can update applications"
ON public.speaker_applications
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Add trigger for updated_at
CREATE TRIGGER update_speaker_applications_updated_at
BEFORE UPDATE ON public.speaker_applications
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();