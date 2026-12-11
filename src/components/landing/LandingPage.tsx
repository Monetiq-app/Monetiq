
'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import {
  motion,
  MotionConfig,
  useReducedMotion,
} from 'motion/react';

import {
  ArrowRight,
  Wallet,
  Sparkles,
  Target,
  ChartPie,
  Landmark,
  Receipt,
  Menu,
  X,
  TrendingUp,
  LayoutDashboard,
} from 'lucide-react';

const features = [
  {
    icon: Wallet,
    title: 'Expense tracking',
    description:
      'Understand where your money goes with organised expense tracking.',
  },
  {
    icon: Receipt,
    title: 'Smart receipt scanning',
    description:
      'Capture receipts and record expenses without tedious manual entry.',
  },
  {
    icon: Target,
    title: 'Better budgeting',
    description:
      'Set spending limits and monitor your progress throughout the month.',
  },
  {
    icon: Sparkles,
    title: 'AI financial assistant',
    description:
      'Ask questions about your finances and discover useful insights.',
  },
  {
    icon: ChartPie,
    title: 'Financial analytics',
    description:
      'Understand spending patterns through clear, meaningful visualisations.',
  },
  {
    icon: Landmark,
    title: 'Debt management',
    description:
      'Keep track of your debts and organise your repayment commitments.',
  },
];

const navigation = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'About', href: '#about' },
];

function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: reduced ? 0 : 0.45,
        delay: reduced ? 0 : delay,
        ease: 'easeOut',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Logo() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#202923]"
    >
      <span className="rounded-xl bg-[#285943] p-2.5 text-white">
        <Wallet className="h-5 w-5" />
      </span>
      monetiq<span className="-ml-2 text-[#73977B]">.</span>
    </Link>
  );
}

function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#E5E8DF] bg-[#FAF9F5]/95 backdrop-blur-xl">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-12"
      >
        <Logo />

        <div className="hidden items-center gap-9 md:flex">
          {navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#59665C] transition-colors hover:text-[#285943]"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-6 md:flex">
          <Link
            href="/login"
            className="text-sm font-medium text-[#285943] hover:underline"
          >
            Sign in
          </Link>

          <Link
            href="/register"
            className="rounded-xl bg-[#285943] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#193B2C]"
          >
            Get started
          </Link>
        </div>

        <button
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen(!open)}
          className="rounded-lg p-2 text-[#202923] md:hidden"
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>

      {open && (
        <div
          id="mobile-navigation"
          className="flex flex-col gap-5 border-t border-[#E5E8DF] bg-[#FAF9F5] px-6 py-6 md:hidden"
        >
          {navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="text-sm text-[#285943]"
            >
              {item.label}
            </a>
          ))}

          <Link href="/login" className="text-sm text-[#285943]">
            Sign in
          </Link>

          <Link
            href="/register"
            className="rounded-xl bg-[#285943] px-5 py-3 text-center text-white"
          >
            Get started
          </Link>
        </div>
      )}
    </header>
  );
}

