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

### December 23, 2026

On Node.js 26, type checking, linting, the production build and **157 unit tests** passed. All **42 browser tests** passed in Chrome against both the development and production servers. The browser suite uses fixtures with AI and map credentials disabled. It covers copied prices, late responses, draft recovery, mobile accessibility checks, map resizing and PDF export.

In the production build, selecting **Use a source example** exercised live public services without API keys. After parcel confirmation, the app returned 30 record fields, flood screening and Census benchmarks. The downloaded PDF included edited inputs and source links.

To reproduce the rental calculation, enter the following hypothetical values in **Rental**. These are sample assumptions for checking the arithmetic.

- Use $2,400 monthly rent, 5% vacancy and a 10% management fee on collected rent.
- Enter annual costs of $7,200 tax, $1,200 insurance, $600 utilities, $0 HOA, $1,200 routine maintenance and $1,200 capital reserve.
- Monthly cash should be **$1,102**. Change only vacancy to 10% and it should fall to **$994**.

### Optional services

A separate December 20 check used Gemini Helium and live Mapbox tiles. The copied phrase “$2,375 per month” populated monthly rent without setting a purchase price. All 17 numeric references in that sample report matched their inputs and linked to the corresponding evidence. The map loaded with its marker and attribution. Those results cover one example and the credentials in use at the time. They do not measure general model accuracy or confirm current availability.

### Run the checks

- Run `npm test`, `npm run typecheck`, `npm run lint` and `npm run build`. Use `npm start` to serve the production build.
- Run `npx playwright install chromium` followed by `npm run test:e2e`, or use `PLAYWRIGHT_CHROMIUM_CHANNEL=chrome npm run test:e2e` with installed Chrome. The suite starts a dedicated server on port 3180. Set `PLAYWRIGHT_BASE_URL` only to target an existing test server.
- `npm run probe:data` checks three public-building controls, or up to three supplied NJ addresses. `npm run probe:estimates` checks starting values for the public example without model or map calls.
- `npm run probe:gemini` checks model metadata by default. The `-- --case=logged` option makes a generation request. The `-- --model` option for `probe:estimates` and `node --import tsx scripts/probe-ai.ts` also make live generation requests. Confirm your project tier and quotas before opting in. See [API diagnosis](docs/gemini-api-diagnosis-2026-10-22.md).

Broader live input coverage and manual screen-reader review remain open. [Groq verification](docs/groq-trial-2026-10-26.md) · [PDF verification](docs/pdf-report-2026-10-26.md) · [Usability review](docs/usability-review-2026-10-26.md)

See [data feasibility](docs/data-feasibility.md), [build handoff](docs/build-handoff.md), [approved specification](devpost/spec.md) and [checklist](devpost/checklist.md). The financial tools keep missing costs unknown, calculate Base/Downside resale and recurring rental cash separately, and mark AI commentary outdated after edits. Inputs/results are recomputed on the server for AI review; broader semantic acceptance remains separate. See [financial verification](docs/finance-verification.md) and [third-party notices](THIRD_PARTY_NOTICES.md).

Groq trial: strict structured output plus quotation/evidence/numeric checks; a 45-second operation deadline permits at most one bounded retry for a documented short minute-limit response, with no cross-provider fallback. Successful identical copied-page extractions can reuse a private 10-minute process cache. Keep the Groq account on Free. Long copied pages or several report operations may hit token limits; failures preserve input/source evidence and explain the category. See [Groq trial verification](docs/groq-trial-2026-10-26.md) and the latest [rate-limit recovery](docs/copied-page-rate-limits-2026-10-26.md).

## Hackathon materials

The Devpost Learn skill pack guided the project from scope through implementation. [Scope](devpost/scope.md) · [Product requirements](devpost/prd.md) · [Technical specification](devpost/spec.md) · [October 2026 demo script and historical checklist](docs/hackathon-check-and-demo-2026-10-26.md)
