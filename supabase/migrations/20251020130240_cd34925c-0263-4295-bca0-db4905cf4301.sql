-- Add stream_url field to events table
ALTER TABLE public.events 
ADD COLUMN stream_url TEXT;

COMMENT ON COLUMN public.events.stream_url IS 'URL to external streaming platform (YouTube, Zoom, etc.)';