-- Create table for tracking event viewing
CREATE TABLE public.event_views (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.event_views ENABLE ROW LEVEL SECURITY;

-- Users can view their own viewing records
CREATE POLICY "Users can view own event views"
  ON public.event_views
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can create their own viewing records
CREATE POLICY "Users can create own event views"
  ON public.event_views
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own viewing records
CREATE POLICY "Users can update own event views"
  ON public.event_views
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Admins can view all viewing records
CREATE POLICY "Admins can view all event views"
  ON public.event_views
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Create index for faster queries
CREATE INDEX idx_event_views_user_event ON public.event_views(user_id, event_id);