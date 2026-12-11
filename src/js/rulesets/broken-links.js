import Constants from '../../sa11y-js/utils/constants.js';
import Lang from '../../sa11y-js/utils/lang.js';
import Elements from '../../sa11y-js/utils/elements.js';
import find from '../../sa11y-js/utils/find.js';
import * as Utils from '../../sa11y-js/utils/utils.js';
import { State } from '../../sa11y-js/core/state.js';
import { UrlNormalizer } from '../utils/url-normalizer.js';

// Paints a CMS link checker's flagged links as results.
//
// The checker hands its findings over in the `brokenLinks` option (see
// defaults.js). Each status maps to a test key, a result type
// (`link` is painted as an error, `linkManual` as a manual check; see
// utils/result-types.js) and a short label for the Links visualizer. A
// manual-check status left out of `brokenLinksShowChecks` is painted only
// while the visualizers are open or hidden alerts are shown. Status describes the problem; an entry's separate `dismissed`
// field carries the verdict on it (`ok`: an editor marked the link OK for
// every page; `hide`: this editor ignored the alert). Dismissed entries
// arrive hidden and offer Restore, which clears the verdict here so the
// link is painted with its real status until the checker says otherwise.
// With `brokenLinksEmbeds`, an entry also flags embedded content loading its
// URL, with the same status and verdict but tips of its own (EMBED_TESTS).
export const LINK_STATUSES = {
  broken: { test: 'HREF_BROKEN', type: 'link', label: 'linkStatusBroken' },
  unpublished: { test: 'HREF_UNPUBLISHED', type: 'link', label: 'linkStatusUnpublished' },
  markedBroken: { test: 'HREF_MARKED_BROKEN', type: 'link', label: 'linkStatusMarkedBroken' },
  access: { test: 'HREF_ACCESS', type: 'linkManual', label: 'linkStatusAccess' },
  unverifiable: { test: 'HREF_UNVERIFIABLE', type: 'linkManual', label: 'linkStatusUnverifiable' },
  redirect: { test: 'HREF_REDIRECT', type: 'linkManual', label: 'linkStatusRedirect' },
  serverError: { test: 'HREF_SERVER_ERROR', type: 'linkManual', label: 'linkStatusServerError' },
};

// The test an embed's result is painted with, by status (brokenLinksEmbeds).
// Reasons describe how a link is written (a mailto: typo, a phone number), so
// an embed takes its status's own test; its label still names the reason.
export const EMBED_TESTS = {
  broken: 'SRC_BROKEN',
  unpublished: 'SRC_UNPUBLISHED',
  markedBroken: 'SRC_MARKED_BROKEN',
  access: 'SRC_ACCESS',
  unverifiable: 'SRC_UNVERIFIABLE',
  redirect: 'SRC_REDIRECT',
  serverError: 'SRC_SERVER_ERROR',
};

// Embedded content a link checker may harvest the source of.
export const EMBED_SOURCES =
  'iframe[src], embed[src], video[src], audio[src], source[src], track[src]';

// An entry's optional `reason` (the checker's machine reason) picks a more
// specific test and label within its status. Reasons are listed per status
// so a reason never changes the result type; a reason not listed under the
// entry's status falls back to the status's own test and label.
export const LINK_REASONS = {
  broken: {
    invalid_host: { test: 'HREF_BAD_HOST', label: 'linkReasonBadHost' },
    malformed_url: { test: 'HREF_MALFORMED', label: 'linkReasonMalformed' },
    scheme_typo: { test: 'HREF_SCHEME_TYPO', label: 'linkReasonSchemeTypo' },
    missing_scheme: { test: 'HREF_MISSING_HTTPS', label: 'linkReasonMissingHttps' },
    missing_mailto: { test: 'HREF_MISSING_MAILTO', label: 'linkReasonMissingMailto' },
    invalid_email: { test: 'HREF_EMAIL_INVALID', label: 'linkReasonEmailInvalid' },
    invalid_phone: { test: 'HREF_PHONE_INVALID', label: 'linkReasonPhoneInvalid' },
    local_file: { test: 'HREF_LOCAL_FILE', label: 'linkReasonLocalFile' },
  },
  unverifiable: {
    private: { test: 'HREF_PRIVATE', label: 'linkReasonPrivate' },
    private_address: { test: 'HREF_PRIVATE', label: 'linkReasonPrivate' },
    userinfo: { test: 'HREF_USERINFO', label: 'linkReasonUserinfo' },
    ftp_link: { test: 'HREF_FTP', label: 'linkReasonFtp' },
    app_scheme: { test: 'HREF_APP_LINK', label: 'linkReasonAppLink' },
  },
  redirect: {
    redirect_scheme: { test: 'HREF_REDIRECT_APP', label: 'linkReasonRedirectApp' },
  },
};

