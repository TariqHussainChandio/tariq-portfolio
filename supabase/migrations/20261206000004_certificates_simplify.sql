-- Certificates form keeps only: title, issuer, verification URL (optional), file, thumbnail (optional).
-- New certificates are visible immediately (no publish switch); order is by created_at.
alter table public.certificates
  alter column credential_url drop not null,
  alter column thumbnail_path drop not null,
  alter column published set default true;
