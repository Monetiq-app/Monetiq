'use client';

import { useState } from 'react';

import { FilterPanel } from '@/components/ui/FilterPanel';
import { Input, Select } from '@/components/ui/primitives';
import { invalidDateRange } from '@/lib/validation/schemas';
import { monthEnd, monthStart } from '@/lib/finance';

/**
 * The 6M / 1Y / 2Y / Custom control the admin analytics screens share.
 *
 * One implementation so the four screens cannot drift apart on what "1Y" means
 * or on how an inverted custom range is handled.
 */
export type TrendRange = '6m' | '1y' | '2y' | 'custom';

const MONTHS_BACK: Record<Exclude<TrendRange, 'custom'>, number> = {
  '6m': 5,
  '1y': 11,
  '2y': 23,
};

/** Inclusive bounds ending with the current month. */
export function trendBounds(range: Exclude<TrendRange, 'custom'>): {
  from: string;
  to: string;
} {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - MONTHS_BACK[range], 1);
  return { from: monthStart(start), to: monthEnd(now) };
}

export type TrendWindow = {
  range: TrendRange;
  setRange: (r: TrendRange) => void;
  from: string;
  to: string;
  customFrom: string;
  customTo: string;
  setCustomFrom: (v: string) => void;
  setCustomTo: (v: string) => void;
  /** True when the custom range runs backwards; queries stay disabled. */
  invalid: boolean;
};

export function useTrendRange(initial: TrendRange = '6m'): TrendWindow {
  const [range, setRange] = useState<TrendRange>(initial);
  const seed = trendBounds(initial === 'custom' ? '6m' : initial);
  const [customFrom, setCustomFrom] = useState(seed.from);
  const [customTo, setCustomTo] = useState(seed.to);

  const window = range === 'custom' ? { from: customFrom, to: customTo } : trendBounds(range);
  const invalid = invalidDateRange(window.from, window.to, true);

  return {
    range,
    setRange,
    from: window.from,
    to: window.to,
    customFrom,
    customTo,
    setCustomFrom,
    setCustomTo,
    invalid,
  };
}

const OPTIONS: Array<[TrendRange, string]> = [
  ['6m', 'Last 6 months'],
  ['1y', 'Last year'],
  ['2y', 'Last 2 years'],
  ['custom', 'Custom range'],
];

export function TrendRangeFilter({ window: w }: { window: TrendWindow }) {
  const draft = useTrendRange(w.range);
  const custom = draft.range === 'custom';
  return (
    <FilterPanel
      title="Chart period"
      activeCount={Number(w.range !== '6m')}
      onOpen={() => {
        draft.setRange(w.range);
        draft.setCustomFrom(w.customFrom);
        draft.setCustomTo(w.customTo);
      }}
      buttonLabel={OPTIONS.find(([key]) => key === w.range)?.[1]}
      applyDisabled={custom && (!draft.from || !draft.to || draft.invalid)}
      onApply={() => {
        w.setRange(draft.range);
        w.setCustomFrom(draft.customFrom);
        w.setCustomTo(draft.customTo);
      }}
      onReset={() => {
        const bounds = trendBounds('6m');
        for (const target of [draft, w]) {
          target.setRange('6m');
          target.setCustomFrom(bounds.from);
          target.setCustomTo(bounds.to);
        }
      }}
    >
      <Select
        label="Time period"
        value={draft.range}
        options={OPTIONS.map(([value, label]) => ({ value, label }))}
        onChange={(event) => draft.setRange(event.target.value as TrendRange)}
      />
      {custom && (
        <div className="space-y-3">
          <Input label="From date" type="date" value={draft.customFrom}
            onChange={(event) => draft.setCustomFrom(event.target.value)} />
          <Input label="To date" type="date" value={draft.customTo}
            onChange={(event) => draft.setCustomTo(event.target.value)}
            error={draft.invalid ? 'Please select a valid date range.' : undefined} />
        </div>
      )}
    </FilterPanel>
  );
}
