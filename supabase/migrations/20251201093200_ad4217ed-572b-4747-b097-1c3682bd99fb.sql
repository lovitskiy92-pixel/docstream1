-- Оновлюємо функцію handle_new_user для обов'язкового заповнення полів
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_full_name text;
  v_phone text;
  v_date_of_birth date;
  v_specialty_id uuid;
  v_education text;
  v_workplace text;
  v_position text;
BEGIN
  -- Отримуємо значення з метаданих
  v_full_name := COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''), NULL);
  v_phone := NEW.raw_user_meta_data->>'phone';
  v_date_of_birth := (NEW.raw_user_meta_data->>'date_of_birth')::date;
  v_specialty_id := (NEW.raw_user_meta_data->>'specialty_id')::uuid;
  v_education := NEW.raw_user_meta_data->>'education';
  v_workplace := NEW.raw_user_meta_data->>'workplace';
  v_position := NEW.raw_user_meta_data->>'position';

  -- Перевіряємо обов'язкові поля
  IF v_full_name IS NULL OR v_full_name = '' THEN
    RAISE EXCEPTION 'Full name is required for registration';
  END IF;

  IF v_phone IS NULL OR v_phone = '' THEN
    RAISE EXCEPTION 'Phone is required for registration';
  END IF;

  IF v_date_of_birth IS NULL THEN
    RAISE EXCEPTION 'Date of birth is required for registration';
  END IF;

  IF v_specialty_id IS NULL THEN
    RAISE EXCEPTION 'Specialty is required for registration';
  END IF;

  IF v_education IS NULL OR v_education = '' THEN
    RAISE EXCEPTION 'Education is required for registration';
  END IF;

  IF v_workplace IS NULL OR v_workplace = '' THEN
    RAISE EXCEPTION 'Workplace is required for registration';
  END IF;

  IF v_position IS NULL OR v_position = '' THEN
    RAISE EXCEPTION 'Position is required for registration';
  END IF;

  -- Створюємо профіль з перевіреними даними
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
    v_full_name,
    NEW.email,
    v_phone,
    v_date_of_birth,
    v_specialty_id,
    v_education,
    v_workplace,
    v_position
  );
  
  -- Автоматично надаємо роль студента новому користувачу
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'student');
  
  RETURN NEW;
END;
$function$;