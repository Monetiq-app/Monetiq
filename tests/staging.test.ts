import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';

// Capture the actual Deno handler. Replace only network and identity dependencies.
// Dynamic imports keep Deno's runtime-specific types out of the Next.js build.
const root = '../supabase/functions';
const owner = '00000000-0000-4000-8000-000000000001';
const upload = '00000000-0000-4000-8000-000000000002';
const csv = readFileSync('docs/presentation/assets/sample-statement.csv', 'utf8');

async function run(name: string, path: string, options = { own: true, limited: false }) {
  const handler = vi.fn();
  vi.stubGlobal('Deno', { serve: handler, env: { get: () => undefined } });
  const shared = await import(`${root}/_shared/lib.ts`);
  const remove = vi.fn(async () => ({ error: null }));
  const download = vi.fn(async () => ({ data: { text: async () => csv } }));
  const update = vi.fn(() => ({ eq: () => ({ eq: () => ({ eq: () => ({}) }) }) }));
  const insert = vi.fn(async () => ({}));
  const upsert = vi.fn(async () => ({}));
  const from = vi.fn(() => ({
    select() { return this; },
    eq() { return this; },
    maybeSingle: async () => ({
      data: options.own ? { id: upload, user_id: owner, status: 'processing' } : null,
    }),
    update, insert, upsert,
  }));
  vi.spyOn(shared, 'serviceClient').mockReturnValue({
    storage: { from: () => ({ download, remove }) }, from,
  });
  vi.spyOn(shared, 'requireUser').mockResolvedValue({ id: owner });
  vi.spyOn(shared, 'requireActiveAccount').mockResolvedValue({ role: 'user' });
  vi.spyOn(shared, 'assertWithinRateLimit').mockImplementation(async () => {
    if (options.limited) throw new shared.AppError('rate_limited', 'Try later', 429);
  });
  await import(`${root}/process-${name}/index.ts`);
  const request = new Request('https://example.invalid/', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path, upload_id: upload }),
  });
  const response: Response = await handler.mock.calls[0][0](request);
  return { response, download, remove, update, from, insert, upsert };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

describe.each(['receipt', 'bank-statement', 'loan-document'])('%s staging', (name) => {
  it('rejects a foreign object before download or cleanup', async () => {
    const result = await run(name, 'different-owner/file.csv');
    expect(result.response.status).toBe(403);
    expect(result.download).not.toHaveBeenCalled();
    expect(result.remove).not.toHaveBeenCalled();
    expect(result.update).not.toHaveBeenCalled();
  });

  it('still removes the owned staged file when rate limited', async () => {
    const path = owner + '/sample.csv';
    const result = await run(name, path, { own: true, limited: true });
    expect(result.response.status).toBe(429);
    expect(result.download).not.toHaveBeenCalled();
    expect(result.remove).toHaveBeenCalledWith([path]);
  });
});

it('never marks an unowned statement record failed', async () => {
  const result = await run('bank-statement', owner + '/file.csv', { own: false, limited: false });
  expect(result.response.status).toBe(404);
  expect(result.update).not.toHaveBeenCalled();
  expect(result.download).not.toHaveBeenCalled();
});

it('parses the presentation CSV and stores only statement data', async () => {
  const result = await run('bank-statement', owner + '/sample.csv');
  expect(result.response.status).toBe(200);
  expect((await result.response.json()).data).toMatchObject({
    transaction_count: 7, total_income: 60000, total_expense: 30000, net_savings: 30000,
  });
  expect(result.from).not.toHaveBeenCalledWith('expense_ledger');
  expect(result.insert).toHaveBeenCalledOnce();
  expect(result.upsert).toHaveBeenCalledOnce();
  expect(result.remove).toHaveBeenCalledOnce();
});

describe('AI chat context', () => {
  it.each(['owned', 'foreign', 'offline'])('handles an %s conversation', async (mode) => {
    const handler = vi.fn();
    vi.stubGlobal('Deno', { serve: handler });
    const shared = await import(`${root}/_shared/lib.ts`);
    const insert = vi.fn(async () => ({}));
    const from = vi.fn((table: string) => ({
      select() { return this; },
      eq() { return this; },
      gte() { return this; },
      lte() { return this; },
      order() { return this; },
      maybeSingle: async () => ({ data: { user_id: mode === 'foreign' ? upload : owner } }),
      limit: async () => ({
        data: table === 'ai_chat_messages' ? [{ role: 'user', content: 'Previous question' }]
          : [{ expense_date: '2026-12-01', amount: 640, categories: { name: 'Groceries' } }],
      }),
      data: [],
      insert,
    }));
    vi.spyOn(shared, 'serviceClient').mockReturnValue({ from });
    vi.spyOn(shared, 'requireUser').mockResolvedValue({ id: owner });
    vi.spyOn(shared, 'requireActiveAccount').mockResolvedValue({ role: 'user' });
    vi.spyOn(shared, 'assertQuotaAvailable').mockResolvedValue(2);
    vi.spyOn(shared, 'getActiveProvider').mockResolvedValue({ provider: 'test', model: 'test' });
    vi.spyOn(shared, 'logAiUsage').mockResolvedValue(undefined);
    const provider = vi.spyOn(shared, 'callProvider').mockResolvedValue('Test answer');
    if (mode === 'offline') {
      provider.mockRejectedValue(new shared.AppError('provider_error', 'Unavailable', 503));
    }
    await import(`${root}/ai-chat/index.ts`);
    const response: Response = await handler.mock.calls[0][0](new Request('https://example.invalid/', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'How much?', conversation_id: upload }),
    }));
    expect(response.status).toBe(mode === 'foreign' ? 404 : mode === 'offline' ? 503 : 200);
    if (mode === 'foreign') {
      expect(provider).not.toHaveBeenCalled();
      expect(from).not.toHaveBeenCalledWith('ai_chat_messages');
    } else {
      const prompt = provider.mock.calls[0][2];
      expect(prompt).toContain('Previous question');
      expect(prompt).toContain('"Groceries":640');
      expect(from.mock.calls.flat().some((name) => name.includes('statement'))).toBe(false);
    }
    expect(insert).toHaveBeenCalledTimes(mode === 'owned' ? 1 : 0);
  });
});
