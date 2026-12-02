begin;
create schema if not exists private;
revoke all on schema private from public,anon,authenticated;
create table private.bank(id text primary key, items jsonb not null);
create table public.profiles(id uuid primary key references auth.users on delete cascade, name text not null, class text not null, role text not null default 'siswa' check(role in ('siswa','guru')));
create table public.attempts(id uuid primary key, student uuid not null references public.profiles, pack text not null references private.bank, answers jsonb not null, grades jsonb not null, notes jsonb not null default '{}', submitted timestamptz not null default now());
create index attempts_student_time on public.attempts(student,submitted desc);
alter table public.profiles enable row level security;
alter table public.attempts enable row level security;
revoke all on public.profiles,public.attempts from public,anon,authenticated;
grant select on public.profiles,public.attempts to authenticated;
create function public.is_teacher() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.profiles where id=auth.uid() and role='guru')
$$;
create policy profiles_read on public.profiles for select to authenticated using(id=auth.uid() or public.is_teacher());
create policy attempts_read on public.attempts for select to authenticated using(student=auth.uid() or public.is_teacher());
create function private.new_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id,name,class) values(new.id,coalesce(nullif(left(trim(new.raw_user_meta_data->>'name'),100),''),'Siswa'),coalesce(nullif(left(trim(new.raw_user_meta_data->>'class'),40),''),'Belum diisi'));
 return new;
end $$;
create trigger mi_new_user after insert on auth.users for each row execute function private.new_profile();
create function public.approve_teacher(target uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.is_teacher() then raise exception 'Izin guru diperlukan'; end if;
 update public.profiles set role='guru' where id=target;
 if not found then raise exception 'Akun belum terdaftar'; end if;
end $$;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('kalam','kalam',false,10485760,array['audio/webm','audio/mp4','audio/ogg','audio/wav']);
create policy kalam_upload on storage.objects for insert to authenticated with check(bucket_id='kalam' and (storage.foldername(name))[1]=auth.uid()::text);
create policy kalam_read on storage.objects for select to authenticated using(bucket_id='kalam' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_teacher()));
create function private.normalize_ar(t text) returns text language sql immutable as $$
 select trim(regexp_replace(regexp_replace(t,'[ً-ٰٟـ]','','g'),'[[:space:]]+',' ','g'))
$$;
create function public.submit_mi(aid uuid,pid text,vals jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); qs jsonb; q jsonb; v text; g boolean; gs jsonb:='[]'; i int:=0; existing public.attempts;
begin
 if uid is null then raise exception 'Silakan masuk'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(aid::text,0));
 select * into existing from public.attempts where id=aid;
 if found then
  if existing.student=uid and existing.pack=pid then return aid; end if;
  raise exception 'ID percobaan telah digunakan';
 end if;
 select items into strict qs from private.bank where id=pid;
 if jsonb_typeof(vals) is distinct from 'array' or jsonb_array_length(qs)<>jsonb_array_length(vals) then raise exception 'Jawaban belum lengkap'; end if;
 for q in select value from jsonb_array_elements(qs) loop
  v:=vals->>i;
  if jsonb_typeof(vals->i)<>'string' or coalesce(trim(v),'')='' or length(v)>400 then raise exception 'Jawaban nomor % belum sah',i+1; end if;
  if q->>'k'='2' then
   if split_part(v,'/',1)<>uid::text or split_part(v,'/',2)<>aid::text or split_part(v,'/',3)<>i::text or not exists(select 1 from storage.objects where bucket_id='kalam' and name=v and (metadata->>'size')::bigint>0) then raise exception 'Rekaman nomor % belum tersimpan',i+1; end if;
   g:=null;
  elsif q->>'k'='3' then
   if v !~ '[ء-ي]' then raise exception 'Gunakan huruf Arab'; end if;
   select exists(select 1 from jsonb_array_elements_text(q->'a') x where private.normalize_ar(x)=private.normalize_ar(v)) into g;
  else
   if not ((q->'o') ? v) then raise exception 'Pilihan tidak sah'; end if;
   g:=(q->'a') ? v;
  end if;
  gs:=gs||jsonb_build_array(g);i:=i+1;
 end loop;
 insert into public.attempts(id,student,pack,answers,grades) values(aid,uid,pid,vals,gs);
 return aid;
end $$;
create function public.grade_mi(aid uuid,idx int,correct boolean,note text) returns void language plpgsql security definer set search_path='' as $$
declare a public.attempts; qs jsonb;
begin
 if not public.is_teacher() or correct is null then raise exception 'Izin atau nilai tidak sah'; end if;
 select * into strict a from public.attempts where id=aid for update;
 select items into qs from private.bank where id=a.pack;
 if idx is null or idx<0 or idx>=jsonb_array_length(qs) or qs->idx->>'k'<>'2' then raise exception 'Pilih nomor Kalam'; end if;
 update public.attempts set grades=jsonb_set(grades,array[idx::text],to_jsonb(correct)),notes=jsonb_set(notes,array[idx::text],to_jsonb(left(coalesce(note,''),500))) where id=aid;
end $$;
revoke all on function public.is_teacher(),public.approve_teacher(uuid),public.submit_mi(uuid,text,jsonb),public.grade_mi(uuid,int,boolean,text) from public,anon;
grant execute on function public.is_teacher(),public.approve_teacher(uuid),public.submit_mi(uuid,text,jsonb),public.grade_mi(uuid,int,boolean,text) to authenticated;
commit;
