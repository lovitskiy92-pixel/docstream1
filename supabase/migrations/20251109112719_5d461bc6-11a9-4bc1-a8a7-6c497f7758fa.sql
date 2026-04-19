-- Create function to get next certificate number for an event
CREATE OR REPLACE FUNCTION get_next_certificate_number(p_event_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
  v_year integer;
  v_provider text := '2652';
  v_event_reg text;
  v_participant_id text;
  v_certificate_number text;
BEGIN
  -- Get count of existing certificates for this event
  SELECT COUNT(*) INTO v_count
  FROM public.certificates
  WHERE event_id = p_event_id;
  
  -- Get event details
  SELECT 
    EXTRACT(YEAR FROM event_date)::integer,
    COALESCE(LPAD(registration_number, 7, '0'), '0000000')
  INTO v_year, v_event_reg
  FROM public.events
  WHERE id = p_event_id;
  
  -- If event not found, use current year
  IF v_year IS NULL THEN
    v_year := EXTRACT(YEAR FROM NOW())::integer;
  END IF;
  
  -- Generate participant ID
  v_participant_id := LPAD((v_count + 1)::text, 6, '0');
  
  -- Generate full certificate number
  v_certificate_number := v_year || '-' || v_provider || '-' || v_event_reg || '-' || v_participant_id;
  
  RETURN v_certificate_number;
END;
$$;