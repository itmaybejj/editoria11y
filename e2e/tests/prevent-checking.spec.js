// Pages where preventCheckingIfPresent starts to match after Editoria11y has:
// no check may run while it does, however much the page changes, and checking
// must resume when it no longer does.
import { expect, test } from '@playwright/test';
import { gotoPainted } from './helpers.js';

const PAGE = '/tests/editable-realign.htm';
test.describe.configure({ timeout: 10_000 });

/** Adds a "click here" link, without an interaction unless asked for one. */
async function addIssue(page, id, interact = false) {
  await page.evaluate(
    ([linkId, key]) => {
      if (key) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
      const p = document.createElement('p');
      p.innerHTML = `<a id="${linkId}" href="#somewhere">click here</a>`;
      document.querySelector('#editable-region').append(p);
    },
    [id, interact],
  );
}

const isFlagged = (page, id) =>
  page.evaluate(
    (linkId) =>
      [...document.querySelectorAll('ed11y-element-result')].some(
        (host) => host.result?.element?.id === linkId,
      ),
    id,
  );

/** Blocks checking, and asks for a check as a host CMS would. */
async function block(page) {
  await page.evaluate(() => {
    window.__ed11yBuilt = 0;
    // Set at the start of the element search, which every check begins with.
    let ignoreAll = Ed11y.UI.ignoreAll;
    Object.defineProperty(Ed11y.UI, 'ignoreAll', {
      configurable: true,
      get: () => ignoreAll,
      set: (value) => {
        window.__ed11yBuilt++;
        ignoreAll = value;
      },
    });
    Ed11y.State.option.preventCheckingIfPresent = '#blocker';
    document.body.insertAdjacentHTML('beforeend', '<div id="blocker"></div>');
    Ed11y.UI.forceFullCheck = true;
    Ed11y.refresh();
  });
  await expect.poll(() => page.evaluate(() => Ed11y.UI.disabled)).toBe(true);
}

test('nothing is checked while the page is blocked', async ({ page }) => {
  const warnings = [];
  page.on('console', (message) => {
    if (message.text().includes('preventCheckingIfPresent')) warnings.push(message.text());
  });
  await gotoPainted(page, PAGE);
  await block(page);

  for (const id of ['one', 'two', 'three']) {
    await addIssue(page, id, id === 'three');
    await page.waitForTimeout(600);
  }
  expect(await page.evaluate(() => window.__ed11yBuilt)).toBe(0);
  expect(await page.evaluate(() => Ed11y.UI.running)).toBe(false);
  expect(await page.locator('ed11y-element-result').count()).toBe(0);
  expect(warnings, 'one warning, not one per change').toHaveLength(1);
});

test('checking resumes with the next change once the page is not blocked', async ({ page }) => {
  await gotoPainted(page, PAGE);
  await block(page);
  await page.evaluate(() => document.querySelector('#blocker').remove());
  await addIssue(page, 'after');
  await expect.poll(() => isFlagged(page, 'after')).toBe(true);
  expect(await page.evaluate(() => Ed11y.UI.disabled)).toBe(false);
});
