# BidWise

BidWise is a local New Jersey property research app. Confirm a parcel, inspect public records and flood screening, compare editable cash renovation, resale and rental scenarios, and export a PDF with source links. Each starting value includes its basis so you can see what came from a record, a copied listing, the local Census tract, or an assumption.

## Local setup

Install with Node 24 LTS. The address-to-PDF flow works with an internet connection and no API keys.

```sh
npm ci
npm run dev
```

Open the local app and click **Use a source example**, then **Find property**. Verify the block and lot before confirming. The sample at `75 Richardson St, New Brunswick, NJ` demonstrates live public records. Its listing availability is unknown. If port 3000 is occupied, run `npm run dev -- --port 3100`. [Open the app on port 3000](http://localhost:3000)

Map rendering and AI features are optional. Run `cp -n .env.example .env.local` and edit the ignored file locally. Set `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` to a **public** token for the map. For AI, choose one provider in the [configuration template](.env.example) and confirm the free tier in your provider account.

| Provider | Settings in `.env.local` | Server key |
| --- | --- | --- |
| Google | `AI_PROVIDER=gemini` and `GEMINI_MODEL=gemini-helium` | `GEMINI_API_KEY` |
| Groq | `AI_PROVIDER=groq` and `GROQ_MODEL=openai/gpt-oss-120b` | `GROQ_API_KEY` |

Restart BidWise after changing models. The selected provider receives listing text and report context. BidWise uses [low thinking](https://aistudio.google.com/docs/thinking) for Helium to help keep requests within 45 seconds. If configured, Gemini 3.5 Flash-Lite gets one attempt after two HTTP 503 responses. Leave `GEMINI_FALLBACK_MODEL` empty to use only the selected model. BidWise never switches providers automatically and keeps estimates separate by model.

## Using the property report

Address suggestions use NJGIN’s public service, whose index can miss valid addresses. The report shows up to 30 record fields with source details, including the interpreted four-digit deed year where available. Records, calculations and PDF export remain usable during map or AI failures.

Choose **Copied page text** to paste up to 50,000 characters of public property information you have the right to supply. The selected AI provider extracts quoted claims; multiple targets require selection, then parcel confirmation. URL-only input is never fetched. Failed extraction preserves your paste. Copied claims are not official records; price types and unknown details stay distinct. Extraction remains subject to the selected provider’s availability and free-account limits.

After confirmation, **Explore the numbers** fills available starting values before asking the configured AI provider for broad cost allowances. Quoted asking prices or advertised monthly rent, historical tax, older tract-level Census medians and illustrative fees have different labels. Census Reporter supplies the tract medians. Review the basis and edit any input. Refresh keeps your edits and cleared fields while replacing automatic values with those supported by the current report. Researching the same parcel restores only your edits while the page stays open. Enter HOA costs and your target profit yourself. [Starting-value verification](docs/starting-estimates-checkpoint-2026-10-23.md)

The AI section consolidates the evidence into a conditional research take, the reasons behind it and prioritized next steps. It keeps exact numeric references checked against the source and scenario inputs.

Validated AI cost allowances are saved as a dated estimate set. The same confirmed parcel, source evidence, supplied property claims and estimation method reuse exactly that set across refreshes and local app restarts. A changed evidence set or model/method creates a separate set; a new retrieval time alone does not. Refresh preserves your edits, and Restore uses the saved starting set. Reuse improves consistency, not cost accuracy: these remain provisional allowances until supported by inspections and quotes.

Use the report section links to jump to records, scenarios, AI explanation and next checks. **Download PDF** creates a dedicated, paginated report with an overview, financial tables, linked source notes and page numbers. Open the downloaded file to print it. It captures all three scenarios and your current edits at the click, without another source or AI request; missing inputs and outdated AI commentary stay marked. Inputs flag invalid amounts next to the field, and a failed map has its own retry.

BidWise keeps API keys in your ignored server environment file, not in client code. Validated AI allowance outputs and an opaque evidence fingerprint are retained locally under ignored `.bidwise-cache/estimates/`; generated explanations can refer to supplied property information. Full pasted pages, provider request bodies and your scenario edits are not saved there. Pasted pages and scenario drafts are not saved to a database or browser storage; reloading clears the in-page draft. Submitted text and scenario context are processed by the configured AI service under its own data-use rules. Confirmation expires after 15 minutes or server restart; search again. The current confirmation secret is process-local. Public/multi-instance deployment needs shared signing-key provisioning, host-level abuse controls and provider-budget verification before sharing a URL.

## Verification

- `npm test` — provider/domain/identity/AI guards; no live model calls.
- `npm run typecheck` and `npm run lint`.
- `npm run build` — Next production build using its supported Webpack mode; the local sandbox blocks Turbopack's Tailwind worker port.
- `npm start` — serve a successful production build.
- `npm run test:e2e` runs the browser fixtures on a dedicated server on port 3180 with AI and Mapbox credentials cleared. Install Chromium with `npx playwright install chromium`, or run `PLAYWRIGHT_CHROMIUM_CHANNEL=chrome npm run test:e2e` with an installed Chrome. Set `PLAYWRIGHT_BASE_URL` to deliberately target a running test instance.
- `npm run probe:gemini` — read-only metadata by default; add `-- --case=logged` to explicitly replay the fixed public arithmetic prompt once. See [API diagnosis](docs/gemini-api-diagnosis-2026-10-22.md).
- `npm run probe:estimates` — source-only starting values for the public Richardson example, no model/map call. Add `-- --model` only for an explicit bounded Gemini cost-allowance check.
- `npm run probe:data` — three public-building controls, or append up to three NJ addresses. Writes ignored local evidence; no owner fields requested.
- `node --import tsx scripts/probe-ai.ts` — **explicit live free-tier probe**, only after local configuration and account verification. At most one delayed primary retry for HTTP503, then one configured free3.5 Flash-Lite fallback only if that retry also returns503; stops on all other failures. Normal tests never run it.

On December 8, 2026, a fresh Node 24 install, production build, typecheck, lint, and **152 unit tests** passed. All **41 browser tests** passed against both the development and production servers. `npm audit` returned zero findings. The browser suite covers mobile accessibility scans, draft recovery, copied text, and PDF export. Live NJ address and parcel lookup, flood screening, and Census benchmarks populated the public example. The keyless browser flow matched hand calculations for resale and rental and downloaded the PDF at mobile width.

The December check also confirmed AI model metadata, validated the public Mapbox token, and rendered the map and parcel marker with a local style fixture. Live generation and Mapbox tile loading depend on current account allowances and were last exercised in the October checkpoints. Broader live input coverage and manual screen-reader review remain open. [Groq verification](docs/groq-trial-2026-10-26.md) · [PDF verification](docs/pdf-report-2026-10-26.md) · [Usability review](docs/usability-review-2026-10-26.md)

See [data feasibility](docs/data-feasibility.md), [build handoff](docs/build-handoff.md), [approved specification](devpost/spec.md) and [checklist](devpost/checklist.md). The financial tools keep missing costs unknown, calculate Base/Downside resale and recurring rental cash separately, and mark AI commentary outdated after edits. Inputs/results are recomputed on the server for AI review; broader semantic acceptance remains separate. See [financial verification](docs/finance-verification.md) and [third-party notices](THIRD_PARTY_NOTICES.md).

Groq trial: strict structured output plus quotation/evidence/numeric checks; a 45-second operation deadline permits at most one bounded retry for a documented short minute-limit response, with no cross-provider fallback. Successful identical copied-page extractions can reuse a private 10-minute process cache. Keep the Groq account on Free. Long copied pages or several report operations may hit token limits; failures preserve input/source evidence and explain the category. See [Groq trial verification](docs/groq-trial-2026-10-26.md) and the latest [rate-limit recovery](docs/copied-page-rate-limits-2026-10-26.md).

## Hackathon materials

The Devpost Learn skill pack guided the project from scope through implementation. [Scope](devpost/scope.md) · [Product requirements](devpost/prd.md) · [Technical specification](devpost/spec.md) · [Demo walkthrough](docs/hackathon-check-and-demo-2026-10-26.md)
