import Lang from '../../sa11y-js/utils/lang';
import Constants from '../../sa11y-js/utils/constants.js';
import Elements from '../../sa11y-js/utils/elements.js';
import * as Utils from '../../sa11y-js/utils/utils';
import { State } from '../../sa11y-js/core/state.js';
import { pushResult } from '../../sa11y-js/utils/pushResult.js';
import { getElements } from '../utils/utils.js';

// QA_NO_SUBHEADINGS: elements whose words count toward a section. A block
// that contains another block is skipped, so its words count once.
const TEXT_BLOCKS = new Set(['P', 'LI', 'BLOCKQUOTE', 'DD', 'DT', 'FIGCAPTION', 'TD', 'TH']);
const NESTED_TEXT_BLOCKS = 'p, li, blockquote, dd, dt, figcaption, td, th';
const HEADING_TAG = /^H[1-6]$/;
export const SUBHEADING_MAX_WORDS = 300;

/**
 * Number of words in a text: runs of non-space characters with a letter or
 * digit, so a lone dash or bullet is not a word.
 * @param {string} text
 * @returns {number}
 */
export function wordCount(text) {
  return String(text ?? '')
    .trim()
    .split(/\s+/u)
    .filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

const isHeading = ($el) =>
  HEADING_TAG.test($el.tagName) ||
  ($el.getAttribute('role') === 'heading' && $el.hasAttribute('aria-level'));

/**
 * Flags runs of text longer than maxWords with no heading between them.
 *
 * A section starts at a block of text and ends at the next heading, or where
 * the next check root begins. The result goes on the section's first block.
 */
function checkNoSubheadings() {
  const rule = State.option.checks.QA_NO_SUBHEADINGS;
  if (!rule) return;
  const maxWords = Number(rule.maxWords) > 0 ? Number(rule.maxWords) : SUBHEADING_MAX_WORDS;

  const sections = [];
  let section = null;
  let root = null;
  Elements.Found.Everything.forEach(($el) => {
    const heading = isHeading($el);
    if (!heading && (!TEXT_BLOCKS.has($el.tagName) || $el.querySelector(NESTED_TEXT_BLOCKS))) {
      return;
    }
    const elRoot = Constants.Root.areaToCheck.find((area) => area.contains($el)) ?? null;
    if (heading || elRoot !== root) {
      root = elRoot;
      section = null;
      if (heading) return;
    }
    const words = wordCount(Utils.getText($el));
    if (!words) return;
    if (!section) {
      section = { element: $el, words: 0 };
      sections.push(section);
    }
    section.words += words;
  });

  sections
    .filter((part) => part.words > maxWords)
    .forEach((part) => {
      pushResult({
        test: 'QA_NO_SUBHEADINGS',
        element: part.element,
        type: 'warning',
        args: [part.words, maxWords],
        dismiss: Utils.getText(part.element).slice(0, 100),
      });
    });
}

// HREF_UNALIASED: the compiled patterns, recompiled when the option changes.
let unaliasedSource = null;
let unaliasedPatterns = [];

/**
 * Compiles the HREF_UNALIASED patterns; an invalid one is reported and skipped.
 * @param {string|string[]} patterns
 * @returns {RegExp[]}
 */
export function compilePatterns(patterns) {
  const list = Array.isArray(patterns) ? patterns : [patterns];
  return list
    .filter((pattern) => typeof pattern === 'string' && pattern !== '')
    .flatMap((pattern) => {
      try {
        return [new RegExp(pattern, 'i')];
      } catch (error) {
        console.warn(`Editoria11y: HREF_UNALIASED pattern ${pattern} is invalid`, error);
        return [];
      }
    });
}

/**
 * Flags links to this site that use a system path rather than the page's
 * readable address (e.g. /node/12 where the page is /about-us).
 *
 * What a system path looks like depends on the CMS, so the patterns come from
 * the integration. They are tested against the path and query string of each
 * link to the host the checker runs on.
 */
function checkUnaliasedLinks() {
  const rule = State.option.checks.HREF_UNALIASED;
  if (!rule?.patterns) return;
  if (rule.patterns !== unaliasedSource) {
    unaliasedSource = rule.patterns;
    unaliasedPatterns = compilePatterns(rule.patterns);
  }
  if (!unaliasedPatterns.length) return;

  const { host } = window.location;
  Elements.Found.Links.forEach(($el) => {
    const href = $el.getAttribute('href');
    if (!href || href.startsWith('#')) return;
    let url;
    try {
      url = new URL(href, document.baseURI);
    } catch {
      return;
    }
    if (!/^https?:$/.test(url.protocol) || url.host !== host) return;
    const path = url.pathname + url.search;
    if (unaliasedPatterns.some((pattern) => pattern.test(path))) {
      pushResult({
        test: 'HREF_UNALIASED',
        element: $el,
        type: 'warning',
        args: [href],
        inline: true,
        dismiss: href,
      });
    }
  });
}

export function prepareCustomRuleset() {
  State.option.customRules?.forEach((cr) => {
    Lang.testNames[cr.testKey] = cr.testName;
    Lang.langStrings[cr.testKey] =
      `<div class="title" tabindex="-1">${Utils.sanitizeHTML(cr.testName)}</div>${Utils.sanitizeHTML(cr.tipContent)}`;
    if (!cr.caseSensitive) {
      if (cr.includeText.length) {
        cr.includeText = cr.includeText.map((inc) => inc.toLowerCase());
      }
      if (cr.excludeText.length) {
        cr.excludeText = cr.excludeText.map((exc) => exc.toLowerCase());
      }
    }
  });
}

const pushCustomRule = (cr, el, text) => {
  let dismissKey = `${cr.test}`;
  switch (cr.dismissKey) {
    case 'text':
      dismissKey = text || Utils.getText(el);
      break;
    case 'attributes': {
      const attributes = el.attributes;
      if (attributes.length > 0) {
        for (const attr of attributes) {
          dismissKey += `${attr.name}${attr.value}`;
        }
      }
      break;
    }
    default:
      dismissKey = el.innerHTML;
      break;
  }

  // Pushes a custom rule result to the State.results array.
  State.results.push({
    test: cr.testKey,
    element: el,
    type: cr.type || 'error',
    content: Lang.sprintf(cr.testKey),
    // inline: true, // Ed11y computes this.
    // position: 'beforebegin', // Ed11y computes this.
    dismiss: Utils.prepareDismissal(dismissKey),
    // dismissAll: cr.dismissAll || false, // Ed11y computes this.
    // developer: cr.developer || true, // Ed11y computes this.
  });
};

export function checkCustomRuleset() {
  /**
   * testKey
   * testName
   * tipContent
   * elementSet
   * filterSelector
   * caseSensitive
   * includeText
   * excludeText
   * type
   * dismissKey
   *
   * not implemented in Ed11y:
   * inline
   * position
   * dismissAll
   * developer
   */
  State.option.customRules?.forEach((cr) => {
    cr.elementSet?.forEach((found) => {
      let elements = Elements.Found[found];
      if (!elements.length) return;
      if (cr.filterSelector) {
        elements = elements.filter((el) => el.matches(cr.filterSelector));
      }

      if (elements.length && (cr.includeText.length || cr.excludeText.length)) {
        elements.forEach((el) => {
          let text = Utils.getText(el);
          if (!cr.caseSensitive) {
            text = text.toLowerCase();
          }
          let match = false;
          let noMatch = false;
          if (cr.includeText.length) {
            match = cr.includeText.some((inc) => text.includes(inc));
          }
          if (cr.excludeText.length && (match || !cr.includeText.length)) {
            noMatch = cr.excludeText.some((exc) => text.includes(exc));
          }
          if (match && !noMatch) {
            pushCustomRule(cr, el, text);
          }
        });
      } else if (elements.length > 0) {
        elements.forEach((el) => {
          pushCustomRule(cr, el);
        });
      }
    });
  });

  // Legacy support for Drupal/WordPress plugins.
  if (State.option.checks.EMBED_CUSTOM) {
    const matchedEmbeds = getElements(State.option.checks.EMBED_CUSTOM.sources, 'root');
    matchedEmbeds.forEach(($el) => {
      State.results.push({
        test: 'EMBED_GENERAL',
        element: $el,
        type: 'warning',
        inline: false,
        dismiss: Utils.prepareDismissal($el.tagName + $el.getAttribute('src')),
        content: Lang.sprintf(State.option.checks.EMBED_GENERAL.content || 'EMBED_GENERAL'),
        dismissAll: State.option.checks.EMBED_GENERAL.dismissAll ? 'EMBED_GENERAL' : false,
        developer: State.option.checks.EMBED_GENERAL.developer || false,
      });
    });
  }

  checkNoSubheadings();
  checkUnaliasedLinks();
}
