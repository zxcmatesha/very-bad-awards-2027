-- 1) В Supabase открой Authentication → Users.
-- 2) Создай своего пользователя или найди уже созданного.
-- 3) Скопируй его User UID.
-- 4) Замени текст ниже на настоящий UUID и выполни этот запрос.
-- Не вставляй сюда пароль, service_role key или publishable key.

insert into public.admin_users (user_id)
values ('bb0e2bff-530e-48e9-adf2-f5be26a0603f')
on conflict (user_id) do nothing;
