create table if not exists public.crf_order_rate_limits (
  ip_hash text not null,
  window_start timestamptz not null,
  request_count integer not null default 0,
  constraint crf_order_rate_limits_pkey primary key (ip_hash, window_start),
  constraint crf_order_rate_limits_count_nonnegative check (request_count >= 0)
);

alter table public.crf_order_rate_limits enable row level security;

revoke all on table public.crf_order_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on table public.crf_order_rate_limits to service_role;

create index if not exists crf_order_rate_limits_window_start_idx
  on public.crf_order_rate_limits (window_start);

create or replace function public.consume_crf_order_rate_limit(
  p_ip_hash text,
  p_limit integer,
  p_window_seconds integer
)
returns table(allowed boolean, retry_after_seconds integer)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_window_start timestamptz;
  v_count integer;
  v_retry integer;
begin
  if p_ip_hash is null or length(p_ip_hash) <> 64 then
    raise exception 'A SHA-256 IP hash is required';
  end if;
  if p_limit < 1 or p_window_seconds < 1 then
    raise exception 'Rate limit parameters must be positive';
  end if;

  v_window_start := pg_catalog.to_timestamp(
    pg_catalog.floor(extract(epoch from pg_catalog.now()) / p_window_seconds) * p_window_seconds
  );

  insert into public.crf_order_rate_limits (ip_hash, window_start, request_count)
  values (p_ip_hash, v_window_start, 1)
  on conflict (ip_hash, window_start)
  do update set request_count = public.crf_order_rate_limits.request_count + 1
  returning request_count into v_count;

  v_retry := greatest(
    1,
    ceil(p_window_seconds - extract(epoch from (pg_catalog.now() - v_window_start)))::integer
  );

  delete from public.crf_order_rate_limits
  where window_start < pg_catalog.now() - interval '2 days';

  return query select v_count <= p_limit, v_retry;
end;
$$;

revoke all on function public.consume_crf_order_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_crf_order_rate_limit(text, integer, integer) to service_role;