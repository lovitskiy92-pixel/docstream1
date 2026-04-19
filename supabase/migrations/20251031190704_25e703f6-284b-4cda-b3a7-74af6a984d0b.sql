-- Включаем расширение pg_cron для автоматических задач
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Создаем задачу которая будет запускаться каждый час и переводить завершенные события в статус "recorded"
SELECT cron.schedule(
  'move-finished-events',
  '0 * * * *', -- Каждый час
  $$SELECT public.move_finished_events_to_recorded()$$
);

-- Сразу запускаем функцию для перевода уже завершенных событий
SELECT public.move_finished_events_to_recorded();

-- Создаем политики для storage buckets если их нет

-- Политики для speaker-avatars bucket
DO $$
BEGIN
  -- Удаляем старые политики если есть
  DROP POLICY IF EXISTS "Anyone can view speaker avatars" ON storage.objects;
  DROP POLICY IF EXISTS "Admins can upload speaker avatars" ON storage.objects;
  DROP POLICY IF EXISTS "Admins can update speaker avatars" ON storage.objects;
  DROP POLICY IF EXISTS "Admins can delete speaker avatars" ON storage.objects;
  
  -- Создаем новые политики
  CREATE POLICY "Anyone can view speaker avatars"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'speaker-avatars');

  CREATE POLICY "Admins can upload speaker avatars"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'speaker-avatars' AND public.has_role(auth.uid(), 'admin'::app_role));

  CREATE POLICY "Admins can update speaker avatars"
    ON storage.objects FOR UPDATE
    USING (bucket_id = 'speaker-avatars' AND public.has_role(auth.uid(), 'admin'::app_role));

  CREATE POLICY "Admins can delete speaker avatars"
    ON storage.objects FOR DELETE
    USING (bucket_id = 'speaker-avatars' AND public.has_role(auth.uid(), 'admin'::app_role));
END$$;

-- Политики для event-covers bucket
DO $$
BEGIN
  -- Удаляем старые политики если есть
  DROP POLICY IF EXISTS "Anyone can view event covers" ON storage.objects;
  DROP POLICY IF EXISTS "Admins can upload event covers" ON storage.objects;
  DROP POLICY IF EXISTS "Admins can update event covers" ON storage.objects;
  DROP POLICY IF EXISTS "Admins can delete event covers" ON storage.objects;
  
  -- Создаем новые политики
  CREATE POLICY "Anyone can view event covers"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'event-covers');

  CREATE POLICY "Admins can upload event covers"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'event-covers' AND public.has_role(auth.uid(), 'admin'::app_role));

  CREATE POLICY "Admins can update event covers"
    ON storage.objects FOR UPDATE
    USING (bucket_id = 'event-covers' AND public.has_role(auth.uid(), 'admin'::app_role));

  CREATE POLICY "Admins can delete event covers"
    ON storage.objects FOR DELETE
    USING (bucket_id = 'event-covers' AND public.has_role(auth.uid(), 'admin'::app_role));
END$$;