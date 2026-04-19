
-- Fix event_registrations SELECT policies: make them permissive
DROP POLICY IF EXISTS "Admins can view all registrations" ON public.event_registrations;
DROP POLICY IF EXISTS "Users can view own registrations" ON public.event_registrations;

CREATE POLICY "Users can view own registrations"
ON public.event_registrations
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all registrations"
ON public.event_registrations
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Fix event_views SELECT policies: make them permissive
DROP POLICY IF EXISTS "Users can view own event views" ON public.event_views;
DROP POLICY IF EXISTS "Admins can view all event views" ON public.event_views;

CREATE POLICY "Users can view own event views"
ON public.event_views
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all event views"
ON public.event_views
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));
