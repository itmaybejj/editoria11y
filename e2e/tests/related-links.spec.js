// Alerts about several elements at once (LINK_IDENTICAL_NAME, DUPLICATE_ID):
// which are flagged, and the tip's list of destinations, outlines and
// "Highlight next" button. See tests/related_links.htm.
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
      urls: [...tip.querySelectorAll('.ed11y-related-list li')].map((li) => li.textContent.trim()),
      hrefs: [...tip.querySelectorAll('.ed11y-related-list a')].map((a) => a.getAttribute('href')),
      current: tip.querySelector('.ed11y-related-list [aria-current="true"]')?.textContent.trim(),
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

test.describe('Elements with the same ID', () => {
  const openIdTip = async (page, text) => {
    await page.evaluate((t) => {
      const result = Ed11y.State.results.find(
        (r) => r.test === 'DUPLICATE_ID' && r.element.textContent === t,
      );
      result.toggle.shadowRoot.querySelector('.toggle').click();
    }, text);
    await page.waitForSelector(OPEN_TIP, PRESENT);
    await page.waitForTimeout(TIP_SETTLED);
  };

  /** The tip's count and list, and the containers of the outlined elements. */
  const readIdGroup = (page) =>
    page.evaluate((sel) => {
      const tip = document.querySelector(sel).shadowRoot;
      const outlined = (cls) =>
        [...document.querySelectorAll(`main .${cls}`)].map((el) => el.parentElement.className);
      return {
        list: [...tip.querySelectorAll('.ed11y-related-list li')].map((li) => li.textContent),
        links: tip.querySelectorAll('.ed11y-related-list a').length,
        current: [...tip.querySelectorAll('.ed11y-related-list li')].findIndex((li) =>
          li.matches('[aria-current="true"]'),
        ),
        count: tip.querySelector('.ed11y-related-count')?.textContent.trim(),
        strong: outlined('ed11y-ring-red'),
        dashed: outlined('ed11y-ring-related'),
      };
    }, OPEN_TIP);

  test('flags every element after the first', async ({ page }) => {
    await gotoPainted(page, PAGE);
    const found = await page.evaluate(() =>
      Ed11y.State.results
        .filter((r) => r.test === 'DUPLICATE_ID')
        .map((r) => r.element.textContent)
        .sort(),
    );
    expect(found).toEqual(['Feed Walk', 'Same text', 'Second', 'Shadow second', 'Third', 'Turtle '.repeat(40).trim(), 'Turtle diets']);
  });

  test('outlines and steps through the group, first element included', async ({ page }) => {
    await gotoPainted(page, PAGE);
    await openIdTip(page, 'Second');
    expect(await readIdGroup(page)).toEqual({
      list: ['Second', 'Third', '<input>'],
      links: 0,
      current: 0,
      count: '1 / 3',
      strong: ['id-second'],
      dashed: ['id-first', 'id-third'],
    });
    const steps = [];
    for (let i = 0; i < 3; i++) {
      await next(page);
      const { strong, count, current } = await readIdGroup(page);
      steps.push([strong.join(), count, current]);
    }
    expect(steps).toEqual([
      ['id-third', '2 / 3', 1],
      ['id-first', '3 / 3', 2],
      ['id-second', '1 / 3', 0],
    ]);
    await closeTip(page);
    await expect(page.locator('.ed11y-ring-red, .ed11y-ring-related')).toHaveCount(0);
  });

  test('starts at the flagged element when the alert is attached to an ancestor of several', async ({ page }) => {
    await gotoPainted(page, PAGE);
    await openIdTip(page, 'Feed Walk');
    expect(await readIdGroup(page)).toEqual({
      list: ['Walk', 'Feed'],
      links: 0,
      current: 0,
      count: '1 / 2',
      strong: ['id-button-second'],
      dashed: ['id-button-first'],
    });
    await next(page);
    const { strong, dashed, count } = await readIdGroup(page);
    expect({ strong, dashed, count }).toEqual({
      strong: ['id-button-first'],
      dashed: ['id-button-second'],
      count: '2 / 2',
    });
    await closeTip(page);
    await expect(page.locator('.ed11y-ring-red, .ed11y-ring-related')).toHaveCount(0);
  });

  test('lists the text of links, not their URLs', async ({ page }) => {
    await gotoPainted(page, PAGE);
    await openIdTip(page, 'Turtle diets');
    expect(await readIdGroup(page)).toEqual({
      list: ['Turtle diets', 'Turtle habitats'],
      links: 0,
      current: 0,
      count: '1 / 2',
      strong: ['id-link-second'],
      dashed: ['id-link-first'],
    });
  });

  test('gives elements with the same text a row each', async ({ page }) => {
    await gotoPainted(page, PAGE);
    await openIdTip(page, 'Same text');
    let group = await readIdGroup(page);
    expect(group.list).toEqual(['Same text', 'Same text']);
    expect(group.current).toBe(0);
    await next(page);
    group = await readIdGroup(page);
    expect(group.current, 'only the row of the outlined element is current').toBe(1);
  });

  test('uses alt text, and shortens long text', async ({ page }) => {
    await gotoPainted(page, PAGE);
    await openIdTip(page, 'Turtle '.repeat(40).trim());
    const { list } = await readIdGroup(page);
    expect(list[0]).toMatch(/^Turtle Turtle .*\.\.\.$/);
    expect(list[0].length).toBeLessThan(110);
    expect(list[1]).toBe('A turtle basking');
  });

  test('puts the list in the message, under its heading', async ({ page }) => {
    await gotoPainted(page, PAGE);
    await openIdTip(page, 'Second');
    await expect(page.locator(`${OPEN_TIP} .why .ed11y-related-list`)).toHaveCount(1);
  });

  test('keeps the group inside its shadow root', async ({ page }) => {
    await gotoPainted(page, PAGE);
    await openIdTip(page, 'Shadow second');
    expect((await readIdGroup(page)).count).toBe('1 / 2');
    const ringed = () =>
      page.evaluate(() => {
        const root = document.querySelector('.id-shadow').shadowRoot;
        return ['ed11y-ring-red', 'ed11y-ring-related'].map((cls) =>
          [...root.querySelectorAll(`.${cls}`)].map((el) => el.localName).join(),
        );
      });
    expect(await ringed()).toEqual(['span', 'input']);
    await next(page);
    expect(await ringed()).toEqual(['input', 'span']);
    await closeTip(page);
    expect(await ringed()).toEqual(['', '']);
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

test.describe('In several iframes', () => {
  /**
   * Where the links and the outlines are in the main document, and the tip's
   * distance from the left of each link.
   */
  const layout = (page) =>
    page.evaluate((sel) => {
      const at = (left, top) => ({ left: Math.round(left), top: Math.round(top) });
      const links = Object.fromEntries(
        [...document.querySelectorAll('iframe')].map((frame) => {
          const outer = frame.getBoundingClientRect();
          const scale = outer.width / frame.offsetWidth;
          const link = frame.contentDocument.querySelector('a').getBoundingClientRect();
          return [
            frame.id,
            at(
              outer.left + (frame.clientLeft + link.left) * scale,
              outer.top + (frame.clientTop + link.top) * scale,
            ),
          ];
        }),
      );
      // Outlines are drawn 3px outside their element.
      const nameOf = (mark) => {
        const box = mark.getBoundingClientRect();
        return (
          Object.keys(links).find(
            (id) =>
              Math.abs(links[id].left - 3 - box.left) < 2 && Math.abs(links[id].top - 3 - box.top) < 2,
          ) ?? 'nothing'
        );
      };
      const marks = [...document.querySelectorAll('ed11y-element-highlight')].filter(
        (el) => el.style.opacity !== '0',
      );
      const isRelated = (el) => el.classList.contains('ed11y-related-mark');
      const tip = document.querySelector(sel).shadowRoot.querySelector('.tip').getBoundingClientRect();
      return {
        strong: marks.filter((el) => !isRelated(el)).map(nameOf),
        dashed: marks.filter(isRelated).map(nameOf),
        tipFrom: Object.fromEntries(
          Object.entries(links).map(([id, link]) => [id, Math.abs(tip.left - link.left)]),
        ),
      };
    }, OPEN_TIP);

  test('puts the outlines and the tip in the frame of each link', async ({ page }) => {
    await gotoPainted(page, '/tests/related_frames.htm');
    await page.evaluate(() => {
      const result = Ed11y.State.results.find((r) => r.test === 'LINK_IDENTICAL_NAME');
      result.toggle.shadowRoot.querySelector('.toggle').click();
    });
    await page.waitForSelector(OPEN_TIP, PRESENT);
    await page.waitForTimeout(TIP_SETTLED);
    expect(await layout(page)).toMatchObject({ strong: ['second'], dashed: ['first'] });

    await next(page);
    await expect
      .poll(async () => {
        const { strong, dashed } = await layout(page);
        return { strong, dashed };
      })
      .toEqual({ strong: ['first'], dashed: ['second'] });
    // There is room for it, so it is not pushed aside to fit the narrow
    // scrolling container of the flagged link.
    expect((await layout(page)).tipFrom.first).toBeLessThan(20);

    await next(page);
    await expect
      .poll(async () => (await layout(page)).strong)
      .toEqual(['second']);
  });
});
