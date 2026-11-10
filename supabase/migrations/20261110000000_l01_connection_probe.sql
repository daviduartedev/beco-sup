begin;

create or replace function public.beco_l01_connection_probe()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select true;
$$;

revoke all on function public.beco_l01_connection_probe() from public;
grant execute on function public.beco_l01_connection_probe() to anon;

commit;
