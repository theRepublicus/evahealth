-- Run as postgres only in a disposable Supabase test project. Rolls back all fixtures.
begin;
insert into auth.users (id,email,email_confirmed_at) values
 ('10000000-0000-4000-8000-000000000011','eva-one@example.invalid',now()),
 ('10000000-0000-4000-8000-000000000022','eva-two@example.invalid',now());
do $$
begin
 if has_table_privilege('anon','public.eva_accounts','SELECT')
    or has_any_column_privilege('anon','public.eva_accounts','INSERT,UPDATE') then
    raise exception 'Anonymous access enabled';
 end if;
end $$;
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000011',true);
insert into public.eva_accounts(saved,answers,consent_version)
 values (array['NCT07085767'],'{"0":41,"4":"2000"}',1);
do $$
begin
 if (select count(*) from public.eva_accounts where answers_consent_at is not null) <> 1 then
  raise exception 'Own record unavailable';
 end if;
 update public.eva_accounts set answers=null where revision=1;
 if not found then raise exception 'Initial update failed'; end if;
 update public.eva_accounts set answers='{}' where revision=1;
 if found then raise exception 'Stale update accepted'; end if;
 if (select count(*) from public.eva_accounts where revision=2 and answers_consent_at is null) <> 1 then
  raise exception 'Revocation did not clear consent';
 end if;
 begin
  update public.eva_accounts set answers='{"name":"free text"}';
  raise exception 'Unstructured answer accepted';
 exception when raise_exception then
  if sqlerrm <> 'Invalid answer format' then raise; end if;
 end;
end $$;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000022',true);
do $$
begin
 if exists(select from public.eva_accounts) then raise exception 'Cross-account read'; end if;
 update public.eva_accounts set answers='{}';
 if found then raise exception 'Cross-account write'; end if;
 begin
   delete from public.eva_accounts;
   raise exception 'Direct delete allowed';
 exception when insufficient_privilege then null; end;
end $$;
reset role;
delete from auth.users where id='10000000-0000-4000-8000-000000000011';
do $$
begin
 if exists(select from public.eva_accounts where owner='10000000-0000-4000-8000-000000000011') then
  raise exception 'Account was not deleted';
 end if;
end $$;
rollback;
