-- Add function to move events to recorded after event date passes
CREATE OR REPLACE FUNCTION public.move_finished_events_to_recorded()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.events
  SET status = 'recorded'
  WHERE status = 'upcoming'
    AND event_date < NOW()
    AND status != 'recorded';
END;
$$;

-- Create a cron job trigger (this would need to be set up separately in Supabase dashboard)
-- For now, admins can call this function manually or it can be triggered by a scheduled job