-- Every certificate must have a title, issuer, verification URL, certificate file and thumbnail.
alter table public.certificates
  alter column credential_url set not null,
  alter column file_path set not null,
  alter column thumbnail_path set not null,
  add constraint certificates_title_not_blank check (btrim(title) <> ''),
  add constraint certificates_issuer_not_blank check (btrim(issuer) <> ''),
  add constraint certificates_credential_url_http check (credential_url ~* '^https?://\S+$'),
  add constraint certificates_file_not_blank check (btrim(file_path) <> ''),
  add constraint certificates_thumbnail_not_blank check (btrim(thumbnail_path) <> '');
