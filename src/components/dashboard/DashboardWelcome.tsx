'use client';

import {
  ArrowRight,
  Wallet,
  TrendingDown,
  ScanLine,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';

type DashboardWelcomeProps = {
  name?: string;
  writeDisabled?: boolean;
};

export function DashboardWelcome({
  name,
  writeDisabled = false,
}: DashboardWelcomeProps) {
  const reduceMotion = useReducedMotion();
  const firstName = name?.trim().split(/\s+/)[0];

  const steps = [
    {
      number: '01',
      title: 'Add an income source',
      description: 'Understand how much money comes in every month.',
      icon: Wallet,
      href: '/settings',
      disabled: false,
    },
    {
      number: '02',
      title: 'Add an expense',
      description: 'Track your spending and understand where your money goes.',
      icon: TrendingDown,
      href: '/expenses/new',
      disabled: writeDisabled,
    },
    {
      number: '03',
      title: 'Scan a receipt',
      description: 'Record your expenses without entering every detail manually.',
      icon: ScanLine,
      href: '/expenses/scan',
      disabled: writeDisabled,
    },
  ];

  return (
    <div
      data-testid="dashboard-empty"
      className="space-y-6"
    >
      {/* Personalised greeting */}
      <motion.div
        initial={
          reduceMotion ? false : { opacity: 0, y: 12 }
        }
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.4 }}
      >
        <p className="mb-2 text-caption font-semibold uppercase tracking-widest text-muted">
          Your financial workspace
        </p>

        <h1 className="text-2xl font-bold tracking-tight text-heading sm:text-3xl">
          Welcome to Monetiq{firstName ? `, ${firstName}` : ''}! 👋
        </h1>

        <p className="mt-2 text-body-1 text-muted">
          Let&apos;s build a healthier financial future together.
        </p>
      </motion.div>

      {/* Welcome hero */}
      <motion.section
        initial={
          reduceMotion ? false : { opacity: 0, y: 16 }
        }
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.45,
          delay: reduceMotion ? 0 : 0.08,
        }}
        className="relative isolate overflow-hidden rounded-panel border border-white/10 bg-[#17132C] p-6 sm:p-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-action/30 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 right-20 -z-10 h-64 w-64 rounded-full bg-action/20 blur-3xl"
        />

        <div className="relative max-w-xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
            <Sparkles
              size={15}
              className="text-violet-300"
              aria-hidden="true"
            />

            <span className="text-xs font-medium text-violet-200">
              Your journey starts here
            </span>
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Your money.
            <br />
            Your future.
          </h2>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-300">
            Track smarter, spend consciously and build
            better financial habits — all in one place.
          </p>

          <Link
            href="/settings"
            className="mt-6 inline-flex items-center gap-2 rounded-control bg-action px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-action-hover"
          >
            Get started
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </motion.section>

      {/* Onboarding cards */}
      <section>
        <div className="mb-4">
          <h2 className="text-xl font-semibold text-heading">
            Set up your workspace
          </h2>

          <p className="mt-1 text-body-2 text-muted">
            Three simple steps to get started.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.number}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, y: 16 }
                }
                animate={{ opacity: 1, y: 0 }}
                whileHover={
                  reduceMotion || step.disabled
                    ? undefined
                    : { y: -4 }
                }
                transition={{
                  duration: reduceMotion ? 0 : 0.35,
                  delay: reduceMotion ? 0 : index * 0.07,
                }}
                className="flex h-full flex-col rounded-panel border border-hairline bg-surface p-5 transition-colors hover:border-action/40"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-action-soft text-action dark:text-indigo-300">
                    <Icon size={23} aria-hidden="true" />
                  </div>

                  <span className="text-xs font-semibold text-muted">
                    {step.number}
                  </span>
                </div>

                <h3 className="text-base font-semibold text-heading">
                  {step.title}
                </h3>

                <p className="mb-5 mt-2 flex-1 text-body-2 leading-relaxed text-muted">
                  {step.description}
                </p>

                {step.disabled ? (
                  <span className="text-sm text-muted">
                    Currently unavailable
                  </span>
                ) : (
                  <Link
                    href={step.href}
                    className="inline-flex w-fit items-center gap-2 text-sm font-medium text-action hover:underline dark:text-indigo-300"
                  >
                    {step.title}
                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                    />
                  </Link>
                )}
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* AI companion */}
      <motion.div
        initial={
          reduceMotion ? false : { opacity: 0, y: 12 }
        }
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.4,
          delay: reduceMotion ? 0 : 0.2,
        }}
      >
        <Link
          href="/chat"
          className="group flex items-center gap-4 rounded-panel border border-hairline bg-surface p-5 transition-colors hover:border-action/40"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-action-soft text-action dark:text-indigo-300">
            <Sparkles size={24} aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold text-heading">
              Your AI financial companion
            </h3>

            <p className="mt-1 text-body-2 text-muted">
              Understand your spending and build better
              financial habits with Monetiq AI.
            </p>
          </div>

          <ArrowRight
            size={20}
            aria-hidden="true"
            className="shrink-0 text-muted transition-transform group-hover:translate-x-1"
          />
        </Link>
      </motion.div>
    </div>
  );
}