// The test and label for an entry: its reason's when listed, else its status's.
const describeEntry = (entry) => {
  const status = LINK_STATUSES[entry.status];
  const reason =
    typeof entry.reason === 'string' &&
    Object.hasOwn(LINK_REASONS[entry.status] ?? {}, entry.reason)
      ? LINK_REASONS[entry.status][entry.reason]
      : null;
  return { ...status, ...reason };
};

const DISMISSED_LABELS = { ok: 'linkDismissedOk', hide: 'linkDismissedHide' };

// An entry's `checkerStatus` when the checker's own finding would not flag
// the link at all (it works, or an error is not yet confirmed). Lifting the
// broken mark from such an entry stops it being painted.
export const UNFLAGGED = 'unflagged';

export const isKnownLinkStatus = (status) =>
  typeof status === 'string' && Object.hasOwn(LINK_STATUSES, status);

// What an entry's broken mark can be lifted to.
const isKnownCheckerStatus = (status) =>
  status === UNFLAGGED || (isKnownLinkStatus(status) && status !== 'markedBroken');

export const isKnownDismissal = (dismissed) =>
  typeof dismissed === 'string' && Object.hasOwn(DISMISSED_LABELS, dismissed);

export const MANUAL_LINK_STATUSES = Object.keys(LINK_STATUSES).filter(
  (status) => LINK_STATUSES[status].type === 'linkManual',
);

// Whether a manual-check status is painted like any other manual check.
export const showsLinkCheck = (status) =>
  Array.isArray(State.option.brokenLinksShowChecks) &&
  State.option.brokenLinksShowChecks.includes(status);

// Whether editors may Mark OK and Mark broken on flagged links.
export const linkMarksAllowed = () =>
  typeof State.option.allowLinkMarks === 'boolean'
    ? State.option.allowLinkMarks
    : !!State.option.allowOK;

// The label shown beside a link in the Links visualizer: the verdict when
// there is one, otherwise the problem.
export const linkStatusLabel = (entry) => {
  if (isKnownDismissal(entry.dismissed)) {
    return Lang._(DISMISSED_LABELS[entry.dismissed]);
  }
  return isKnownLinkStatus(entry.status) ? Lang._(describeEntry(entry).label) : entry.status;
};

