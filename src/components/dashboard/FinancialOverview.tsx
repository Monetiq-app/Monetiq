'use client';

import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Amount } from '@/components/ui/data';
import { LiquidWave } from '@/components/dashboard/LiquidWave';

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
  const featured = variant !== 'income';
  const overspent =
    (variant === 'remaining' && value < 0) ||
    (variant === 'expense' &&
      percentage !== null &&
      percentage > 100);

  const styles = {
    income: {
      icon: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400',
      progress: 'bg-emerald-500',
    },
    expense: {
      icon: 'bg-white/15 text-rose-200',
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
        reduceMotion ? false : { opacity: 0, y: 6 }
      }
      animate={{ opacity: 1, y: 0 }}
      whileHover={
        reduceMotion ? undefined : { y: -2, transition: { duration: 0.16, ease: 'easeOut' } }
      }
      transition={{
        duration: reduceMotion ? 0 : 0.24,
        delay: reduceMotion ? 0 : index * 0.04,
      }}
      className={`relative isolate flex min-w-0 flex-col
        overflow-hidden rounded-panel border p-5
        sm:p-6 transition-colors ${
          featured
            ? overspent
              ? 'border-error/30 bg-[#542C30] text-white'
              : 'border-transparent bg-action text-white'
            : overspent
              ? 'border-error/40 bg-surface'
              : 'border-hairline bg-surface hover:border-action/30'
        }`}
    >
      {variant !== 'income' && (
        <LiquidWave
          percentage={percentage}
          variant={variant}
          overspent={overspent}
        />
      )}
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

      <div className={`mt-2 break-words font-bold tracking-tight ${
        Math.abs(value) >= 1000000 ? 'text-xl sm:text-2xl' : 'text-3xl sm:text-4xl'
      }`}>
        {/* Reveal only the real balance, without counting through invented values. */}
        <AnimatePresence initial={false}>
          <motion.span
            key={value}
            className="block"
            initial={reduceMotion ? false : { opacity: 0.55, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
          >
            <Amount
              value={value}
              decimals={!Number.isInteger(value)}
              className={featured ? '!text-white' : '!text-heading'}
            />
          </motion.span>
        </AnimatePresence>
      </div>

      <p
        className={`mt-2 text-xs ${
          featured ? 'text-white/85' : 'text-muted'
        }`}
      >
        {caption}
      </p>

      <div className="mt-auto pt-8">
        <p
          className={`text-xs font-medium ${
            featured
              ? 'text-white/90'
              : overspent
                ? 'text-error-text'
                : 'text-muted'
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
  const remaining = Math.round((income - expenses) * 100) / 100;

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