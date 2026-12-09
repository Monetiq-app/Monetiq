
'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Wallet,
  Sparkles,
  ChartPie,
  Target,
  Landmark,
  Receipt,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';

const features = [
  {
    icon: Wallet,
    title: 'Expense tracking',
    description:
      'Know where your money goes with an organized expense ledger.',
  },
  {
    icon: Sparkles,
    title: 'AI financial assistant',
    description:
      'Ask questions about your finances and discover personalized insights.',
  },
  {
    icon: Target,
    title: 'Smart budgeting',
    description:
      'Set monthly spending limits and stay aware of your progress.',
  },
  {
    icon: ChartPie,
    title: 'Financial analytics',
    description:
      'Understand your spending patterns through intuitive visual reports.',
  },
  {
    icon: Landmark,
    title: 'Debt management',
    description:
      'Track your loans, repayments and financial commitments.',
  },
  {
    icon: Receipt,
    title: 'Statement analysis',
    description:
      'Turn supported bank statements into meaningful financial summaries.',
  },
];

const steps = [
  {
    number: '01',
    title: 'Create your account',
    description: 'Set up your personal Monetiq workspace.',
  },
  {
    number: '02',
    title: 'Track your finances',
    description: 'Record expenses, set budgets and explore your spending.',
  },
  {
    number: '03',
    title: 'Discover insights',
    description: 'Use analytics and AI to better understand your money.',
  },
];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  const reveal = {
    hidden: {
      opacity: 0,
      y: reduceMotion ? 0 : 24,
    },
    visible: {
      opacity: 1,
      y: 0,
    },
  };

  return (
    <main
      id="main"
      className="min-h-screen overflow-hidden bg-navy-900 text-white"
    >
      {/* Navigation */}
      <header className="relative z-20 border-b border-white/10">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="flex items-center gap-2 text-2xl font-bold tracking-tight"
          >
            <Wallet className="h-7 w-7 text-indigo-300" />
            monetiq<span className="text-indigo-400">.</span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <a
              href="#features"
              className="text-sm text-slate-200 hover:text-white"
            >
              Features
            </a>

            <a
              href="#how-it-works"
              className="text-sm text-slate-200 hover:text-white"
            >
              How it works
            </a>

            <Link
              href="/login"
              className="text-sm font-medium hover:text-indigo-300"
            >
              Sign in
            </Link>

            <Link
              href="/register"
              className="rounded-control bg-action px-5 py-3 text-sm font-medium transition-colors hover:bg-action-hover"
            >
              Get started
            </Link>
          </div>

          <button
            type="button"
            className="p-2 md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </nav>

        {menuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: reduceMotion ? 1 : 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col gap-5 border-t border-white/10 px-6 py-6 md:hidden"
          >
            <a href="#features" onClick={() => setMenuOpen(false)}>
              Features
            </a>
            <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
              How it works
            </a>
            <Link href="/login">Sign in</Link>
            <Link
              href="/register"
              className="rounded-control bg-action px-5 py-3 text-center"
            >
              Get started
            </Link>
          </motion.div>
        )}
      </header>

      {/* Hero */}
      <section className="relative isolate px-6 pb-24 pt-20 md:pt-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-action/20 blur-[150px]"
        />

        <motion.div
          initial={reduceMotion ? 'visible' : 'hidden'}
          animate="visible"
          transition={{ staggerChildren: reduceMotion ? 0 : 0.15 }}
          className="mx-auto max-w-4xl text-center"
        >
          <motion.div
            variants={reveal}
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-400/10 px-4 py-2 text-xs text-indigo-200"
          >
            <Sparkles className="h-4 w-4" />
            AI-powered personal finance for India
          </motion.div>

          <motion.h1
            variants={reveal}
            className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-7xl"
          >
            Money made simple.
            <span className="mt-2 block bg-gradient-to-r from-indigo-300 via-violet-300 to-blue-300 bg-clip-text text-transparent">
              Intelligence made personal.
            </span>
          </motion.h1>

          <motion.p
            variants={reveal}
            className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-slate-200 md:text-lg"
          >
            Track expenses, understand your finances and build
            better money habits with your intelligent financial
            companion.
          </motion.p>

          <motion.div
            variants={reveal}
            className="mt-9 flex flex-col justify-center gap-4 sm:flex-row"
          >
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-control bg-action px-7 py-4 font-semibold transition-colors hover:bg-action-hover"
            >
              Get started
              <ArrowRight className="h-5 w-5" />
            </Link>

            <a
              href="#features"
              className="inline-flex items-center justify-center rounded-control border border-white/20 bg-white/5 px-7 py-4 font-medium transition-colors hover:bg-white/10"
            >
              Explore Monetiq
            </a>
          </motion.div>
        </motion.div>

        {/* Dashboard Preview */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.8,
            delay: reduceMotion ? 0 : 0.4,
          }}
          className="relative mx-auto mt-16 max-w-5xl rounded-panel border border-white/10 bg-white/5 p-2 shadow-2xl backdrop-blur-xl md:p-4"
        >
          <div className="rounded-card border border-white/10 bg-navy-800 p-5 md:p-8">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-200">
                  Your finances at a glance
                </p>
                <h2 className="mt-1 text-xl text-white">
                  Financial overview
                </h2>
              </div>

              <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-200">
                Demo data
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  label: 'Monthly income',
                  amount: '₹65,000',
                  color: 'text-white',
                },
                {
                  label: 'Monthly expenses',
                  amount: '₹24,500',
                  color: 'text-white',
                },
                {
                  label: 'Total savings',
                  amount: '₹40,500',
                  color: 'text-emerald-300',
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-card border border-white/10 bg-white/5 p-5"
                >
                  <p className="text-xs text-slate-200">
                    {item.label}
                  </p>
                  <p
                    className={`mt-3 text-2xl font-semibold tabular ${item.color}`}
                  >
                    {item.amount}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-3">
              <div className="rounded-card border border-white/10 bg-white/5 p-5 md:col-span-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-white">
                    Spending overview
                  </h3>
                  <span className="text-xs text-slate-200">
                    Illustrative
                  </span>
                </div>

                <div
                  role="img"
                  aria-label="Illustrative monthly spending bar chart"
                  className="mt-8 flex h-40 items-end justify-between gap-3"
                >
                  {[45, 70, 38, 85, 60, 92, 55].map(
                    (height, index) => (
                      <motion.div
                        key={index}
                        initial={
                          reduceMotion ? false : { height: 0 }
                        }
                        whileInView={{ height: `${height}%` }}
                        viewport={{ once: true }}
                        transition={{
                          duration: reduceMotion ? 0 : 0.7,
                          delay: reduceMotion ? 0 : index * 0.08,
                        }}
                        className="w-full rounded-t-lg bg-gradient-to-t from-action to-indigo-300"
                      />
                    )
                  )}
                </div>
              </div>

              <div className="rounded-card border border-indigo-400/20 bg-indigo-400/10 p-5">
                <Sparkles className="mb-4 h-7 w-7 text-indigo-300" />

                <h3 className="text-base text-white">
                  Monetiq AI
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-indigo-100">
                  You&apos;re saving approximately 62% of your
                  income this month.
                </p>

                <p className="mt-4 text-xs text-slate-200">
                  Example AI insight
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="mx-auto max-w-7xl scroll-mt-8 px-6 py-20"
      >
        <motion.div
          initial={reduceMotion ? 'visible' : 'hidden'}
          whileInView="visible"
          viewport={{ once: true }}
          variants={reveal}
          className="mb-12 text-center"
        >
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-indigo-300">
            One intelligent workspace
          </p>

          <h2 className="text-3xl font-bold text-white md:text-5xl">
            Everything your money needs.
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-slate-200">
            Powerful financial tools, brought together in one
            simple experience.
          </p>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.article
                key={feature.title}
                initial={reduceMotion ? 'visible' : 'hidden'}
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={reveal}
                transition={{
                  delay: reduceMotion ? 0 : (index % 3) * 0.1,
                }}
                whileHover={reduceMotion ? {} : { y: -5 }}
                className="group rounded-panel border border-white/10 bg-white/5 p-7 transition-colors hover:border-indigo-400/40"
              >
                <div className="mb-6 flex items-center justify-between">
                  <div className="rounded-card bg-action/20 p-3">
                    <Icon className="h-6 w-6 text-indigo-300" />
                  </div>

                  <ArrowUpRight className="h-5 w-5 text-indigo-300 opacity-50" />
                </div>

                <h3 className="text-xl text-white">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-200">
                  {feature.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="scroll-mt-8 border-y border-white/10 bg-white/[0.02] px-6 py-20"
      >
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-bold text-white md:text-5xl">
            Three steps to financial clarity.
          </h2>

          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={reduceMotion ? 'visible' : 'hidden'}
                whileInView="visible"
                viewport={{ once: true }}
                variants={reveal}
                transition={{
                  delay: reduceMotion ? 0 : index * 0.15,
                }}
                className="text-center"
              >
                <span className="text-5xl font-bold text-indigo-300">
                  {step.number}
                </span>

                <h3 className="mt-5 text-xl text-white">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-200">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="px-6 py-24">
        <motion.div
          initial={reduceMotion ? 'visible' : 'hidden'}
          whileInView="visible"
          viewport={{ once: true }}
          variants={reveal}
          className="mx-auto max-w-5xl rounded-panel border border-indigo-400/20 bg-gradient-to-br from-indigo-900 to-navy-800 px-6 py-16 text-center"
        >
          <Sparkles className="mx-auto mb-6 h-9 w-9 text-indigo-300" />

          <h2 className="text-3xl font-bold text-white md:text-5xl">
            Your money. Your future.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-slate-200">
            Start understanding your finances with Monetiq today.
          </p>

          <Link
            href="/register"
            className="mt-8 inline-flex items-center gap-2 rounded-control bg-white px-7 py-4 font-semibold text-primary transition-colors hover:bg-indigo-100"
          >
            Get started
            <ArrowRight className="h-5 w-5" />
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">
          <div>
            <p className="text-xl font-bold">monetiq.</p>
            <p className="mt-2 text-xs text-slate-200">
              AI-powered personal finance for India.
            </p>
          </div>

          <div className="flex gap-6 text-sm text-slate-200">
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
            <Link href="/login" className="hover:text-white">
              Sign in
            </Link>
          </div>

          <p className="text-xs text-slate-200">
            © {new Date().getFullYear()} Monetiq
          </p>
        </div>

        <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-relaxed text-slate-200">
          Monetiq provides financial information and AI-generated
          insights for informational purposes, not professional
          financial advice.
        </p>
      </footer>
    </main>
  );
}
