import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FinancialOverview } from '@/components/dashboard/FinancialOverview';
import { calculateEmi, monthsBetween, totalInterest } from '@/lib/finance';
import { parseReceipt } from '@/lib/ocr/parser';
import { localDestination } from '@/lib/supabase/redirect';
import { invalidDateRange, isoDate, nonNegativeAmount, positiveAmount } from '@/lib/validation/schemas';

describe('review before saving', () => {
  it('extracts the final total instead of subtotal or change', () => {
    expect(parseReceipt('Green Leaf Grocery\nDate: 12/12/2026\nSubtotal 1200\nGrand Total INR 1,280.50\nCash 1500', .92))
      .toMatchObject({ merchant: 'Green Leaf Grocery', expense_date: '2026-12-12', amount: 1280.5, requires_manual_review: true });
  });
  it('does not invent a merchant, expense or date for a refund', () => {
    expect(parseReceipt('Receipt\nDate 31/02/2026\nTOTAL -20', 5))
      .toMatchObject({ merchant: null, expense_date: null, amount: null, confidence: 1 });
  });
});

it('keeps local post-login navigation within the app', () => {
  expect(localDestination('/expenses/scan')).toBe('/expenses/scan');
  for (const target of ['//elsewhere.invalid', 'https://elsewhere.invalid', '/\\other', '  ', null]) {
    expect(localDestination(target)).toBeNull();
  }
});

it('rejects normalized dates, mistyped years, inverted filters and fractional paise', () => {
  for (const value of ['0026-01-01', '2026-02-29', '2026-04-31']) {
    expect(isoDate.safeParse(value).success).toBe(false);
    expect(invalidDateRange(value, '')).toBe(true);
  }
  expect(invalidDateRange('2024-02-29', '')).toBe(false);
  expect(invalidDateRange('2026-12-02', '2026-12-01')).toBe(true);
  expect(nonNegativeAmount.safeParse(2.345).success).toBe(false);
  expect(totalInterest(100, 0, 6)).toBe(0);
  expect(() => calculateEmi(200, 8, 2.5)).toThrow();
});

it('shows deficits and zero-income states without invalid percentages', () => {
  const { rerender, container } = render(<FinancialOverview income={0} expenses={640} transactionCount={1} />);
  expect(screen.getByText('−₹640')).toBeInTheDocument();
  expect(container.textContent).not.toMatch(/NaN|Infinity|%/);
  rerender(<FinancialOverview income={500} expenses={640} transactionCount={1} />);
  expect(screen.getByText('28.0% over income')).toBeInTheDocument();
  expect(screen.getByText('128.0% of income spent')).toBeInTheDocument();
});

it('covers every month in a valid long report and rejects invalid month keys', () => {
  const months = monthsBetween('1900-01', '2100-12');
  expect(months).toHaveLength(201 * 12);
  expect(months.at(-1)).toBe('2100-12');
  expect(monthsBetween('2026-13', '2027-03')).toEqual([]);
});

it('accepts valid large rupee amounts without admitting fractional paise', () => {
  for (const schema of [positiveAmount, nonNegativeAmount]) {
    expect(schema.safeParse(9999999999.97).success).toBe(true);
    expect(schema.safeParse(9999999999.971).success).toBe(false);
  }
});
