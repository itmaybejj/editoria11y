import { UI } from '../core/ui.js';
import { State } from '../../sa11y-js/core/state.js';
import { defaults } from './defaults.js';

// Result types. The link checker added complexity.
// Types pushed by external link checkers through the `customTests`
// handshake (see defaults.js).
//
//   link        The checker found the target broken. Counted as an issue and
//               painted immediately.
//   linkManual  The checker could not verify the target (blocked, login wall,
//               rate limited). A manual check like any other, unless the
//               result carries `visualizerOnly: true`, which keeps it off the
//               page until the user shows hidden alerts or opens the
//               visualizer panel (see the brokenLinksShowChecks option).
//
// A broken link offers "Mark OK" (or "Ignore" when OK is not allowed); a
// manual check offers that and "Mark broken". A result pushed with
// `dismissalStatus: 'ok'` (the checker records a site-wide Mark OK) or
// `'hide'` is hidden like any dismissed alert and offers "Restore" when
// revealed. "Mark broken" is not a dismissal: the link is repainted as
// marked broken and the action is dispatched through `ed11yDismissalUpdate`
// with `dismissAction: 'broken'` for the integration that pushed the result
// to store, as "Restore" is with `dismissAction: 'reset'` (see
// applyLinkVerdict() in rulesets/broken-links.js).
//
// Colors come from the result's status, not its type: `severity` picks the
// same alert (error) or warning styling the built-in checks use. The shared
// `ed11y-link` class (and `ed11y-seo`, for results listed in the seoChecks
// option) only swaps the glyph for an icon; `className` is a
// per-type hook for themes and tests and carries no styles of its own.
export const linkTypes = {
  link: { badge: 'linkBrokenBadge', className: 'ed11y-link-broken', severity: 'error' },
  linkManual: { badge: 'linkManualBadge', className: 'ed11y-link-manual', severity: 'warning' },
};

export const isLinkResult = (result) =>
  typeof result?.type === 'string' && Object.hasOwn(linkTypes, result.type);

// Whether a result is painted with warning (yellow) rather than alert (red)
// colors. Broken links can be marked OK, but still read as errors.
export const isWarningStyled = (result) =>
  result?.type !== 'error' && linkTypes[result?.type]?.severity !== 'error';

// Whether a test title is phrased as a question, in any bundled language;
// warnings with one get a "?" glyph. U+061F is the Arabic question mark. Greek
// uses a semicolon, so that one only counts at the end. Always returns a boolean, as
// classList.toggle() treats an undefined force argument as "flip the class".
export const isQuestion = (title) => /[?？\u061F]|[;\u037E]\s*$/.test(title ?? '');

export const isManualLink = (result) => result?.type === 'linkManual';

// SEO checks: the `seoChecks` option compiled to a Set, recompiled when the
// option is replaced. A value that is not an array of test keys is reported
// once and the default list is used instead.
let seoSource = null;
let seoTests = new Set(defaults.seoChecks);

const seoTestKeys = () => {
  const list = State.option.seoChecks;
  if (list !== seoSource) {
    seoSource = list;
    if (Array.isArray(list)) {
      seoTests = new Set(list.filter((key) => typeof key === 'string'));
    } else {
      console.warn('Editoria11y: seoChecks must be an array of test keys.', list);
      seoTests = new Set(defaults.seoChecks);
    }
  }
  return seoTests;
};

// Whether a result is drawn with the SEO icon (see the seoChecks option).
export const isSeoResult = (result) =>
  typeof result?.test === 'string' && seoTestKeys().has(result.test);

// Results a site has asked to keep off the page until the visualizers are
// open, so a long list of unverifiable links does not bury everything else.
// They surface in either "show hidden alerts" mode or while the visualizers
// (outline, alts, links, readability) are open, and count as hidden alerts
// until then.
export const isVisualizerOnly = (result) => result?.visualizerOnly === true;

// Results that stay off the page until the user asks to see hidden alerts.
export const isHiddenByDefault = (result) => !!result?.dismissalStatus || isVisualizerOnly(result);

// Whether a result gets a button on the page in the current panel state.
export const shouldDraw = (result) =>
  !isHiddenByDefault(result) ||
  UI.showDismissed ||
  (isVisualizerOnly(result) && !result.dismissalStatus && UI.visualizing);
