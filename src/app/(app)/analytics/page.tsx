'use client';

import { BarChart3 } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

import { PageHeader } from '@/components/shell/AppShell';
import {
  Amount,
  EmptyState,
  ErrorState,
  InfoBanner,
  StatCard,
} from '@/components/ui/data';
import {
  CategoryDonutSection,
  IncomeExpenseSavingsTrend,
  type TrendPoint,
} from '@/components/ui/charts';
import { Card, CardHeader, Input, Skeleton } from '@/components/ui/primitives';
import { invalidDateRange } from '@/lib/validation/schemas';
import { TrendRangeFilter, useTrendRange } from '@/components/ui/trend-range';
import { FilterPanel } from '@/components/ui/FilterPanel';
import { Select } from '@/components/ui/primitives';
import {
  formatINR,
  incomeForMonth,
  monthEnd,
  monthStart,
  monthsBetween,
  savingsRatePct,
  yearEnd,
  yearStart,
} from '@/lib/finance';
import { friendlyMessage } from '@/lib/api/errors';
import {
  useAnalyticsRollup,
  useCategories,
  useIncomeSources,
} from '@/lib/queries/hooks';

type RangeMode = 'monthly' | 'yearly' | 'custom';

function TrendSummary({ points }: { points: TrendPoint[] }) {
  const income = points.reduce((s, p) => s + p.income, 0);
  const expense = points.reduce((s, p) => s + p.expense, 0);
  const savings = income - expense;

  const cells = [
    { label: 'Total income', value: formatINR(income) },
    { label: 'Total expenses', value: formatINR(expense) },
    { label: 'Total savings', value: formatINR(savings) },
    { label: 'Savings rate', value: income > 0 ? `${savingsRatePct(income, expense)}%` : '—' },
  ];

  return (
    <dl className="mb-4 grid grid-cols-2 gap-x-4 gap-y-3 border-b border-hairline pb-4 sm:grid-cols-4">
      {cells.map((c) => (
        <div key={c.label} className="min-w-0">
          <dt className="truncate text-caption text-muted">{c.label}</dt>
          <dd className="tabular mt-0.5 break-words text-h4 font-medium text-heading">{c.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Analytics reads the EXPENSE LEDGER only.
 *
 * Bank statement transactions are a structurally separate feature and are not
 * queried here — there is no code path on this screen that can reach them.
 */
export default function AnalyticsPage() {
  const [mode, setMode] = useState<RangeMode>('monthly');

  const trendWindow = useTrendRange();
  const [customFrom, setCustomFrom] = useState(monthStart());
  const [customTo, setCustomTo] = useState(monthEnd());
  const [draftMode, setDraftMode] =
    useState<RangeMode>('monthly');

  const [draftFrom, setDraftFrom] =
    useState(monthStart());

  const [draftTo, setDraftTo] =
    useState(monthEnd());

  const draftInvalid =
    draftMode === 'custom' &&
    invalidDateRange(draftFrom, draftTo, true);

  function applyRangeFilters() {
    if (draftInvalid) return;

    setMode(draftMode);
    setCustomFrom(draftFrom);
    setCustomTo(draftTo);
  }

  function resetRangeFilters() {
    setDraftMode('monthly');
    setDraftFrom(monthStart());
    setDraftTo(monthEnd());

    setMode('monthly');
    setCustomFrom(monthStart());
    setCustomTo(monthEnd());
  }

  const range = mode === 'custom' ? { from: customFrom, to: customTo }
    : mode === 'monthly' ? { from: monthStart(), to: monthEnd() }
    : { from: yearStart(), to: yearEnd() };
  const summary = useAnalyticsRollup(range.from, range.to);
  const categories = useCategories();
  const income = useIncomeSources();
  const spend = (summary.data?.byMonth ?? []).reduce((sum, row) => sum + row.total, 0);
  const count = (summary.data?.byMonth ?? []).reduce((sum, row) => sum + row.count, 0);
  const sources = useMemo(() => (income.data ?? []).map((source) => ({
    amount: Number(source.amount),
    frequency: source.frequency as 'one_time' | 'monthly',
    received_or_start_date: source.received_or_start_date,
    is_active: source.is_active,
  })), [income.data]);
  // Recurring sources are monthly amounts. One-time receipts use the exact date range.
  const included = sources.filter((source) => source.frequency === 'monthly'
    ? source.received_or_start_date <= range.to
    : source.received_or_start_date >= range.from && source.received_or_start_date <= range.to);
  const totalIncome = monthsBetween(range.from.slice(0, 7), range.to.slice(0, 7))
    .reduce((sum, month) => sum + incomeForMonth(included, month), 0);
  const trendInvalid = trendWindow.invalid;

  // Aggregated in Postgres. Two years of expenses would be thousands of rows
  // to sum in the browser, and a paged read would truncate the total rather
  // than merely slow it down.
  const rollup = useAnalyticsRollup(trendWindow.from, trendWindow.to, !trendInvalid);

  const trendPoints = useMemo<TrendPoint[]>(() => {
    if (trendInvalid) return [];
    const spent = new Map(
      (rollup.data?.byMonth ?? []).map((m) => [m.month, Number(m.total)]),
    );
    // Income is resolved per month from each source's own start date, not by
    // spreading today's figure across the range. Doing the latter credits the
    // user with income in months before the source existed.
    const eligible = sources.filter((source) => source.received_or_start_date <= trendWindow.to &&
      (source.frequency === 'monthly' || source.received_or_start_date >= trendWindow.from));
    return monthsBetween(trendWindow.from.slice(0, 7), trendWindow.to.slice(0, 7)).map(
      (month) => {
        const expense = spent.get(month) ?? 0;
        const earned = incomeForMonth(eligible, month);
        return { month, income: earned, expense, savings: earned - expense };
      },
    );
  }, [rollup.data, trendWindow.from, trendWindow.to, trendInvalid, sources]);

  const breakdown = useMemo(() => {
    const out: Record<string, number> = Object.create(null);
    for (const row of summary.data?.byCategory ?? []) {
      const name = row.name || 'Uncategorised';
      out[name] = (out[name] ?? 0) + row.total;
    }
    return out;
  }, [summary.data]);

  return (
    <>
      <PageHeader
        title="Analytics"
      />

      <div className="mb-4">
        <InfoBanner tone="info" testId="analytics-source-note">
          Spending comes from your expense ledger only. Statement imports stay separate.
        </InfoBanner>
      </div>


      <Card className="mb-4 overflow-visible">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-caption text-muted">
              Showing period
            </p>

            <h3 className="mt-1 text-h4 text-heading">
              {mode === 'monthly'
                ? 'This month'
                : mode === 'yearly'
                  ? 'This year'
                  : 'Custom range'}
            </h3>

            <p className="mt-1 text-body-2 text-muted">
              {range.from} — {range.to}
            </p>
          </div>

          <FilterPanel
            onOpen={() => {
              setDraftMode(mode);
              setDraftFrom(customFrom);
              setDraftTo(customTo);
            }}
            title="Analytics filters"
            buttonLabel="Time range"
            activeCount={mode === 'monthly' ? 0 : 1}
            onApply={applyRangeFilters}
            onReset={resetRangeFilters}
            applyDisabled={draftInvalid}
          >
            <Select
              label="Select period"
              value={draftMode}
              onChange={(e) =>
                setDraftMode(e.target.value as RangeMode)
              }
              options={[
                {
                  value: 'monthly',
                  label: 'This month',
                },
                {
                  value: 'yearly',
                  label: 'This year',
                },
                {
                  value: 'custom',
                  label: 'Custom range',
                },
              ]}
            />

            {draftMode === 'custom' && (
              <div className="space-y-3">
                <Input
                  label="From date"
                  type="date"
                  value={draftFrom}
                  onChange={(e) =>
                    setDraftFrom(e.target.value)
                  }
                />

                <Input
                  label="To date"
                  type="date"
                  value={draftTo}
                  onChange={(e) =>
                    setDraftTo(e.target.value)
                  }
                  error={
                    draftInvalid
                      ? 'Please select a valid date range.'
                      : undefined
                  }
                />
              </div>
            )}
          </FilterPanel>
        </div>
      </Card>


      {summary.error || income.error ? (
        <ErrorState description={friendlyMessage(summary.error ?? income.error)} onRetry={() => { summary.refetch(); income.refetch(); }} />
      ) : summary.isPending || income.isPending ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-card" />
            ))}
          </div>
          <Skeleton className="mt-6 h-72 rounded-card" />
        </>
      ) : (
        <>
          {/*
            Only the range-scoped summary and the category breakdown depend on
            the page range having rows. The trend below carries its own range —
            up to two years — so gating it here would hide a chart that has
            plenty of data just because nothing was spent this month.
          */}
          {count === 0 && totalIncome === 0 ? (
            <EmptyState
              icon={BarChart3}
              testId="analytics-empty"
              title="Nothing to chart yet"
              description="Record a few expenses and this fills in on its own."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
              <StatCard label="Income" caption="Monthly income plus one-time receipts" value={<Amount value={totalIncome} />} tone="positive" />
              <StatCard label="Expenses" value={<Amount value={spend} />} tone="negative" />
              <StatCard
                label="Savings rate"
                value={<span className="tabular">{totalIncome > 0 ? `${savingsRatePct(totalIncome, spend)}%` : '—'}</span>}
                caption={`${formatRange(range)} · ${count} transactions`}
              />
            </div>
          )}

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <Card className="overflow-visible">
              <CardHeader
                title="Income against spending"
                action={
                  <TrendRangeFilter window={trendWindow} />
                }
              />


              {rollup.error ? (
                <ErrorState
                  description={friendlyMessage(rollup.error)}
                  onRetry={() => rollup.refetch()}
                />
              ) : rollup.isPending && !trendInvalid ? (
                <Skeleton className="h-[340px] rounded-card" />
              ) : (
                <>
                  <TrendSummary points={trendPoints} />
                  <IncomeExpenseSavingsTrend
                    title="Income, expenses and savings by month"
                    data={trendPoints}
                  />
                </>
              )}
            </Card>
            <Card>
              <CardHeader
                title="Where it went"
                description="Tap a category to see the transactions behind it."
              />
              <CategoryDonutSection breakdown={breakdown} />
              <ul className="mt-4 flex flex-wrap gap-2">
                {Object.keys(breakdown)
                  .slice(0, 6)
                  .map((name) => {
                    const cat = (categories.data ?? []).find((c) => c.name === name);
                    if (!cat) return null;
                    return (
                      <li key={name}>
                        <Link
                          href={`/categories/${cat.id}`}
                          className="inline-flex rounded-pill bg-action-soft px-3 py-1 text-body-2 text-action hover:bg-action/10"
                        >
                          {name}
                        </Link>
                      </li>
                    );
                  })}
              </ul>
            </Card>
          </div>
        </>
      )}
    </>
  );
}

function formatRange(r: { from: string; to: string }): string {
  return `${r.from} to ${r.to}`;
}
