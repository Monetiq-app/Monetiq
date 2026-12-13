'use client';

import {
  Download,
  FileText,
  ChevronRight,
  SearchX,
  CheckCircle2,
  Clock3,
  AlertCircle,
} from 'lucide-react';

import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { invalidDateRange } from '@/lib/validation/schemas';
import { FilterPanel } from '@/components/ui/FilterPanel';

import { PageHeader } from '@/components/shell/AppShell';
import { useWriteDisabledReason } from '@/components/shell/BlockedBanner';
import {
  AiDisclosure,
  Amount,
  EmptyState,
  ErrorState,
  InfoBanner,
  StatCard,
  SearchInput,
} from '@/components/ui/data';

import { CategoryDonutSection } from '@/components/ui/charts';

import {
  Badge,
  Button,
  Card,
  CardHeader,
  Skeleton,
  Select,
  Input,
} from '@/components/ui/primitives';
import { FileUpload } from '@/components/ui/upload';
import { useToast } from '@/components/ui/overlay';
import { errorCodeOf, friendlyMessage } from '@/lib/api/errors';
import { useProcessStatement, useStatementResult, useStatements } from '@/lib/queries/hooks';

type Step = 'list' | 'processing' | 'result' | 'failed';

export default function StatementsPage() {
  const statements = useStatements();
  const process = useProcessStatement();
  const writeDisabled = useWriteDisabledReason();
  const { toast } = useToast();

  const [step, setStep] = useState<Step>('list');
  const [pdfRejected, setPdfRejected] = useState(false);
  const [activeUploadId, setActiveUploadId] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();

  const [search, setSearch] = useState('');

  const [status, setStatus] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const [draftStatus, setDraftStatus] = useState('all');
  const [draftFrom, setDraftFrom] = useState('');
  const [draftTo, setDraftTo] = useState('');

  const rangeInvalid = invalidDateRange(draftFrom, draftTo);

  const activeFilterCount =
    Number(status !== 'all') +
    Number(Boolean(from || to));

  function applyFilters() {
    if (rangeInvalid) return;

    setStatus(draftStatus);
    setFrom(draftFrom);
    setTo(draftTo);
  }

  function resetFilters() {
    setStatus('all');
    setFrom('');
    setTo('');

    setDraftStatus('all');
    setDraftFrom('');
    setDraftTo('');
  }

  const filteredStatements = useMemo(() => {
    const term = search.trim().toLowerCase();

    return (statements.data ?? []).filter((s) => {
      const matchesSearch =
        !term ||
        (s.original_filename ?? '').toLowerCase().includes(term) ||
        (s.bank_name ?? '').toLowerCase().includes(term);

      const matchesStatus =
        status === 'all' || s.status === status;

      const matchesFrom =
        !from || Boolean(s.period_to && s.period_to >= from);

      const matchesTo =
        !to || Boolean(s.period_from && s.period_from <= to);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesFrom &&
        matchesTo
      );
    });
  }, [statements.data, search, status, from, to]);

  const active = useStatementResult(activeUploadId ?? '');

  function handleFile(file: File) {
    if (process.isPending || writeDisabled) return;
    const pdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    setPdfRejected(pdf);
    if (pdf) {
      setStep('failed');
      return;
    }
    setStep('processing');
    process.mutate(file, {
      onSuccess: (res) => {
        setActiveUploadId(res.upload.id);
        setStep('result');
      },
      onError: () => {
        setStep('failed');
      },
    });
  }

  const failureCode = errorCodeOf(process.error);

  return (
    <>
      <PageHeader
        title="Bank statements"
        description="Compare income and spending from a bank CSV."
      />

      {/*
        The separation is a product invariant, not a detail. Saying it on the
        screen keeps the user's mental model right.
      */}
      <div className="mb-4">
        <InfoBanner tone="info" testId="statement-separation-notice">
          Statement analysis is separate from your expense ledger. Imports do not change budgets or analytics.
        </InfoBanner>
      </div>

      {step === 'list' && (
        <>
          <Card className="mb-6">
            <CardHeader
              title="Analyse a statement"
              description="Use a CSV export. PDF analysis is unavailable."
            />
            <FileUpload
              label="Bank statement file"
              accept={['text/csv', '.csv', 'application/pdf', 'application/vnd.ms-excel']}
              acceptLabel="Bank CSV"
              maxBytes={20 * 1024 * 1024}
              onFile={handleFile}
              disabled={!!writeDisabled}
            />
            {writeDisabled && (
              <div className="mt-3">
                <InfoBanner tone="warning">{writeDisabled}</InfoBanner>
              </div>
            )}
          </Card>


          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-h3 text-heading">
                Past analyses
              </h2>

              <p className="mt-1 text-body-2 text-muted">
                Review your previously uploaded statements.
              </p>
            </div>

            <span className="text-body-2 text-muted">
              {filteredStatements.length} statements
            </span>
          </div>

          <Card className="relative z-20 mb-4 overflow-visible">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <SearchInput
                  label="Search statements"
                  placeholder="Search statements..."
                  value={search}
                  onChange={setSearch}
                />
              </div>

              <FilterPanel
                onOpen={() => {
                  setDraftStatus(status);
                  setDraftFrom(from);
                  setDraftTo(to);
                }}
                title="Statement filters"
                activeCount={activeFilterCount}
                onApply={applyFilters}
                onReset={resetFilters}
                applyDisabled={rangeInvalid}
              >
                <Select
                  label="Status"
                  value={draftStatus}
                  onChange={(e) => setDraftStatus(e.target.value)}
                  options={[
                    { value: 'all', label: 'All statements' },
                    { value: 'completed', label: 'Analysed' },
                    { value: 'processing', label: 'Processing' },
                    { value: 'failed', label: 'Failed' },
                  ]}
                />

                <Input
                  label="Period from"
                  type="date"
                  value={draftFrom}
                  onChange={(e) => setDraftFrom(e.target.value)}
                />

                <Input
                  label="Period to"
                  type="date"
                  value={draftTo}
                  onChange={(e) => setDraftTo(e.target.value)}
                  error={
                    rangeInvalid
                      ? 'Please select a valid date range.'
                      : undefined
                  }
                />
              </FilterPanel>
            </div>
          </Card>

          {statements.error ? (
            <ErrorState
              description={friendlyMessage(statements.error)}
              onRetry={() => statements.refetch()}
            />
          ) : statements.isPending ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 rounded-card" />
              ))}
            </div>
          ) : (statements.data?.length ?? 0) === 0 ? (
            <EmptyState
              icon={FileText}
              testId="statements-empty"
              title="No statements analysed yet"
              description="Upload a CSV export and Monetiq will summarise income, spending and where it went."
            />
          ) : (

          <div>
            {filteredStatements.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title="No matching statements"
                description="Try changing your search or filters."
                actions={
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearch('');
                      resetFilters();
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <ul className="flex flex-col gap-3">
                {filteredStatements.map((s, index) => {
                  const completed = s.status === 'completed';
                  const failed = s.status === 'failed';

                  const StatusIcon = completed
                    ? CheckCircle2
                    : failed
                      ? AlertCircle
                      : Clock3;

                  return (
                    <motion.li
                      key={s.id}
                      initial={
                        reduceMotion
                          ? false
                          : { opacity: 0, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.24,
                        delay: reduceMotion
                          ? 0
                          : Math.min(index * 0.025, 0.1),
                      }}
                    >
                      <button
                        type="button"
                        disabled={!completed}
                        onClick={() => {
                          if (!completed) return;

                          setActiveUploadId(s.id);
                          setStep('result');
                        }}
                        className="group flex w-full items-center
                          gap-4 rounded-card border border-hairline
                          bg-surface p-4 text-left shadow-sm
                          transition-all duration-surface ease-standard
                          enabled:hover:-translate-y-0.5
                          enabled:hover:border-action/40
                          enabled:hover:bg-sunken
                          enabled:hover:shadow-md
                          enabled:active:translate-y-0
                          disabled:cursor-not-allowed
                          motion-reduce:transform-none
                          motion-reduce:transition-none"
                      >
                        <span className="flex h-12 w-12 shrink-0
                          items-center justify-center rounded-control
                          bg-action-soft text-action dark:text-accent">
                          <FileText size={22} strokeWidth={1.7} />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block truncate
                            text-body-1 font-medium text-heading">
                            {s.original_filename}
                          </span>

                          <span className="mt-1 block
                            text-caption text-muted">
                            {s.bank_name ?? 'Bank statement'}
                          </span>

                          {s.period_from && s.period_to && (
                            <span className="mt-1 block
                              text-caption text-muted">
                              {s.period_from} — {s.period_to}
                            </span>
                          )}
                        </span>

                        <span className="flex shrink-0
                          items-center gap-2">
                          <StatusIcon
                            size={16}
                            aria-hidden="true"
                            className={
                              completed
                                ? 'text-success'
                                : failed
                                  ? 'text-error'
                                  : 'text-muted'
                            }
                          />

                          <Badge
                            tone={
                              completed
                                ? 'success'
                                : failed
                                  ? 'error'
                                  : 'neutral'
                            }
                          >
                            {completed
                              ? 'Analysed'
                              : failed
                                ? s.failure_reason === 'pdf_not_supported'
                                  ? 'PDF not supported'
                                  : 'Failed'
                                : 'Processing'}
                          </Badge>
                        </span>

                        {completed && (
                          <ChevronRight
                            size={18}
                            className="hidden shrink-0 text-muted
                              transition-transform
                              group-hover:translate-x-1
                              group-hover:text-heading
                              motion-reduce:transform-none sm:block"
                          />
                        )}
                      </button>
                    </motion.li>
                  );
                })}
              </ul>
            )}
          </div>

          )}
        </>
      )}

      {step === 'processing' && (
        <Card className="max-w-xl">
          <FileUpload
            label="Bank statement file"
            accept={['text/csv']}
            acceptLabel="Bank CSV"
            maxBytes={20 * 1024 * 1024}
            onFile={() => {}}
            busy
          />
        </Card>
      )}

      {step === 'failed' && (
        <div className="max-w-xl">
          {pdfRejected || failureCode === 'pdf_not_supported' ? (
            // A specific, actionable state — not a generic error.
            <div data-testid="statement-pdf-unsupported">
              <ErrorState
                title="PDF statements are not supported yet"
                description="Monetiq can only read CSV exports at the moment. In your bank's net banking, export the same period as CSV and upload that instead."
              />
            </div>
          ) : failureCode === 'unparsable_statement' ? (
            <div data-testid="statement-unparsable">
              <ErrorState
                title="No transactions were found"
                description="The file opened, but none of the rows looked like transactions. Check that you exported a statement rather than a summary."
              />
            </div>
          ) : (
            <ErrorState
              title="That statement could not be analysed"
              description={friendlyMessage(process.error)}
            />
          )}
          <Button
            className="mt-4"
            onClick={() => {
              setStep('list');
              process.reset();
            }}
          >
            Try another file
          </Button>
        </div>
      )}

      {step === 'result' && activeUploadId && (
        <>
          {active.isPending ? (
            <Skeleton className="h-64 rounded-card" />
          ) : active.error ? (
            <ErrorState
              description={friendlyMessage(active.error)}
              onRetry={() => active.refetch()}
            />
          ) : active.data?.result ? (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-h3">
                  {active.data.upload.bank_name} · {active.data.upload.period_from} to{' '}
                  {active.data.upload.period_to}
                </h2>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setStep('list');
                      setActiveUploadId(null);
                    }}
                  >
                    Back to list
                  </Button>
                  <Button
                    icon={Download}
                    onClick={async () => {
                      // SheetJS is ~100 kB and only needed once the user asks
                      // for the file, so it is loaded on demand rather than
                      // shipped with the page.
                      const { downloadStatementReport } = await import('@/lib/report/excel');
                      downloadStatementReport({
                        upload: active.data!.upload,
                        result: active.data!.result!,
                        transactions: active.data!.transactions,
                      });
                      toast('Report downloaded.');
                    }}
                  >
                    Download report
                  </Button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <StatCard
                  label="Money in"
                  value={<Amount value={Number(active.data.result.total_income)} />}
                  tone="positive"
                />
                <StatCard
                  label="Money out"
                  value={<Amount value={Number(active.data.result.total_expense)} />}
                  tone="negative"
                />
                <StatCard
                  label="Net"
                  value={
                    <Amount
                      value={
                        Number(active.data.result.total_income) -
                        Number(active.data.result.total_expense)
                      }
                    />
                  }
                />
              </div>

              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                <Card>
                  <CardHeader title="Where it went" />
                  <CategoryDonutSection
                    breakdown={
                      (active.data.result.category_breakdown ?? {}) as Record<string, number>
                    }
                  />
                </Card>

                <Card>
                  <CardHeader
                    title="Transactions"
                    description={`${active.data.transactions.length} rows read from the statement`}
                  />
                  <ul className="flex max-h-80 flex-col divide-y divide-hairline overflow-y-auto">
                    {active.data.transactions.map((t) => (
                      <li key={t.id} className="flex items-center gap-3 py-2.5">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-body-2 text-body">
                            {t.description}
                          </span>
                          <span className="block text-caption text-muted">
                            {t.txn_date} · {t.category_guess ?? 'Uncategorised'}
                          </span>
                        </span>
                        <Amount
                          value={Number(t.amount)}
                          signed
                          direction={t.direction as 'credit' | 'debit'}
                        />
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>

              {active.data.result.ai_summary && (
                <Card className="mt-4">
                  <CardHeader title="Summary" />
                  <p className="text-body-1 text-secondary">{active.data.result.ai_summary}</p>
                  <div className="mt-3">
                    <AiDisclosure text={active.data.result.ai_disclaimer} />
                  </div>
                </Card>
              )}
            </>
          ) : null}
        </>
      )}
    </>
  );
}
