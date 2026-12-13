# Monetiq release report · 13 December 2026 IST

**Local candidate ready for rehearsal. Production release on hold.** The working branch is `feature/pwa`. Nothing was staged, committed, pushed, merged or deployed. No hosted database changes, account mutations or provider calls were made in this review. No presentation deck was found.

**Recovery point still required.** Local HEAD, main and the locally recorded origin/main point to `916b8cae45372e754656fc3dcbff424ddbab1815` (PR #3). GitHub returned no combined status entries identifying a live deploy. The public site responded, but the last known working Netlify deploy ID and SHA could not be established. Do not treat the local commit as a verified production revision. Record the currently published, healthy deploy and corresponding function versions before release.

## Completed work

- Polished existing dashboard entrances, updated-value fades, sidebar, menus, modal transitions, skeletons, success notices and theme changes. Kept the existing liquid waves. Rechecked sidebar, menu, dialog, focus restoration and theme interaction in local Chrome with both motion settings.

- Consolidated shell destinations, account actions, local versus global search, redundant calls to action and empty states. Kept context-specific actions. Updated navigation, dialogs, forms, tables and charts for smaller screens, keyboard operation and theme contrast. Preserved Poppins, forest green, Motion and the dashboard waves.
- Standardised FilterPanel usage across finance views, chart periods and admin lists. Separated drafts and active values, added counts, dismissal, focus handling, reset and responsive positioning. Analytics has separate scopes for the main period and the trend chart.
- Improved date, amount, range, debt and duplicate-submit handling. Corrected zero-interest EMI, overspending, missing income, transaction counts and aggregate queries. Removed the 600-month client cutoff and tested large amounts with paise. Kept statement records out of the ledger.
- Completed local Tesseract scanning with camera capture, retake, upload, progress, timeout, cleanup, editable review and manual fallback. Added the pinned English model package. Prebuild and predev prepare the worker, model and WASM on the app origin.
- Added standalone launch metadata, regular and maskable icons, Apple icon, production service worker and a generic network-failure page. Added same-origin camera permission policy for Next.js responses.
- Hardened auth redirects, session cache clearing, sign-out and account switching. Fixed privileged cleanup eligibility in all three file handlers. Verified owner and processing status before using a statement upload ID in error handling. Reduced sensitive logging.
- Updated chat history ownership, bounded financial summaries, provider failure handling, persistence checks and disclosure. Added local handler tests and corrected the receipt browser spec to exercise real review fields.
- Prepared a [six-minute walkthrough](DEMO_SCRIPT.md), [36 panel answers](PANEL_QA.md), [architecture diagrams](ARCHITECTURE.md), [checklist](DEMO_CHECKLIST.md), synthetic receipt, CSV and four backup screenshots.

## Evidence and scope

| Check | Result |
| --- | --- |
| npm run typecheck | Passed |
| npm run lint | Passed, no ESLint warnings or errors |
| npm run test | 199 passed in 14 files. Four failures seen in the original baseline were resolved. |
| npm run build | Next.js 14.2.35 production build passed, 39 static pages generated. Local production server started on port 3196. |
| git diff --check | Passed. Reviewed tracked changes and untracked release files. No environment files, dependency trees, generated OCR copies or .next output in the inventory. |
| Edge code | Supplemental strict TypeScript check with temporary Deno globals and local SDK aliases passed. Vitest ran the real handlers with isolated dependencies. No native Deno or hosted runtime verification. |
| Upload processing | Foreign paths rejected without removal, owned cleanup on rate limit, unowned upload left unchanged. Sample CSV produced 7 rows, ₹60,000 credit, ₹30,000 debit, ₹30,000 net. Storage and database mocked. |
| AI | Tested owned history and summaries, rejection of another owner's thread, missing provider UI and simulated provider failure without saving a reply. No real inference. |
| Local production Chrome | Landing 200, login dialog, registration form and protected redirect verified. Manifest and icons loaded. Chrome reported zero installability errors. Offline navigation returned 503 with empty Cache Storage. |
| Isolated production copy | Real Supabase client against synthetic loopback endpoints. Login, dashboard launch, non-admin denial, one expense read back, sign-out and protected re-entry passed after fixing a double redirect. A generated service-role marker did not appear in client assets. |
| Responsive browser rehearsal | 26 views × 5 widths × 2 themes. No page-level horizontal overflow detected at 375, 390, 768, 1024 and 1440 px with synthetic data and motion enabled after containing the accessible chart table. The earlier rehearsal used reduced motion. Checked selected dialogs, filters and mobile More. This is not a complete accessibility or visual audit. |
| Interaction rehearsal | Browser with fixture API and navigation. Tested expense entry, merchant search, filter exclusion and reset, debt and statement filters, statement results UI, analytics period and theme change. The fixture statement UI and actual parser were tested separately. |
| Camera and recognition | Simulated denial, synthetic camera capture, retake, cancel and track shutdown passed. Real browser Tesseract read GREEN LEAF GROCERY, 640 and 2026-12-12 from the synthetic PNG. Manual edit and confirmation used a fixture API. |
| Public website | Read-only checks returned 200 for / and 307 for signed-out /expenses/scan. HSTS observed. No Permissions-Policy on those live responses. Local candidate returned camera=(self). Signed-in production headers unknown. |

The Chrome harnesses and Edge type shim were temporary local tools. The committed-test candidates are listed below. Non-blocking output included the Vite CJS deprecation notice, zero-size Recharts warnings in jsdom and an expected sanitised error log in a failure test. A static pattern check found no obvious private keys in the candidate. This and the client canary are limited checks.

## Remaining risks and deferred work

- No authorised disposable hosted account or verified isolated Supabase stack was available. The repository's integration and E2E suites can write data using configured accounts. They were deliberately skipped. Run them only against an approved isolated project after reviewing account fixtures. Confirm RLS, storage policies, RPC availability, terms, registration emails, Google OAuth, recovery and admin permissions there.
- The production handlers have not received the ownership fixes. Avoid staging uploads on the existing deployment until the reviewed functions are published. Cleanup is best effort. Processing spans multiple writes and is not atomic. Review interrupted uploads and retention separately.
- Verify the configured AI provider, Vault permissions, remaining allowance, response quality and external data handling on the approved target. Chat context is bounded. Quota checks and success logging are separate operations.
- Physical rear-camera selection, phone installation, installed camera access and hosted permissions remain unverified. Use the PNG and screenshots as backup. The worker does not provide offline account access.
- CSV support is layout-dependent. No PDF statement analysis. OCR uses English and needs manual checks. Partial months can include full monthly income. Extremely long trend queries remain subject to the hosted API row limit. Pending-submit prevention does not deduplicate independent entries.
- The financial health score remains forthcoming. Alerts are in-app. No push delivery or production performance benchmark is claimed.

## Release procedure after one explicit approval

Approval must cover the combined inventory including pre-existing work, branch publication, review and merge, the six functions using shared code and the linked Netlify release. No schema change is included. First verify the healthy Netlify deploy ID, production branch, Supabase target, previous function versions and rollback source. Confirm previews do not point write tests at production. Stop on any mismatch or failed check.

**1. Verify the reviewed files and prepare the branch.** Stop the local presentation server before rebuilding. Use the repository root. Check the current diff against this report before staging. The inventory is the literal path list. Stop if another file or edit has appeared.

```sh
set -eu
cd /Users/srikar/Desktop/Monetiq
test "$(git branch --show-current)" = feature/pwa
test "$(git rev-parse HEAD)" = 916b8cae45372e754656fc3dcbff424ddbab1815
git status --short --untracked-files=all
git diff --check
git diff --cached --quiet
git diff
npm run typecheck
npm run lint
npm run test
npm run build
```

In the same shell, after reviewing the output, run the following.

```sh
files=$(mktemp)
sed -n 's/^- `\([^`]*\)`.*$/\1/p' docs/presentation/RELEASE_REPORT.md | LC_ALL=C sort > "$files"
test "$(wc -l < "$files" | tr -d ' ')" = 107
git ls-files -mo --exclude-standard | LC_ALL=C sort | diff -u "$files" -
git --literal-pathspecs add --pathspec-from-file="$files"
git diff --cached --check
git diff --cached --stat
git diff --cached
```

**2. Publish only the reviewed branch.** Confirm the staged patch contains no credentials or unintended files.

```sh
git commit -m "Prepare Monetiq for mobile demos with reviewed OCR, unified filters and safer upload handling"
git push -u origin feature/pwa
```

Open a [draft pull request into main](https://github.com/Monetiq-app/Monetiq/compare/main...feature/pwa?expand=1). GitHub CLI is absent locally. Use the GitHub interface for review. Check the preview and test the same revision against a disposable backend. For that isolated checkout only, after confirming all test account destinations, run the following.

```sh
npm run test:int
npm run test:e2e
```

**3. Publish approved functions.** Confirm the local link identifies the intended project against the approved project dashboard. Save the current versions first. Run from the reviewed clean commit. The shared library is packaged into each function. Keep JWT verification enabled.

```sh
set -eu
test -z "$(git status --porcelain)"
PROJECT_REF="$(cat supabase/.temp/project-ref)"
test -n "$PROJECT_REF"
supabase functions list --project-ref "$PROJECT_REF"
```

After verifying that list, deploy in the same shell.

```sh
for fn in process-receipt process-bank-statement process-loan-document ai-chat ai-loan-suggestion manage-ai-key
do
  supabase functions deploy "$fn" --project-ref "$PROJECT_REF"
done
supabase functions list --project-ref "$PROJECT_REF"
```

**4. Merge and verify hosting.** After required checks and review, mark the PR ready and merge the reviewed SHA through GitHub. Only use this path if Netlify is confirmed to publish main automatically. Otherwise stop and confirm the site's configured release mechanism. Watch the linked build, compare the published SHA, then check public responses.

```sh
curl -fsSI https://monetiq-app.netlify.app/
curl -fsSI https://monetiq-app.netlify.app/expenses/scan
curl -fsS https://monetiq-app.netlify.app/manifest.webmanifest
curl -fsSI https://monetiq-app.netlify.app/sw.js
curl -fsSI https://monetiq-app.netlify.app/ocr/worker.min.js
```

Confirm the signed-in scanner response allows same-origin camera access using a permitted session. Check install, launch, sign-out and offline retry. Do not write production financial data during verification.

## Rollback

1. If the preview fails, leave the PR unmerged. If a live deployment fails, pause further publication. In Netlify Deploys, select the previously recorded healthy deploy and publish it. Check its ID and smoke-test in a fresh window and an existing installed session.
2. Track which function deployments succeeded. Rebuild affected functions from the previously verified source with the storage ownership fix retained. Use the same targeted deploy command for each affected function after approval. Do not blindly restore the vulnerable cleanup path. If a safe prior build is unavailable, suspend the affected upload flow and fix forward.
3. Confirm session routing, policy headers, manifest, worker update and error rates. Document the incident and reconcile main through a reviewed revert or follow-up PR. No database reversal or financial record deletion is required by this patch.

## Complete file inventory

107 paths relative to the repository root, including this report. M means tracked changes. A means currently untracked. An asterisk indicates work already present before the UI review, including files subsequently improved. This inventory covers the complete proposed release, not exclusive authorship.

- `.gitignore` · M
- `docs/presentation/ARCHITECTURE.md` · A
- `docs/presentation/DEMO_CHECKLIST.md` · A
- `docs/presentation/DEMO_SCRIPT.md` · A
- `docs/presentation/PANEL_QA.md` · A
- `docs/presentation/RELEASE_REPORT.md` · A
- `docs/presentation/assets/analytics-dark.png` · A
- `docs/presentation/assets/dashboard.png` · A
- `docs/presentation/assets/landing.png` · A
- `docs/presentation/assets/receipt-review.png` · A
- `docs/presentation/assets/sample-receipt.png` · A
- `docs/presentation/assets/sample-statement.csv` · A
- `e2e/e2e-01-08-user.spec.ts` · M
- `netlify.toml` · M ∗
- `next.config.mjs` · M
- `package-lock.json` · M ∗
- `package.json` · M ∗
- `public/icons/apple-touch-icon.png` · A
- `public/icons/maskable-512.png` · A
- `public/icons/monetiq-192.png` · A
- `public/icons/monetiq-512.png` · A
- `public/manifest.webmanifest` · A
- `public/sw.js` · A
- `scripts/prepare-ocr.mjs` · A
- `src/app/(admin)/admin/ai/page.tsx` · M
- `src/app/(admin)/admin/alerts/page.tsx` · M
- `src/app/(admin)/admin/audit/page.tsx` · M
- `src/app/(admin)/admin/more/page.tsx` · M
- `src/app/(admin)/admin/ocr/page.tsx` · M
- `src/app/(admin)/admin/page.tsx` · M
- `src/app/(admin)/admin/privacy/page.tsx` · M
- `src/app/(admin)/admin/system/page.tsx` · M
- `src/app/(admin)/admin/tickets/[id]/page.tsx` · M
- `src/app/(admin)/admin/tickets/page.tsx` · M
- `src/app/(admin)/admin/users/[id]/page.tsx` · M
- `src/app/(admin)/admin/users/page.tsx` · M
- `src/app/(admin)/layout.tsx` · M
- `src/app/(app)/alerts/page.tsx` · M
- `src/app/(app)/analytics/page.tsx` · M ∗
- `src/app/(app)/budget/page.tsx` · M
- `src/app/(app)/categories/[id]/page.tsx` · M
- `src/app/(app)/chat/page.tsx` · M
- `src/app/(app)/dashboard/page.tsx` · M
- `src/app/(app)/debt/page.tsx` · M ∗
- `src/app/(app)/expenses/[id]/page.tsx` · M
- `src/app/(app)/expenses/scan/page.tsx` · M ∗
- `src/app/(app)/health-score/page.tsx` · M
- `src/app/(app)/help-desk/[id]/page.tsx` · M
- `src/app/(app)/help-desk/page.tsx` · M
- `src/app/(app)/ledger/page.tsx` · M ∗
- `src/app/(app)/more/page.tsx` · M
- `src/app/(app)/settings/page.tsx` · M
- `src/app/(app)/statements/page.tsx` · M ∗
- `src/app/(auth)/forgot-password/page.tsx` · M
- `src/app/(auth)/login/page.tsx` · M
- `src/app/(auth)/reset-password/page.tsx` · M
- `src/app/(auth)/verify-email/page.tsx` · M
- `src/app/auth/callback/route.ts` · M
- `src/app/error.tsx` · M
- `src/app/globals.css` · M ∗
- `src/app/layout.tsx` · M
- `src/app/providers.tsx` · M
- `src/components/auth/AuthLayout.tsx` · M
- `src/components/auth/AuthModal.tsx` · M
- `src/components/auth/TermsGate.tsx` · M
- `src/components/dashboard/DashboardAnalytics.tsx` · M
- `src/components/dashboard/DashboardWelcome.tsx` · M
- `src/components/dashboard/FinancialOverview.tsx` · M ∗
- `src/components/dashboard/LiquidWave.tsx` · A ∗
- `src/components/expenses/ExpenseForm.tsx` · M
- `src/components/expenses/ReceiptCamera.tsx` · A ∗
- `src/components/landing/LandingPage.tsx` · M
- `src/components/shell/AppShell.tsx` · M
- `src/components/shell/nav-config.ts` · M
- `src/components/theme/ThemeProvider.tsx` · M
- `src/components/theme/ThemeToggle.tsx` · M
- `src/components/ui/AnimatedSurface.tsx` · A
- `src/components/ui/FilterPanel.tsx` · A ∗
- `src/components/ui/charts.tsx` · M
- `src/components/ui/data.tsx` · M
- `src/components/ui/overlay.tsx` · M
- `src/components/ui/primitives.tsx` · M
- `src/components/ui/trend-range.tsx` · M
- `src/components/ui/upload.tsx` · M
- `src/lib/api/errors.ts` · M
- `src/lib/api/index.ts` · M ∗
- `src/lib/finance.ts` · M
- `src/lib/ocr/engine.ts` · A ∗
- `src/lib/ocr/parser.ts` · A ∗
- `src/lib/queries/hooks.ts` · M
- `src/lib/supabase/auth-call.ts` · M
- `src/lib/supabase/middleware.ts` · M
- `src/lib/supabase/redirect.ts` · A
- `src/lib/validation/schemas.ts` · M
- `src/middleware.ts` · M
- `supabase/functions/_shared/lib.ts` · M
- `supabase/functions/ai-chat/index.ts` · M
- `supabase/functions/process-bank-statement/index.ts` · M
- `supabase/functions/process-loan-document/index.ts` · M
- `supabase/functions/process-receipt/index.ts` · M
- `tailwind.config.ts` · M ∗
- `tests/readiness.test.tsx` · A
- `tests/screens/st-01-09-core.test.tsx` · M
- `tests/screens/st-10-19-money.test.tsx` · M
- `tests/screens/st-27-32-admin.test.tsx` · M
- `tests/staging.test.ts` · A
- `vitest.config.ts` · M
