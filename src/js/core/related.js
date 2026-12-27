// Alerts about several elements at once: results that carry
// `relatedElements`, an array holding every element of the group in page
// order, the flagged one included. The tip outlines the group and steps
// through it. It also lists their addresses if they are all links, or the text
// of each element if the result sets `relatedList: 'text'`.
import Lang from '../../sa11y-js/utils/lang.js';
import { State } from '../../sa11y-js/core/state.js';
import { computeAccessibleName } from '../../sa11y-js/utils/computeAccessibleName.js';
import { removeWhitespace, truncateString } from '../../sa11y-js/utils/utils.js';
import { isWarningStyled } from '../utils/result-types.js';
import { firstVisibleParent, resetClass, visible } from '../utils/utils.js';
import { createHighlight, positionHighlight, updateTipLocations } from './run.js';
import { UI } from './ui.js';

const RELATED_RING = 'ed11y-ring-related';
// The same outline where a class cannot be set.
const RELATED_OUTLINE = '3px dashed var(--ed11y-primary, #276499)';

// Longest element text shown in a list.
const MAX_TEXT = 100;

// The group of the open tip: { result, tip, elements, current, anchor, marks }.
let group = null;

const relatedElements = (result) => {
  const elements = Array.isArray(result?.relatedElements)
    ? result.relatedElements.filter((el) => el?.isConnected)
    : [];
  return elements.length > 1 ? elements : [];
};

// Not result.element, which may have been swapped for an ancestor of several
// elements of the group (see countAlerts).
const startIndex = (result, elements) =>
  Math.max(0, elements.indexOf(result.flaggedElement ?? result.element));

const linkUrl = (el) => (el.matches('a[href]') && typeof el.href === 'string' ? el.href : '');

