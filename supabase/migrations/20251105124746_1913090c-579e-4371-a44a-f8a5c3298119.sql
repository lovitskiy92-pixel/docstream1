-- Оновлюємо тригер для збереження всіх даних з реєстрації
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (
    id, 
    full_name, 
    email, 
    phone,
    date_of_birth,
    specialty_id,
    education,
    workplace,
    position
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.email,
    NEW.raw_user_meta_data->>'phone',
    (NEW.raw_user_meta_data->>'date_of_birth')::date,
    (NEW.raw_user_meta_data->>'specialty_id')::uuid,
    NEW.raw_user_meta_data->>'education',
    NEW.raw_user_meta_data->>'workplace',
    NEW.raw_user_meta_data->>'position'
  );
  
  -- Автоматично надаємо роль студента новому користувачу
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'student');
  
  RETURN NEW;
END;
$function$;