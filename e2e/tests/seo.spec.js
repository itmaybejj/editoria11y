// Results whose test key is listed in the `seoChecks` option are drawn with
// the SEO icon instead of the warning/error glyph. The default list is
// ['HREF_UNALIASED']; a page can replace it.
import { expect, test } from '@playwright/test';
import { clickPanel, gotoPainted, repaintAfter } from './helpers.js';

const OPEN_TIP = 'ed11y-element-tip[data-ed11y-open="true"]';

/**
 * Describes the result toggles drawn inside the paragraphs that contain links
 * whose href matches `hrefSelector`.
 */
function describeToggles(hrefSelector) {
  return [...document.querySelectorAll(`p:has(> a${hrefSelector}) ed11y-element-result`)].map(
    (result) => {
      const toggle = result.shadowRoot.querySelector('.toggle');
      return {
        test: Ed11y.State.results[Number(result.dataset.ed11yResult)]?.test ?? null,
        seo: toggle.classList.contains('ed11y-seo'),
        icon: !!toggle.querySelector('svg'),
        dismissed: toggle.classList.contains('dismissed'),
        label: toggle.getAttribute('aria-label'),
      };
    },
  );
}

test.describe('SEO result icons', () => {
  test('HREF_UNALIASED is drawn with the SEO icon by default', async ({ page }) => {
    await gotoPainted(page, '/tests/all_tests.htm');
    expect(await page.evaluate(() => Ed11y.State.option.seoChecks)).toEqual(['HREF_UNALIASED']);

    const unaliased = await page.evaluate(describeToggles, '[href^="/node/123"]');
    expect(unaliased.length, 'both system-path links are flagged').toBe(2);
    for (const toggle of unaliased) {
      expect(toggle.test).toBe('HREF_UNALIASED');
      expect(toggle.seo, 'toggle carries the SEO class').toBe(true);
      expect(toggle.icon, 'toggle shows the SEO icon').toBe(true);
      // buildJumpList() prefixes the severity label with the alert number.
      expect(toggle.label, 'toggle keeps its warning label').toMatch(/^Alert \d+, Manual check$/);
    }

    const other = await page.evaluate(describeToggles, '[href="https://tugboatqa.com"]');
    expect(other.length, 'QA_BAD_LINK is flagged').toBeGreaterThan(0);
    for (const toggle of other) {
      expect(toggle.seo, 'checks not listed keep the plain glyph').toBe(false);
      expect(toggle.icon).toBe(false);
    }
  });

  test('the seoChecks option replaces the default list', async ({ page }) => {
    await gotoPainted(page, '/tests/all_tests.htm?seoChecks=QA_BAD_LINK');

    const listed = await page.evaluate(describeToggles, '[href="https://tugboatqa.com"]');
    expect(listed.length).toBeGreaterThan(0);
    for (const toggle of listed) {
      expect(toggle.seo, 'listed check gets the SEO icon').toBe(true);
      expect(toggle.icon).toBe(true);
    }

    const unlisted = await page.evaluate(describeToggles, '[href^="/node/123"]');
    expect(unlisted.length).toBe(2);
    for (const toggle of unlisted) {
      expect(toggle.seo, 'HREF_UNALIASED is no longer listed').toBe(false);
      expect(toggle.icon).toBe(false);
    }
  });

  test('a dismissed SEO result shows the dismissed glyph', async ({ page }) => {
    await gotoPainted(page, '/tests/all_tests.htm');
    const target = '[href="/node/123"]';
    await page.evaluate((sel) => {
      document
        .querySelector(`p:has(> a${sel}) ed11y-element-result`)
        .shadowRoot.querySelector('.toggle')
        .click();
    }, target);
    await page.waitForSelector(OPEN_TIP, { state: 'attached' });
    await repaintAfter(page, () =>
      page.evaluate((tipSel) => {
        document.querySelector(tipSel).shadowRoot.querySelector('.dismiss.ignore').click();
      }, OPEN_TIP),
    );
    expect(await page.evaluate(describeToggles, target), 'hidden until asked for').toEqual([]);

    await repaintAfter(page, () => clickPanel(page, '#ed11y-show-hidden'));
    const [toggle] = await page.evaluate(describeToggles, target);
    expect(toggle.test).toBe('HREF_UNALIASED');
    expect(toggle.seo, 'a dismissed result drops the SEO icon').toBe(false);
    expect(toggle.dismissed, 'it is drawn as dismissed').toBe(true);
    expect(toggle.icon, 'with the dismissed glyph').toBe(true);
  });
});
