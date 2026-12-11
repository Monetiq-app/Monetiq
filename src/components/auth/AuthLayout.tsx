
import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  Wallet,
  ArrowLeft,
  ArrowUpRight,
  ChartNoAxesCombined,
} from 'lucide-react';

export function AuthLayout({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-page">

      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">

        <Link
          href="/"
          className="flex items-center gap-2 text-2xl font-bold tracking-tight text-heading"
        >
          <span className="rounded-xl bg-action p-2 text-white">
            <Wallet className="h-5 w-5" />
          </span>
          monetiq.
        </Link>

        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-muted transition-colors hover:text-heading"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

      </header>

      <main
        id="main"
        className="mx-auto flex min-h-[calc(100vh-100px)] max-w-7xl items-center justify-center px-4 pb-12 sm:px-8"
      >
        <div className="grid w-full max-w-[1060px] overflow-hidden rounded-[28px] border border-hairline bg-surface shadow-sm lg:grid-cols-2">

          {/* Brand panel */}
          <aside className="relative isolate hidden min-h-[620px] flex-col justify-between overflow-hidden bg-[#234D3B] p-12 text-white lg:flex">

            {/* Decorative contour pattern */}
            <svg
              aria-hidden="true"
              viewBox="0 0 500 650"
              preserveAspectRatio="xMidYMid slice"
              className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-20"
            >
              {Array.from({ length: 18 }, (_, i) => (
                <ellipse
                  key={i}
                  cx="60"
                  cy="550"
                  rx={60 + i * 24}
                  ry={40 + i * 19}
                  transform="rotate(-35 60 550)"
                  fill="none"
                  stroke="#B8D3AF"
                  strokeWidth="1"
                />
              ))}
            </svg>

            <div>
              <div className="mb-12 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs text-[#D9E7D5]">
                <ChartNoAxesCombined className="h-4 w-4" />
                A smarter way to manage money
              </div>

              <h2 className="text-5xl font-semibold leading-[1.15] tracking-tight text-white">
                Take control
                <br />
                of your money.
              </h2>

              <p className="mt-6 max-w-sm text-sm leading-relaxed text-[#D2E0D1]">
                Spend mindfully. Plan confidently.
                Build better financial habits with Monetiq.
              </p>
            </div>

            {/* Illustrative financial card */}
            <div className="mt-12 rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm">

              <div className="flex items-center justify-between">
                <span className="text-xs text-[#D2E0D1]">
                  Monthly savings
                </span>

                <ArrowUpRight className="h-5 w-5 text-[#C1DBAE]" />
              </div>

              <p className="mt-3 text-4xl font-semibold tracking-tight text-white">
                ₹40,500
              </p>

              <svg
                viewBox="0 0 320 90"
                className="mt-6 w-full"
                aria-hidden="true"
              >
                <path
                  d="M0 78 C25 78 35 55 65 62 S110 72 135 43 S175 54 200 30 S245 42 270 18 S300 25 320 5"
                  fill="none"
                  stroke="#C1DBAE"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>

              <p className="mt-3 text-xs text-[#D2E0D1]">
                Illustrative financial overview
              </p>
            </div>

            <p className="mt-10 text-xs tracking-wide text-[#D2E0D1]">
              AI-powered personal finance for India.
            </p>

          </aside>

          {/* Authentication form */}
          <section className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-14 lg:py-14">

            <div className="mx-auto w-full max-w-sm">

              <div className="mb-8">
                <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-muted">
                  Your financial workspace
                </p>

                <h1 className="text-3xl font-semibold tracking-tight text-heading">
                  {title}
                </h1>

                {description && (
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {description}
                  </p>
                )}
              </div>

              {children}

              {footer && (
                <div className="mt-8 border-t border-hairline pt-6 text-center text-sm text-muted">
                  {footer}
                </div>
              )}

            </div>
          </section>

        </div>
      </main>

      <footer className="flex flex-wrap items-center justify-center gap-5 px-6 pb-6 text-xs text-muted">
        <span>© {new Date().getFullYear()} Monetiq</span>

        <Link href="/privacy" className="hover:text-heading">
          Privacy Policy
        </Link>

        <Link href="/terms" className="hover:text-heading">
          Terms of Service
        </Link>
      </footer>

    </div>
  );
}
