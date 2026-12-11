// Every element marked .positive on a test page must get a result button,
// and every element marked .negative must not.
import { expect, test } from '@playwright/test';
import { gotoPainted } from './helpers.js';

/** Elements that break their .positive / .negative expectation. */
function findMismatches() {
  // Light-DOM descendants only: results are drawn next to the flagged
  // element, and nested shadow content is checked by its own markers.
  const describe = (el) =>
    (el.textContent.trim().replace(/\s+/g, ' ') || el.outerHTML).slice(0, 160);
  return {
    falseNegatives: [...document.querySelectorAll('.positive')]
      .filter((el) => !el.querySelector('ed11y-element-result'))
      .map(describe),
    falsePositives: [...document.querySelectorAll('.negative')]
      .filter((el) => el.querySelector('ed11y-element-result'))
      .map(describe),
    positives: document.querySelectorAll('.positive').length,
    negatives: document.querySelectorAll('.negative').length,
  };
}

for (const file of ['all_tests.htm']) {
  test.describe(`Checks on ${file}`, () => {
    test('flags every positive and no negative', async ({ page }) => {
      await gotoPainted(page, `/tests/${file}`);
      const value = await page.evaluate(findMismatches);
      expect(value.positives, 'the page has positive cases').toBeGreaterThan(0);
      expect(value.falseNegatives, 'POSITIVE elements without a result').toEqual([]);
      expect(value.falsePositives, 'NEGATIVE elements with a result').toEqual([]);
    });
  });
}

// all_tests.htm runs split configuration in dev mode (showDev) with
// QA_IN_PAGE_LINK as a developer check, so its tips say so; content alerts
// get no label.
test.describe('Split configuration labels', () => {
  /** Opens the tip of the first result for `testKey` and returns its label. */
  async function tipLabel(page, testKey) {
    return page.evaluate(async (key) => {
      const index = Ed11y.State.results.findIndex((r) => r.test === key);
      document
        .querySelector(`ed11y-element-result[data-ed11y-result="${index}"]`)
        .shadowRoot.querySelector('.toggle')
        .click();
      const tip = await new Promise((resolve) => {
        const poll = () => {
          const open = document.querySelector('ed11y-element-tip[data-ed11y-open="true"]');
          open ? resolve(open) : requestAnimationFrame(poll);
        };
        poll();
      });
      const prefix = tip.shadowRoot.querySelector(
        '.count > span:not(.count-text):not(.count-number)',
      );
      return prefix ? prefix.textContent : null;
    }, testKey);
  }

  test('developer checks are labelled in dev mode', async ({ page }) => {
    await gotoPainted(page, '/tests/all_tests.htm');
    expect(await tipLabel(page, 'QA_IN_PAGE_LINK')).toBe('Developer issue');
  });

  test('content checks get no label in dev mode', async ({ page }) => {
    await gotoPainted(page, '/tests/all_tests.htm');
    expect(await tipLabel(page, 'HREF_UNALIASED')).toBeNull();
  });
});
