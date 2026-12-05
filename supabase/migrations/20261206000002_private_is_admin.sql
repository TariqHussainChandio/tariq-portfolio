-- Move is_admin() out of the API-exposed public schema. Policies reference it by OID, so they keep working.
create schema if not exists private;
grant usage on schema private to anon, authenticated;
alter function public.is_admin() set schema private;
