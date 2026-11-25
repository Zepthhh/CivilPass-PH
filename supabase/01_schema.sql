-- Run once in a fresh Supabase project as postgres via SQL Editor.
begin;
create table public.admin_members (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table public.questions (
  id text primary key check (length(id) between 1 and 100),
  category text not null check (category in ('verbal','numerical','analytical','clerical','general')),
  topic text not null check (length(btrim(topic)) between 1 and 150),
  prompt text not null check (length(btrim(prompt)) between 1 and 10000),
  options text[] not null check (array_ndims(options)=1 and cardinality(options)=4 and array_lower(options,1)=1 and array_position(options,null) is null and length(btrim(options[1]))>0 and length(btrim(options[2]))>0 and length(btrim(options[3]))>0 and length(btrim(options[4]))>0 and options[1]<>options[2] and options[1]<>options[3] and options[1]<>options[4] and options[2]<>options[3] and options[2]<>options[4] and options[3]<>options[4]),
  answer integer not null check (answer between 0 and 3),
  explanation text not null check (length(btrim(explanation)) between 1 and 10000),
  difficulty text not null check (difficulty in ('easy','medium','hard')),
  source text check (source is null or source ~ '^https?://'),
  archived boolean not null default false,
  updated_at timestamptz not null default now()
);
create index questions_category_idx on public.questions(category, archived);
create table public.study_states (
  user_id uuid primary key references auth.users(id) on delete cascade,
  version integer not null default 1 check (version > 0),
  state jsonb not null check (jsonb_typeof(state)='object' and octet_length(state::text)<=12000000),
  updated_at timestamptz not null default now()
);
alter table public.admin_members enable row level security;
alter table public.questions enable row level security;
alter table public.study_states enable row level security;
revoke all on public.admin_members,public.questions,public.study_states from anon,authenticated,public;
grant select on public.admin_members to authenticated;
grant select on public.questions to anon,authenticated;
grant insert,update on public.questions to authenticated;
grant select,insert,update on public.study_states to authenticated;
create policy admin_read_self on public.admin_members for select to authenticated using (user_id=(select auth.uid()));
create policy questions_public_read on public.questions for select to anon,authenticated using (true);
create policy questions_admin_insert on public.questions for insert to authenticated with check (exists(select 1 from public.admin_members where user_id=(select auth.uid())));
create policy questions_admin_update on public.questions for update to authenticated using (exists(select 1 from public.admin_members where user_id=(select auth.uid()))) with check (exists(select 1 from public.admin_members where user_id=(select auth.uid())));
-- No hard DELETE permission: archive questions to preserve old references.
create policy state_read_own on public.study_states for select to authenticated using (user_id=(select auth.uid()));
create policy state_insert_own on public.study_states for insert to authenticated with check (user_id=(select auth.uid()));
create policy state_update_own on public.study_states for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
create function public.cp_touch() returns trigger language plpgsql set search_path='' as $$ begin new.updated_at=now(); return new; end; $$;
revoke all on function public.cp_touch() from public,anon,authenticated;
create trigger questions_touch before update on public.questions for each row execute function public.cp_touch();
create trigger states_touch before update on public.study_states for each row execute function public.cp_touch();
-- Atomic compare-and-swap: an empty result means another device changed the state.
create function public.cp_save_state(p_user uuid,p_expected integer,p_state jsonb)
returns table(version integer, state jsonb) language plpgsql security invoker set search_path='' as $$
begin
 if auth.uid() is null or auth.uid() is distinct from p_user then raise exception 'Account mismatch' using errcode='42501'; end if;
 if p_expected=0 then
  return query insert into public.study_states as t(user_id,version,state) values(auth.uid(),1,p_state) on conflict(user_id) do nothing returning t.version,t.state;
 else
  return query update public.study_states as t set version=t.version+1,state=p_state where t.user_id=auth.uid() and t.version=p_expected returning t.version,t.state;
 end if;
end; $$;
revoke all on function public.cp_save_state(uuid,integer,jsonb) from public,anon,authenticated;
grant execute on function public.cp_save_state(uuid,integer,jsonb) to authenticated;
-- Aggregate only; no personal study records exposed to administrators.
create function public.cp_admin_stats() returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.admin_members where user_id=auth.uid()) then raise exception 'Administrator required' using errcode='42501'; end if;
 return jsonb_build_object('accounts',(select count(*) from auth.users),'synced_users',(select count(*) from public.study_states),'sessions',(select coalesce(sum(case when jsonb_typeof(state->'history')='array' then jsonb_array_length(state->'history') else 0 end),0) from public.study_states));
end; $$;
revoke all on function public.cp_admin_stats() from public,anon,authenticated;
grant execute on function public.cp_admin_stats() to authenticated;
commit;