// Display form of a stored href: scheme dropped, as the eye reads it.
export const displayHref = (href) => String(href).replace(/^https?:\/\//i, '');

// The normalizer both sides of a match are reduced with. The page's own host
// always counts as internal.
const matchNormalizer = () =>
  new UrlNormalizer({
    internalHosts: [
      window.location.host,
      ...(Array.isArray(State.option.brokenLinksInternalHosts)
        ? State.option.brokenLinksInternalHosts
        : []),
    ],
    prefixes: State.option.brokenLinksPathPrefixes,
    preserve: State.option.brokenLinksPreserveParams,
    strip: State.option.brokenLinksStripParams,
    base: document.baseURI,
  });

// Validates the option once at startup so a malformed entry is reported
// where the integration can see it, not swallowed during a check.
export function prepareBrokenLinks() {
  if (!Array.isArray(State.option.brokenLinks)) {
    if (State.option.brokenLinks) {
      console.warn('Editoria11y: brokenLinks must be an array of { href, status } objects.');
    }
    State.option.brokenLinks = [];
    return;
  }
  State.option.brokenLinks = State.option.brokenLinks.filter((entry) => {
    const valid =
      entry && typeof entry.href === 'string' && entry.href && isKnownLinkStatus(entry.status);
    if (!valid) {
      console.warn(
        'Editoria11y: skipped a brokenLinks entry without a valid href and status.',
        entry,
      );
      return false;
    }
    if (entry.dismissed && !isKnownDismissal(entry.dismissed)) {
      console.warn(`Editoria11y: ignored an unknown brokenLinks dismissal "${entry.dismissed}".`);
      delete entry.dismissed;
    }
    if (Object.hasOwn(entry, 'checkerStatus')) {
      if (entry.status !== 'markedBroken') {
        // Only a broken mark is lifted to it; the status already is the finding.
        delete entry.checkerStatus;
      } else if (!isKnownCheckerStatus(entry.checkerStatus)) {
        console.warn(
          `Editoria11y: ignored an unknown brokenLinks checkerStatus "${entry.checkerStatus}".`,
        );
        delete entry.checkerStatus;
      }
    }
    return true;
  });

  const preserve = State.option.brokenLinksPreserveParams;
  if (preserve !== null && preserve !== undefined && !Array.isArray(preserve)) {
    console.warn('Editoria11y: brokenLinksPreserveParams must be an array of names or null.');
    State.option.brokenLinksPreserveParams = null;
  }
  const strip = State.option.brokenLinksStripParams;
  if (strip !== undefined && !Array.isArray(strip)) {
    console.warn('Editoria11y: brokenLinksStripParams must be an array of names.');
    State.option.brokenLinksStripParams = [];
  }

  if (State.option.brokenLinksRoots && typeof State.option.brokenLinksRoots !== 'string') {
    console.warn('Editoria11y: brokenLinksRoots must be a CSS selector string.');
    State.option.brokenLinksRoots = false;
  }

  if (typeof State.option.brokenLinksEmbeds !== 'boolean') {
    if (State.option.brokenLinksEmbeds !== undefined) {
      console.warn('Editoria11y: brokenLinksEmbeds must be true or false.');
    }
    State.option.brokenLinksEmbeds = false;
  }

  if (!Array.isArray(State.option.brokenLinksShowChecks)) {
    console.warn('Editoria11y: brokenLinksShowChecks must be an array of statuses.');
    State.option.brokenLinksShowChecks = [...MANUAL_LINK_STATUSES];
  }
  State.option.brokenLinksShowChecks.forEach((status) => {
    if (!MANUAL_LINK_STATUSES.includes(status)) {
      console.warn(
        `Editoria11y: brokenLinksShowChecks lists "${status}", which is not a manual check.`,
      );
    }
  });
}

// Keys an entry can be found under: the canonical form and, as a fallback
// for hrefs the checker stored verbatim, the raw string.
const indexEntries = (normalizer) => {
  const byHref = new Map();
  for (const entry of State.option.brokenLinks) {
    const identity = normalizer.identity(entry.href);
    if (identity && !byHref.has(identity)) {
      byHref.set(identity, entry);
    }
    if (!byHref.has(entry.href)) {
      byHref.set(entry.href, entry);
    }
  }
  return byHref;
};

// Tip content: the test's explanation, then the target as a link so the
// editor can open it. The href is set as text, never HTML.
const buildContent = (entry, test) => {
  const content = Lang.sprintf(test, entry.redirectsTo ?? null);
  const target = document.createElement('p');
  const linkWrap = document.createElement('i');
  const link = document.createElement('a');
  link.classList.add('ed11y-link-target');
  link.href = entry.href;
  link.setAttribute('target', '_blank');
  link.setAttribute('rel', 'noopener noreferrer');
  const prefix = document.createElement('strong');
  link.textContent = displayHref(entry.href);
  // The tip names the destination; this is the link as written.
  prefix.textContent = entry.redirectsTo
    ? Lang._('linkRedirectOriginal')
    : Lang._('linksCheckThis');
  prefix.textContent += ' ';
  target.append(prefix);
  linkWrap.append(link);
  target.append(linkWrap);
  content.append(target);
  return content;
};

// The anchors to match against the entries: the links inside the check
// roots, or, when `brokenLinksRoots` names the containers the checker
// harvested (menus and footers sit outside a typical content root), every
// anchor in those. Container ignores apply either way through find().
export const linkAnchors = () => {
  const roots = State.option.brokenLinksRoots;
  if (typeof roots !== 'string' || !roots.trim()) {
    return Elements.Found.Links;
  }
  try {
    return find('a[href]', roots, Constants.Exclusions.Sa11yElements);
  } catch (error) {
    console.warn(`Editoria11y: could not search brokenLinksRoots "${roots}".`, error);
    return Elements.Found.Links;
  }
};

// The embedded content to match against the entries, when brokenLinksEmbeds
// is on: inside the check roots, or the containers `brokenLinksRoots` names,
// as linkAnchors() searches.
export const embedSources = () => {
  if (State.option.brokenLinksEmbeds !== true) {
    return [];
  }
  const roots = State.option.brokenLinksRoots;
  const where = typeof roots === 'string' && roots.trim() ? roots : 'root';
  try {
    return find(EMBED_SOURCES, where, Constants.Exclusions.Sa11yElements);
  } catch (error) {
    console.warn(`Editoria11y: could not search brokenLinksRoots "${roots}".`, error);
    return find(EMBED_SOURCES, 'root', Constants.Exclusions.Sa11yElements);
  }
};

// Where an embed's result is drawn: a <source> or <track> has no box of its
// own, so on its player; null when it has none.
const embedTarget = (source) =>
  source.matches('source, track') ? source.closest('video, audio') : source;

// Pushes the result for one use of a flagged URL: an anchor, or embedded
// content (whose tips speak of an embed rather than a link).
const paintEntry = (element, entry, embed) => {
  const status = describeEntry(entry);
  const test = embed ? EMBED_TESTS[entry.status] : status.test;
  const hash = entry.hash ?? entry.href;
  const data = { hash, href: entry.href, status: entry.status, redirectsTo: entry.redirectsTo };
  if (embed) {
    data.kind = 'embed';
  }
  const result = {
    test,
    element,
    type: status.type,
    content: buildContent(entry, test),
    dismiss: Utils.prepareDismissal(`link${hash}`),
    data,
    brokenLink: entry,
  };
  if (entry.dismissed) {
    result.dismissalStatus = entry.dismissed;
  }
  if (status.type === 'linkManual' && !showsLinkCheck(entry.status)) {
    result.visualizerOnly = true;
  }
  State.results.push(result);
};

export function checkBrokenLinks() {
  if (!State.option.brokenLinks?.length) {
    return;
  }
  const normalizer = matchNormalizer();
  const byHref = indexEntries(normalizer);
  // The entry for an element's resolved URL, or its attribute as written; null
  // for none, or for an unflagged entry, whose broken mark was lifted and has
  // nothing to show.
  const entryFor = (resolved, written) => {
    const entry = byHref.get(normalizer.identity(resolved)) ?? byHref.get(written);
    return entry && entry.status !== UNFLAGGED ? entry : null;
  };
  for (const anchor of linkAnchors()) {
    if (!anchor.matches('a[href]')) {
      continue;
    }
    const entry = entryFor(anchor.href, anchor.getAttribute('href'));
    if (entry) {
      paintEntry(anchor, entry, false);
    }
  }
  for (const source of embedSources()) {
    const element = embedTarget(source);
    const entry = element && entryFor(source.src, source.getAttribute('src'));
    if (entry) {
      paintEntry(element, entry, true);
    }
  }
}

// Lifts an editor's Mark broken so the link is painted with the checker's
// own finding: the status it had when marked on this page, or the entry's
// `checkerStatus` as the integration supplied it. An entry marked without
// either stays marked until the integration reloads it.
const liftBrokenMark = (entry) => {
  if (entry.status !== 'markedBroken' || !isKnownCheckerStatus(entry.checkerStatus)) {
    return;
  }
  entry.status = entry.checkerStatus;
  delete entry.checkerStatus;
};

// Applies an editor's action on a link result to its entry, so the repaint
// that follows the click shows the new verdict at once. The checker is told
// separately through `ed11yDismissalUpdate`. Link verdicts live on the entry
// rather than in the test-keyed dismissal records, because Mark broken and
// lifting it change the result's test.
//
//   broken  Painted as marked broken. The checker's status is remembered.
//   ok      Hidden as marked OK. A site-wide Mark OK replaces Mark broken.
//   hide    Hidden for this editor; any broken mark stays.
//   reset   Verdict cleared; an editor who may mark links also lifts the
//           broken mark, as Restore clears the site-wide mark.
//
// Returns whether the result was a link result and the action was applied.
export function applyLinkVerdict(result, action) {
  const entry = result?.brokenLink;
  if (!entry) {
    return false;
  }
  switch (action) {
    case 'broken':
      if (entry.status !== 'markedBroken') {
        entry.checkerStatus = entry.status;
        entry.status = 'markedBroken';
      }
      delete entry.dismissed;
      return true;
    case 'ok':
      liftBrokenMark(entry);
      entry.dismissed = 'ok';
      return true;
    case 'hide':
      entry.dismissed = 'hide';
      return true;
    case 'reset':
      delete entry.dismissed;
      if (linkMarksAllowed()) {
        liftBrokenMark(entry);
      }
      return true;
    default:
      return false;
  }
}
