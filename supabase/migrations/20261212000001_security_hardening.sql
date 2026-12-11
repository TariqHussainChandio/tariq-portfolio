-- Security hardening.

-- 1. Stop accepting SVG uploads (scripts inside an SVG run when opened directly from the storage URL).
update storage.buckets
set allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/pdf']
where id = 'portfolio';

-- 2. Project links must be http(s) URLs (blocks javascript:/data: schemes).
--    NOT VALID: enforced for new/updated rows without failing on any existing data.
alter table public.projects
  add constraint projects_repo_url_http check (repo_url is null or repo_url ~* '^https?://\S+$') not valid,
  add constraint projects_live_url_http check (live_url is null or live_url ~* '^https?://\S+$') not valid;