const displayUrl = (url) => url.replace(/^https?:\/\//i, '').replace(/\/+$/, '');

// What an element says, or its tag if it says nothing, e.g. "<input>".
const displayText = (el) =>
  truncateString(removeWhitespace(computeAccessibleName(el)), MAX_TEXT) || `<${el.localName}>`;

// The elements each row of a list stands for.
const rowElements = new WeakMap();

const buildRow = (text, elements, url = '') => {
  const row = document.createElement('li');
  // The page's own javascript: and app links are shown, not offered.
  const label = document.createElement(/^https?:/i.test(url) ? 'a' : 'span');
  label.classList.add('ed11y-related-label');
  label.textContent = text;
  if (label.matches('a')) {
    label.href = url;
    label.setAttribute('target', '_blank');
    label.setAttribute('rel', 'noopener noreferrer');
  }
  row.append(label);
  rowElements.set(row, new Set(elements));
  return row;
};

// One row for each address.
const urlRows = (elements) => {
  const groups = new Map();
  elements.forEach((el) => {
    const text = displayUrl(linkUrl(el));
    groups.set(text, [...(groups.get(text) ?? []), el]);
  });
  return [...groups].map(([text, group]) => buildRow(text, group, linkUrl(group[0])));
};

// One row for each element: two may well have the same text.
const textRows = (elements) => elements.map((el) => buildRow(displayText(el), [el]));

const buildList = (result, elements) => {
  let rows = [];
  if (result.relatedList === 'text') rows = textRows(elements);
  else if (elements.every(linkUrl)) rows = urlRows(elements);
  if (!rows.length) return null;
  const list = document.createElement('ul');
  list.classList.add('ed11y-related-list');
  list.append(...rows);
  return list;
};

// Points the tip's list and count at one element of the group. The count
// starts at the flagged element (`start`), as the list and stepping do.
const describe = (section, elements, index, start) => {
  const position = ((index - start + elements.length) % elements.length) + 1;
  section.querySelector('.ed11y-related-count').textContent = `${position} / ${elements.length}`;
  let currentText = '';
  section.querySelectorAll('.ed11y-related-list li').forEach((row) => {
    if (rowElements.get(row)?.has(elements[index])) {
      currentText = row.textContent;
      row.setAttribute('aria-current', 'true');
      // Not scrollIntoView(), which would scroll the page too.
      const list = row.parentElement;
      if (list.clientHeight) {
        list.scrollTop =
          row.offsetTop - list.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
      }
    } else {
      row.removeAttribute('aria-current');
    }
  });
  section.querySelector('.ed11y-related-status').textContent = currentText;
};

/**
 * Fills the message's .ed11y-related placeholder, or adds one at its end.
 * @param {Object} result The tip's result.
 * @param {HTMLElement} content The tip's message.
 */
export function drawRelated(result, content) {
  const elements = relatedElements(result);
  if (!elements.length) return;

  let section = content.querySelector('.ed11y-related');
  if (!section) {
    section = document.createElement('div');
    section.classList.add('ed11y-related');
    content.append(section);
  }
  const start = startIndex(result, elements);
  // The flagged element is listed first; the rest follow in the order
  // "Highlight next" visits them.
  const list = buildList(result, [...elements.slice(start), ...elements.slice(0, start)]);
  if (list) section.append(list);

  const step = document.createElement('p');
  step.classList.add('ed11y-related-step');
  const button = document.createElement('button');
  button.type = 'button';
  button.classList.add('ed11y-tip-button', 'ed11y-related-next');
  button.textContent = Lang._('relatedNext');
  button.addEventListener('click', highlightNext);
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  status.innerHTML =
    '<span class="ed11y-related-count"></span> <span class="ed11y-related-status visually-hidden"></span>';
  step.append(button, status);
  section.append(step);

  describe(section, elements, start, start);
}

const ringFor = (result) => (isWarningStyled(result) ? 'ed11y-ring-yellow' : 'ed11y-ring-red');

// The current element has the alert's own outline; the others are dashed.
const paint = () => {
  const { result, elements, current, marks } = group;
  if (UI.inlineAlerts) {
    const ring = ringFor(result);
    resetClass(['ed11y-hidden-highlight']);
    // An ancestor the alert is attached to would look like a second current
    // element.
    result.element.classList.remove(ring);
    elements.forEach((el) => {
      el.classList.toggle(ring, el === current);
      el.classList.toggle(RELATED_RING, el !== current);
    });
    return;
  }
  // Editable content is never changed, so its outlines are drawn on top.
  elements.forEach((el) => {
    if (!marks.has(el)) {
      const mark = createHighlight();
      mark.classList.add('ed11y-related-mark');
      mark.style.setProperty('outline', RELATED_OUTLINE);
      marks.set(el, mark);
    }
    marks.get(el).style.setProperty('opacity', el === current ? '0' : '1');
  });
  if (result.markEntry) result.markEntry.highlightTarget = current;
  alignRelated();
};

/** Outlines the group of a tip that is opening. */
export function showRelated(result, tip) {
  hideRelated();
  const elements = relatedElements(result);
  if (!elements.length) return;
  const current = elements[startIndex(result, elements)];
  group = { result, tip, elements, current, anchor: null, marks: new Map() };
  paint();
}

/** Clears the outlines. Safe to call when there are none. */
export function hideRelated() {
  if (!group) return;
  group.marks.forEach((mark) => {
    mark.remove();
  });
  resetClass([RELATED_RING, ringFor(group.result)]);
  // A tip that opens again starts from its own element.
  const section = group.tip.shadowRoot?.querySelector('.ed11y-related');
  if (section) {
    const start = startIndex(group.result, group.elements);
    describe(section, group.elements, start, start);
  }
  group = null;
}

/** Moves the outlines drawn over editable content back onto their elements. */
export function alignRelated() {
  group?.marks.forEach((mark, el) => {
    positionHighlight(mark, el);
  });
}

/** The element an open tip has been moved to; null while at its own button. */
export const relatedAnchor = (tip) => (group?.tip === tip ? group.anchor : null);

// Centers an element, or moves it up as far as the tip below it needs.
const scrollWithRoom = (el, tip, center) => {
  el.scrollIntoView({ block: center ? 'center' : 'start', behavior: 'instant' });
  if (group.result.fixedRoot) return;
  const tipHeight = tip.shadowRoot.querySelector('.tip').offsetHeight;
  const { top, height } = el.getBoundingClientRect();
  const highest = Math.max(20, window.innerHeight - tipHeight - Math.min(height, 38) - 30);
  if (top > highest) window.scrollBy({ top: top - highest, behavior: 'instant' });
};

/** Steps the open tip to the next element of its group. */
export function highlightNext() {
  if (!group) return;
  const { result, tip, elements } = group;
  // Content may have changed since the tip opened.
  const from = elements.indexOf(group.current);
  let index = from;
  do {
    index = (index + 1) % elements.length;
  } while (!elements[index].isConnected && index !== from);
  const el = elements[index];
  group.current = el;
  paint();
  const start = startIndex(result, elements);
  describe(tip.shadowRoot.querySelector('.ed11y-related'), elements, index, start);

  for (
    let details = el.closest('details:not([open])');
    details;
    details = details.parentElement?.closest('details:not([open])')
  ) {
    // A summary shows whether or not its details are open.
    if (!el.closest('summary') || el.closest('summary').parentElement !== details) {
      details.open = true;
    }
  }

  const isShown = !State.option.checkVisible || visible(el);
  const target = isShown ? el : firstVisibleParent(el);
  tip.shadowRoot.querySelector('.invisible-alert').textContent = isShown
    ? ''
    : Lang._('NOT_VISIBLE');
  if (!isShown && target && UI.inlineAlerts) {
    target.classList.add('ed11y-hidden-highlight');
  }
  // Back at the flagged element, the tip hangs from its button again.
  group.anchor = index === start ? null : target;
  const scrollTarget = group.anchor ?? (UI.inlineAlerts ? result.toggle : result.element);
  if (scrollTarget) scrollWithRoom(scrollTarget, tip, isShown);
  UI.scrollPending = 2;
  updateTipLocations();
}
