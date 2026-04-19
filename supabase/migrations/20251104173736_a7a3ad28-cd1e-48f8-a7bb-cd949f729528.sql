-- Allow users to create their own certificates
CREATE POLICY "Users can create own certificates"
ON public.certificates
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);