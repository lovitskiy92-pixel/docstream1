-- Create storage bucket for event covers
INSERT INTO storage.buckets (id, name, public)
VALUES ('event-covers', 'event-covers', true);

-- Add cover_image_url column to events table
ALTER TABLE public.events
ADD COLUMN cover_image_url TEXT;

-- Create RLS policies for event covers bucket
CREATE POLICY "Event covers are publicly accessible"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'event-covers');

CREATE POLICY "Admins can upload event covers"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'event-covers' 
    AND has_role(auth.uid(), 'admin'::app_role)
  );

CREATE POLICY "Admins can update event covers"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'event-covers' 
    AND has_role(auth.uid(), 'admin'::app_role)
  );

CREATE POLICY "Admins can delete event covers"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'event-covers' 
    AND has_role(auth.uid(), 'admin'::app_role)
  );