-- Private patient workspace. No contact details, free text or forum identifiers.
create table public.eva_accounts (
  owner uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  revision integer not null default 1 check (revision > 0),
  saved text[] not null default '{}' check (cardinality(saved) <= 500 and array_position(saved,null) is null),
  answers jsonb check (answers is null or (jsonb_typeof(answers) = 'object' and octet_length(answers::text) <= 8192)),
  consent_version integer not null check (consent_version = 1),
  consent_at timestamptz not null default now(),
  answers_consent_at timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.eva_accounts enable row level security;
revoke all on public.eva_accounts from public, anon, authenticated;
grant select, insert(saved,answers,consent_version), update(saved,answers) on public.eva_accounts to authenticated;
create policy own_account on public.eva_accounts for all to authenticated
  using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);

create function public.eva_check_workspace() returns trigger
language plpgsql set search_path = '' as $$
begin
  if exists (select from unnest(new.saved) as s(id) where id !~ '^(NCT[0-9]{8}|ACTRN[0-9]{14})$') then
    raise exception 'Invalid study ID';
  end if;
  if exists (select from jsonb_each(new.answers) as a(k,v)
    where k !~ '^(0|[1-9][0-9]{0,2})$' or not (
      (k='4' and v::text ~ '^"[0-9]{4}"$') or
      (v::text ~ '^(-1|[0-9]{1,3})$' and (k <> '4' or v::text='-1'))
    )) then raise exception 'Invalid answer format';
  end if;
  if tg_op='UPDATE' then new.revision := old.revision + 1; end if;
  new.updated_at := now();
  if new.answers is null then new.answers_consent_at := null;
  elsif new.answers_consent_at is null then new.answers_consent_at := now(); end if;
  return new;
end $$;
revoke execute on function public.eva_check_workspace() from public, anon, authenticated;
create trigger eva_check_workspace before insert or update on public.eva_accounts
  for each row execute function public.eva_check_workspace();
