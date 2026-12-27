// Alerts about several links at once (LINK_IDENTICAL_NAME): which links are
// flagged, and the tip's list of destinations, outlines and "Highlight next"
// button. See tests/related_links.htm.
import { expect, test } from '@playwright/test';
import { gotoPainted } from './helpers.js';

const PAGE = '/tests/related_links.htm';
const OPEN_TIP = 'ed11y-element-tip[data-ed11y-open="true"]';
const PRESENT = { state: 'attached' };
// Longer than an opening tip takes to draw its highlight again and to move
// focus to its close button.
const TIP_SETTLED = 600;

/** Classes of the containers whose link is flagged, in page order. */
const flagged = (page) =>
  page.evaluate(() =>
    Ed11y.State.results
      .filter((result) => result.test === 'LINK_IDENTICAL_NAME')
      .map((result) => result.element)
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
      .map((el) => el.closest('[class]:not(a)').className),
  );

async function openTip(page, containerClass) {
  await page.evaluate((cls) => {
    const result = Ed11y.State.results.find(
      (r) => r.test === 'LINK_IDENTICAL_NAME' && r.element.closest(`.${cls}`),
    );
    result.toggle.shadowRoot.querySelector('.toggle').click();
  }, containerClass);
  await page.waitForSelector(OPEN_TIP, PRESENT);
  await page.waitForTimeout(TIP_SETTLED);
}

const closeTip = async (page) => {
  await page.locator(`${OPEN_TIP} .ed11y-tip-close`).click();
  await page.waitForSelector(OPEN_TIP, { state: 'detached' });
};

/** The tip's group section, and which links on the page are outlined. */
const readGroup = (page) =>
  page.evaluate((sel) => {
    const tip = document.querySelector(sel).shadowRoot;
    const outlined = (cls) =>
      [...document.querySelectorAll(`main .${cls}`)].map((el) => el.closest('[class]:not(a)').className);
    return {
      urls: [...tip.querySelectorAll('.ed11y-related-urls li')].map((li) => li.textContent.trim()),
      hrefs: [...tip.querySelectorAll('.ed11y-related-urls a')].map((a) => a.getAttribute('href')),
      current: tip.querySelector('.ed11y-related-urls [aria-current="true"]')?.textContent.trim(),
      count: tip.querySelector('.ed11y-related-count')?.textContent.trim(),
      strong: outlined('ed11y-ring-yellow'),
      dashed: outlined('ed11y-ring-related'),
    };
  }, OPEN_TIP);

const next = (page) => page.locator(`${OPEN_TIP} .ed11y-related-next`).click();

// Most tests wait for the tip to settle.
test.describe.configure({ timeout: 6_000 });

