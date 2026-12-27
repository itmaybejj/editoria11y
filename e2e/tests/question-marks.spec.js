// Warnings whose test title is a question get a "?" glyph; other results don't.
import { expect, test } from '@playwright/test';
import { gotoPainted, useLanguage } from './helpers.js';

// How each language ends a question. Japanese uses a full-width question mark,
// Greek a semicolon, and Arabic a mirrored question mark.
const questionMarks = { en: '?', ja: '？', el: ';', ar: '\u061F' };

for (const [code, questionMark] of Object.entries(questionMarks)) {
  test(`only warnings with a question title get the question class in ${code}`, async ({
    page,
  }) => {
    await useLanguage(page, code);
    await gotoPainted(page, '/tests/all_tests.htm');
    const toggles = await page.evaluate(() =>
      [...document.querySelectorAll('ed11y-element-result')].map((mark) => {
        const result = Ed11y.State.results[mark.dataset.ed11yResult];
        const toggle = mark.shadowRoot.querySelector('.toggle');
        return {
          test: result.test,
          warning: toggle.classList.contains('dismissable'),
          title: Ed11y.State.option.lang.testNames[result.test] ?? '',
          question: toggle.classList.contains('question'),
        };
      }),
    );
    const expected = (t) => t.warning && t.title.trim().endsWith(questionMark);
    expect(toggles.some(expected), 'the page has question warnings').toBe(true);
    expect(toggles.some((t) => t.warning && !expected(t)), 'and other warnings').toBe(true);
    expect(toggles.filter((t) => t.question !== expected(t))).toEqual([]);
  });
}
