'use client';

import {
  Landmark,
  PlusCircle,
  Sparkles,
  Wallet,
  CalendarDays,
  CreditCard,
  SearchX,
} from 'lucide-react';

import { useMemo, useState } from 'react';

import {
  motion,
  useReducedMotion,
} from 'motion/react';

import { FilterPanel } from '@/components/ui/FilterPanel';

import { PageHeader } from '@/components/shell/AppShell';
import { useWriteDisabledReason } from '@/components/shell/BlockedBanner';
import { AiDisclosure, Amount, EmptyState, ErrorState, InfoBanner } from '@/components/ui/data';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  Input,
  Select,
  Skeleton,
} from '@/components/ui/primitives';
import { Modal, useToast } from '@/components/ui/overlay';
import { calculateEmi, formatINR, totalInterest } from '@/lib/finance';
import { errorCodeOf, friendlyMessage } from '@/lib/api/errors';
import { debtSchema } from '@/lib/validation/schemas';
import { useCreateDebt, useDebts, useLoanSuggestion, useQuota } from '@/lib/queries/hooks';

/** v1 scope is personal loans and credit cards. Nothing else is offered. */
const LOAN_TYPES = [
  { value: 'personal_loan', label: 'Personal loan' },
  { value: 'credit_card', label: 'Credit card' },
];

