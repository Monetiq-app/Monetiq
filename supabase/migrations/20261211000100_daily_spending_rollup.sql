-- Daily spending aggregation for the Monetiq dashboard.
-- Reads only the expense ledger.
-- SECURITY INVOKER preserves existing RLS policies.

create or replace function public.analytics_daily_rollup(
  p_from date,
  p_to date
)
returns table (
  day text,
  total numeric,
  txn_count bigint
)
language sql
stable
security invoker
set search_path = public
as $$
  select
    to_char(e.expense_date, 'YYYY-MM-DD') as day,
    sum(e.amount)::numeric as total,
    count(*)::bigint as txn_count
  from public.expense_ledger e
  where e.expense_date >= p_from
    and e.expense_date <= p_to
  group by e.expense_date
  order by e.expense_date;
$$;

comment on function public.analytics_daily_rollup(date, date) is
  'Daily spending rollup from the expense ledger.
   SECURITY INVOKER so RLS scopes it to the caller.';

revoke execute on function
  public.analytics_daily_rollup(date, date)
  from public, anon;

grant execute on function
  public.analytics_daily_rollup(date, date)
  to authenticated;