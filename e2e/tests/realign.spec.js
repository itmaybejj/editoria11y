// Typing in an editable region reflows the content after the caret. Result
// buttons there are absolutely positioned, so the realign the MutationObserver
// requests (incrementalAlign, on the next animation frame) must move them with
// their targets — without waiting for the slow incremental recheck (500ms+).
import { expect, test } from '@playwright/test';
import { gotoPainted } from './helpers.js';

// startObserver schedules one realign 1s after it attaches. Edit after it has
// fired so these tests only pass if the edit itself triggers the realign.
const SETTLE_MS = 1100;
// Well under slowIncremental's 500ms debounce, well over a few frames.
const REALIGN_MS = 250;
test.describe.configure({ timeout: 6_000 });

async function gotoSettled(page) {
  await gotoPainted(page, '/tests/editable-realign.htm');
  await page.waitForTimeout(SETTLE_MS);
}

/** Vertical gap between each visible result toggle and the element it flags. */
function buttonOffsets() {
  return [...document.querySelectorAll('ed11y-element-result')]
    .filter((host) => host.result?.element)
    .map((host) => {
      const toggle = host.shadowRoot.querySelector('button');
      const target = host.result.element.getBoundingClientRect();
      return Math.round(toggle.getBoundingClientRect().top - target.top);
    });
}

/** Replaces the typing target's text, as a characterData mutation. */
async function typeWords(page, count) {
  return page.evaluate((n) => {
    const link = document.querySelector('#editable-region a');
    const top = link.getBoundingClientRect().top;
    document.querySelector('#typing-target').firstChild.data =
      `Type here.${' more words'.repeat(n)}`;
    return Math.abs(link.getBoundingClientRect().top - top);
  }, count);
}

test('result buttons follow their targets while typing', async ({ page }) => {
  await gotoSettled(page);
  const before = await page.evaluate(buttonOffsets);
  expect(before.length, 'the fixture has results to align').toBeGreaterThan(0);

  const shift = await typeWords(page, 300);
  expect(shift, 'the edit moved the flagged content').toBeGreaterThan(50);
  await expect
    .poll(() => page.evaluate(buttonOffsets), { timeout: REALIGN_MS })
    .toEqual(before);
});

test('realign keeps working after the first edit', async ({ page }) => {
  await gotoSettled(page);
  const before = await page.evaluate(buttonOffsets);

  for (const words of [100, 300, 0]) {
    await typeWords(page, words);
    await expect
      .poll(() => page.evaluate(buttonOffsets), { timeout: REALIGN_MS })
      .toEqual(before);
  }
});

/** Animation frames requested during `ms` of otherwise idle time. */
async function framesDuring(page, ms = 500) {
  return page.evaluate(async (wait) => {
    let count = 0;
    const raf = window.requestAnimationFrame;
    window.requestAnimationFrame = (cb) => {
      count++;
      return raf.call(window, cb);
    };
    await new Promise((resolve) => setTimeout(resolve, wait));
    window.requestAnimationFrame = raf;
    return count;
  }, ms);
}

test.describe('Ed11y.realign()', () => {
  test('moves buttons after a layout change the library cannot see', async ({ page }) => {
    await gotoSettled(page);
    const before = await page.evaluate(buttonOffsets);
    // A style change is not a mutation the observer watches, nor a scroll or resize.
    await page.evaluate(() => {
      document.querySelector('main').style.marginTop = '200px';
    });
    await page.waitForTimeout(REALIGN_MS);
    expect(await page.evaluate(buttonOffsets), 'nothing realigned by itself').not.toEqual(before);

    await page.evaluate(() => Ed11y.realign());
    await expect
      .poll(() => page.evaluate(buttonOffsets), { timeout: REALIGN_MS })
      .toEqual(before);
  });

  test('settles after many calls', async ({ page }) => {
    await gotoSettled(page);
    await page.evaluate(() => {
      for (let i = 0; i < 20; i++) Ed11y.realign();
    });
    await page.waitForTimeout(100);
    expect(await framesDuring(page)).toBeLessThan(3);
  });

  test('does nothing while the panel is closed', async ({ page }) => {
    await gotoSettled(page);
    await page.evaluate(() => Ed11y.UI.panelToggle.click());
    await expect.poll(() => page.evaluate(() => Ed11y.UI.showPanel)).toBe(false);
    await page.evaluate(() => {
      for (let i = 0; i < 20; i++) Ed11y.realign();
    });
    await page.waitForTimeout(100);
    expect(await framesDuring(page)).toBeLessThan(3);
  });
});

