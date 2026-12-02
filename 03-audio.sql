-- Bucket materi publik; pengelola mengunggah melalui Dashboard.
insert into storage.buckets(id,name,public,allowed_mime_types)
values ('pelajaran','pelajaran',true,array['audio/mpeg'])
on conflict(id) do nothing;
