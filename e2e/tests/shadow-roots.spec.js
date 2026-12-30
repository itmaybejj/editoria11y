// Shadow hosts are marked, so that checks look inside them, and their roots are styled, so that
// alerts drawn there look right. Both must hold however the hosts are found.
import { expect, test } from '@playwright/test';
import { gotoPainted, repaintAfter } from './helpers.js';

const PAGE = '/tests/shadow_roots.htm';

/** Whether each shadow host on the page, nested ones included, is marked and styled. */
function inspectHosts() {
  const hosts = {};
  const search = (tree) => {
    tree.querySelectorAll('*').forEach((el) => {
      if (!el.shadowRoot || el.localName.startsWith('ed11y-')) return;
      hosts[el.localName] = {
        marked: el.hasAttribute('data-sa11y-has-shadow-root'),
        styled: el.shadowRoot.adoptedStyleSheets.length > 0,
      };
      search(el.shadowRoot);
    });
  };
  search(document.body);
  return hosts;
}

/** The class or text of each element with a result for a test. */
const flagged = (page, name) =>
  page.evaluate(
    (test) =>
      Ed11y.State.results
        .filter((r) => r.test === test)
        .map((r) => r.element.className || r.element.textContent)
        .sort(),
    name,
  );

const found = { marked: true, styled: true };
const skipped = { marked: false, styled: false };

test('a listed host with no shadow root is reported once', async ({ page }) => {
  const warnings = [];
  page.on('console', (message) => {
    if (message.text().includes('has no shadowRoot')) warnings.push(message.text());
  });
  await gotoPainted(page, PAGE);
  await repaintAfter(page, () =>
    page.evaluate(() => {
      Ed11y.UI.forceFullCheck = true;
      Ed11y.refresh();
    }),
  );
  expect(warnings).toEqual([expect.stringContaining('EMPTY-HOST')]);
});

for (const { option, url, outside, headings } of [
  {
    option: 'shadowComponents',
    url: PAGE,
    // Headings are checked outside the roots too, so listed hosts are needed there.
    outside: found,
    headings: ['outer-heading', 'outside-heading', 'slotted-heading'],
  },
  {
    option: 'autoDetectShadowComponents',
    url: `${PAGE}?auto-detect`,
    outside: skipped,
    headings: ['outer-heading', 'slotted-heading'],
  },
]) {
  test.describe(`Shadow roots (${option})`, () => {
    test.beforeEach(async ({ page }) => {
      await gotoPainted(page, url);
    });

    test('hosts are marked and styled', async ({ page }) => {
      expect(await page.evaluate(inspectHosts)).toEqual({
        'outside-host': outside,
        'outer-host': found,
        'inner-host': found,
        'ignored-host': skipped,
        section: found,
        'slotted-host': found,
      });
    });

    test('content in hosts is checked', async ({ page }) => {
      expect(await flagged(page, 'HEADING_EMPTY')).toEqual(headings);
    });

    test('hosts in ignored containers are not checked for duplicate IDs', async ({ page }) => {
      expect(await flagged(page, 'DUPLICATE_ID')).toEqual([]);
    });
  });
}