export default function DebtPage() {
  const debts = useDebts();
  const create = useCreateDebt();
  const suggestion = useLoanSuggestion();
  const quota = useQuota();
  const writeDisabled = useWriteDisabledReason();
  const { toast } = useToast();
  const reduceMotion = useReducedMotion();

  const [loanType, setLoanType] = useState('all');
  const [draftLoanType, setDraftLoanType] = useState('all');

  const [sortBy, setSortBy] = useState('default');
  const [draftSortBy, setDraftSortBy] = useState('default');

  const summary = useMemo(() => {
    const records = debts.data ?? [];

    let outstanding = 0;
    let monthlyEmi = 0;
    let activeCount = 0;
    let unknownEmiCount = 0;

    records.forEach((d) => {
      const balance = Number(d.outstanding_balance);

      outstanding += balance;

      if (balance <= 0) return;

      activeCount++;

      const emi =
        d.emi_amount ??
        (d.tenure_months
          ? calculateEmi(
              Number(d.principal_amount),
              Number(d.interest_rate),
              d.tenure_months,
            )
          : null);

      if (emi !== null) {
        monthlyEmi += Number(emi);
      } else {
        unknownEmiCount++;
      }
    });

    return {
      outstanding,
      monthlyEmi,
      activeCount,
      unknownEmiCount,
    };
  }, [debts.data]);

  const filteredDebts = useMemo(() => {
    const records = (debts.data ?? []).filter(
      (d) => loanType === 'all' || d.loan_type === loanType,
    );

    if (sortBy === 'balance') {
      records.sort(
        (a, b) =>
          Number(b.outstanding_balance) -
          Number(a.outstanding_balance),
      );
    }

    if (sortBy === 'interest') {
      records.sort(
        (a, b) =>
          Number(b.interest_rate) -
          Number(a.interest_rate),
      );
    }

    return records;
  }, [debts.data, loanType, sortBy]);

  function resetDebtFilters() {
    setLoanType('all');
    setDraftLoanType('all');
    setSortBy('default');
    setDraftSortBy('default');
  }

  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    loan_type: 'personal_loan',
    lender_name: '',
    principal_amount: '',
    interest_rate: '',
    tenure_months: '',
    emi_amount: '',
    start_date: '',
    outstanding_balance: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Live EMI preview while the form is being filled.
  const previewEmi = (() => {
    const p = Number(form.principal_amount);
    const r = Number(form.interest_rate);
    const n = Number(form.tenure_months);
    if (!p || !n || !form.interest_rate.trim() || Number.isNaN(r)) return null;
    try {
      return calculateEmi(p, r, n);
    } catch {
      return null;
    }
  })();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      loan_type: form.loan_type,
      lender_name: form.lender_name,
      principal_amount: Number(form.principal_amount),
      interest_rate: form.interest_rate.trim() ? Number(form.interest_rate) : NaN,
      tenure_months: form.tenure_months ? Number(form.tenure_months) : null,
      emi_amount: form.emi_amount ? Number(form.emi_amount) : null,
      start_date: form.start_date,
      outstanding_balance: form.outstanding_balance.trim() ? Number(form.outstanding_balance) : NaN,
    };

    const parsed = debtSchema.safeParse(payload);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        const key = String(i.path[0] ?? 'form');
        if (!next[key]) next[key] = i.message;
      });
      setErrors(next);
      return;
    }
    setErrors({});
    create.mutate(parsed.data as never, {
      onSuccess: () => {
        toast('Debt added.');
        setAdding(false);
        setForm({
          loan_type: 'personal_loan',
          lender_name: '',
          principal_amount: '',
          interest_rate: '',
          tenure_months: '',
          emi_amount: '',
          start_date: '',
          outstanding_balance: '',
        });
      },
    });
  }

  const quotaExhausted = !!quota.data && quota.data.remaining <= 0;

  return (
    <>
      <PageHeader
        title="Debt"
        description="Personal loans and credit cards."
        actions={
          <Button icon={PlusCircle} onClick={() => setAdding(true)} disabled={!!writeDisabled}>
            Add debt
          </Button>
        }
      />

      {!debts.isPending && !debts.error && (
        <section className="mb-6 grid gap-4 sm:grid-cols-3">
          {[
            {
              label: 'Total outstanding',
              value: summary.outstanding,
              icon: Wallet,
              money: true,
              description: 'Across all recorded debts',
            },
            {
              label: 'Monthly EMI',
              value: summary.monthlyEmi,
              icon: CalendarDays,
              money: true,
              description: summary.unknownEmiCount
                ? `${summary.unknownEmiCount} active debts without EMI details`
                : 'Known and estimated monthly repayments',
            },
            {
              label: 'Active debts',
              value: summary.activeCount,
              icon: Landmark,
              money: false,
              description: 'Loans and credit cards with balances',
            },
          ].map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.article
                key={item.label}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, y: 6 }
                }
                animate={{ opacity: 1, y: 0 }}
                whileHover={
                  reduceMotion ? undefined : { y: -2, transition: { duration: 0.16, ease: 'easeOut' } }
                }
                transition={{
                  duration: reduceMotion ? 0 : 0.24,
                  delay: reduceMotion ? 0 : index * 0.04,
                }}
                className="rounded-panel border border-hairline
                  bg-surface p-5 transition-colors
                  hover:border-action/40 sm:p-6"
              >
                <div className="mb-5 flex h-12 w-12
                  items-center justify-center rounded-control
                  bg-action-soft text-action dark:text-accent">
                  <Icon size={23} strokeWidth={1.8} />
                </div>

                <p className="text-body-1 text-muted">
                  {item.label}
                </p>

                <div className="mt-2 break-words text-3xl
                  font-bold tracking-tight text-heading">
                  {item.money ? (
                    <Amount value={item.value} />
                  ) : (
                    item.value
                  )}
                </div>

                <p className="mt-3 text-body-2 text-muted">
                  {item.description}
                </p>
              </motion.article>
            );
          })}
        </section>
      )}


      {debts.error ? (
        <ErrorState description={friendlyMessage(debts.error)} onRetry={() => debts.refetch()} />
      ) : debts.isPending ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-card" />
          ))}
        </div>
      ) : (debts.data?.length ?? 0) === 0 ? (
        <EmptyState
          icon={Landmark}
          testId="debt-empty"
          title="No debts recorded"
          description="Add a personal loan or credit card to see what it costs you each month and how quickly it could be cleared."
        />
      ) : (
        <>

          <div className="relative z-20 mb-4 flex
            flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-h3 text-heading">
                Your debts
              </h2>

              <p className="mt-1 text-body-2 text-muted">
                {filteredDebts.length} recorded {filteredDebts.length === 1 ? 'debt' : 'debts'}
              </p>
            </div>

            <FilterPanel
              onOpen={() => {
                setDraftLoanType(loanType);
                setDraftSortBy(sortBy);
              }}
              title="Debt filters"
              activeCount={
                Number(loanType !== 'all') +
                Number(sortBy !== 'default')
              }
              onApply={() => {
                setLoanType(draftLoanType);
                setSortBy(draftSortBy);
              }}
              onReset={resetDebtFilters}
            >
              <Select
                label="Loan type"
                value={draftLoanType}
                onChange={(e) =>
                  setDraftLoanType(e.target.value)
                }
                options={[
                  { value: 'all', label: 'All debts' },
                  ...LOAN_TYPES,
                ]}
              />

              <Select
                label="Sort by"
                value={draftSortBy}
                onChange={(e) =>
                  setDraftSortBy(e.target.value)
                }
                options={[
                  { value: 'default', label: 'Default order' },
                  { value: 'balance', label: 'Highest balance' },
                  { value: 'interest', label: 'Highest interest' },
                ]}
              />
            </FilterPanel>
          </div>

          {filteredDebts.length === 0 && (
            <EmptyState
              icon={SearchX}
              title="No matching debts"
              description="Try selecting a different loan type."
              actions={
                <Button
                  variant="outline"
                  onClick={resetDebtFilters}
                >
                  Clear filters
                </Button>
              }
            />
          )}

          <div className="grid gap-4 lg:grid-cols-2">
            {filteredDebts.map((d, index) => {
              const principal = Number(d.principal_amount);
              const outstanding = Number(d.outstanding_balance);

              const repaid = Math.max(0, principal - outstanding);

              const progress =
                principal > 0
                  ? Math.min(100, Math.max(0, (repaid / principal) * 100))
                  : 0;

              const DebtIcon =
                d.loan_type === 'credit_card' ? CreditCard : Landmark;

              const emi =
                d.emi_amount ??
                (d.tenure_months
                  ? calculateEmi(
                      principal,
                      Number(d.interest_rate),
                      d.tenure_months,
                    )
                  : null);

              const interest = d.tenure_months
                ? totalInterest(
                    principal,
                    Number(d.interest_rate),
                    d.tenure_months,
                  )
                : null;

              return (
                <motion.article
                  key={d.id}
                  layout={!reduceMotion}
                  initial={
                    reduceMotion
                      ? false
                      : { opacity: 0, y: 6 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={
                    reduceMotion ? undefined : { y: -2, transition: { duration: 0.16, ease: 'easeOut' } }
                  }
                  transition={{
                    duration: reduceMotion ? 0 : 0.24,
                    delay: reduceMotion
                      ? 0
                      : Math.min(index * 0.025, 0.1),
                  }}
                  className="relative overflow-hidden rounded-panel
                    border border-hairline bg-surface p-5
                    transition-colors hover:border-action/40 sm:p-6"
                >
                  <div className="mb-6 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0
                        items-center justify-center rounded-control
                        bg-action-soft text-action dark:text-accent">
                        <DebtIcon size={23} strokeWidth={1.8} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-h4 text-heading">
                          {d.lender_name}
                        </h3>

                        <p className="mt-1 text-body-2 text-muted">
                          {Number(d.interest_rate)}% annual interest
                        </p>
                      </div>
                    </div>

                    <Badge
                      tone={
                        outstanding <= 0
                          ? 'neutral'
                          : d.loan_type === 'credit_card'
                            ? 'warning'
                            : 'action'
                      }
                    >
                      {outstanding <= 0
                        ? 'Cleared'
                        : d.loan_type === 'credit_card'
                          ? 'Credit card'
                          : 'Personal loan'}
                    </Badge>
                  </div>

                  <p className="text-body-2 text-muted">
                    Outstanding balance
                  </p>

                  <div className="mt-2 text-3xl font-bold
                    tracking-tight text-heading">
                    <Amount value={outstanding} />
                  </div>

                  <div className="my-5 rounded-control bg-sunken p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-body-2 font-medium text-body">
                        Balance reduction
                      </span>

                      <span className="text-body-2 font-semibold
                        text-action dark:text-accent">
                        {progress.toFixed(1)}%
                      </span>
                    </div>

                    <div
                      role="progressbar"
                      aria-label="Balance reduction"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={progress}
                      className="h-2.5 overflow-hidden rounded-full
                        bg-action/10 dark:bg-white/10"
                    >
                      <motion.div
                        initial={
                          reduceMotion ? false : { scaleX: 0 }
                        }
                        animate={{ scaleX: progress / 100 }}
                        transition={{
                          duration: reduceMotion ? 0 : 0.24,
                          ease: 'easeOut',
                        }}
                        className="h-full origin-left rounded-full
                          bg-gradient-to-r from-action to-accent"
                      />
                    </div>

                    <div className="mt-3 flex flex-wrap
                      justify-between gap-2 text-caption text-muted">
                      <span>
                        Reduced: {formatINR(repaid)}
                      </span>

                      <span>
                        Original: {formatINR(principal)}
                      </span>
                    </div>
                  </div>

                  <dl className="grid grid-cols-2 gap-4
                    border-t border-hairline pt-4">
                    <div>
                      <dt className="text-caption text-muted">
                        Monthly EMI
                      </dt>

                      <dd className="mt-1 font-medium text-heading">
                        {emi != null ? (
                          <Amount value={Number(emi)} decimals />
                        ) : (
                          'Not specified'
                        )}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-caption text-muted">
                        Estimated total interest
                      </dt>

                      <dd className="mt-1 font-medium">
                        {interest != null ? (
                          <Amount value={interest} tone="negative" />
                        ) : (
                          'Not available'
                        )}
                      </dd>
                    </div>
                  </dl>
                </motion.article>
              );
            })}
          </div>
          <Card className="mt-6">
            <CardHeader
              title="Closure suggestion"
              description="Which balance to clear first, and why."
              action={
                <Button
                  icon={Sparkles}
                  onClick={() => suggestion.mutate()}
                  loading={suggestion.isPending}
                  disabled={!!writeDisabled || !quota.data || quotaExhausted}
                >
                  Get a suggestion
                </Button>
              }
            />

            {quota.error && (
              <ErrorState title="AI allowance unavailable" description={friendlyMessage(quota.error)}
                onRetry={() => quota.refetch()} />
            )}
            {quotaExhausted && (
              <InfoBanner tone="warning" testId="loan-quota-exhausted">
                You have used this week&apos;s AI allowance for chat and loan suggestions.
                It resets on Monday.
              </InfoBanner>
            )}

            {suggestion.isError && (
              <div role="alert" className="mt-3">
                <InfoBanner tone="error">
                  {errorCodeOf(suggestion.error) === 'quota_exhausted'
                    ? "You have used this week's AI allowance. It resets on Monday."
                    : errorCodeOf(suggestion.error) === 'provider_not_configured'
                      ? 'AI suggestions are not available right now. Please try again later.'
                      : friendlyMessage(suggestion.error)}
                </InfoBanner>
              </div>
            )}

            {suggestion.data && (
              <div className="mt-3" data-testid="loan-suggestion">
                <p className="whitespace-pre-line text-body-1 text-secondary">
                  {suggestion.data.suggestion}
                </p>
                <div className="mt-3">
                  <AiDisclosure text={suggestion.data.ai_disclosure} />
                </div>
              </div>
            )}
          </Card>
        </>
      )}

      <Modal open={adding} onClose={() => setAdding(false)} title="Add a debt" size="lg">
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          {create.isError && (
            <div role="alert">
              <InfoBanner tone="error">{friendlyMessage(create.error)}</InfoBanner>
            </div>
          )}
          <Select
            label="Loan type"
            value={form.loan_type}
            onChange={(e) => setForm((f) => ({ ...f, loan_type: e.target.value }))}
            options={LOAN_TYPES}
            error={errors.loan_type}
            hint="Home and auto loans are not supported in this version."
            required
          />
          <Input
            label="Lender"
            value={form.lender_name}
            onChange={(e) => setForm((f) => ({ ...f, lender_name: e.target.value }))}
            error={errors.lender_name}
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Principal amount"
              type="number"
              value={form.principal_amount}
              onChange={(e) => setForm((f) => ({ ...f, principal_amount: e.target.value }))}
              error={errors.principal_amount}
              required
            />
            <Input
              label="Interest rate (% per year)"
              type="number"
              step="0.01"
              value={form.interest_rate}
              onChange={(e) => setForm((f) => ({ ...f, interest_rate: e.target.value }))}
              error={errors.interest_rate}
              required
            />
            <Input
              label="Tenure (months)"
              type="number"
              value={form.tenure_months}
              onChange={(e) => setForm((f) => ({ ...f, tenure_months: e.target.value }))}
              error={errors.tenure_months}
              hint="Leave blank for a credit card."
            />
            <Input
              label="EMI amount"
              type="number"
              step="0.01"
              value={form.emi_amount}
              onChange={(e) => setForm((f) => ({ ...f, emi_amount: e.target.value }))}
              error={errors.emi_amount}
              hint={previewEmi ? `Calculated: ${formatINR(previewEmi, { decimals: true })}` : undefined}
            />
            <Input
              label="Start date"
              type="date"
              value={form.start_date}
              onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))}
              error={errors.start_date}
              required
            />
            <Input
              label="Outstanding balance"
              type="number"
              value={form.outstanding_balance}
              onChange={(e) => setForm((f) => ({ ...f, outstanding_balance: e.target.value }))}
              error={errors.outstanding_balance}
              required
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setAdding(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={create.isPending}>
              Add debt
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
