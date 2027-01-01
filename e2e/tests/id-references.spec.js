// References to IDs (same-page links, aria-labelledby, duplicate IDs) from
// content in an iframe, as in the WordPress block editor and TinyMCE. They
// resolve in the content's own document, never in the page around it. See
// tests/id_frames.htm.
import { expect, test } from '@playwright/test';
import { gotoPainted } from './helpers.js';

const PAGE = '/tests/id_frames.htm';

/** The class of every element flagged by one test, in page order. */
const flagged = (page, key) =>
  page.evaluate(
    (test) => Ed11y.State.results.filter((r) => r.test === test).map((r) => r.element.className),
    key,
  );

test.describe('IDs referenced inside an iframe', () => {
  test('same-page links find targets in their own document only', async ({ page }) => {
    await gotoPainted(page, PAGE);
    expect((await flagged(page, 'QA_IN_PAGE_LINK')).sort()).toEqual([
      'from-second',
      'to-nothing',
      'to-outer-id',
      'to-outer-name',
      'to-second',
    ]);
  });

  test('inPageTargetExists is asked only about targets not on the page', async ({ page }) => {
    await gotoPainted(page, PAGE);
    const queries = await page.evaluate(() => window.hostQueries);
    const askedBy = new Set(queries.map(([, link]) => link));
    for (const found of ['to-id', 'to-encoded', 'to-malformed', 'to-name', 'to-controlled']) {
      expect(askedBy.has(found), found).toBe(false);
    }
    // The raw fragment, then the decoded one, which the host knows.
    expect(queries.filter(([, link]) => link === 'to-host').map(([id]) => id)).toEqual([
      'host-%C3%A9',
      'host-é',
    ]);
  });

  test('inPageTargetExists also answers for links that look like buttons', async ({ page }) => {
    await gotoPainted(page, PAGE);
    expect(await flagged(page, 'LINK_MAYBE_BUTTON')).toEqual([]);
  });

  test('targets the host does not know are flagged', async ({ page }) => {
    await page.addInitScript(() => {
      // The page assigns its own list; keep it empty.
      Object.defineProperty(window, 'hostIds', { get: () => [], set: () => {} });
    });
    await gotoPainted(page, PAGE);
    expect(await flagged(page, 'QA_IN_PAGE_LINK')).toContain('to-host');
    expect(await flagged(page, 'LINK_MAYBE_BUTTON')).toEqual(['to-menu']);
  });

  test('aria-labelledby finds labels in its own document only', async ({ page }) => {
    await gotoPainted(page, PAGE);
    const names = await page.evaluate(() => {
      const frame = document.getElementById('first').contentDocument;
      return ['labelled', 'unlabelled'].map((name) =>
        Ed11y.computeAccessibleName(frame.querySelector(`.${name}`)).trim(),
      );
    });
    expect(names).toEqual(['Frame label', '']);
    expect(await flagged(page, 'BTN_EMPTY_LABELLEDBY')).toEqual(['unlabelled']);
  });

  test('aria-labelledby in a shadow root finds labels in that root', async ({ page }) => {
    await gotoPainted(page, PAGE);
    const names = await page.evaluate(() => {
      const root = document.createElement('div').attachShadow({ mode: 'open' });
      document.body.append(root.host);
      root.innerHTML =
        '<span id="label">Shadow label</span><b class="in" aria-labelledby="label"></b><b class="out" aria-labelledby="outer-label"></b>';
      // An element that is not in any page has no tree to search.
      const detached = document.createElement('b');
      detached.setAttribute('aria-labelledby', 'outer-label');
      return [root.querySelector('.in'), root.querySelector('.out'), detached].map((el) =>
        Ed11y.computeAccessibleName(el).trim(),
      );
    });
    expect(names).toEqual(['Shadow label', '', 'Admin label']);
  });

  // Including shadow roots in the content, whichever option finds them. The IDs that only a link
  // to the admin page refers to are not flagged.
  for (const [option, url] of [
    ['shadowComponents', PAGE],
    ['autoDetectShadowComponents', `${PAGE}?auto-detect`],
  ]) {
    test(`duplicate IDs are looked for in the content, not the page around it (${option})`, async ({
      page,
    }) => {
      await gotoPainted(page, url);
      const found = await page.evaluate(() =>
        Ed11y.State.results
          .filter((r) => r.test === 'DUPLICATE_ID')
          .map((r) => r.element.textContent),
      );
      expect(found.sort()).toEqual(['Shadow twin two', 'Twin two']);
    });
  }
});
