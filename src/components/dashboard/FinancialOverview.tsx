'use client';

import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

import { motion, useReducedMotion } from 'motion/react';
import { Amount } from '@/components/ui/data';

type FinancialOverviewProps = {
  income: number;
  expenses: number;
  transactionCount: number;
};

type FinancialCardProps = {
  label: string;
  value: number;
  caption: string;
  icon: LucideIcon;
  variant: 'income' | 'expense' | 'remaining';
  percentage: number | null;
  percentageLabel: string;
  index: number;
};

function FinancialCard({
  label,
  value,
  caption,
  icon: Icon,
  variant,
  percentage,
  percentageLabel,
  index,
}: FinancialCardProps) {
  const reduceMotion = useReducedMotion();
  const featured = variant === 'remaining';

  const styles = {
    income: {
      icon: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400',
      progress: 'bg-emerald-500',
    },
    expense: {
      icon: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400',
      progress: 'bg-rose-500',
    },
    remaining: {
      icon: 'bg-white/15 text-white',
      progress: 'bg-white/90',
    },
  };

  const style = styles[variant];

  return (
    <motion.article
      initial={
        reduceMotion ? false : { opacity: 0, y: 16 }
      }
      animate={{ opacity: 1, y: 0 }}
      whileHover={
        reduceMotion ? undefined : { y: -4 }
      }
      transition={{
        duration: reduceMotion ? 0 : 0.35,
        delay: reduceMotion ? 0 : index * 0.08,
      }}
      className={`relative isolate flex min-w-0 flex-col
        overflow-hidden rounded-panel border p-5
        sm:p-6 transition-colors ${
          featured
            ? 'border-transparent bg-action text-white'
            : 'border-hairline bg-surface hover:border-action/30'
        }`}
    >
      {featured && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 -z-10 h-56 w-56 rounded-full bg-white/15 blur-3xl"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 -z-10 h-56 w-56 rounded-full bg-black/15 blur-3xl"
          />
        </>
      )}

      <div className="mb-5 flex items-center justify-between">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${style.icon}`}
        >
          <Icon
            size={24}
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </div>

        <span
          className={`text-xs font-medium ${
            featured ? 'text-white/80' : 'text-muted'
          }`}
        >
          This month
        </span>
      </div>

      <p
        className={`text-sm font-medium ${
          featured ? 'text-white/90' : 'text-muted'
        }`}
      >
        {label}
      </p>

      <div className="mt-2 break-words text-3xl font-bold tracking-tight sm:text-4xl">
        <Amount
          value={value}
          className={
            featured
              ? '!text-white'
              : '!text-heading'
          }
        />
      </div>

      <p
        className={`mt-2 text-xs ${
          featured ? 'text-white/85' : 'text-muted'
        }`}
      >
        {caption}
      </p>

      <div className="mt-auto pt-6">
        {percentage !== null && (
          <div
            aria-hidden="true"
            className={`h-2 overflow-hidden rounded-full ${
              featured ? 'bg-white/20' : 'bg-sunken'
            }`}
          >
            <motion.div
              initial={
                reduceMotion ? false : { width: 0 }
              }
              animate={{
                width: `${Math.min(
                  100,
                  Math.max(0, percentage)
                )}%`,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.8,
                delay: reduceMotion ? 0 : 0.2,
                ease: 'easeOut',
              }}
              className={`h-full rounded-full ${style.progress}`}
            />
          </div>
        )}

        <p
          className={`mt-2 text-xs font-medium ${
            featured ? 'text-white/90' : 'text-muted'
          }`}
        >
          {percentageLabel}
        </p>
      </div>
    </motion.article>
  );
}

export function FinancialOverview({
  income,
  expenses,
  transactionCount,
}: FinancialOverviewProps) {
  const remaining = income - expenses;

  const spentPercentage =
    income > 0 ? (expenses / income) * 100 : null;

  const remainingPercentage =
    income > 0 ? (remaining / income) * 100 : null;

  return (
    <section
      aria-label="Monthly financial overview"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <FinancialCard
        label="Monthly income"
        value={income}
        caption="Recurring sources only"
        icon={ArrowDownLeft}
        variant="income"
        percentage={null}
        percentageLabel="Recurring monthly income"
        index={0}
      />

      <FinancialCard
        label="Spent this month"
        value={expenses}
        caption={`${transactionCount} ${transactionCount === 1 ? 'transaction' : 'transactions'}`}
        icon={ArrowUpRight}
        variant="expense"
        percentage={spentPercentage}
        percentageLabel={
          spentPercentage !== null
            ? `${spentPercentage.toFixed(1)}% of income spent`
            : 'No recurring income recorded'
        }
        index={1}
      />

      <FinancialCard
        label="Left over"
        value={remaining}
        caption={
          remaining >= 0
            ? 'Income minus spending'
            : 'Spending exceeds income'
        }
        icon={Wallet}
        variant="remaining"
        percentage={remainingPercentage}
        percentageLabel={
          remainingPercentage !== null
            ? remainingPercentage >= 0
              ? `${remainingPercentage.toFixed(1)}% of income remaining`
              : `${Math.abs(remainingPercentage).toFixed(1)}% over income`
            : 'No recurring income recorded'
        }
        index={2}
      />
    </section>
  );
}