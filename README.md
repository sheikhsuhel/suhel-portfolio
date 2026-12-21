# Sheikh Suhel Ahmed · Data & Business Analytics

[Portfolio](https://suhel-portfolio-blue.vercel.app) · [GitHub](https://github.com/sheikhsuhel/suhel-portfolio) · [LinkedIn](https://www.linkedin.com/in/sheike-suhel-ahmed-17b195364/)

This Next.js App Router portfolio uses TypeScript, React and Tailwind CSS. The home page connects Suhel’s BBA studies at North South University with Excel and SQL projects. Each case study separates measured results from recommendations.

![Portfolio homepage with profile, project highlights and CV link](docs/portfolio-home.png)

## Project evidence

| Case study | What to check |
| --- | --- |
| [Olist Order Delivery Analysis](app/projects/olist-excel-analytics/page.tsx) | The [original analysis](app/content/olist-case-study.ts) separates 2,965 orders with unknown timing from the on-time calculation. |
| [Student Performance & Academic Insights](app/projects/student-performance/page.tsx) | The [Excel workbook](public/student-performance-insights.xlsx) has 50 student records with semester, major and CGPA. Both distributions total 50. The mean is 3.1714 and the sample standard deviation rounds to 0.38. The formulas and Findings sheet give Q3 of 3.36 and IQR of 0.39. The embedded box plot labels these 3.35 and 0.38. The page follows the formulas and preserves the download. |
| [Product Analysis Using SQL](app/projects/product-analysis-sql/page.tsx) | The [queries](public/product_analysis.sql) and [output](public/product_analysis.csv) cover 7,591 matching detail rows, 25 products and 10 sales territories. |

![CGPA histogram and bar chart showing the representation of 16 majors in the Excel sample](docs/student-insights.png)

The [one-page CV](public/sheikh-suhel-ahmed-cv.pdf) uses the public profile and project results. Google and IBM Python have issuer verification links. The Aspire document confirms the program and 40 hours. Suhel supplied the Cohort 3 designation. Three individual Grameenphone Academy certificates appear under one heading. IBM Generative AI appears as training pending an issuer record.

## Run and verify

Use Node.js 22.15 or later with pnpm 10. Install the locked dependencies with `pnpm install --frozen-lockfile`. The existing Vinext workflow uses `pnpm dev` and `pnpm build`. To develop with Next.js directly, run `pnpm exec next dev`.

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm run build:vercel
pnpm exec next start --hostname 127.0.0.1 --port 4173
```

`pnpm test` builds the Vinext worker and runs the route, rendering, evidence and privacy tests. The Vercel command builds Next.js with webpack. GitHub Actions starts the production Next.js server and runs `tests/mobile-chat.mjs` in Chromium. It checks keyboard interaction, citations, page widths, chart data, portrait loading and downloaded file contents. Playwright is installed in a temporary CI directory.

## Ask Suhel AI

Ask Suhel retrieves public passages for each question. The answer identifies its source and mode. The chat request includes the current question, up to three previous visitor questions and a public source identifier when available. The application does not log conversation text.

The existing Groq integration uses the server-only `GROQ_API_KEY`. Use a free account. Optional settings are `AI_PROVIDER=groq` and `AI_MODEL=openai/gpt-oss-120b`. When the model is unspecified, a model access error permits `openai/gpt-oss-20b` as an alternative. Set `AI_PROVIDER=off` to disable cloud generation. Missing configuration, provider failures and throttling return portfolio evidence. Visitors with a compatible local model can choose **Expand on device**. A local model download requires an explicit action.

Requests are limited to 8 KiB and 600 characters per question. Cloud generation has an eight-second deadline, at most two attempts, 640 completion tokens, four requests per caller per minute and 12 per instance per minute. Configured Redis also shares counters between instances. Provider quotas still apply. The server checks numbers and citation identifiers before returning generated answers.

[Groq models](https://console.groq.com/docs/models) · [Rate limits](https://console.groq.com/docs/rate-limits) · [Billing](https://console.groq.com/docs/billing-faqs) · [Terms](https://console.groq.com/docs/legal/services-agreement)

## Private analytics

Open `/admin` over HTTPS and use HTTP Basic authentication with username `admin`. Configure the following values only in the server environment. Keep them out of source control and do not prefix them with `NEXT_PUBLIC_`.

| Variable | Purpose |
| --- | --- |
| `ADMIN_ANALYTICS_TOKEN` | Random password of at least 32 printable ASCII characters. |
| `UPSTASH_REDIS_REST_URL` | HTTPS REST endpoint for the dedicated Upstash Redis Free database. |
| `UPSTASH_REDIS_REST_TOKEN` | Server credential for Redis reads and writes. |

Collection stays disabled until all three values are set. The dashboard denies access without valid authentication and sends private, non-cacheable responses. The public event route accepts only known, same-origin events. It never returns counts. The dashboard shows the current UTC day and six preceding days. Daily aggregates expire after 35 days.

- **Total visits** counts sessions. A new session begins after 30 minutes without a page view.
- **Unique visitors** estimates distinct browsers. Page views refresh two first-party, Secure, HttpOnly cookies scoped to `/api/activity`. They expire after 30 minutes and seven days of inactivity. Redis stores the last visit against a hash of a random browser ID. Older entries are purged after seven days. Clearing cookies or changing devices can raise the estimate.
- **Page views** count the homepage and three case studies. The project ranking uses detail page views.
- **Activity** counts download clicks, CV and workbook clicks, GitHub, LinkedIn, contact and issuer clicks, 30 seconds of active reading, and submitted questions. A retry does not count as a new question. Some totals overlap. A click cannot establish a completed download.

Do Not Track and Global Privacy Control disable collection. Analytics excludes raw IP addresses, credentials and chat content. The separate chat rate limiter uses short-lived hashed caller keys. Bots and blocked cookies can affect the numbers. New measures start when collection is enabled.

## Vercel release

Use the repository root and the Next.js framework preset. `vercel.json` selects `pnpm run build:vercel`. Retain the Vercel project’s existing production variables. Redeploy after changing server variables. No paid integration is required.

1. Review the staged diff and the public CV, workbook and photo before committing. Submit the branch for review and check the GitHub workflow.
2. On an authorized preview, open all three case studies, try the downloads, follow the issuer links and check LinkedIn while signed in. Confirm the public pages have production canonical URLs.
3. Test Ask Suhel with and without the provider enabled. With analytics configured, verify anonymous access to `/admin` returns 401. Sign in and check that two page views in one browser create one visit. Without a valid password configured, the dashboard returns 503.
4. After release, verify the deployment status in Vercel and repeat the checks on the production domain. Keep the previous deployment available for rollback.

## File guide for this update

| Files | Changes |
| --- | --- |
| `app/page.tsx`, `app/globals.css`, `app/theme-toggle.tsx` | Profile, navigation, responsive navy and gold styling, credentials, CV, contact, theme preference and privacy note. |
| `app/layout.tsx`, `public/favicon.svg`, `public/og.png`, `public/sitemap.xml` | Search metadata, structured profile, social image and public URLs. |
| `public/sheikh-suhel-ahmed-portrait.jpg`, `public/sheikh-suhel-ahmed-headshot.jpg`, `public/sheikh-suhel-ahmed-cv.pdf` | Added the supplied portrait and CV. Removed the obsolete headshot. |
| `app/content/portfolio.ts`, `app/content/student-insights.ts`, `public/student-performance-insights.xlsx` | Shared profile links, credential records, SQL results, CGPA distributions and the downloadable workbook. |
| `app/project-views.tsx`, `app/projects/olist-excel-analytics/page.tsx`, `app/projects/product-analysis-sql/page.tsx`, `app/projects/student-performance/page.tsx` | Reusable cards, charts, detail navigation, preserved Olist analysis, new SQL and Excel pages. |
| `app/content/knowledge.ts`, `app/api/chat/route.ts`, `app/server/origin.ts` | Updated evidence and follow-ups. Shared origin check for browser POST requests. |
| `app/activity.tsx`, `app/analytics-events.ts`, `app/api/activity/route.ts`, `app/server/analytics.ts`, `app/admin/route.ts` | Privacy controls, collection, short-lived visitor counts and protected dashboard. |
| `tests/chat.test.mjs`, `tests/portfolio.test.mjs`, `tests/rendered-html.test.mjs`, `tests/mobile-chat.mjs` | Retrieval, request validation, analytics, rendered content, mobile and download checks. |
| `docs/portfolio-home.png`, `docs/student-insights.png` | Screenshots of the local Next.js production build. |
| `package.json`, `vercel.json`, `.github/workflows/portfolio-checks.yml`, `.gitignore`, `README.md` | Build commands, CI, ignored TypeScript cache files and release instructions. |
