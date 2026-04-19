-- Update RLS policy for test questions to allow access for registered and paid users
DROP POLICY IF EXISTS "Users can view test questions for registered events" ON test_questions;

CREATE POLICY "Users can view test questions for paid registered events"
ON test_questions
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM event_registrations
    WHERE event_registrations.event_id = test_questions.event_id
      AND event_registrations.user_id = auth.uid()
      AND event_registrations.payment_status = 'paid'
  )
);