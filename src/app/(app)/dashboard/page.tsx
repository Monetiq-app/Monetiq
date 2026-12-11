'use client';

import {
  ArrowRight,
  Bell,
  PlusCircle,
  ScanLine,
  Target,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';
import { DashboardAnalytics } from '@/components/dashboard/DashboardAnalytics';
import { DashboardWelcome } from '@/components/dashboard/DashboardWelcome';
import { FinancialOverview } from '@/components/dashboard/FinancialOverview';
import { PageHeader } from '@/components/shell/AppShell';
import { useWriteDisabledReason } from '@/components/shell/BlockedBanner';
import {
  Amount,
  CategoryTile,
  EmptyState,
  ErrorState,
  ProgressBarRow,
} from '@/components/ui/data';
import { Button, Card, CardHeader, Skeleton } from '@/components/ui/primitives';
import { friendlyMessage } from '@/lib/api/errors';
import {
  formatMonthLabel,
  monthEnd,
  monthStart,
  monthlyRecurringIncome,
} from '@/lib/finance';
import {
  useBudgetProgress,
  useCategories,
  useIncomeSources,
  useLedger,
  useNotifications,
  useProfile,
  useAnalyticsRollup,
  useDailySpendingRollup,
} from '@/lib/queries/hooks';

// Derived, not hardcoded: a fixed date here shows the wrong month forever.
const MONTH = monthStart();
const MONTH_END = monthEnd();

export default function DashboardPage() {
  const { data: profile } = useProfile();

  const firstName = profile?.full_name
    ?.trim()
    .split(/\s+/)[0];
  const ledger = useLedger({ page: 1, pageSize: 5 });
  const rollup = useAnalyticsRollup(MONTH, MONTH_END);
  const dailyRollup = useDailySpendingRollup(MONTH, MONTH_END);
  const income = useIncomeSources();
  const budgets = useBudgetProgress(MONTH);
  const notifications = useNotifications();
  const categories = useCategories();
  const writeDisabled = useWriteDisabledReason();

  const categoryById = useMemo(
    () => new Map((categories.data ?? []).map((c) => [c.id, c])),
    [categories.data],
  );

  const spend = useMemo(
    () =>
      (rollup.data?.byMonth ?? []).reduce(
        (sum, row) => sum + Number(row.total),
        0
      ),
    [rollup.data],
  );

  const transactionCount = useMemo(
    () =>
      (rollup.data?.byMonth ?? []).reduce(
        (sum, row) => sum + Number(row.count),
        0
      ),
    [rollup.data],
  );
  const dailySpending = useMemo(() => {
    const totals = new Map(
      (dailyRollup.data ?? []).map((row) => [
        row.day,
        Number(row.total),
      ])
    );

    const today = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());

    const lastDay = today < MONTH_END ? today : MONTH_END;

    const cursor = new Date(`${MONTH}T00:00:00Z`);
    const end = new Date(`${lastDay}T00:00:00Z`);

    const points: { name: string; value: number }[] = [];

    while (cursor <= end) {
      const date = cursor.toISOString().slice(0, 10);

      points.push({
        name: cursor.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          timeZone: 'UTC',
        }),
        value: totals.get(date) ?? 0,
      });

      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    return points;
  }, [dailyRollup.data]);

  const breakdown = useMemo(() => {
    const result: Record<string, number> = {};

    for (const row of rollup.data?.byCategory ?? []) {
      const name = row.name || 'Uncategorised';

      result[name] =
        (result[name] ?? 0) + Number(row.total);
    }

    return result;
  }, [rollup.data]);
  const monthlyIncome = monthlyRecurringIncome(
    (income.data ?? []).map((i) => ({
      amount: Number(i.amount),
      frequency: i.frequency as 'one_time' | 'monthly',
    })),
  );

  const anyError = ledger.error ?? ledger.error ?? income.error ?? budgets.error ?? rollup.error ?? dailyRollup.error;
  const loading = ledger.isPending || ledger.isPending || income.isPending || rollup.isPending || dailyRollup.isPending;

  if (anyError) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <ErrorState
          description={friendlyMessage(anyError)}
          onRetry={() => {
            ledger.refetch();
            income.refetch();
            budgets.refetch();
            rollup.refetch();
            dailyRollup.refetch();
          }}
        />
      </>
    );
  }

  if (loading) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-card" />
          ))}
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-64 rounded-card" />
          <Skeleton className="h-64 rounded-card" />
        </div>
      </>
    );
  }

  const isNewAccount = (ledger.data?.total ?? 0) === 0 && (income.data?.length ?? 0) === 0;

  if (isNewAccount) {
    return (
      <DashboardWelcome
        name={profile?.full_name ?? undefined}
        writeDisabled={!!writeDisabled}
      />
    );
  }

  const overBudget = (budgets.data ?? []).filter((b) => b.over_budget);
  const unread = (notifications.data ?? []).filter((n) => !n.is_read);

  return (
    <>
      <PageHeader
        title={
          firstName
            ? `Welcome back, ${firstName}! 👋`
            : 'Welcome back! 👋'
        }
        description={`Here's how your money is doing — ${formatMonthLabel(MONTH)}`}
        actions={
          <>
            <Link href="/expenses/scan">
              <Button variant="outline" icon={ScanLine} disabled={!!writeDisabled}>
                Scan receipt
              </Button>
            </Link>
            <Link href="/expenses/new">
              <Button icon={PlusCircle} disabled={!!writeDisabled}>
                Add expense
              </Button>
            </Link>
          </>
        }
      />

      <FinancialOverview
        income={monthlyIncome}
        expenses={spend}
        transactionCount={transactionCount}
      />

      <DashboardAnalytics
        dailySpending={dailySpending}
        breakdown={breakdown}
      />

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Recent activity"
            action={
              <Link
                href="/ledger"
                className="inline-flex items-center gap-1 text-body-2 text-action hover:underline"
              >
                View all <ArrowRight aria-hidden strokeWidth={1.75} className="h-3.5 w-3.5" />
              </Link>
            }
          />
          {(ledger.data?.rows.length ?? 0) === 0 ? (
            <p className="py-6 text-center text-body-2 text-muted">
              No expenses recorded yet.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-hairline">
              {ledger.data!.rows.map((row) => {
                const cat = row.category_id ? categoryById.get(row.category_id) : undefined;
                return (
                  <li key={row.id}>
                    <Link
                      href={`/expenses/${row.id}`}
                      className="group flex items-center gap-3 rounded-xl px-3 py-3 transition-colors duration-200 hover:bg-sunken/70 focus-visible:bg-sunken/70"
                    >
                      <CategoryTile name={cat?.name ?? '—'} tint={cat?.tint ?? null} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-body-1 text-body">
                          {row.merchant}
                        </span>
                        <span className="block text-caption text-muted">
                          {cat?.name ?? 'Uncategorised'} ·{' '}
                          {row.source === 'ocr' ? 'Scanned' : 'Manual'}
                        </span>
                      </span>
                      <Amount value={Number(row.amount)} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader
              title="Budget progress"
              action={
                <Link
                  href="/budget"
                  className="inline-flex items-center gap-1 text-body-2 text-action hover:underline"
                >
                  Manage <ArrowRight aria-hidden strokeWidth={1.75} className="h-3.5 w-3.5" />
                </Link>
              }
            />
            {(budgets.data?.length ?? 0) === 0 ? (
              <div className="py-4 text-center">
                <p className="text-body-2 text-muted">No budgets set.</p>
                <Link href="/budget">
                  <Button size="sm" variant="outline" className="mt-3" icon={Target}>
                    Set a budget
                  </Button>
                </Link>
              </div>
            ) : (
              <ul className="flex flex-col gap-4">
                {budgets.data!.slice(0, 4).map((b) => (
                  <ProgressBarRow
                    key={b.budget_id}
                    label={
                      categoryById.get(b.category_id)?.name ?? 'Category'
                    }
                    spent={b.spent}
                    cap={b.monthly_cap}
                    over={b.over_budget}
                  />
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <CardHeader
              title="Alerts"
              action={
                <Link
                  href="/alerts"
                  className="inline-flex items-center gap-1 text-body-2 text-action hover:underline"
                >
                  View all <ArrowRight aria-hidden strokeWidth={1.75} className="h-3.5 w-3.5" />
                </Link>
              }
            />
            {unread.length === 0 ? (
              <p className="py-4 text-center text-body-2 text-muted">Nothing needs attention.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {unread.slice(0, 3).map((n) => (
                  <li key={n.id} className="flex items-start gap-2.5">
                    <Bell
                      aria-hidden
                      strokeWidth={1.75}
                      className="mt-0.5 h-4 w-4 shrink-0 text-warning"
                    />
                    <span className="text-body-2 text-secondary">{n.message}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {overBudget.length > 0 && (
        <p className="mt-4 text-body-2 text-muted">
          {overBudget.length}{' '}
          {overBudget.length === 1 ? 'category is' : 'categories are'} over budget this
          month.
        </p>
      )}
    </>
  );
}
