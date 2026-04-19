-- Enable realtime for event_registrations table
ALTER TABLE public.event_registrations REPLICA IDENTITY FULL;

-- Add table to realtime publication if not already added
-- Note: supabase_realtime publication should already exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'event_registrations'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.event_registrations;
  END IF;
END $$;