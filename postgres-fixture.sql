create role anon;
create role authenticated;
create schema auth;
create schema storage;
create table auth.users(id uuid primary key, raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid',true),'')::uuid $$;
grant usage on schema auth,storage to authenticated;
create table storage.objects(bucket_id text,name text,metadata jsonb);
alter table storage.objects enable row level security;
grant insert,select on storage.objects to authenticated;
create function storage.foldername(text) returns text[] language sql immutable as $$ select string_to_array($1,'/') $$;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);

