# Technical Debt & Roadmap

**Last reviewed:** 2026-12-14

This replaces the old `IMPROVEMENT_PLAN.md`. It tracks the remaining technical debt after the December 2026 dependency sweep, not aspirational feature ideas alone.

## Completed in the 2026-10 clean-up

- Removed unused packages (`@heroui/avatar`, `@heroui/pagination`, `@react-aria/ssr`, `@react-aria/visually-hidden`, `intl-messageformat`, unused ESLint plugins) and the deprecated `@types/react-pdf` stub.
- Declared the real PDF.js dependency (`pdfjs-dist`) and HeroUI's `framer-motion` peer instead of relying on hoisting.
- Updated Next.js, React, TypeScript, Tailwind CSS, HeroUI, ESLint, and Prettier to current compatible releases.
- Replaced ESLint's Prettier rule with a separate Prettier check; lint no longer rewrites every file.
- Added `.gitattributes`, `.editorconfig`, `.prettierrc`, and a generated-worker ignore rule; normalised the working tree to LF.
- Added CI (lint, format check, typecheck, production build).
- Fixed anchor scroll offset, modified-click handling, mobile active-nav positioning, error/404 pages, JSON-LD escaping, Open Graph dimensions, and JSON-LD email/image data.
- Kept the background animation always on (paused only while the tab is hidden), matching the existing visual intent.
- Added HSTS, Permissions-Policy, and COOP to the existing security headers.
- Added `engines`, `packageManager`, `ROADMAP.md`, and an accurate README/AGENTS guide.

## Completed in the 2026-12 dependency sweep

- Landed every deferred major from the October list: `react-pdf` 11.1.0 + `pdfjs-dist` 6.5.438, `framer-motion` 15.0.2, `eslint` 10.17.0, `tailwind-variants` 4.1.0, and `typescript` 6.0.3 (7.0.2 deferred until typescript-eslint supports its API — see planned upgrades below). Verified the résumé viewer (canvas, text and annotation layers), navbar, and mobile menu animation against the new majors.
- `bun audit` went from 27 vulnerabilities to 0 via the patch/minor updates plus `bun audit fix`.
- Removed `next-themes`: the site is dark-only, so `app/layout.tsx` now sets the `dark` class on `<html>` directly and `app/providers.tsx` is HeroUI-only.
- Migrated `next.config.js` to `next.config.ts`.
- Aligned runtimes on Node 26 LTS ('Lithium', Active LTS since 2026-10-28): `engines.node` is `^26.0.0`, `.nvmrc` and CI (`node-version: 26`) track the latest 26.x patch, Bun is pinned to 1.4.5 in `packageManager` and CI, and the GitHub actions moved to `checkout@v7` / `setup-node@v7`.

## Open: dependency majors

One planned upgrade, deliberately deferred:

| Package      | Current | Latest | Why deferred                                                                                                                                                                                                                                                                                                                                                          |
| ------------ | ------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `typescript` | 6.0.3   | 7.0.2  | TS 7.0 ships no programmatic API; typescript-eslint (latest 8.75.0) throws on TS 7 and has no support for the TS 7.1 API yet (typescript-eslint/typescript-eslint#10940). Upgrade when ESLint support is native. The side-by-side alias layout (`@typescript/native` + `@typescript/typescript6`) works as a stopgap but is not wanted here — plain 6.0.3 until then. |

`bun outdated` will flag `typescript` on every sweep until this lands; that row is expected. When it does land, revisit `.vscode/settings.json` (`typescript.tsdk`) — the editor service may need to stay on 6 or move with the new API.

One peer lag to re-check on each sweep: `eslint-plugin-jsx-a11y` 6.10.2 declares `eslint ^9`, but its rules load and run correctly under ESLint 10 (verified via `--print-config`). Drop the lag note once jsx-a11y ships a release claiming ESLint 10 support.

Use `bun outdated` to re-check. Update one major at a time, run `bun run check`, `bun run build`, and manually verify the résumé viewer and navbar animations.

## Open: product and content

- **Light theme:** the site is dark-only by design and `next-themes` has been removed in favour of a direct `dark` class on `<html>`. A real light theme (navbar, panels, publications, PDF viewer) remains a product decision, not debt.
- **Projects section:** the biggest content gap. Add project cards with stack tags and repository/demo links.
- **Skills:** add a small categorised stack summary, either in About or a separate section.
- **Contact:** replace `mailto:` with a validated form and a provider such as Resend, including spam protection and success/error states.
- **Content freshness:** review `data/about.json` and the Kambi/current-role wording each time the résumé changes.
- **Open Graph image:** `/profile.webp` is 1200 × 1195 (square). A dedicated 1200 × 630 social card would render better in link previews.

## Open: engineering

- **Tests:** no test runner yet. Add Vitest + React Testing Library and start with `Section`, `Publications`, and the résumé lazy-loading state.
- **Motion:** the background animates regardless of the OS reduced-motion preference, and there is no explicit pause control (WCAG 2.2.2). If that becomes a concern, add a small pause toggle rather than silently freezing the visual for everyone who has reduced motion enabled.
- **PDF viewer:** add a visible retry control on load failure and consider rendering only the first page (already the case) with a clear page count.
- **Analytics:** pick a privacy-first option or Vercel Analytics; update the privacy note if one is added.
- **Bundle analysis:** add `@next/bundle-analyzer` as a one-off script rather than a permanent dependency.
- **`types/` and `lib/`:** do not reintroduce empty catch-all folders. Colocate types and helpers with their consumers.

## Verification checklist

Run before merging or deploying:

```bash
bun install --frozen-lockfile
bun run check
bun run build
bun run start
```

Then manually verify: home hero, navbar active state and mobile menu, background animation, résumé lazy load and PDF open fallback, publications, contact links, and 404 page.