function DashboardPreview() {
  const cards = [
    {
      label: 'Monthly income',
      value: '₹45,000',
      featured: false,
    },
    {
      label: 'Total expenses',
      value: '₹18,500',
      featured: false,
    },
    {
      label: 'Left over',
      value: '₹26,500',
      featured: true,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="overflow-hidden rounded-[24px] border border-[#DCE3D9] bg-white shadow-[0_24px_70px_rgba(40,89,67,0.09)]">

        <div className="flex items-center justify-between border-b border-[#E5E8DF] px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#B65D49]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#C5A572]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#8EAD91]" />
          </div>

          <span className="text-xs text-[#657168]">
            Monetiq — Overview
          </span>

          <LayoutDashboard className="h-4 w-4 text-[#73977B]" />
        </div>

        <div className="flex">

          <aside className="hidden w-44 shrink-0 border-r border-[#E5E8DF] bg-[#F5F7F2] p-4 md:block">
            <p className="mb-8 text-lg font-bold text-[#285943]">
              monetiq.
            </p>

            {[
              { icon: LayoutDashboard, label: 'Overview' },
              { icon: Wallet, label: 'Expenses' },
              { icon: Target, label: 'Budgets' },
              { icon: ChartPie, label: 'Analytics' },
              { icon: Sparkles, label: 'AI assistant' },
            ].map((item, index) => (
              <div
                key={item.label}
                className={`mb-2 flex items-center gap-3 rounded-lg px-3 py-3 text-xs ${
                  index === 0
                    ? 'bg-[#E0EBDB] font-medium text-[#285943]'
                    : 'text-[#657168]'
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </div>
            ))}
          </aside>

          <div className="min-w-0 flex-1 bg-[#FAFBF8] p-4 text-left sm:p-7">

            <h2 className="text-xl font-semibold text-[#202923]">
              Your financial overview
            </h2>

            <p className="mt-1 text-xs text-[#657168]">
              A clearer picture of your money.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {cards.map((card) => (
                <div
                  key={card.label}
                  className={`rounded-2xl border p-4 ${
                    card.featured
                      ? 'border-[#285943] bg-[#285943] text-white'
                      : 'border-[#E0E6DC] bg-white text-[#202923]'
                  }`}
                >
                  <p className="text-xs opacity-80">
                    {card.label}
                  </p>

                  <p className="mt-3 text-xl font-semibold tracking-tight lg:text-2xl">
                    {card.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-5">

              <div className="rounded-2xl border border-[#E0E6DC] bg-white p-5 sm:col-span-3">
                <p className="text-sm font-medium text-[#202923]">
                  Spending overview
                </p>

                <p className="mt-1 text-xs text-[#657168]">
                  Monthly spending trends
                </p>

                <svg
                  viewBox="0 0 320 150"
                  className="mt-5 w-full"
                  aria-hidden="true"
                >
                  {[25, 60, 95, 130].map((y) => (
                    <line
                      key={y}
                      x1="0"
                      x2="320"
                      y1={y}
                      y2={y}
                      stroke="#E5E8DF"
                      strokeDasharray="4 4"
                    />
                  ))}

                  <path
                    d="M0 120 C30 120 35 90 65 98 S110 115 140 75 S185 95 215 55 S260 70 290 32 S310 42 320 15 L320 145 H0Z"
                    fill="#E4EDE1"
                  />

                  <path
                    d="M0 120 C30 120 35 90 65 98 S110 115 140 75 S185 95 215 55 S260 70 290 32 S310 42 320 15"
                    fill="none"
                    stroke="#528361"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>

                <div className="mt-3 flex justify-between text-[10px] text-[#657168]">
                  <span>Week 1</span>
                  <span>Week 2</span>
                  <span>Week 3</span>
                  <span>Week 4</span>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E0E6DC] bg-white p-5 sm:col-span-2">
                <p className="text-sm font-medium text-[#202923]">
                  Spending breakdown
                </p>

                <svg
                  viewBox="0 0 180 150"
                  className="mx-auto mt-4 w-full max-w-[180px]"
                  aria-hidden="true"
                >
                  <circle
                    cx="90"
                    cy="75"
                    r="52"
                    fill="none"
                    stroke="#8EAD91"
                    strokeWidth="20"
                  />
                  <circle
                    cx="90"
                    cy="75"
                    r="52"
                    fill="none"
                    stroke="#B65D49"
                    strokeWidth="20"
                    strokeDasharray="90 327"
                    transform="rotate(-90 90 75)"
                  />
                  <circle
                    cx="90"
                    cy="75"
                    r="52"
                    fill="none"
                    stroke="#C5A572"
                    strokeWidth="20"
                    strokeDasharray="65 327"
                    strokeDashoffset="-90"
                    transform="rotate(-90 90 75)"
                  />

                  <text
                    x="90"
                    y="72"
                    textAnchor="middle"
                    fontSize="17"
                    fontWeight="600"
                    fill="#202923"
                  >
                    ₹18,500
                  </text>

                  <text
                    x="90"
                    y="89"
                    textAnchor="middle"
                    fontSize="10"
                    fill="#657168"
                  >
                    Total spent
                  </text>
                </svg>

                <div className="flex flex-wrap justify-center gap-3 text-[10px] text-[#657168]">
                  {[
                    ['#8EAD91', 'Essentials'],
                    ['#B65D49', 'Shopping'],
                    ['#C5A572', 'Other'],
                  ].map(([color, label]) => (
                    <span
                      key={label}
                      className="flex items-center gap-1.5"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      {label}
                    </span>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>

      <p className="mt-5 text-center text-xs text-[#657168]">
        Illustrative dashboard preview with sample financial data.
      </p>
    </div>
  );
}

function Hero() {
  return (
    <section className="mx-auto max-w-7xl px-6 pb-20 pt-20 text-center sm:pt-28 lg:px-12">

      <Reveal>
        <span className="inline-flex items-center gap-2 rounded-full bg-[#E8EFE4] px-4 py-2 text-xs font-medium text-[#285943]">
          <Sparkles className="h-3.5 w-3.5" />
          AI-powered personal finance
        </span>

        <h1 className="mx-auto mt-7 max-w-5xl text-[44px] font-semibold leading-[1.1] tracking-[-0.045em] text-[#202923] sm:text-6xl lg:text-[76px]">
          Make money
          <br />
          <span className="text-[#285943]">
            make sense.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#657168] sm:text-lg">
          Understand your spending, plan your finances and
          build better money habits. All in one place.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Link
            href="/register"
            className="inline-flex items-center gap-3 rounded-xl bg-[#285943] px-7 py-4 text-sm font-medium text-white transition-colors hover:bg-[#193B2C]"
          >
            Get started free
            <ArrowRight className="h-4 w-4" />
          </Link>

          <a
            href="#features"
            className="rounded-xl border border-[#CDD8CC] px-7 py-4 text-sm font-medium text-[#285943] transition-colors hover:bg-[#E8EFE4]"
          >
            Explore features
          </a>
        </div>
      </Reveal>

      <Reveal className="mt-16 sm:mt-20" delay={0.1}>
        <DashboardPreview />
      </Reveal>

    </section>
  );
}

function Features() {
  return (
    <section
      id="features"
      className="scroll-mt-24 border-y border-[#E5E8DF] bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">

        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#528361]">
            Built around your needs
          </p>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#202923] sm:text-5xl">
            Everything you need.
            <br />
            Nothing you don&apos;t.
          </h2>

          <p className="mt-5 text-base leading-relaxed text-[#657168]">
            Simple, connected tools to make everyday
            financial management easier.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-x-12 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={(index % 3) * 0.06}>
              <div className="border-t border-[#E0E6DC] pt-6">

                <div className="inline-flex rounded-xl bg-[#E8EFE4] p-3 text-[#285943]">
                  <feature.icon className="h-6 w-6" />
                </div>

                <h3 className="mt-5 text-lg font-semibold text-[#202923]">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[#657168]">
                  {feature.description}
                </p>

              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      number: '01',
      title: 'Create your account',
      description:
        'Set up your personal financial workspace in a few simple steps.',
    },
    {
      number: '02',
      title: 'Track your money',
      description:
        'Record income, log expenses and create budgets that fit your lifestyle.',
    },
    {
      number: '03',
      title: 'Make informed decisions',
      description:
        'Explore your financial patterns and use AI insights to better understand your money.',
    },
  ];

  return (
    <section
      id="how-it-works"
      className="mx-auto max-w-6xl scroll-mt-24 px-6 py-20 sm:py-28"
    >
      <Reveal className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#528361]">
          Getting started
        </p>

        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#202923] sm:text-5xl">
          Three simple steps.
        </h2>

        <p className="mt-5 text-[#657168]">
          Less complexity. More financial clarity.
        </p>
      </Reveal>

      <div className="mt-14 grid gap-10 md:grid-cols-3">
        {steps.map((step) => (
          <Reveal key={step.number}>
            <div className="border-t border-[#CDD8CC] pt-7">

              <span className="text-4xl font-medium tracking-tight text-[#73977B]">
                {step.number}
              </span>

              <h3 className="mt-5 text-xl font-semibold text-[#202923]">
                {step.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-[#657168]">
                {step.description}
              </p>

            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function About() {
  return (
    <section
      id="about"
      className="scroll-mt-24 border-y border-[#DCE5D8] bg-[#EDF2E8] py-20"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 md:grid-cols-2">

        <Reveal>
          <div className="inline-flex rounded-xl bg-[#DCE8D7] p-4 text-[#285943]">
            <TrendingUp className="h-7 w-7" />
          </div>

          <h2 className="mt-6 text-3xl font-semibold leading-tight tracking-tight text-[#202923] sm:text-4xl">
            Built for everyday
            <br />
            financial living.
          </h2>
        </Reveal>

        <Reveal>
          <p className="text-base leading-relaxed text-[#526357]">
            Monetiq is an AI-powered personal finance platform
            designed for India. It brings expense management,
            budgeting, financial analytics and intelligent
            assistance into one accessible workspace.
          </p>

          <p className="mt-5 text-base leading-relaxed text-[#526357]">
            Our goal is simple: help people understand their
            money and develop more informed financial habits,
            without unnecessary complexity.
          </p>
        </Reveal>

      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-20 text-center sm:py-28">
      <Reveal>

        <h2 className="text-3xl font-semibold tracking-tight text-[#202923] sm:text-5xl">
          Your money.
          <br />
          Your next chapter.
        </h2>

        <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-[#657168]">
          Start building a clearer picture of your
          finances with Monetiq.
        </p>

        <Link
          href="/register"
          className="mt-8 inline-flex items-center gap-3 rounded-xl bg-[#285943] px-8 py-4 text-sm font-medium text-white transition-colors hover:bg-[#193B2C]"
        >
          Get started free
          <ArrowRight className="h-4 w-4" />
        </Link>

      </Reveal>
    </section>
  );
}

function Footer() {
  const groups = [
    {
      title: 'Product',
      links: [
        { label: 'Features', href: '#features' },
        { label: 'How it works', href: '#how-it-works' },
        { label: 'About Monetiq', href: '#about' },
      ],
    },
    {
      title: 'Account',
      links: [
        { label: 'Sign in', href: '/login' },
        { label: 'Create account', href: '/register' },
        { label: 'Reset password', href: '/forgot-password' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { label: 'Privacy policy', href: '/privacy' },
        { label: 'Terms of service', href: '/terms' },
      ],
    },
  ];

  return (
    <footer className="border-t border-[#DCE3D9] bg-[#EDF1E9]">
      <div className="mx-auto max-w-7xl px-6 pb-7 pt-14 lg:px-12">

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">

          <div className="lg:col-span-2">
            <Logo />

            <p className="mt-5 max-w-xs text-sm leading-relaxed text-[#657168]">
              Better money habits.
              Better financial decisions.
            </p>

            <p className="mt-3 text-xs text-[#657168]">
              AI-powered personal finance for India.
            </p>
          </div>

          {groups.map((group) => (
            <div key={group.title}>

              <h3 className="text-sm font-semibold text-[#202923]">
                {group.title}
              </h3>

              <div className="mt-5 flex flex-col gap-3">
                {group.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-sm text-[#657168] transition-colors hover:text-[#285943] hover:underline"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

            </div>
          ))}

        </div>

        <div className="mt-12 border-t border-[#D5DED1] pt-6">

          <div className="flex flex-wrap justify-between gap-3 text-xs text-[#657168]">
            <p>
              © {new Date().getFullYear()} Monetiq.
              All rights reserved.
            </p>

            <p>Designed for better financial living.</p>
          </div>

          <p className="mt-5 max-w-3xl text-[11px] leading-relaxed text-[#657168]">
            Monetiq provides financial information and
            AI-generated insights for informational purposes,
            not professional financial advice.
          </p>

        </div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen bg-[#FAF9F5] text-[#202923]"
        style={{ colorScheme: 'light' }}
      >
        <Navbar />

        <main id="main">
          <Hero />
          <Features />
          <HowItWorks />
          <About />
          <FinalCTA />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
