---
name: e2e
description: Run the Aya website's end-to-end checks in a headless browser with Playwright. Use when asked to run, test, check or verify the site, or before opening or merging a pull request.
---

# Run the end-to-end checks

1. If `node_modules` is missing, run `npm install`.
2. If Playwright reports a missing browser, run `npx playwright install chromium`.
3. Run `npm run test:e2e`.

The command builds the site, serves the production build on port 4173 with `vite preview`, and runs `e2e/site.spec.ts` in two projects: `desktop` (Desktop Chrome) and `mobile` (Pixel 7). The mobile burger-menu test is skipped in the desktop project by design.

If a test fails, read the error and the screenshot path in the output. Open the trace with `npx playwright show-trace <path to trace.zip>` from `test-results/`.

When the site changes (new section, new link, new contact detail), add or update a test in `e2e/site.spec.ts` in the same change.
