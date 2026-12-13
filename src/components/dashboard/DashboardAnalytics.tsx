'use client';

import { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { CategoryDonutSection } from '@/components/ui/charts';
import { Button, Card, CardHeader, Skeleton } from '@/components/ui/primitives';
import { formatINR } from '@/lib/finance';

type SpendingPoint = {
  name: string;
  value: number;
};

type DashboardAnalyticsProps = {
  pending?: boolean;
  onRetry?: () => void;
  dailySpending: SpendingPoint[];
  breakdown: Record<string, number>;
};

export function DashboardAnalytics({
  pending,
  onRetry,
  dailySpending,
  breakdown,
}: DashboardAnalyticsProps) {
  const reduceMotion = useReducedMotion();
  const gradientId = useId();

  const hasExpenses = dailySpending.some(
    (point) => point.value > 0
  );

  return (
    <section
      aria-label="Spending analytics"
      className="mt-6 grid gap-4 xl:grid-cols-5"
    >
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.24 }}
        className="min-w-0 xl:col-span-3"
      >
        <Card className="h-full">
          <CardHeader
            title="Spending overview"
            description="Track your daily expenses this month."
          />

          {onRetry ? (
            <div role="alert" className="space-y-3 py-6 text-muted">
              <p>Daily spending is unavailable. Monthly totals are still available.</p>
              <Button variant="outline" onClick={onRetry}>Retry daily chart</Button>
            </div>
          ) : pending ? <Skeleton className="h-64" /> : hasExpenses ? (
            <div className="h-[280px] w-full min-w-0 sm:h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={dailySpending}
                  margin={{
                    top: 15,
                    right: 12,
                    bottom: 5,
                    left: 0,
                  }}
                >
                  <defs>
                    <linearGradient
                      id={gradientId}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#528361"
                        stopOpacity={0.4}
                      />
                      <stop
                        offset="100%"
                        stopColor="#528361"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="4 4"
                    stroke="rgb(var(--color-hairline))"
                  />

                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fontSize: 11,
                      fill: 'rgb(var(--color-muted))',
                    }}
                    minTickGap={24}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={70}
                    tick={{
                      fontSize: 11,
                      fill: 'rgb(var(--color-muted))',
                    }}
                    tickFormatter={(value: number) =>
                      formatINR(value)
                    }
                  />

                  <Tooltip
                    formatter={(value) => [
                      formatINR(Number(value), { decimals: true }),
                      'Expenses',
                    ]}
                    contentStyle={{
                      backgroundColor:
                        'rgb(var(--color-surface))',
                      borderColor:
                        'rgb(var(--color-hairline))',
                      borderRadius: '14px',
                      boxShadow:
                        '0 8px 24px rgba(0,0,0,0.12)',
                    }}
                    labelStyle={{
                      color: 'rgb(var(--color-heading))',
                    }}
                    itemStyle={{
                      color: 'rgb(var(--color-body))',
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#528361"
                    strokeWidth={3}
                    fill={`url(#${gradientId})`}
                    isAnimationActive={false}
                    activeDot={{
                      r: 5,
                      fill: '#528361',
                      stroke: 'rgb(var(--color-surface))',
                      strokeWidth: 2,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-[280px] flex-col items-center justify-center gap-2">
              <p className="font-medium text-heading">
                Daily spending overview
              </p>
              <p className="text-center text-body-2 text-muted">
                Add an expense to start tracking your daily spending.
              </p>
            </div>
          )}
        </Card>
      </motion.div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.24,
          delay: reduceMotion ? 0 : 0.06,
        }}
        className="min-w-0 xl:col-span-2"
      >
        <Card className="h-full">
          <CardHeader
            title="Spending breakdown"
            description="Understand where your money goes."
          />

          <CategoryDonutSection breakdown={breakdown} />
        </Card>
      </motion.div>
    </section>
  );
}