
export type ParsedReceipt = {
  merchant: string | null;
  amount: number | null;
  expense_date: string | null;
  suggested_category: string | null;
  confidence: number;
  extraction_source: string;
  requires_manual_review: boolean;
};

function extractMerchant(text: string): string | null {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    lines.slice(0, 6).find(
      (line) =>
        line.length >= 3 &&
        line.length <= 80 &&
        /[a-zA-Z]{3}/.test(line) &&
        !/invoice|receipt|gstin|tax|bill|date|phone|www\.|welcome|\btotal\b|amount due|paid by/i.test(
          line,
        ) &&
        !/^\d/.test(line),
    ) ?? null
  );
}

function extractAmount(text: string): number | null {
  const lines = text.split('\n');

  const priorities = [
    /grand\s*total/i,
    /net\s*(?:amount|total|payable)/i,
    /(?:total\s*payable|amount\s*payable|amount\s*due)/i,
    /\btotal\s*amount\b/i,
    /\btotal\b/i,
  ];

  for (const pattern of priorities) {
    for (const line of lines) {
      const label = pattern.exec(line);
      if (
        !label ||
        /sub\s*total|tax\s*total|total\s*tax|total\s*items|discount|savings|quantity/i.test(
          line,
        )
      ) {
        continue;
      }

      const amountText = line.slice(label.index + label[0].length);
      if (/[-−]\s*\d/.test(amountText)) continue;

      const matches = amountText.match(
        /\d[\d,]*(?:\.\d{1,2})?/g,
      );

      if (!matches?.length) continue;

      const amount = Number(
        matches[0].replace(/,/g, ''),
      );

      if (Number.isFinite(amount) && amount > 0) {
        return amount;
      }
    }
  }

  return null;
}

function extractDate(text: string): string | null {
  const patterns = [
    /\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/,
    /\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})\b/,
  ];

  for (let i = 0; i < patterns.length; i++) {
    const matches = text.match(
      new RegExp(patterns[i].source, 'g'),
    ) ?? [];

    for (const candidate of matches) {
      const match = candidate.match(patterns[i]);
      if (!match) continue;

      let day: number;
      let month: number;
      let year: number;

      if (i === 0) {
        year = Number(match[1]);
        month = Number(match[2]);
        day = Number(match[3]);
      } else {
        day = Number(match[1]);
        month = Number(match[2]);
        year = Number(match[3]);

        if (match[3].length === 2) year += 2000;
      }

      if (
        year < 2000 ||
        year > new Date().getFullYear() ||
        month < 1 ||
        month > 12 ||
        day < 1 ||
        day > 31
      ) {
        continue;
      }

      const date = new Date(Date.UTC(year, month - 1, day));

      if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day
      ) {
        continue;
      }

      if (date.getTime() > Date.now()) continue;

      return `${year}-${String(month).padStart(2, '0')}-${String(
        day,
      ).padStart(2, '0')}`;
    }
  }

  return null;
}

function suggestCategory(text: string): string | null {
  const categories: [RegExp, string][] = [
    [/dmart|supermarket|grocery|groceries|vegetables/i, 'Groceries'],
    [/restaurant|cafe|swiggy|zomato|pizza|biryani/i, 'Food & Dining'],
    [/petrol|diesel|fuel|uber|ola|rapido/i, 'Transport'],
    [/pharmacy|medical|hospital|medicine/i, 'Healthcare'],
    [/electricity|broadband|recharge|water bill/i, 'Utilities'],
    [/clothing|fashion|apparel|footwear/i, 'Shopping'],
  ];

  return (
    categories.find(([pattern]) => pattern.test(text))?.[1] ??
    null
  );
}

export function parseReceipt(
  text: string,
  confidence: number,
): ParsedReceipt {
  return {
    merchant: extractMerchant(text),
    amount: extractAmount(text),
    expense_date: extractDate(text),
    suggested_category: suggestCategory(text),
    confidence: Number.isFinite(confidence)
      ? Math.max(0, Math.min(1, confidence))
      : 0,
    extraction_source: 'tesseract',
    requires_manual_review: true,
  };
}
