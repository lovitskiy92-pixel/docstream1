-- Add CME points column to events table
ALTER TABLE public.events 
ADD COLUMN cme_points integer DEFAULT 2;

COMMENT ON COLUMN public.events.cme_points IS 'Continuing Medical Education points for the event';