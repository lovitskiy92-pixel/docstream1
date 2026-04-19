
-- Fix event_registrations: drop restrictive user INSERT policy and recreate as permissive
DROP POLICY IF EXISTS "Users can create own registrations" ON public.event_registrations;

CREATE POLICY "Users can create own registrations"
ON public.event_registrations
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Fix event_views: drop restrictive user INSERT policy and recreate as permissive
DROP POLICY IF EXISTS "Users can create own event views" ON public.event_views;

CREATE POLICY "Users can create own event views"
ON public.event_views
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Also make the admin ALL policies permissive (recreate them)
DROP POLICY IF EXISTS "Admins can manage registrations" ON public.event_registrations;

CREATE POLICY "Admins can manage registrations"
ON public.event_registrations
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins can view all event views" ON public.event_views;

CREATE POLICY "Admins can manage event views"
ON public.event_views
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
