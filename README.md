# RustMine website

This repository contains only the public RustMine engineering journal website. The RustMine application source is maintained separately.

The main static site includes: Home (`index.html`), Progress, Screens, Method, Journal, Design directions, and Privacy (each with its own `index.html`). Home introduces the demo and links to Progress for the detailed timeline; the deeper pages retain the source captions and evidence limits. Shared styling and behavior are in `site.css` and `site.js`. Assets, favicons, and `analytics.js` are local; the site needs no build pipeline. `legacy-fragments.js` on Home forwards previously shared root fragments and daily-note links to their new destinations.

The favicon set uses the current site's orange square mark on deep forest green. `favicon.svg` is the vector master; the ICO, PNG, Apple touch icon, and `site.webmanifest` provide browser and home screen sizes. The three exploratory brand directions remain unchosen.

`social-card-2026-10-20.png` is the 1200×630 public link-preview image. It follows the site's current hero tagline, mark, palette, and font stacks; Open Graph and Twitter metadata on every page point to its versioned absolute HTTPS URL. Its SHA-256 is `40c9d54ddcb237a38786af6a245d591b1a76c92727a40f8eb9fb418f4bd42b2b`. The older `social-card.png` remains available for existing cached links.

## Analytics

The public footer discloses Cloudflare Web Analytics and Google Analytics 4. `analytics.js` loads the supplied GA4 Measurement ID automatically, lets the standard `config` call send its initial page view, records the current RustMine.org page path without query or fragment, keeps only a referrer's origin, and disables advertising signals and personalization in the tag. It makes no separate manual `page_view` call. Google account-side Enhanced Measurement settings have not been verified and may add events independently of this script. No visitor opt-in is presented.

## Cloudflare Workers Builds

The existing `rustmine-site` service runs its repository commands from this repository root. A supplied historical failed-build log ran `npx wrangler preview` and reported the missing `previews` block. The root `wrangler.jsonc` declares the static site, a single feedback Worker route, the compatibility date and the required Preview configuration. The feedback Worker has no package installation or site compilation step.

- Assets directory: `.` (repository root)
- Branch Preview command: `npx wrangler preview`
- Production command: `npx wrangler deploy`

These are distinct Wrangler commands supported by this configuration; this repository change does not alter dashboard commands, routing, domains or access settings. An exact-head successful check and deployed-content verification are still required before reporting publication. See Cloudflare's [Preview configuration](https://developers.cloudflare.com/workers/previews/configuration/) and [static assets configuration](https://developers.cloudflare.com/workers/static-assets/binding/).

The root `.assetsignore` is an explicit public upload allowlist. It includes the public HTML routes, shared styles/scripts, existing public media, icons, robots/sitemap and `data/commit-history.json`. It excludes Git metadata, repository documentation, scripts, deployment configuration and any other root content. Assets retain directory-index trailing-slash handling; unknown paths do not fall back to a single-page application.

## Historical Cloudflare Pages configuration

The earlier Pages setup was documented as follows. It is retained as history, rather than evidence of the current Workers Builds commands:

- Production branch: `main`
- Framework preset: None
- Build command: `exit 0`
- Build output directory: `.` (repository root)

The site is a development showcase. It does not represent a production-ready RustMine application or a verified performance gain.

For future site updates and handoffs, retain Richard's account of years using Redmine, including for customers, without stating or inferring the age of his own instance.

## Search metadata

Each page has its own canonical URL, Open Graph and Twitter title/description, and WebPage identity data. `sitemap.xml` lists all seven routes. The repository's `robots.txt` retains the content-signal explanation that Cloudflare previously served and adds a sitemap pointer, with no crawler restrictions. Keep it aligned with the hosting policy if that policy changes.

The pages include WebSite, WebPage, and author identity data. Keep it aligned with visible claims and avoid software release, rating, pricing, compatibility, or speed assertions until they are verified. Existing gallery images under `assets/site/` are byte-for-byte extractions of the previously embedded images; retain their captions, dimensions, and privacy provenance when editing them. The exact pre-reorganization public site and rollback route are recorded in [IA_ROLLBACK.md](docs/IA_ROLLBACK.md).

## Upstream watch

`/method/#upstream-watch` presents a dated Redmine research snapshot in three states: observed upstream, selected for RustMine review, and verified in an integrated RustMine release. The existing daily upstream research workflow supplies evidence to the site coordinator; this repository adds no timer or live feed. See the [refresh contract](docs/UPSTREAM_WATCH_REFRESH.md) before changing its date or entries.

## Tester feedback

The public /feedback/ form accepts English and Japanese without an account. Only POST /feedback/submit runs the report handler. It returns a report ID after a confirmed insert into the dedicated private Cloudflare D1 database rustmine-tester-feedback. The demo reset has no credentials or connection to this database. No route lists or retrieves submissions.

Production uses the existing Cloudflare Workers Builds deployment. Wrangler 4.45 or newer binds and provisions the named D1 database through its deployment permissions. If automatic provisioning is unavailable, create rustmine-tester-feedback in the same account and add its database_id to the FEEDBACK_DB entry. The handler initializes the reports table on the first valid submission.

Operators can review reports in the authenticated Cloudflare dashboard: Workers & Pages → D1 → rustmine-tester-feedback → Studio → reports. Export only what is needed, keep contact details out of public issues, and delete reports that are no longer needed. To verify production, submit a labeled synthetic test through the public form, check the returned ID in Studio, and record or remove the synthetic row. No attachment upload or automatic analytics is included on the feedback page.

The app may link to the form with an optional URL fragment containing only the source, a known screen code and up to three known sort keys and directions. The page translates these into an editable draft and clears the fragment. It does not copy the underlying URL, filter values, record identifiers or page contents. Opening the form sends no report.

## Current project status

Edit `data/project-status.json` for a change in the public demo, parity reference or theme evidence. Update its revision and scope, run `python3 scripts/render-project-status.py --write`, and review the generated HTML. Run the same command without `--write` to catch stale pages. The snippets are committed static HTML, so current status remains visible without JavaScript. The manifest and generator are not public Worker assets. The same generator keeps the site-wide update ribbon in sync with the most recent page update. When you edit a page, update its own footer date and regenerate the ribbons. Do not change unrelated page or evidence dates.

Do not change a dated result to match the current reference. Keep newer activity snapshots separate when the available Git stores change. A partial day or unavailable count is not a full day or a zero.
