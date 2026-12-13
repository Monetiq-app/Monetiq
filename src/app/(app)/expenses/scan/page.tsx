'use client';

import { PlusCircle, RotateCcw, ScanLine } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ReceiptCamera } from '@/components/expenses/ReceiptCamera';
import { extractReceiptText } from '@/lib/ocr/engine';
import { parseReceipt } from '@/lib/ocr/parser';
import { PageHeader } from '@/components/shell/AppShell';
import { useWriteDisabledReason } from '@/components/shell/BlockedBanner';
import { ExpenseForm } from '@/components/expenses/ExpenseForm';
import { ErrorState, InfoBanner } from '@/components/ui/data';
import { Button, ButtonLink, Card } from '@/components/ui/primitives';
import { FileUpload } from '@/components/ui/upload';
import { useToast } from '@/components/ui/overlay';
import { friendlyMessage } from '@/lib/api/errors';
import type { OcrExtraction } from '@/lib/api';
import { useCreateExpense } from '@/lib/queries/hooks';
type Step = 'upload' | 'processing' | 'review' | 'failed';

/** On-device recognition always goes through manual review before saving. */
export default function ScanReceiptPage() {
  const router = useRouter();
  const { toast } = useToast();
  const create = useCreateExpense();
  const writeDisabled = useWriteDisabledReason();

  const scan = useRef<AbortController | null>(null);
  useEffect(() => () => scan.current?.abort(), []);
  const [step, setStep] = useState<Step>('upload');
  const [progress, setProgress] = useState(0);
  const [extraction, setExtraction] = useState<OcrExtraction | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [ocrError, setOcrError] = useState<string | null>(null);


  async function handleFile(file: File) {
    if (writeDisabled) return;

    setOcrError(null);
    setNotice(null);
    setExtraction(null);

    const supportedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!supportedTypes.includes(file.type)) {
      setOcrError(
        'Please use a JPG, PNG or WEBP image. PDF and HEIC scanning are not supported yet.',
      );
      setStep('failed');
      return;
    }

    if (scan.current) return;
    const controller = new AbortController();
    scan.current = controller;
    setStep('processing');
    setProgress(5);

    try {
      const result = await extractReceiptText(
        file,
        setProgress,
        controller.signal,
      );

      if (controller.signal.aborted) return;
      const parsed = parseReceipt(
        result.text,
        result.confidence,
      );

      setExtraction(parsed);

      setNotice(
        'Receipt scanned on your device. Please verify the extracted details before saving.',
      );

      setProgress(100);
      setStep('review');
    } catch {
      if (controller.signal.aborted) return;
      setOcrError('No readable receipt details were returned.');
      setStep('failed');
    } finally {
      if (scan.current === controller) scan.current = null;
    }
  }

  function reset() {
    scan.current?.abort();
    scan.current = null;
    setStep('upload');
    setProgress(0);
    setExtraction(null);
    setNotice(null);
    setOcrError(null);
  }


  return (
    <>
      <PageHeader
        title="Scan a receipt"
        description="Take a photo or upload a receipt. Review the extracted details before saving."
      />

      {step === 'upload' && (
        <Card className="mx-auto w-full max-w-2xl">
          <InfoBanner tone="info" testId="ocr-privacy-notice">
            Your receipt is processed directly on your device.
            The original image is not uploaded to our servers.
          </InfoBanner>

          <div className="mt-4 space-y-4">
            <ReceiptCamera
              onCapture={handleFile}
              disabled={!!writeDisabled}
            />

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-hairline" />

              <span className="text-sm text-muted">
                or upload a receipt
              </span>

              <div className="h-px flex-1 bg-hairline" />
            </div>

            <FileUpload
              label="Receipt image"
              accept={[
                'image/jpeg',
                'image/png',
                'image/webp',
              ]}
              acceptLabel="JPG, PNG or WEBP"
              maxBytes={10 * 1024 * 1024}
              onFile={handleFile}
              disabled={!!writeDisabled}
            />
          </div>

          {writeDisabled && (
            <div className="mt-3">
              <InfoBanner tone="warning">{writeDisabled}</InfoBanner>
            </div>
          )}
        </Card>
      )}

      {step === 'processing' && (
        <Card className="mx-auto w-full max-w-2xl">
          <p role="status" className="text-body">Reading receipt on this device… {progress}%</p>
          <progress aria-label="Scanning progress" max={100} value={progress} className="my-4 w-full accent-action" />
          <Button variant="outline" onClick={reset}>Cancel scan</Button>
        </Card>
      )}

      {step === 'failed' && (
        <Card className="mx-auto w-full max-w-2xl">
          <ErrorState
            testId="ocr-failed"
            title="That receipt could not be read"
            description={
              (ocrError ?? 'Unable to read this receipt.') +
              ' Try a clearer photo or enter the details manually.'
            }
          />
          <div className="mt-4 flex flex-wrap gap-2">
            <Button icon={RotateCcw} onClick={reset}>
              Try another photo
            </Button>
            <ButtonLink href="/expenses/new" variant="outline" icon={PlusCircle}>Add manually instead</ButtonLink>
          </div>
        </Card>
      )}

      {step === 'review' && extraction && (
        <Card className="mx-auto w-full max-w-2xl">
          <h2 className="text-h4 font-medium text-heading">Review and save</h2>

      {extraction.requires_manual_review && (
        <div className="mt-3">
          <InfoBanner
            tone="info"
            title="Verify your receipt details"
          >
            {notice ??
              'Please check the merchant, amount and date before saving.'}
          </InfoBanner>

          <p className="mt-2 text-sm text-muted">
            OCR text recognition confidence:{' '}
            {Math.round(extraction.confidence * 100)}%
          </p>

          {!extraction.merchant &&
            extraction.amount === null &&
            !extraction.expense_date && (
              <p className="mt-2 text-sm text-error-text">
                No expense details could be identified.
                Please enter them manually.
              </p>
            )}
        </div>
      )}


          <div className="mt-4">
            <ExpenseForm
              // Nulls stay null. No placeholder amounts, no guessed merchant.
              initial={{
                merchant: extraction.merchant ?? '',
                amount: extraction.amount != null ? String(extraction.amount) : '',
                expense_date: extraction.expense_date ?? '',
              }}
              submitLabel="Save to ledger"
              submitting={create.isPending}
              serverError={create.error ? friendlyMessage(create.error) : null}
              disabled={!!writeDisabled}
              disabledReason={writeDisabled}
              onSubmit={(values) =>
                create.mutate(
                  // Saved as 'ocr' because it came through the scanner, even
                  // though the fields were typed by hand.
                  { ...values, source: 'ocr' },
                  {
                    onSuccess: () => {
                      toast('Expense saved to your ledger.');
                      router.push('/ledger');
                    },
                  },
                )
              }
            />
          </div>

          <button
            type="button"
            onClick={reset}
            disabled={create.isPending}
            className="mt-4 inline-flex items-center gap-1.5 text-body-2 text-action hover:underline"
          >
            <ScanLine aria-hidden strokeWidth={1.75} className="h-4 w-4" />
            Scan a different receipt
          </button>
        </Card>
      )}
    </>
  );
}
