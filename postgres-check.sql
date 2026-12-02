insert into auth.users values ('00000000-0000-4000-8000-000000000001','{"name":"Alya","class":"III A","role":"guru"}'),('00000000-0000-4000-8000-000000000002','{"name":"Rafi","class":"III A"}'),('00000000-0000-4000-8000-000000000003','{"name":"Guru","class":"Guru"}');
update public.profiles set role='guru' where name='Guru';
select jsonb_agg(to_jsonb(regexp_replace(q->'a'->>0,'[ً-ٰٟ]','','g'))) as keys from private.bank,jsonb_array_elements(items) q where id='b1-s4-p1' \gset
set role authenticated;
set test.uid='00000000-0000-4000-8000-000000000001';
do $$ begin assert not public.is_teacher(); assert (select count(*) from public.profiles)=1; end $$;
select public.submit_mi('10000000-0000-4000-8000-000000000001','b1-s4-p1',:'keys');
select public.submit_mi('10000000-0000-4000-8000-000000000001','b1-s4-p1',:'keys');
do $$ begin assert (select count(*) from public.attempts)=1;assert (select grades from public.attempts)='[true,true,true,true,true,true,true,true,true,true]'::jsonb;end $$;
insert into storage.objects select 'kalam',auth.uid()::text||'/10000000-0000-4000-8000-000000000002/'||n||'/test.webm','{"size":100}'::jsonb from generate_series(0,9) n;
select public.submit_mi('10000000-0000-4000-8000-000000000002','b1-s3-p1',(select jsonb_agg(name order by name) from storage.objects));
set test.uid='00000000-0000-4000-8000-000000000002';
do $$ begin assert (select count(*) from public.attempts)=0;assert (select count(*) from storage.objects)=0; end $$;
set test.uid='00000000-0000-4000-8000-000000000003';
do $$ begin assert public.is_teacher();assert (select count(*) from public.attempts)=2;assert (select count(*) from storage.objects)=10;end $$;
select public.grade_mi('10000000-0000-4000-8000-000000000002',n,n<>0,'Contoh') from generate_series(0,9)n;
set test.uid='00000000-0000-4000-8000-000000000001';
do $$ begin assert (select grades from public.attempts where pack='b1-s3-p1')='[false,true,true,true,true,true,true,true,true,true]'::jsonb;end $$;

-- Verifikasi penolakan untuk tindakan yang membutuhkan peran guru.
do $$
declare denied boolean:=false;
begin
 begin perform public.approve_teacher(auth.uid()); exception when raise_exception then denied:=true; end;
 assert denied;
 denied:=false;
 begin perform public.grade_mi('10000000-0000-4000-8000-000000000002',0,true,''); exception when raise_exception then denied:=true; end;
 assert denied;
 denied:=false;
 begin perform public.submit_mi('10000000-0000-4000-8000-000000000003','b1-s3-p1','[]'); exception when raise_exception then denied:=true; end;
 assert denied;
 denied:=false;
 begin perform public.submit_mi('10000000-0000-4000-8000-000000000003','b1-s3-p1',(select jsonb_agg(name order by name) from storage.objects)); exception when raise_exception then denied:=true; end;
 assert denied;
end $$;
