# A1 Technology — Website

Marketing site for **A1 Technology**, a cybersecurity firm (https://a1tecno.com).
Built with Next.js 16 (App Router), React 19, Tailwind CSS 4, Framer Motion and
Three.js for the interactive visuals.

## Getting started

Requires Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:3000
```

## Scripts

| Script               | What it does                                           |
| -------------------- | ------------------------------------------------------ |
| `npm run dev`        | Start the dev server                                   |
| `npm run build`      | Production build                                       |
| `npm run start`      | Serve the production build                             |
| `npm run lint`       | ESLint (`eslint .` with `eslint-config-next`)          |
| `npm run typecheck`  | TypeScript check (`tsc --noEmit`)                      |
| `npm run audit:high` | `npm audit --omit=dev --audit-level=high`              |
| `npm run security`   | `audit:high` + `lint` + `typecheck` (same gates as CI) |

## Environment variables

Used by the contact form (sent via [Resend](https://resend.com)). Set them in
`.env.local` for development and in your hosting provider for production.

| Variable             | Description                                                                    |
| -------------------- | ------------------------------------------------------------------------------ |
| `RESEND_API_KEY`     | Resend API key (server-side only; never expose it to the client)               |
| `CONTACT_TO_EMAIL`   | Inbox that receives contact-form submissions                                   |
| `CONTACT_FROM_EMAIL` | Verified sender address in Resend, e.g. `A1 Technology <no-reply@a1tecno.com>` |

## Project layout

- `src/app/` — routes (App Router), metadata, sitemap and robots
- `src/components/` — layout, sections, UI and Three.js visuals
- `src/proxy.ts` — edge proxy (Next 16's replacement for middleware): lightweight
  WAF heuristics, rate limiting and escalating blocks for repeat offenders
- `next.config.ts` — security headers (CSP, HSTS, etc.) and allowed image hosts
- `scripts/` — asset generators (OG images)
- `.github/workflows/security.yml` — CI: dependency audit, typecheck, lint,
  CodeQL, gitleaks and a security-headers smoke test

## Security

See [SECURITY.md](./SECURITY.md) for how to report a vulnerability.