test.describe('Links with the same text', () => {
  test('flags the first link to each further destination', async ({ page }) => {
    await gotoPainted(page, PAGE);
    expect(await flagged(page)).toEqual([
      'survey',
      'report-again',
      'contact-mail',
      'closed',
      'unseen',
      'other-page',
      'route',
    ]);
  });

  test('ignores bookmarks on the same page', async ({ page }) => {
    await gotoPainted(page, PAGE);
    const found = await flagged(page);
    for (const cls of ['note-up', 'section-two', 'full-url', 'bookmark-and-page']) {
      expect(found, cls).not.toContain(cls);
    }
  });

  test('lists each address once, without protocol or trailing slash, the flagged one first', async ({ page }) => {
    await gotoPainted(page, PAGE);
    await openTip(page, 'survey');
    const group = await readGroup(page);
    // Page order, starting at the flagged link and wrapping around.
    expect(group.urls).toEqual([
      'www.example.com/survey',
      'example.com/survey',
      expect.stringMatching(/^127\.0\.0\.1:\d+\/zh-hant\/node\/1$/),
    ]);
    expect(group.hrefs[0], 'the link keeps its real address').toBe('https://www.example.com/survey/');
    expect(group.current).toBe('www.example.com/survey');
  });

  test('puts the list after the link text and the advice', async ({ page }) => {
    await gotoPainted(page, PAGE);
    await openTip(page, 'survey');
    const order = await page.evaluate((sel) => {
      const message = document.querySelector(sel).shadowRoot.querySelector('.message');
      const text = message.textContent;
      return ['Shared link text:', 'To fix', 'URLs:'].map((part) => text.indexOf(part));
    }, OPEN_TIP);
    expect(order[0]).toBeGreaterThan(-1);
    expect(order[1]).toBeGreaterThan(order[0]);
    expect(order[2]).toBeGreaterThan(order[1]);
  });

  test('only offers web addresses as links', async ({ page }) => {
    await gotoPainted(page, PAGE);
    await openTip(page, 'contact-mail');
    const group = await readGroup(page);
    expect(group.urls).toEqual(['mailto:office@example.com', 'example.com/contact']);
    expect(group.hrefs).toEqual(['https://example.com/contact']);
  });

  test('outlines the group and clears it when the tip closes', async ({ page }) => {
    await gotoPainted(page, PAGE);
    await openTip(page, 'survey');
    let group = await readGroup(page);
    expect(group.strong).toEqual(['survey']);
    expect(group.dashed).toEqual(['switcher', 'survey-again']);
    await closeTip(page);
    const left = await page.evaluate(
      () => document.querySelectorAll('.ed11y-ring-yellow, .ed11y-ring-related').length,
    );
    expect(left).toBe(0);
    await openTip(page, 'report-again');
    group = await readGroup(page);
    expect(group.dashed, 'no outlines are left from the other group').toEqual(['report']);
  });

  test('steps through the group and wraps around', async ({ page }) => {
    await gotoPainted(page, PAGE);
    await openTip(page, 'survey');
    expect((await readGroup(page)).count).toBe('1 / 3');

    const steps = [];
    for (let i = 0; i < 3; i++) {
      await next(page);
      const { strong, count, current } = await readGroup(page);
      steps.push([strong.join(), count, current.replace(/^127\.0\.0\.1:\d+/, '')]);
    }
    expect(steps).toEqual([
      ['survey-again', '2 / 3', 'example.com/survey'],
      ['switcher', '3 / 3', '/zh-hant/node/1'],
      ['survey', '1 / 3', 'www.example.com/survey'],
    ]);
  });

  test('brings each link into view with the tip beside it, keeping focus', async ({ page }) => {
    await gotoPainted(page, PAGE);
    await openTip(page, 'survey');
    await page.locator(`${OPEN_TIP} .ed11y-related-next`).focus();
    for (const cls of ['survey-again', 'switcher']) {
      await page.keyboard.press('Enter');
      await expect(page.locator(`.${cls} a`)).toBeInViewport({ ratio: 1 });
      await expect(page.locator(`${OPEN_TIP} .tip`)).toBeInViewport({ ratio: 0.99 });
      const layout = await page.evaluate(
        ([sel, c]) => {
          const shadow = document.querySelector(sel).shadowRoot;
          const tip = shadow.querySelector('.tip').getBoundingClientRect();
          const link = document.querySelector(`.${c} a`).getBoundingClientRect();
          return {
            covered: tip.top < link.bottom && tip.bottom > link.top && tip.left < link.right && tip.right > link.left,
            focused: shadow.activeElement?.className ?? '',
          };
        },
        [OPEN_TIP, cls],
      );
      expect(layout.covered, `the tip covers .${cls}`).toBe(false);
      expect(layout.focused).toContain('ed11y-related-next');
    }
  });

  test('opens a closed details, and says so when a link cannot be shown', async ({ page }) => {
    await gotoPainted(page, PAGE);
    await openTip(page, 'closed');
    await page.evaluate(() => {
      document.querySelector('details.closed').open = false;
    });
    const alertText = () => page.locator(`${OPEN_TIP} .invisible-alert`).textContent();
    await next(page);
    expect(await alertText(), 'the unseen link').not.toBe('');
    await next(page);
    expect(await alertText(), 'the visible link').toBe('');
    await next(page);
    expect(await page.evaluate(() => document.querySelector('details.closed').open)).toBe(true);
    expect(await alertText(), 'the revealed link').toBe('');
  });

  test('leaves alerts about one element as they were', async ({ page }) => {
    await gotoPainted(page, '/tests/links.htm');
    await page.evaluate(() => {
      document.querySelector('.broken ed11y-element-result').shadowRoot.querySelector('.toggle').click();
    });
    await page.waitForSelector(OPEN_TIP, PRESENT);
    await expect(page.locator(`${OPEN_TIP} .ed11y-related`)).toHaveCount(0);
  });

  test('gives any result with relatedElements the outlines and button', async ({ page }) => {
    await gotoPainted(page, PAGE);
    await page.evaluate(() => {
      const result = Ed11y.State.results.find((r) => r.element.closest('.report-again'));
      result.relatedElements = [document.querySelector('h1'), result.element];
    });
    await openTip(page, 'report-again');
    const group = await readGroup(page);
    expect(group.urls, 'no URL list unless all are links').toEqual([]);
    expect(group.count).toBe('1 / 2');
  });
});

test.describe('In editable content', () => {
  /** Boxes of the drawn outlines, matched to the links they surround. */
  const overlays = (page) =>
    page.evaluate(() => {
      const links = [...document.querySelectorAll('main a')];
      return [...document.querySelectorAll('ed11y-element-highlight')]
        .filter((el) => el.style.opacity !== '0')
        .map((el) => {
          const box = el.getBoundingClientRect();
          const link = links.find((a) => {
            const rect = a.getBoundingClientRect();
            return Math.abs(rect.top - 3 - box.top) < 2 && Math.abs(rect.left - 3 - box.left) < 2;
          });
          return `${link?.closest('p').className ?? 'nothing'}${el.classList.contains('ed11y-related-mark') ? ' (related)' : ''}`;
        })
        .sort();
    });

  test('draws outlines over the content without changing it', async ({ page }) => {
    await gotoPainted(page, `${PAGE}?editable`);
    const before = await page.evaluate(() => document.querySelector('main').innerHTML);
    await openTip(page, 'survey');
    expect(await overlays(page)).toEqual(['survey', 'survey-again (related)', 'switcher (related)']);

    await next(page);
    await expect
      .poll(() => overlays(page))
      .toEqual(['survey (related)', 'survey-again', 'switcher (related)']);
    expect(await page.evaluate(() => document.querySelector('main').innerHTML)).toBe(before);

    await closeTip(page);
    expect(await overlays(page)).toEqual([]);
  });
});
