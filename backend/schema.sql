-- Projeto exclusivo Suporte SMW. Aplicar apenas em banco novo.
-- Credenciais e contas são criadas separadamente no Supabase Auth.
begin;
create table public.support_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default true
);
alter table public.support_members enable row level security;
revoke all on public.support_members from public,anon,authenticated;
grant select on public.support_members to authenticated;
create policy support_member_self on public.support_members for select to authenticated
  using(user_id=(select auth.uid()) and enabled);

create table public.support_records (
  id uuid primary key,
  data jsonb not null,
  version bigint not null default 1,
  updated_at timestamptz not null default now(),
  constraint support_record_shape check (
    jsonb_typeof(data)='object' and data ?& array['id','title','kind'] and data->>'id'=id::text
    and jsonb_typeof(data->'title')='string'
    and data->>'kind' in ('task','order','ticket','settings')
    and octet_length(data::text)<=1048576
  )
);
alter table public.support_records enable row level security;
revoke all on public.support_records from public,anon,authenticated;
grant select,insert,update,delete on public.support_records to authenticated;
create policy support_read on public.support_records for select to authenticated
  using(exists(select 1 from public.support_members where user_id=(select auth.uid()) and enabled));
create policy support_insert on public.support_records for insert to authenticated
  with check(exists(select 1 from public.support_members where user_id=(select auth.uid()) and enabled));
create policy support_update on public.support_records for update to authenticated
  using(exists(select 1 from public.support_members where user_id=(select auth.uid()) and enabled))
  with check(exists(select 1 from public.support_members where user_id=(select auth.uid()) and enabled));
create policy support_delete on public.support_records for delete to authenticated
  using(exists(select 1 from public.support_members where user_id=(select auth.uid()) and enabled));

-- Atualização atômica e controle de versões em todas as alterações.
-- Os membros deste projeto exclusivo compartilham a rotina da equipe.
create function public.support_apply_changes(changes jsonb) returns void
language plpgsql security invoker set search_path='' as $$
declare entry jsonb; changed integer;
begin
  if auth.uid() is null or not exists(select 1 from public.support_members where user_id=auth.uid() and enabled) then
    raise exception 'SUPPORT_UNAUTHORIZED' using errcode='42501';
  end if;
  if jsonb_typeof(changes)<>'array' or jsonb_array_length(changes)>100 then
    raise exception 'SUPPORT_INVALID_CHANGES' using errcode='22023';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(8264317249);
  for entry in select value from pg_catalog.jsonb_array_elements(changes) order by value->>'id' loop
    if entry->>'op'='delete' then
      delete from public.support_records where id=(entry->>'id')::uuid and version=(entry->>'expected')::bigint;
    elsif entry->>'op'='put' then
      if (entry->>'expected')::bigint=0 then
        insert into public.support_records(id,data) values((entry->>'id')::uuid,entry->'data') on conflict do nothing;
      else
        update public.support_records set data=entry->'data',version=version+1,updated_at=now()
        where id=(entry->>'id')::uuid and version=(entry->>'expected')::bigint;
      end if;
    else raise exception 'SUPPORT_INVALID_OPERATION' using errcode='22023';
    end if;
    get diagnostics changed=row_count;
    if changed<>1 then raise exception 'SUPPORT_CONFLICT' using errcode='40001';end if;
  end loop;
end;
$$;
revoke all on function public.support_apply_changes(jsonb) from public,anon;
grant execute on function public.support_apply_changes(jsonb) to authenticated;

create unique index support_order_number on public.support_records(lower(btrim(data->>'number'))) where data->>'kind'='order';
create unique index support_ticket_reminder on public.support_records((data->>'ticketId')) where data->>'kind'='task' and data->>'ticketId' is not null;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('support-files','support-files',false,52428800,array['image/jpeg','image/png','image/webp','image/gif','image/avif','video/mp4','video/webm','video/quicktime','application/pdf']);
create policy support_file_read on storage.objects for select to authenticated using(
  bucket_id='support-files' and exists(select 1 from public.support_members where user_id=(select auth.uid()) and enabled)
);
create policy support_file_insert on storage.objects for insert to authenticated with check(
  bucket_id='support-files' and exists(select 1 from public.support_members where user_id=(select auth.uid()) and enabled)
);
create policy support_file_delete on storage.objects for delete to authenticated using(
  bucket_id='support-files' and exists(select 1 from public.support_members where user_id=(select auth.uid()) and enabled)
);
-- Janela de uso da IA. Somente função autenticada pode consumir, sem dados do cliente.
create table public.support_ai_usage (
  user_id uuid primary key references auth.users(id) on delete cascade,
  window_start timestamptz not null default now(),
  requests integer not null default 0
);
alter table public.support_ai_usage enable row level security;
revoke all on public.support_ai_usage from public,anon,authenticated;
create schema if not exists support_private;
revoke all on schema support_private from public,anon,authenticated;
create function support_private.consume_ai() returns boolean
language plpgsql security definer set search_path='' as $$
declare count_used integer;
begin
  if auth.uid() is null or not exists(select 1 from public.support_members where user_id=auth.uid() and enabled) then
    raise exception 'UNAUTHORIZED' using errcode='42501';
  end if;
  insert into public.support_ai_usage(user_id,requests) values(auth.uid(),1)
  on conflict(user_id) do update set
    requests=case when support_ai_usage.window_start<now()-interval '1 hour' then 1 else support_ai_usage.requests+1 end,
    window_start=case when support_ai_usage.window_start<now()-interval '1 hour' then now() else support_ai_usage.window_start end
  returning requests into count_used;
  return count_used<=60;
end;
$$;
revoke all on function support_private.consume_ai() from public,anon;
grant usage on schema support_private to authenticated;
grant execute on function support_private.consume_ai() to authenticated;
create function public.support_consume_ai() returns boolean
language sql security invoker set search_path='' as $$ select support_private.consume_ai(); $$;
revoke all on function public.support_consume_ai() from public,anon;
grant execute on function public.support_consume_ai() to authenticated;
commit;
