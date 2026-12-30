# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What is Editoria11y

Editoria11y is an inline accessibility "spellcheck" tool for web pages and rich text editors. It runs automatically on page load and gives content authors immediate, actionable feedback about accessibility issues they can fix — without requiring developer intervention. It is a fork/extension of the Sa11y library and is distributed as a standalone JS library, and as Drupal and WordPress plugins.

## Commands

```bash
npm run build        # Full build: lint, clean dist, build CSS + JS
npm run build:css    # Build CSS only (lightningcss)
npm run build:js     # Build JS only (Vite, UMD + ESM, minified + unminified)
npm run lint         # Lint src/ with Biome
npm run lint:fix     # Auto-fix lint issues
npm run dev          # Start Vite dev server at localhost:8080, opens /tests/all_tests.htm
npm run watch        # Watch src/ and rebuild on changes
npm test             # Run Playwright browser tests in Docker (works in the agent sandbox)
npm run test:host    # Same tests on the host's Playwright browsers
```

### Running tests

Browser tests use Playwright and live in `e2e/tests/`. `npm test` runs them in the official Playwright Docker image matching the installed `@playwright/test` version. Filter by title with `npm test -- --grep "<title>"`, or by file with `npm test -- links`. Output lands in `e2e/test-results/` (each failure has an `error-context.md` with the error and a page snapshot) and `e2e/report/` (both git-ignored).

**Agents: always use `npm test`.** The macOS sandbox blocks browsers from starting at all (Chromium's mach-port check-in is denied) and blocks binding local ports, so `npm run test:host` and `npm run dev` cannot run inside it. Docker works because the container runs outside the sandbox. The container has no network, so tests must not depend on the internet. Test pages load `dist/`, so run `npm run build` (or `npm run build:js`) before testing source changes.

For manual checks, run the dev server (`npm run dev`) and open test pages. The main pages are `tests/all_tests.htm` and `tests/unit_tests.htm`.

## Architecture

### Two-library structure

The codebase contains two layers:

1. **Sa11y foundation** (`src/sa11y-js/`) — the upstream accessibility-checking engine. Rulesets live in `src/sa11y-js/rulesets/`. Utilities for DOM traversal, contrast checking (APCA), and accessible name computation are here.

2. **Editoria11y layer** (`src/js/`) — wraps Sa11y with a CMS-author-focused UI, configuration system, and web components.

### Core flow

`src/js/ed11y.js` → `core/initialize.js` (setup, options, CSS injection) → `core/run.js` (orchestrates checks, collects results) → `core/visualize.js` (renders issues on page) → web components in `src/js/elements/` (panel, result buttons, tooltips).

### UI: Web Components

All UI is implemented as custom elements (`ed11y-element-panel`, `ed11y-element-result`, `ed11y-element-tip`, `ed11y-element-alt`) using Shadow DOM for encapsulation. CSS is bundled into the JS at build time via a custom Vite plugin in `scripts/build.js`.

### State

`src/js/core/ui.js` is the central state object shared across all modules. `src/sa11y-js/core/state.js` holds Sa11y's internal state.

### Configuration

`src/js/utils/defaults.js` defines 100+ configurable properties. Options are merged at initialization time and control which checks run, which elements are ignored, theme, language, and editor integration.

### Internationalization

Language files in `src/lang/` (18+ languages). Each exports a translation object. Built into separate JS files in `dist/js/lang/` for on-demand loading by CMS plugins.

### Build output

`dist/js/` contains UMD and ESM bundles (minified and unminified). `dist/css/` contains the standalone stylesheet. Language files are built separately. The `dist/` folder is committed.

### Tests

`tests/all_tests.htm` — one positive for each test
`tests/unit_tests.htm` — primary test page (false negatives + false positives)
`e2e/tests/checks.spec.js` — every `.positive` on `all_tests.htm` gets a result, no `.negative` does
`e2e/tests/links.spec.js` — link checker results (`tests/links.htm`)
`e2e/tests/related-links.spec.js` — alerts about several elements (links with one name, duplicate IDs): list of URLs or text, outlines, "Highlight next" (`tests/related_links.htm`; across iframes, `tests/related_frames.htm`)
`e2e/tests/shadow-roots.spec.js` — which shadow hosts are marked, styled and checked, listed or auto-detected (`tests/shadow_roots.htm`)
`e2e/tests/styles.spec.js` — shared stylesheet adoption and `<link>` fallback
`e2e/tests/languages.spec.js` — every `dist/js/lang/` bundle gives each result on `all_tests.htm` a translated title and no unfilled `%(placeholder)`
`e2e/tests/performance.spec.js` — benchmark on `tests/performance.htm` (synthetic page, headless, timings from `UI.runTimings`). Reports medians against `e2e/performance-baselines/<platform>-<browser>.json`; never fails on timing, warns at 2x. Runs in the `perf` project after the others; alone with `npm run test:perf` (`--verbose` for every phase), re-record with `PERF_BASELINE=update npm run test:perf`
`e2e/tests/helpers.js` — wait for Editoria11y paints (`ed11yResultsPainted`) instead of fixed pauses; click panel buttons
`e2e/server.js` — static server for e2e. Serves the repo root; a `.css` request without `Accept: text/css` gets a JS module (as Vite does), and `?serve-as=<type>` overrides the Content-Type
`e2e/playwright.config.js` — Playwright configuration; `scripts/test-docker.js` — Docker runner
`tests/custom_css.htm`, `tests/custom-css/` — custom `cssUrls` fixture page and sheets

### ACT Rule Conformance

`conformance/` contains a W3C ACT Rules conformance test suite. It uses Playwright to inject ed11y in headless mode into standardized test case HTML pages and compare results against expected outcomes. The rule mapping in `conformance/mapping/act-rule-mapping.js` maps ACT rule IDs to ed11y check keys. Test cases and rule metadata are sourced from a shallow clone of the `w3c/wcag-act-rules` Git repo (cached in `conformance/.cache/repo/`). See DEVELOPMENT.md for full docs, or use `/map-act-rule` and `/conformance` commands.

```bash
npm run conformance:download    # Clone/update w3c/wcag-act-rules repo into .cache/
npm run conformance:list        # List all ACT rules with mapping status
npm run conformance:discover    # Run ed11y against ALL test cases to find mapping candidates
npm run conformance:test        # Run conformance tests via Playwright
npm run conformance:report      # Generate EARL + HTML reports
npm run conformance:dev-report  # Generate dev report with all rules + review links
npm run conformance             # Download + test + report (full pipeline)
```

The test case server (`node conformance/scripts/serve-testcases.js`) supports a `?review` parameter that injects ed11y into test case pages for manual review. The dev report links to these review URLs. Workflow: edit code, `npm run build`, refresh.
