import { store } from '../../sa11y-js/utils/utils.js';

export const defaults = {
  // Default options.

  // Sa11y properties =======================

  // Target area to check
  checkRoot: false, // Editoria11y uses "checkRoots" below.
  fixedRoots: false, // Array of root elements to check, e.g. [editableEl].
  framePositioners: false, // Parallel array of wrapper elements outside each
  // iframe; framePositioners[i] offsets annotations for fixedRoots[i]. Use
  // false (or omit) when roots are in the main document.
  alertAttachTo: false, // Positioned element (or a selector for one) to
  // append alert buttons and highlights to, instead of panelAttachTo. They
  // are positioned relative to it, so they scroll and clip with it. Tips
  // still attach to panelAttachTo. If it leaves the page, alerts fall back to
  // panelAttachTo; pass a replacement to Ed11y.setAlertAttachTo().

  // Exclusions
  containerIgnore: '',
  contrastIgnore: '.sr-only',
  outlineIgnore: '',
  headerIgnore: '',
  headerIgnoreSpan: 'ed11y-element-heading-label, .ed11y-wrapper',
  headerIgnoreStrings: '',
  imageIgnore:
    'img[aria-hidden="true"], [aria-hidden="true"] img, ' +
    'img[role="presentation"], ' +
    'a[href][aria-label] img, button[aria-label] img, ' +
    'a[href][aria-labelledby] img, button[aria-labelledby] img',
  ignoreByTest: {},
  linkIgnore: '[aria-hidden="true"][tabindex="-1"]',
  linkIgnoreSpan: '.ed11y-element',
  linkIgnoreStrings: [], // @todo cms/documentation this changed to array
  // Called as (id, link) when the target of a same-page link is not on the page, with the ID as
  // written in the link and, if that is not known, decoded and encoded. Return true if the target
  // exists: an editor may not print IDs until the page is saved. Must answer synchronously.
  inPageTargetExists: null,
  ignoreContentOutsideRoots: false, // @todo cms/documentation was headingsOnlyFromCheckRoots

  // Control panel settings
  // aboutContent: '', // @todo implement?
  panelPosition: 'right', // @todo use?
  // showMovePanelToggle: true, // @todo implement?
  // checkAllHideToggles: false, // @todo implement?
  developerChecksOnByDefault: false, // @todo cms use?

  // Page outline
  showHinPageOutline: false,
  showTitleInPageOutline: false,

  // Image outline
  showImageOutline: true,
  editImageURLofCMS: '',
  relativePathImageSRC: '',
  relativePathImageID: '',
  ignoreEditImageURL: [],
  ignoreEditImageClass: [],

  // Other features
  delayCheck: 0,
  delayCustomCheck: 500,
  detectSPArouting: false,
  doNotRun: '',
  headless: false,
  selectorPath: false,
  shadowComponents: '',
  autoDetectShadowComponents: false,

  // Annotations
  showGoodImageButton: true,
  showGoodLinkButton: true,
  dismissAnnotations: true,
  dismissAll: true,
  ignoreHiddenOverflow: '', // Not yet implemented.
  insertAnnotationBefore: '',

  // Readability
  readabilityPlugin: false,
  readabilityRoot: 'main',
  readabilityIgnore: '',

  // Contrast
  contrastPlugin: false,
  contrastAlgorithm: 'AA',

  // Other plugins
  // Wait for external JS to insert results. Each external test listens for
  // `ed11yRunCustomTests`, pushes objects shaped like
  // { test, element, type, content, dismiss } onto Ed11y.State.results, then
  // dispatches `ed11yResume`. Echo the run ID to have late answers ignored:
  //   document.addEventListener('ed11yRunCustomTests', (e) => {
  //     const runId = e.detail.runId;
  //     // ...push results, then:
  //     document.dispatchEvent(new CustomEvent('ed11yResume', { detail: { runId } }));
  //   });
  // An answer whose runId is not the current run's is ignored; an answer
  // without one is counted for the current run. Tests that miss the 1000ms
  // deadline are dropped. Besides 'error' and 'warning', external tests
  // may push `type: 'link'` (broken link) or `type: 'linkManual'`
  // (unverifiable link); see utils/result-types.js, or hand link checker
  // results over through `brokenLinks` below instead. Any extra `data`
  // object on the result is echoed back in `ed11yResults` and
  // `ed11yDismissalUpdate`.
  // An alert about several elements can list them, in page order and with
  // its own `element` included, in `relatedElements`: the tip then outlines
  // them, steps through them and, if all are links, shows their URLs. Set
  // `relatedList: 'text'` to list the text of each element instead, links or
  // not.
  customTests: 0,
  customRules: [], // Rulebuilder. Provide an array of objects:
  /**
   * [
   *  {
   *  // Required:
   *  testKey        Machine name:    'myTest'
   *  testName       Tip title:       'My Test'
   *  tipContent     Tip HTML:        '<p>Hello.</p>'
   *  elementSet     State.Found set: 'Links'
   *
   *  // Optional:
   *  filterSelector CSS selector: '.bad:not(.ok)'
   *  includeText    Alert if string in text: ['annual report', 'form']
   *  caseSensitive  true/false (default)
   *  excludeText    Don't alert if string in text: ['print']
   *  dismissKey     'text', 'attributes' or 'html' (default)
   *  type           'warning' or 'error' (default)
   *  }
   *  {
   *   (another rule)
   *  }
   * ]
   */
  // Link checker results. List links to flag. Setting any enables
  // the Broken Links panel in the visualizer.
  // Editor actions emit an `ed11yDismissalUpdate` event with
  // a `hash`, `href` and `status` in `dismissData`. See
  // rulesets/broken-links.js for the status table. Provide:
  /**
   * {
   *  href         Required. The URL as the checker stored it.
   *  status       Required. The problem: 'broken' | 'unpublished' |
   *               'access' | 'unverifiable' | 'redirect' | 'serverError' |
   *               'markedBroken'
   *  reason       The checker's machine reason, e.g. 'invalid_email'. A
   *               reason listed under the status in LINK_REASONS gets its
   *               own title and tip; any other falls back to the status.
   *  dismissed    The verdict, if any: 'ok' (an editor marked the link OK
   *               site-wide) or 'hide' (this editor ignored the alert).
   *  checkerStatus  With status 'markedBroken': the checker's own finding,
   *               painted once the mark is lifted (Mark OK, or Restore by
   *               an editor who may mark links). Any status but
   *               'markedBroken', or 'unflagged' when the checker alone
   *               would not flag the link. Without it, a lifted mark stays
   *               painted until the page reloads.
   *  redirectsTo  Where a 'redirect' link now lands.
   *  hash         Opaque id echoed back in events. Defaults to the href.
   * }
   */
  brokenLinks: [],
  // Hosts whose links the checker stores as root-relative paths. The page's
  // own host always counts.
  brokenLinksInternalHosts: [],
  // Path prefixes the checker strips from internal links before storing
  // them, e.g. a subdirectory base path or a language prefix: ['/en'].
  brokenLinksPathPrefixes: [],
  // Query parameters that identify an internal link when the checker stores
  // only some of them; an anchor is matched without the others, e.g. an image
  // token: ['page']. Null keeps every parameter. External links are untouched.
  brokenLinksPreserveParams: null,
  // Query parameters the checker always drops from internal links, even with
  // no preserve list, e.g. those a report adds to its links: ['ed1ref'].
  brokenLinksStripParams: [],
  // Where to look for the flagged links: a CSS selector for the containers
  // the checker harvested, e.g. 'body' when it read menus and footers too.
  // False paints only links inside the check roots. Container ignores
  // (containerIgnore, ignoreElements) apply either way.
  brokenLinksRoots: false,
  // Whether flagged URLs are also painted where they are the source of
  // embedded content: the src of an iframe, embed, video, audio, source or
  // track. A <source> or <track> is painted on its player. Searched where
  // links are (brokenLinksRoots), with tips that speak of an embed.
  brokenLinksEmbeds: false,
  // Which link checker manual checks ('access', 'unverifiable', 'redirect',
  // 'serverError')
  // are painted like any other manual check. Statuses removed from this list
  // hide until the visualizer panel opens. A site with many links the checker
  // cannot verify is overwhelming; this convert checking to a manual task:
  //   brokenLinksShowChecks: ['redirect'],  // unverifiable and access hide
  //   brokenLinksShowChecks: [],            // every manual check hides
  brokenLinksShowChecks: ['access', 'unverifiable', 'redirect', 'serverError'],
  // Whether editors may Mark OK and Mark broken on flagged links. Null
  // follows allowOK.
  allowLinkMarks: null,
  linksAdvancedPlugin: true,
  formLabelsPlugin: true,
  embeddedContentPlugin: true,
  developerPlugin: false, // @todo CMS enable following
  externalDeveloperChecks: false,
  colourFilterPlugin: false,
  exportResultsPlugin: false,

  // Options for accName computation: Ignore ARIA on these elements.
  ignoreAriaOnElements: false, // e.g. 'h1,h2,h3,h4,h5,h6'
  ignoreTextInElements: false, // e.g. '.inner-node-hidden-in-CSS'

  // Shared properties for some checks
  susAltStopWords: '',
  linkStopWords: '',
  extraPlaceholderStopWords: '',
  imageWithinLightbox: '',
  initialHeadingLevel: [],
  // @todo document change?
  // Sets previous heading level for contentEditable fields.
  // With 'ignore' set, first heading level is ignored in editable zones.
  // This is ideal for systems with separate backend editing pages.
  // Set to 'inherit' for fields edited in a frontend context.
  /*
  [
    {
      selector: '.example-inherit',
      previousHeading: 'inherit',
    },
    {
      selector: '.example-l3',
      previousHeading: 3,
    },
  ],*/

  // Editoria11y Only ==============================
  // checkRoots: false, // todo document change
  // ignoreElements: '', // todo document change

  // Test keys drawn with the SEO icon instead of the warning/error glyph.
  // Replaces, rather than extends, this list: include the defaults to keep
  // them. Dismissed results keep the usual dismissed glyph.
  seoChecks: ['HREF_UNALIASED'],

  splitConfiguration: false,
  /*
  // List checks and config for reporting results not shown to editors.
  // If split configuration is set, the check and option keys must be present.
  syncOnlyConfiguration {
    checks: [], // Test keys defined below to not be display on page.

    options: {
      checkRoot: false,
      containerIgnore: '',
      contrastIgnore: '.sr-only',
      outlineIgnore: '',
      headerIgnore: '',
      imageIgnore: '',
      linkIgnore: '[aria-hidden][tabindex="-1"]',
    },
  }
  */

  // Set alertModes:
  alertMode: 'userPreference',
  // 'headless': do not draw run
  // 'userPreference: respect user preference.
  // 'polite': open for new issues.
  // 'assertive': open for any issues.
  // 'active': always open.
  // CMS integrations can switch between polite & headless at runtime.
  inlineAlerts: true,
  watchForChanges: 'checkRoots', // 'document', false, 'checkRoots';

  // This covers CKEditor, TinyMCE and Gutenberg. Being less specific may help performance.
  editableContent:
    '[contenteditable="true"]:not(.gutenberg__editor [contenteditable]), .gutenberg__editor .run-run-skeleton__content',

  // Dismissed alerts
  currentPage: window.location.pathname,
  allowHide: true, // Enables end-user ignore button
  allowOK: true, // Enables end-user mark OK button
  syncedDismissals: false, // Provide empty or populated object {} to enable sync functions
  pepper: window.location.hostname, // Provide a string to seed hashes.
  reportsURL: false, // Provides a link to site-wide reports
  showDismissed: false, // start panel with dismissed items visible; used when coming directly from a dashboard

  // Hide all alerts if these elements are absent, e.g., ".edit-button"
  // Used to not heckle editors on pages they cannot fix; they can still click a "show hidden" button to check manually.
  ignoreAllIfAbsent: false,
  ignoreAllIfPresent: false, // @todo CMS test.

  // Disable checker altogether if these elements are present or absent, e.g., ".live-editing-toolbar, .frontpage" or ".editable-content"
  preventCheckingIfPresent: false,
  preventCheckingIfAbsent: false,

  // Disable the "is this element visible" check on themes that have 0-height elements.
  checkVisible: true,

  // Selector list for elements where the tip opening JS should wait for your theme to modify the DOM or CSS before opening the tip.
  hiddenHandlers: '',

  panelOffsetX: 'min(25px, 2vw)',
  panelOffsetY: 'min(25px, 2vh)',
  panelNoCover: '', // select other buttons to avoid.
  panelAttachTo: document.body,

  // Selector list for elements that hide overflow, truncating buttons.
  constrainButtons: false,

  // Interface
  theme: 'sleekTheme',
  sleekTheme: {
    bg: '#eff2ff',
    bgHighlight: '#7b1919',
    bgOutlines: '#276499',
    code: '#b2cbff',
    text: '#20160c',
    primary: '#276499',
    primaryText: '#eff2ff',
    button: 'transparent', // deprecate?
    panelBar: '#1e517c',
    panelBarText: '#fffdf7',
    panelBarShadow: '0 0 0 1px #276499',
    activeTab: '#276499',
    activeTabText: '#fffffe',
    focusRing: '#007aff',
    outlineWidth: '1px',
    borderRadius: '3px',
    ok: '#1f5381',
    warning: 'rgb(250, 216, 89)',
    warningText: '#20160c',
    alert: 'rgb(184, 5, 25)',
    alertText: '#f4f7ff',
  },
  darkTheme: {
    bg: '#0a2051',
    bgHighlight: '#7b1919',
    bgOutlines: '#f4f7ff',
    code: '#cbd8f3',
    text: '#f4f7ff',
    primary: '#cbd8f3', // '#3052a0',
    primaryText: '#00081d', // '#f4f7ff',
    button: 'transparent',
    panelBar: '#3052a0',
    panelBarText: '#f4f7ff',
    panelBarShadow: 'inset 0 0 1px, 0 0 0 1px #0a2051',
    activeTab: '#0a2051',
    activeTabText: '#fffffe',
    focusRing: 'cyan',
    outlineWidth: '2px',
    borderRadius: '3px',
    ok: '#0a307a',
    warning: 'rgb(250, 216, 89)',
    warningText: '#20160c',
    alert: 'rgb(184, 5, 25)',
    alertText: '#f4f7ff',
  },
  lightTheme: {
    bg: '#fffffe',
    bgHighlight: '#7b1919',
    bgOutlines: '#0a307a',
    code: '#b2cbff',
    text: '#20160c',
    primary: '#0a307a',
    primaryText: '#fffdf7',
    panelBar: '#0a307a',
    panelBarText: '#f4f7ff',
    panelBarShadow: '0 0 0 1px #0a307a',
    button: 'transparent',
    activeTab: '#b9c0cf',
    activeTabText: '#20160c',
    focusRing: '#007aff',
    outlineWidth: '0px',
    borderRadius: '3px',
    ok: '#0a307a',
    warning: 'rgb(250, 216, 89)',
    warningText: '#20160c',
    alert: 'rgb(184, 5, 25)',
    alertText: '#f4f7ff',
  },
  // Base z-index for buttons.
  // 1299 maximizes TinyMCE compatibility.
  buttonZIndex: 1299,
  // CSS overrides and additions.

  baseFontSize: 'clamp(14px, 1.6vw, 16px)',
  baseFontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif',

  linksUrls: false, // get from language pack
  linksMeaningless: false, // get from language pack
  // CMS text shown in place of an empty alt (e.g. WP's "This image has an
  // empty alt attribute; its file name is %s"). String entries match the start
  // of the alt; RegExp entries are used as authored, for templates whose
  // variable part can come first. Bidi control characters are ignored.
  altPlaceholder: [],

  editLinks: false, // Add links to edit content in tooltips.

  userPrefersShut: store.getItem('editoria11yShow') === '0',

  // Sa11y checks ==================
  checks: {
    // Sa11y: Heading checks
    HEADING_SKIPPED_LEVEL: {
      type: 'warning',
    },
    HEADING_EMPTY_WITH_IMAGE: true,
    HEADING_EMPTY: true,
    HEADING_FIRST: {
      type: 'warning',
    }, // @todo CMS
    HEADING_LONG: {
      maxLength: 170,
    },
    HEADING_MISSING_ONE: false,
    HEADING_UNPRONOUNCEABLE: true, // @todo

    // Sa11y: Image checks
    MISSING_ALT_LINK: true,
    MISSING_ALT_LINK_HAS_TEXT: true,
    MISSING_ALT: true,
    IMAGE_DECORATIVE_CAROUSEL: false, // Todo consider.
    LINK_IMAGE_NO_ALT_TEXT: {
      type: 'error',
    },
    LINK_IMAGE_TEXT: false, // Not interested.
    IMAGE_FIGURE_DECORATIVE: {
      type: 'warning',
    }, // New
    IMAGE_DECORATIVE: {
      type: 'warning',
    },
    LINK_ALT_FILE_EXT: true,
    ALT_FILE_EXT: true,
    LINK_PLACEHOLDER_ALT: true,
    ALT_PLACEHOLDER: true,
    LINK_SUS_ALT: true,
    SUS_ALT: true,
    LINK_IMAGE_LONG_ALT: {
      maxLength: 160,
    },
    IMAGE_ALT_TOO_LONG: {
      maxLength: 160,
    },
    LINK_IMAGE_ALT: false, // Not interested.
    LINK_IMAGE_ALT_AND_TEXT: true,
    IMAGE_FIGURE_DUPLICATE_ALT: true,
    IMAGE_PASS: false, // Could be used to visualize alt content.
    ALT_UNPRONOUNCEABLE: true,
    LINK_ALT_UNPRONOUNCEABLE: true,
    ALT_MAYBE_BAD: {
      minLength: 15,
    },
    LINK_ALT_MAYBE_BAD: {
      minLength: 15,
    },
    ALT_MAYBE_BAD_WARNING: true,
    LINK_ALT_MAYBE_BAD_WARNING: true,
    SVG_NO_ACCESSIBLE_NAME: true,

    // Sa11y: Link checks
    DUPLICATE_TITLE: false, // Todo pro.
    LINK_EMPTY_LABELLEDBY: false, // Todo pro.
    LINK_EMPTY_NO_LABEL: true,
    LINK_STOPWORD: {
      type: 'warning',
    },
    LINK_STOPWORD_ARIA: false, // Todo pro.
    LINK_SYMBOLS: true,
    LINK_CLICK_HERE: false,
    LINK_DOI: true, // Todo consider.
    LINK_URL: {
      maxLength: 20,
    },
    LINK_LABEL: {
      dismissAll: true,
    },
    LINK_EMPTY: true,
    LINK_IDENTICAL_NAME: false, // Todo pro.
    LINK_NEW_TAB: true,
    LINK_FILE_EXT: true,
    LINK_UNPRONOUNCEABLE: true,
    LINK_MAYBE_BUTTON: true,

    // Form label checks module not yet enabled.
    // Todo pro.
    LABELS_MISSING_IMAGE_INPUT: false,
    LABELS_INPUT_RESET: false,
    LABELS_MISSING_LABEL: false,
    LABELS_ARIA_LABEL_INPUT: false,
    LABELS_NO_FOR_ATTRIBUTE: false,
    LABELS_PLACEHOLDER: false,
    ARIA_INPUT_FIELD_NAME: false,

    // Embedded content checks
    EMBED_AUDIO: {
      sources: '',
    },
    EMBED_VIDEO: {
      sources: 'youtube-nocookie.com',
    },
    EMBED_DATA_VIZ: {
      sources: '',
    },
    EMBED_UNFOCUSABLE: true,
    EMBED_GENERAL: true,
    EMBED_MISSING_TITLE: true,

    // Quality assurance checks
    QA_BAD_LINK: {
      sources: '',
    }, // useless without sources.
    // Editoria11y checks in rulesets/custom-ruleset.js. Both are opt-in.
    // true, or { maxWords: 300 }: words allowed between headings.
    QA_NO_SUBHEADINGS: false,
    // { patterns: ['^/node/\\d+/?(?:\\?|$)'] }: regular expressions tested
    // against the path and query string of links to the page's own host.
    // Useless without patterns.
    HREF_UNALIASED: false,
    QA_STRONG_ITALICS: true,
    QA_IN_PAGE_LINK: true,
    QA_DOCUMENT: false, // Todo CMS consider.
    QA_PDF: {
      sources: "a[href$='.pdf'], a[href*='.pdf?'], a[href*='/pdf/']",
      dismissAll: true,
    },
    QA_BLOCKQUOTE: true,
    QA_FAKE_HEADING: true,
    QA_FAKE_LIST: true,
    QA_UPPERCASE: true,
    QA_UNDERLINE: true,
    QA_SUBSCRIPT: true,
    QA_NESTED_COMPONENTS: false, // Todo pro.
    QA_JUSTIFY: true, // Todo pro.
    QA_SMALL_TEXT: false, // Todo pro.
    SUMMARY_EMPTY: true,
    TABLES_MISSING_HEADINGS: true,
    TABLES_SEMANTIC_HEADING: true,
    TABLES_EMPTY_HEADING: true,
    TABLES_INVALID_HEADERS_REF: true,
    TABLES_SINGLE_COLUMN: true,
    TABLES_SINGLE_CELL: true,

    // Sa11y: Meta checks
    META_LANG: false, // Todo pro.
    META_SCALABLE: false, // Not interested.
    META_MAX: false, // Not interested.
    META_REFRESH: false, // Todo pro.
    META_LANG_VALID: false,
    META_LANG_SUGGEST: false,
    META_TITLE_UNDESCRIPTIVE: false,
    PAGE_LANG_CONFIDENCE: false,

    // Sa11y: Language checks
    LANG_OF_PARTS: true,
    LANG_MISMATCH: true,
    LANG_OF_PARTS_ALT: true,

    // Sa11y: Developer checks
    DUPLICATE_ID: false,
    META_TITLE: false,
    UNCONTAINED_LI: false,
    TABINDEX_ATTR: false,
    HIDDEN_FOCUSABLE: false,
    LABEL_IN_NAME: false,
    BTN_EMPTY: false,
    BTN_EMPTY_LABELLEDBY: false,
    BTN_ROLE_IN_NAME: false,
    BTN_UNPRONOUNCEABLE: true, // @todo
    EMBED_VIDEO_AUTOPLAY: true,

    // Sa11y: Contrast checks
    // Todo pro.
    CONTRAST_WARNING: false, // dismissAll
    CONTRAST_INPUT: false,
    CONTRAST_ERROR: false,
    CONTRAST_PLACEHOLDER: false,
    CONTRAST_PLACEHOLDER_UNSUPPORTED: false, // Show error on unsupported color spaces.
    CONTRAST_ERROR_GRAPHIC: false,
    CONTRAST_WARNING_GRAPHIC: false, // Don't enable.
    CONTRAST_UNSUPPORTED: false, // Show error on unsupported color spaces.

    // @todo remove from CMS and deprecate.
    // EMBED_CUSTOM: { sources: '#embed', },
  },
};