// alignButtons must batch its layout reads ahead of its writes. A read between
// two writes forces a style recalculation for each alert, which froze pages with
// many alerts and expensive CSS for over a second per "Next" click.
for (const inline of [true, false]) {
  test.describe(`many alerts in one container, inlineAlerts: ${inline}`, () => {
    const url = `/tests/constrained-alerts.htm?inline=${inline}`;

    /** Realigns, and resolves once that frame and the next have been drawn. */
    const realign = (page) =>
      page.evaluate(async () => {
        Ed11y.realign();
        const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
        await frame();
        await frame();
      });

    test('realigning does not recalculate styles for each alert', async ({ page }) => {
      await gotoPainted(page, url);
      await page.waitForTimeout(SETTLE_MS);
      const alerts = await page.evaluate(() => {
        // Guard the setup: another mode would pass without testing this one.
        return { inline: Ed11y.UI.inlineAlerts, count: Ed11y.UI.jumpList.length };
      });
      expect(alerts.inline).toBe(inline);
      expect(alerts.count).toBeGreaterThanOrEqual(40);

      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Performance.enable');
      const recalcs = async () => {
        const { metrics } = await cdp.send('Performance.getMetrics');
        return metrics.find((metric) => metric.name === 'RecalcStyleCount').value;
      };
      // Move every alert: writing an unchanged position invalidates nothing.
      await page.evaluate(() => {
        document.querySelector('#constrain').style.marginTop = '50px';
      });
      const before = await recalcs();
      await realign(page);
      // A handful per pass, whatever the number of alerts.
      expect((await recalcs()) - before).toBeLessThan(alerts.count / 2);
    });

    test('alerts stay inside the container after it moves', async ({ page }) => {
      await gotoPainted(page, url);
      await page.waitForTimeout(SETTLE_MS);
      for (const margin of [100, 300, 0]) {
        await page.evaluate((px) => {
          document.querySelector('#constrain').style.marginLeft = `${px}px`;
        }, margin);
        await realign(page);
        const { left, right, toggles } = await page.evaluate(() => {
          const box = document.querySelector('#constrain').getBoundingClientRect();
          return {
            left: box.left,
            right: box.right,
            toggles: Ed11y.UI.jumpList.map((host) => {
              const rect = host.shadowRoot.querySelector('.toggle').getBoundingClientRect();
              return { left: rect.left, right: rect.right };
            }),
          };
        });
        expect(left).toBe(margin);
        expect(Math.min(...toggles.map((toggle) => toggle.left))).toBeGreaterThanOrEqual(left);
        expect(Math.max(...toggles.map((toggle) => toggle.right))).toBeLessThanOrEqual(right);
      }
    });
  });
}

test('no animation-frame loop keeps running once aligned', async ({ page }) => {
  await gotoSettled(page);
  await typeWords(page, 100);
  // Let the realign and the slow incremental recheck finish.
  await page.waitForTimeout(1500);
  const frames = await page.evaluate(async () => {
    let count = 0;
    const raf = window.requestAnimationFrame;
    window.requestAnimationFrame = (cb) => {
      count++;
      return raf.call(window, cb);
    };
    await new Promise((resolve) => setTimeout(resolve, 500));
    window.requestAnimationFrame = raf;
    return count;
  });
  // An idle page requests no frames; a retry loop requests ~30 in 500ms.
  expect(frames).toBeLessThan(3);
});
