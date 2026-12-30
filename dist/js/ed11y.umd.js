/*!
			* Editoria11y accessibility checker
			* @version 3.0.5-1230
			* @author John Jameson
			* @license GPLv2
			* @copyright © 2026 Princeton University.
			* GitHub: git+https://itmaybejj@github.com/itmaybejj/editoria11y.git
		**/
    /*!
      * Sa11y, the accessibility quality assurance assistant.
      * @version dev-5.1.1
      * @author Adam Chaboryk
      * @license GPL-2.0-or-later
      * @copyright © 2020 - 2026 Toronto Metropolitan University.
      * @contact adam.chaboryk@torontomu.ca
      * GitHub: git+https://github.com/ryersondmp/sa11y.git | Website: https://sa11y.netlify.app
      * The above copyright notice shall be included in all copies or substantial portions of the Software.
    **/
(function(global, factory) {
  typeof exports === "object" && typeof module !== "undefined" ? factory(exports) : typeof define === "function" && define.amd ? define(["exports"], factory) : (global = typeof globalThis !== "undefined" ? globalThis : global || self, factory(global.Ed11y = {}));
})(this, (function(exports2) {
  "use strict";
  const Lang = {
    langStrings: {},
    addI18n(strings) {
      this.langStrings = strings;
    },
    _(string) {
      return this.translate(string);
    },
    sprintf(string, ...args) {
      let transString = this._(string);
      transString = this.prepHTML(transString);
      if (args?.length) {
        args.forEach((_arg, index) => {
          transString = transString.replace(/%\([a-zA-Z_]+\)/, `<span data-arg='${index}'></span>`);
        });
      }
      const el = document.createElement("div");
      el.innerHTML = transString;
      if (args?.length) {
        args.forEach((arg, index) => {
          const replacement = el.querySelector(`[data-arg="${index}"]`);
          if (!replacement || arg === null) return;
          replacement.textContent = this.truncateString(String(arg), 300);
        });
      }
      return el;
    },
    translate(string) {
      return this.langStrings[string] || string;
    },
    /**
     * Returns a word list (e.g. 'CLICK', 'LINK_STOPWORDS') from the language file. For a missing or
     * malformed entry it returns an empty array, so a custom or outdated language object disables
     * that matching instead of crashing: translate() would return the key itself, a string.
     * @param {string} key - The language file key of an array of strings.
     * @returns {string[]} The list, without non-string entries.
     */
    list(key) {
      const value = this.langStrings[key];
      return Array.isArray(value) ? value.filter((entry) => typeof entry === "string") : [];
    },
    prepHTML($el) {
      return $el.replaceAll(/<hr>/g, '<hr aria-hidden="true">').replaceAll(/<a[\s]href=/g, '<a target="_blank" rel="noopener noreferrer" href=').replaceAll(/<\/a>/g, `<span class="visually-hidden"> (${Lang._("NEW_TAB")})</span></a>`).replaceAll(/{C}/g, 'class="colour"').replaceAll(/{B}/g, 'class="badge"').replaceAll(/{ALT}/g, `<strong class="badge">${Lang._("ALT")}</strong>`).replaceAll(
        /{L}/g,
        `<strong class="badge"><span class="link-icon"></span><span class="visually-hidden">${Lang._("LINKED")}</span></strong>`
      );
    },
    truncateString(string, maxLength) {
      const truncatedString = string.substring(0, maxLength).trimEnd();
      return string.length > maxLength ? `${truncatedString}...` : string;
    }
  };
  const defaultOptions = {
    // Target area to check
    checkRoot: "body",
    fixedRoots: false,
    // Exclusions
    containerIgnore: ".sa11y-ignore",
    contrastIgnore: ".sr-only",
    outlineIgnore: "",
    headerIgnore: "",
    headerIgnoreSpan: "",
    headerIgnoreStrings: "",
    imageIgnore: "",
    linkIgnore: "",
    linkIgnoreSpan: "",
    linkIgnoreStrings: [],
    // Called as (id, link) when the target of a same-page link is not on the page. Return true if
    // the host knows it exists, e.g. an editor that does not print ids until the page is saved.
    inPageTargetExists: null,
    paragraphIgnore: "table p",
    ignoreContentOutsideRoots: false,
    ignoreByTest: {
      LABELS_ARIA_LABELS_INPUT: ':is(header, footer) [type="search"]',
      LABELS_PLACEHOLDER: ':is(header, footer) [type="search"]'
    },
    // Control panel settings
    aboutContent: "",
    panelPosition: "right",
    showMovePanelToggle: true,
    checkAllHideToggles: false,
    developerChecksOnByDefault: false,
    // Page outline
    showHinPageOutline: false,
    showTitleInPageOutline: true,
    // Image outline
    showImageOutline: true,
    editImageURLofCMS: "",
    relativePathImageSRC: "",
    relativePathImageID: "",
    ignoreEditImageURL: [],
    ignoreEditImageClass: [],
    // Other features
    delayCheck: 0,
    delayCustomCheck: 500,
    detectSPArouting: false,
    doNotRun: "",
    headless: false,
    selectorPath: false,
    shadowComponents: "",
    autoDetectShadowComponents: false,
    pepper: window.location.hostname,
    // Provide a string to seed hashes.
    unitTestMode: false,
    // Annotations
    showGoodImageButton: true,
    showGoodLinkButton: true,
    dismissAnnotations: true,
    dismissAll: true,
    ignoreHiddenOverflow: "",
    insertAnnotationBefore: "",
    // Readability
    readabilityPlugin: true,
    readabilityRoot: "body",
    readabilityIgnore: "",
    // Contrast
    contrastPlugin: true,
    contrastAlgorithm: "AA",
    // AA, AAA, APCA
    // Other plugins
    // With 'listen', add results when `sa11y-custom-checks` fires, then dispatch `sa11y-resume`
    // within `delayCustomCheck` ms. Later answers are ignored. If your checks are asynchronous,
    // echo the run ID, so that an answer to an earlier check is ignored too:
    //   document.addEventListener('sa11y-custom-checks', async ({ detail: { runId } }) => {
    //     // ...
    //     document.dispatchEvent(new CustomEvent('sa11y-resume', { detail: { runId } }));
    //   });
    customChecks: false,
    formLabelsPlugin: true,
    embeddedContentPlugin: true,
    developerPlugin: true,
    externalDeveloperChecks: false,
    colourFilterPlugin: true,
    exportResultsPlugin: false,
    // Options for accName computation: Ignore ARIA on these elements.
    ignoreAriaOnElements: false,
    // e.g. 'h1,h2,h3,h4,h5,h6'
    ignoreTextInElements: false,
    // e.g. '.inner-node-hidden-in-CSS'
    // Shared properties for some checks
    altPlaceholder: [],
    // Strings (prefix match) and/or RegExp objects (as authored).
    susAltStopWords: "",
    linkStopWords: "",
    extraPlaceholderStopWords: "",
    imageWithinLightbox: "",
    initialHeadingLevel: [],
    // Shared properties for page language detection
    langOfPartsPlugin: false,
    langOfPartsCache: true,
    // All checks
    checks: {
      // Heading checks
      HEADING_SKIPPED_LEVEL: true,
      HEADING_EMPTY_WITH_IMAGE: true,
      HEADING_EMPTY: true,
      HEADING_FIRST: true,
      HEADING_LONG: {
        maxLength: 170
      },
      HEADING_MISSING_ONE: true,
      HEADING_UNPRONOUNCEABLE: true,
      // Image checks
      MISSING_ALT_LINK: true,
      MISSING_ALT_LINK_HAS_TEXT: true,
      MISSING_ALT: true,
      IMAGE_DECORATIVE_CAROUSEL: {
        sources: ".carousel"
      },
      LINK_IMAGE_NO_ALT_TEXT: true,
      LINK_IMAGE_TEXT: true,
      IMAGE_FIGURE_DECORATIVE: true,
      IMAGE_DECORATIVE: true,
      LINK_ALT_FILE_EXT: true,
      ALT_FILE_EXT: true,
      LINK_PLACEHOLDER_ALT: true,
      ALT_PLACEHOLDER: true,
      LINK_SUS_ALT: true,
      SUS_ALT: true,
      LINK_IMAGE_LONG_ALT: {
        maxLength: 250
      },
      IMAGE_ALT_TOO_LONG: {
        maxLength: 250
      },
      LINK_IMAGE_ALT: {
        dismissAll: true
      },
      LINK_IMAGE_ALT_AND_TEXT: true,
      IMAGE_FIGURE_DUPLICATE_ALT: true,
      IMAGE_PASS: {
        dismissAll: true
      },
      ALT_UNPRONOUNCEABLE: true,
      LINK_ALT_UNPRONOUNCEABLE: true,
      ALT_MAYBE_BAD: {
        minLength: 15
      },
      LINK_ALT_MAYBE_BAD: {
        minLength: 15
      },
      ALT_MAYBE_BAD_WARNING: true,
      LINK_ALT_MAYBE_BAD_WARNING: true,
      // Link checks
      DUPLICATE_TITLE: {
        dismissAll: true
      },
      LINK_EMPTY_LABELLEDBY: true,
      LINK_EMPTY_NO_LABEL: true,
      LINK_STOPWORD: true,
      LINK_STOPWORD_ARIA: true,
      LINK_SYMBOLS: true,
      LINK_CLICK_HERE: true,
      LINK_DOI: {
        dismissAll: true
      },
      LINK_URL: {
        maxLength: 40
      },
      LINK_LABEL: {
        dismissAll: true
      },
      LINK_EMPTY: true,
      LINK_IDENTICAL_NAME: {
        dismissAll: true
      },
      LINK_NEW_TAB: {
        dismissAll: true
      },
      LINK_FILE_EXT: true,
      LINK_UNPRONOUNCEABLE: true,
      // Form labels checks
      LABELS_MISSING_IMAGE_INPUT: true,
      LABELS_INPUT_RESET: true,
      LABELS_MISSING_LABEL: true,
      LABELS_NO_FOR_ATTRIBUTE: true,
      LABELS_PLACEHOLDER: true,
      LABELS_ARIA_LABEL_INPUT: true,
      ARIA_INPUT_FIELD_NAME: true,
      // Embedded content checks
      EMBED_AUDIO: {
        sources: ""
      },
      EMBED_VIDEO: {
        sources: ""
      },
      EMBED_VIDEO_AUTOPLAY: true,
      EMBED_DATA_VIZ: {
        sources: ""
      },
      EMBED_UNFOCUSABLE: true,
      EMBED_MISSING_TITLE: true,
      EMBED_GENERAL: true,
      // Quality assurance checks
      QA_BAD_LINK: {
        sources: ""
      },
      QA_STRONG_ITALICS: true,
      QA_IN_PAGE_LINK: true,
      QA_DOCUMENT: {
        sources: "",
        dismissAll: true
      },
      QA_PDF: {
        sources: "",
        dismissAll: true
      },
      QA_BLOCKQUOTE: true,
      TABLES_SINGLE_COLUMN: true,
      TABLES_SINGLE_CELL: true,
      TABLES_MISSING_HEADINGS: true,
      TABLES_SEMANTIC_HEADING: true,
      TABLES_EMPTY_HEADING: true,
      TABLES_INVALID_HEADERS_REF: true,
      QA_FAKE_HEADING: true,
      QA_FAKE_LIST: true,
      QA_UPPERCASE: true,
      QA_UNDERLINE: true,
      QA_SUBSCRIPT: true,
      QA_NESTED_COMPONENTS: {
        sources: ""
      },
      QA_JUSTIFY: {
        dismissAll: true
      },
      QA_SMALL_TEXT: {
        dismissAll: true
      },
      // Meta checks
      META_LANG: true,
      META_LANG_VALID: true,
      META_LANG_SUGGEST: true,
      META_SCALABLE: true,
      META_MAX: true,
      META_REFRESH: true,
      PAGE_LANG_CONFIDENCE: {
        confidence: 0.95
      },
      LANG_OF_PARTS: true,
      LANG_MISMATCH: true,
      LANG_OF_PARTS_ALT: true,
      // Developer checks
      DUPLICATE_ID: true,
      META_TITLE: true,
      META_TITLE_UNDESCRIPTIVE: true,
      UNCONTAINED_LI: true,
      TABINDEX_ATTR: true,
      HIDDEN_FOCUSABLE: true,
      LABEL_IN_NAME: true,
      BTN_EMPTY: true,
      BTN_EMPTY_LABELLEDBY: true,
      BTN_ROLE_IN_NAME: true,
      LINK_MAYBE_BUTTON: true,
      BTN_UNPRONOUNCEABLE: true,
      SVG_NO_ACCESSIBLE_NAME: true,
      SUMMARY_EMPTY: true,
      // Contrast checks
      CONTRAST_WARNING: {
        dismissAll: true
      },
      CONTRAST_INPUT: true,
      CONTRAST_ERROR: true,
      CONTRAST_PLACEHOLDER: true,
      CONTRAST_PLACEHOLDER_UNSUPPORTED: true,
      CONTRAST_ERROR_GRAPHIC: true,
      CONTRAST_WARNING_GRAPHIC: {
        dismissAll: true
      },
      CONTRAST_UNSUPPORTED: {
        dismissAll: true
      }
    }
  };
  const State = {
    option: { ...defaultOptions },
    results: [],
    headingOutline: [],
    imageResults: [],
    counts: {
      error: 0,
      warning: 0,
      dismissed: 0
    },
    customChecks: {
      running: false,
      finished: 0
    },
    dismissedResults: [],
    start: 0,
    // Goes up with every check. Not reset, or an old check could be mistaken for a new one.
    runId: 0
  };
  function removeAlert() {
    if (State.option.headless) return;
    const Sa11yPanel = document.querySelector("sa11y-control-panel").shadowRoot;
    const alert = Sa11yPanel.getElementById("panel-alert");
    const alertText = Sa11yPanel.getElementById("panel-alert-text");
    const alertPreview = Sa11yPanel.getElementById("panel-alert-preview");
    alert.classList.remove("active");
    alertPreview.classList.remove("panel-alert-preview");
    while (alertText.firstChild) {
      alertText.removeChild(alertText.firstChild);
    }
    while (alertPreview.firstChild) {
      alertPreview.removeChild(alertPreview.firstChild);
    }
  }
  function createAlert(alertMessage, errorPreview, extendedPreview, dismissable = false) {
    if (State.option.headless) return;
    const storageKey = dismissable ? `sa11y-dismissed-alert-${alertMessage.textContent.substring(0, 20)}` : "";
    if (dismissable && store.getItem(storageKey)) return;
    removeAlert();
    const Sa11yPanel = document.querySelector("sa11y-control-panel").shadowRoot;
    const alert = Sa11yPanel.getElementById("panel-alert");
    const alertText = Sa11yPanel.getElementById("panel-alert-text");
    const alertPreview = Sa11yPanel.getElementById("panel-alert-preview");
    const alertClose = Sa11yPanel.getElementById("close-alert");
    const skipButton = Sa11yPanel.getElementById("skip-button");
    alert.classList.add("active");
    if (typeof alertMessage === "string") {
      alertText.textContent = alertMessage;
    } else {
      alertText.appendChild(alertMessage);
    }
    alertPreview.innerHTML = "";
    if (dismissable) {
      const dismissBtn = document.createElement("button");
      dismissBtn.setAttribute("type", "button");
      dismissBtn.setAttribute("class", "dismiss-alert");
      dismissBtn.textContent = Lang._("Dismiss");
      dismissBtn.id = "dismiss-alert";
      dismissBtn.setAttribute("aria-labelledby", "dismiss-alert alert-heading");
      dismissBtn.setAttribute("aria-describedby", "panel-alert-text");
      dismissBtn.addEventListener("click", () => {
        store.setItem(storageKey, "true");
        closeAlert();
      });
      alertText.appendChild(dismissBtn);
    }
    setTimeout(() => alertClose.focus(), 300);
    function closeAlert() {
      removeAlert();
      const focusTarget = skipButton.hasAttribute("disabled") ? Sa11yPanel.getElementById("toggle") : skipButton;
      focusTarget.focus();
    }
    alertClose.addEventListener("click", closeAlert);
    alert.onkeydown = (e) => {
      const evt = e || window.event;
      if (evt.key === "Escape" && alert.classList.contains("active")) {
        closeAlert();
      }
    };
  }
  const Constants = /* @__PURE__ */ (function myConstants() {
    const Global = {};
    function initializeGlobal() {
      Global.html = document.querySelector("html");
      Global.shadowDetection = State.option.shadowComponents.length > 0 || State.option.autoDetectShadowComponents === true;
      const panelPositions = /* @__PURE__ */ new Set(["top-left", "top-right", "left", "right"]);
      const positionValue = State.option.panelPosition?.trim().toLowerCase();
      Global.panelPosition = panelPositions.has(positionValue) ? positionValue : "right";
      Global.contrastAlgorithm = State.option.contrastAlgorithm.toUpperCase();
      let reducedMotion = false;
      if (typeof window.matchMedia === "function") {
        reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      }
      Global.scrollBehaviour = !reducedMotion || reducedMotion.matches ? "auto" : "smooth";
      Global.langDirection = Global.html.getAttribute("dir")?.trim()?.toLowerCase() === "rtl" ? "rtl" : "ltr";
      if (State.option.checks.QA_DOCUMENT !== false) {
        const defaultDocumentSources = 'a[href$=".doc"], a[href$=".docx"], a[href*=".doc?"], a[href*=".docx?"], a[href$=".ppt"], a[href$=".pptx"], a[href*=".ppt?"], a[href*=".pptx?"], a[href^="https://drive.google.com/file"], a[href^="https://docs.google."], a[href^="https://sway."]';
        Global.documentSources = State.option.checks.QA_DOCUMENT.sources ? `${defaultDocumentSources}, ${State.option.checks.QA_DOCUMENT.sources}` : defaultDocumentSources;
      } else {
        Global.documentSources = false;
      }
      if (State.option.checks.QA_PDF !== false) {
        Global.pdfSources = State.option.checks.QA_PDF.sources ? State.option.checks.QA_PDF.sources : 'a[href$=".pdf"], a[href*=".pdf?"], a[href*="/pdf/"], a[href*="/PDF/"]';
      } else {
        Global.pdfSources = false;
      }
      const susAltWords = State.option.susAltStopWords ? State.option.susAltStopWords.split(",").map((word) => word.trim()).filter(Boolean) : Lang.list("SUS_ALT_STOPWORDS");
      Global.susAltWords = new Map(
        susAltWords.map((word) => [foldForMatching(word), word]).filter(([folded]) => folded)
      );
      Global.placeholderAltSet = new Set(Lang.list("PLACEHOLDER_ALT_STOPWORDS").map(foldForMatching));
      const altPlaceholder = Array.isArray(State.option.altPlaceholder) ? State.option.altPlaceholder.map(stripBidiControls) : stripBidiControls(State.option.altPlaceholder);
      Global.altPlaceholderPattern = generateRegexString(altPlaceholder, true);
      Global.linkIgnoreStringPattern = generateRegexString(State.option.linkIgnoreStrings);
      Global.unpronounceablePattern = /[\p{L}\p{N}\p{Extended_Pictographic}]/u;
      Global.extraPlaceholderStopWords = State.option.extraPlaceholderStopWords.split(",").map((word) => foldForMatching(word.trim())).filter(Boolean);
      Global.headerStringExclusionPattern = generateRegexString(State.option.headerIgnoreStrings);
      const customStopWords = State.option.linkStopWords ? State.option.linkStopWords.split(",").map((word) => word.toLowerCase().trim()) : [];
      Global.linkStopWords = new Set(
        [...Lang.list("LINK_STOPWORDS"), ...customStopWords].map(normalizeStopWord).filter(Boolean)
      );
      Global.linkIgnoreStrings = new Set(
        State.option.linkIgnoreStrings.map((word) => word.toLowerCase())
      );
      Global.clickRegex = generateRegexString(Lang.list("CLICK").map(foldForMatching));
      Global.newWindowRegex = generateRegexString(
        Lang.list("NEW_WINDOW_PHRASES").map(foldForMatching)
      );
      const defaultFileTypes = [
        "pdf",
        "doc",
        "docx",
        "word",
        "mp3",
        "ppt",
        "text",
        "pptx",
        "txt",
        "exe",
        "dmg",
        "rtf",
        "windows",
        "macos",
        "csv",
        "xls",
        "xlsx",
        "mp4",
        "mov",
        "avi",
        "zip"
      ];
      Global.fileTypeRegex = generateRegexString(defaultFileTypes);
      Global.linkIgnorePattern = generateRegexString(State.option.linkIgnoreStrings);
      const videoSources = State.option.checks.EMBED_VIDEO.sources;
      const defaultVideoSources = 'video, [src*="Video"], [src*="video"], [src*="watch"], [src*="youtube.com"], [src*="vimeo.com"], [src*="panopto.com"], [src*="wistia.com"], [src*="dailymotion.com"], [src*="brightcove.com"], [src*="vidyard.com"]';
      if (videoSources) {
        const videos = videoSources.split(/\s*[\s,]\s*/).map(($el) => `[src*="${$el}"]`);
        Global.VideoSources = `${defaultVideoSources}, ${videos.join(", ")}`;
      } else {
        Global.VideoSources = defaultVideoSources;
      }
      const audioSources = State.option.checks.EMBED_AUDIO.sources;
      const defaultAudioSources = 'audio, [src*="soundcloud.com"], [src*="simplecast.com"], [src*="podbean.com"], [src*="buzzsprout.com"], [src*="blubrry.com"], [src*="transistor.fm"], [src*="fusebox.fm"], [src*="libsyn.com"], [src*="spotify.com"], [src*="podcasts.apple.com"], [src*="castbox.fm"], [src*="megaphone.fm"], [src*="spreaker.com"], [src*="anchor.fm"], [src*="rss.com"], [src*="redcircle.com"]';
      if (audioSources) {
        const audio = audioSources.split(/\s*[\s,]\s*/).map(($el) => `[src*="${$el}"]`);
        Global.AudioSources = `${defaultAudioSources}, ${audio.join(", ")}`;
      } else {
        Global.AudioSources = defaultAudioSources;
      }
      const dataVizSources = State.option.checks.EMBED_DATA_VIZ.sources;
      const defaultDataVizSources = '[src*="datastudio"], [src*="tableau"], [src*="lookerstudio"], [src*="powerbi"], [src*="qlik"]';
      if (dataVizSources) {
        const data = dataVizSources.split(/\s*[\s,]\s*/).map(($el) => `[src*="${$el}"]`);
        Global.VisualizationSources = `${defaultDataVizSources}, ${data.join(", ")}`;
      } else {
        Global.VisualizationSources = defaultDataVizSources;
      }
      Global.AllEmbeddedContent = `${Global.VideoSources}, ${Global.AudioSources}, ${Global.VisualizationSources}`;
    }
    const Root = {};
    function initializeRoot(desiredRoot, desiredReadabilityRoot, fixedRoots) {
      Root.areaToCheck = [];
      Root.Readability = [];
      if (fixedRoots) {
        Root.areaToCheck = fixedRoots;
        Root.Readability = fixedRoots;
        return;
      }
      try {
        const roots = document.querySelectorAll(desiredRoot);
        if (roots.length > 0) {
          roots.forEach((root) => {
            Constants.Root.areaToCheck.push(root);
          });
        } else {
          console.error(`Sa11y: The target root (${desiredRoot}) does not exist.`);
        }
      } catch {
        Root.areaToCheck.length = 0;
      }
      if (Root.areaToCheck.length === 0 && Global.headless === false) {
        createAlert(Lang.sprintf("MISSING_ROOT", desiredRoot));
        Root.areaToCheck.push(document.body);
      }
      try {
        const roots = document.querySelectorAll(desiredReadabilityRoot);
        if (roots.length > 0) {
          roots.forEach((root) => {
            Constants.Root.Readability.push(root);
          });
        } else {
          Root.Readability = Root.areaToCheck;
          console.error(
            `Sa11y: The target readability root (${desiredReadabilityRoot}) does not exist.`
          );
          setTimeout(() => {
            const { readabilityDetails, readabilityToggle } = Constants.Panel;
            const readabilityOn = readabilityToggle?.getAttribute("aria-pressed") === "true";
            const alert = Constants.Panel.readability.querySelector("#readability-alert");
            if (readabilityDetails && readabilityOn && !alert) {
              const roots2 = Root.areaToCheck.map((el) => {
                if (el.id) return `#${el.id}`;
                if (el.className) return `.${el.className.split(/\s+/).filter(Boolean).join(".")}`;
                return el.tagName.toLowerCase();
              }).join(", ");
              const note = document.createElement("div");
              note.id = "readability-alert";
              note.appendChild(document.createElement("hr"));
              const message = Lang.sprintf("MISSING_READABILITY_ROOT", roots2, desiredReadabilityRoot);
              note.appendChild(message);
              readabilityDetails.insertAdjacentElement("afterend", note);
            }
          }, 100);
        }
      } catch {
        Root.Readability.length = 0;
      }
    }
    const Panel = {};
    function initializePanelSelectors() {
      const Sa11yPanel = document.querySelector("sa11y-control-panel").shadowRoot;
      Panel.panel = Sa11yPanel.getElementById("panel");
      Panel.content = Sa11yPanel.getElementById("panel-content");
      Panel.controls = Sa11yPanel.getElementById("panel-controls");
      Panel.outline = Sa11yPanel.getElementById("outline-panel");
      Panel.outlineContent = Sa11yPanel.getElementById("outline-content");
      Panel.outlineList = Sa11yPanel.getElementById("outline-list");
      Panel.outlineHeader = Sa11yPanel.getElementById("outline-header");
      Panel.images = Sa11yPanel.getElementById("images-panel");
      Panel.imagesContent = Sa11yPanel.getElementById("images-content");
      Panel.imagesList = Sa11yPanel.getElementById("images-list");
      Panel.imagesHeader = Sa11yPanel.getElementById("images-header");
      Panel.notifBadge = Sa11yPanel.getElementById("notification-badge");
      Panel.notifCount = Sa11yPanel.getElementById("notification-count");
      Panel.notifText = Sa11yPanel.getElementById("notification-text");
      Panel.status = Sa11yPanel.getElementById("status");
      Panel.pageIssues = Sa11yPanel.getElementById("page-issues");
      Panel.pageIssuesList = Sa11yPanel.getElementById("page-issues-list");
      Panel.pageIssuesHeader = Sa11yPanel.getElementById("page-issues-header");
      Panel.pageIssuesContent = Sa11yPanel.getElementById("page-issues-content");
      Panel.settings = Sa11yPanel.getElementById("settings-panel");
      Panel.settingsHeader = Sa11yPanel.getElementById("settings-header");
      Panel.settingsContent = Sa11yPanel.getElementById("settings-content");
      Panel.developerToggle = Sa11yPanel.getElementById("developer-toggle");
      Panel.readabilityToggle = Sa11yPanel.getElementById("readability-toggle");
      Panel.themeToggle = Sa11yPanel.getElementById("theme-toggle");
      Panel.developerItem = Sa11yPanel.getElementById("developer-item");
      Panel.readabilityItem = Sa11yPanel.getElementById("readability-item");
      Panel.darkModeItem = Sa11yPanel.getElementById("dark-mode-item");
      Panel.colourPanel = Sa11yPanel.getElementById("panel-colour-filters");
      Panel.colourFilterItem = Sa11yPanel.getElementById("colour-filter-item");
      Panel.colourFilterSelect = Sa11yPanel.getElementById("colour-filter-select");
      Panel.colourFilterIcon = Sa11yPanel.getElementById("filter-icon");
      Panel.toggle = Sa11yPanel.getElementById("toggle");
      Panel.outlineToggle = Sa11yPanel.getElementById("outline-toggle");
      Panel.imagesToggle = Sa11yPanel.getElementById("images-toggle");
      Panel.settingsToggle = Sa11yPanel.getElementById("settings-toggle");
      Panel.movePanelToggle = Sa11yPanel.getElementById("move-panel");
      Panel.skipButton = Sa11yPanel.getElementById("skip-button");
      Panel.dismissButton = Sa11yPanel.getElementById("dismiss-button");
      Panel.dismissTooltip = Sa11yPanel.getElementById("dismiss-tooltip");
      Panel.skipToPageIssues = Sa11yPanel.getElementById("skip-to-page-issues");
      Panel.exportHTML = Sa11yPanel.getElementById("export-html");
      Panel.exportCSV = Sa11yPanel.getElementById("export-csv");
      Panel.alert = Sa11yPanel.getElementById("panel-alert");
      Panel.alertText = Sa11yPanel.getElementById("panel-alert-text");
      Panel.alertPreview = Sa11yPanel.getElementById("panel-alert-preview");
      Panel.alertClose = Sa11yPanel.getElementById("close-alert");
      Panel.readability = Sa11yPanel.getElementById("readability-panel");
      Panel.readabilityInfo = Sa11yPanel.getElementById("readability-info");
      Panel.readabilityDetails = Sa11yPanel.getElementById("readability-details");
    }
    const Readability = {};
    function initializeReadability() {
      if (State.option.readabilityPlugin) {
        const supported = [
          "en",
          "fr",
          "es",
          "de",
          "nl",
          "it",
          "sv",
          "fi",
          "da",
          "no",
          "nb",
          "nn",
          "pt"
        ];
        const langCode = Lang._("LANG_CODE").substring(0, 2);
        const pageLang = Constants.Global.html.getAttribute("lang")?.trim()?.toLowerCase().substring(0, 2);
        Readability.Lang = langCode;
        const isSupported = pageLang && supported.includes(pageLang) && supported.includes(langCode);
        Readability.Plugin = Boolean(isSupported);
      }
    }
    const Exclusions = {};
    function initializeExclusions() {
      Exclusions.Sa11yElements = [
        "sa11y-heading-label",
        "sa11y-heading-anchor",
        "sa11y-annotation",
        "sa11y-tooltips",
        "sa11y-panel-tooltips",
        "sa11y-control-panel",
        "#sa11y-colour-filters",
        "#sa11y-colour-filters *"
      ];
      const exclusions = ["style", "script", "noscript"];
      Exclusions.Container = ["#wpadminbar", "#wpadminbar *", ...exclusions];
      if (State.option.containerIgnore) {
        const containerSelectors = State.option.containerIgnore.split(",").map((item) => item.trim());
        Exclusions.Container = Exclusions.Container.concat(
          containerSelectors.flatMap((item) => [`${item} *`, item])
        );
      }
      Exclusions.Contrast = [
        "link",
        "hr",
        "option",
        "audio",
        "audio *",
        "video",
        "video *",
        'input[type="color"]',
        'input[type="range"]',
        "progress",
        "progress *",
        "meter",
        "meter *",
        "iframe",
        "svg",
        "svg *",
        "script",
        "style",
        "noscript",
        "template",
        "head",
        "head *",
        "title",
        "meta",
        "link",
        "base",
        "datalist",
        "datalist *",
        ...exclusions
      ];
      if (State.option.contrastIgnore) {
        Exclusions.Contrast = State.option.contrastIgnore.split(",").map(($el) => $el.trim()).flatMap(($el) => [$el, `${$el} *`]).concat(Exclusions.Contrast);
      }
      Exclusions.Readability = ["nav li", '[role="navigation"] li', ...exclusions];
      if (State.option.readabilityIgnore) {
        Exclusions.Readability = State.option.readabilityIgnore.split(",").map(($el) => $el.trim()).flatMap(($el) => [$el, `${$el} *`]).concat(Exclusions.Readability);
      }
      Exclusions.Headings = State.option.headerIgnore ? State.option.headerIgnore.split(",").map(($el) => $el.trim()) : [];
      Exclusions.HeaderSpan = State.option.headerIgnoreSpan ? State.option.headerIgnoreSpan.split(",").map(($el) => $el.trim()) : [];
      Exclusions.Outline = State.option.outlineIgnore ? State.option.outlineIgnore.split(",").map(($el) => $el.trim()) : [];
      Exclusions.Images = [
        'img[role="presentation"]:not(a img[role="presentation"]), img[aria-hidden="true"]:not(a img[aria-hidden="true"]), img[role="none"]:not(a img[role="none"]), [aria-hidden="true"][role="img"]'
      ];
      if (State.option.imageIgnore) {
        Exclusions.Images = State.option.imageIgnore.split(",").map(($el) => $el.trim()).concat(Exclusions.Images);
      }
      Exclusions.Links = [".anchorjs-link", '[aria-hidden="true"][tabindex^="-"]'];
      if (State.option.linkIgnore) {
        Exclusions.Links = State.option.linkIgnore.split(",").map(($el) => $el.trim()).concat(Exclusions.Links);
      }
      Exclusions.LinkSpan = State.option.linkIgnoreSpan ? State.option.linkIgnoreSpan.split(",").map(($el) => $el.trim()) : [];
      Exclusions.Paragraphs = State.option.paragraphIgnore ? State.option.paragraphIgnore.split(",").map(($el) => $el.trim()) : [];
    }
    return {
      initializeRoot,
      Root,
      initializeGlobal,
      Global,
      initializePanelSelectors,
      Panel,
      initializeReadability,
      Readability,
      initializeExclusions,
      Exclusions
    };
  })();
  function find(selector, desiredRoot, exclude) {
    const root = [];
    if (desiredRoot === "document") {
      root.push(document.body);
      if (State.option.fixedRoots) {
        root.push(State.option.fixedRoots);
      }
    } else if (desiredRoot === "root") {
      root.push(Constants.Root.areaToCheck);
    } else {
      root.push(...document.querySelectorAll(desiredRoot));
    }
    const exclusions = Constants.Exclusions.Container.join(", ");
    const additionalExclusions = exclude?.join(", ") || "";
    const additional = additionalExclusions ? `, ${additionalExclusions}` : "";
    let list = [];
    root.flat().filter(Boolean)?.forEach((r) => {
      const shadowComponents = r?.querySelectorAll("[data-sa11y-has-shadow-root]");
      const shadow = shadowComponents ? ", [data-sa11y-has-shadow-root]" : "";
      const elements2 = Array.from(
        r.querySelectorAll(`:is(${selector}${shadow}):not(${exclusions}${additional})`)
      );
      if (shadowComponents.length) {
        const shadowFind = [];
        elements2.forEach((el, i) => {
          if (el?.matches?.("[data-sa11y-has-shadow-root]") && el?.shadowRoot) {
            shadowFind[i] = el.shadowRoot.querySelectorAll(
              `:is(${selector}):not(${exclusions}${additional})`
            );
          }
        });
        if (shadowFind.length > 0) {
          for (let index = shadowFind.length - 1; index >= 0; index--) {
            if (shadowFind[index]) {
              elements2.splice(index, 1, ...shadowFind[index]);
            }
          }
        }
      }
      list = list.concat(elements2.filter((node) => node.parentNode.tagName !== "SLOT"));
    });
    return list;
  }
  function documentLoadingCheck(callback) {
    if (document.readyState === "complete") {
      callback();
    } else {
      window.addEventListener("load", callback);
    }
  }
  function isScreenReaderOnly(element) {
    const style = getCachedStyle(element);
    if (style.getPropertyValue("clip-path").startsWith("inset(50%)")) {
      return true;
    }
    if (style.clip === "rect(1px, 1px, 1px, 1px)" || style.clip === "rect(0px, 0px, 0px, 0px)") {
      return true;
    }
    const indent = parseInt(style.textIndent, 10);
    if (!Number.isNaN(indent) && Math.abs(indent) > 5e3) {
      return true;
    }
    if (style.overflow === "hidden" && parseFloat(style.width) < 2 && parseFloat(style.height) < 2) {
      return true;
    }
    if (style.position === "absolute" && ["left", "right", "top", "bottom"].some((p) => Math.abs(parseInt(style[p], 10)) > 5e3)) {
      return true;
    }
    return parseFloat(style.fontSize) < 2;
  }
  function isElementHidden(element) {
    if (element.hidden) return true;
    const styles = getCachedStyle(element);
    return styles.getPropertyValue("display") === "none" || styles.getPropertyValue("visibility") === "hidden";
  }
  function isAriaHidden($el) {
    if (!$el || typeof $el.getAttribute !== "function") return false;
    return $el.getAttribute("aria-hidden")?.trim().toLowerCase() === "true";
  }
  function hasAriaHiddenAncestor(element) {
    let current = element;
    while (current) {
      if (isAriaHidden(current)) return true;
      current = current.parentElement;
    }
    return false;
  }
  function isInert(element) {
    let current = element;
    while (current?.nodeType === 1) {
      if (getCachedClosest(current, "[inert]")) return true;
      current = current.getRootNode().host;
    }
    return false;
  }
  const idReferenceListAttributes = [
    "aria-labelledby",
    "aria-describedby",
    "aria-controls",
    "aria-owns",
    "aria-activedescendant",
    "aria-details",
    "aria-errormessage",
    "aria-flowto"
  ];
  function getFragmentIds(link, pageUrl) {
    const href = link.getAttribute("href")?.trim();
    if (!href?.includes("#")) return [];
    let fragment;
    if (href.startsWith("#")) {
      fragment = href.slice(1);
    } else {
      let url2;
      try {
        url2 = new URL(href, link.baseURI);
      } catch {
        return [];
      }
      const samePage = url2.origin === pageUrl.origin && url2.pathname === pageUrl.pathname && url2.search === pageUrl.search;
      if (!samePage) return [];
      fragment = url2.hash.slice(1);
    }
    if (!fragment) return [];
    try {
      const decoded = decodeURIComponent(fragment);
      return decoded === fragment ? [fragment] : [fragment, decoded];
    } catch {
      return [fragment];
    }
  }
  function isSamePageBookmark(link) {
    const [fragment] = getFragmentIds(link, new URL(link.ownerDocument.URL));
    return Boolean(fragment) && !/^[/!]/.test(fragment);
  }
  function getReferencedDuplicateIds(scope, exclude = "") {
    if (!scope?.querySelectorAll) return [];
    const elementsById = /* @__PURE__ */ new Map();
    const idSelector = exclude ? `[id]:not(${exclude})` : "[id]";
    for (const element of scope.querySelectorAll(idSelector)) {
      const { id } = element;
      if (!id?.trim()) continue;
      const group2 = elementsById.get(id);
      if (group2) group2.push(element);
      else elementsById.set(id, [element]);
    }
    const duplicates = [...elementsById].filter(([, group2]) => group2.length > 1);
    if (!duplicates.length) return [];
    const referenced = /* @__PURE__ */ new Set();
    const pageUrl = new URL(scope.ownerDocument.URL);
    const referenceSelector = [
      "label[for]",
      "a[href]",
      "area[href]",
      ...idReferenceListAttributes.map((attribute) => `[${attribute}]`)
    ].join(", ");
    for (const element of scope.querySelectorAll(referenceSelector)) {
      if (element.localName === "label" && element.hasAttribute("for")) {
        referenced.add(element.getAttribute("for"));
      }
      if ((element.localName === "a" || element.localName === "area") && element.hasAttribute("href")) {
        for (const id of getFragmentIds(element, pageUrl)) referenced.add(id);
      }
      for (const attribute of idReferenceListAttributes) {
        const value = element.getAttribute(attribute);
        if (value) for (const id of value.trim().split(/\s+/)) referenced.add(id);
      }
    }
    return duplicates.filter(([id]) => referenced.has(id)).flatMap(([, group2]) => group2.slice(1).map((element) => ({ element, group: group2 }))).sort(
      (a, b) => a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
    );
  }
  function isPresentational($el) {
    if (!$el || typeof $el.getAttribute !== "function") return false;
    const roleAttr = $el.getAttribute("role");
    if (!roleAttr) return false;
    return roleAttr.toLowerCase().split(/\s+/).some((role) => role === "presentation" || role === "none");
  }
  function isNegativeTabindex($el) {
    return $el?.hasAttribute("tabindex") && $el.tabIndex < 0;
  }
  function isHiddenAndUnfocusable($el) {
    return (isPresentational($el) || isAriaHidden($el)) && isNegativeTabindex($el);
  }
  function isDisabled($el) {
    if (!$el || typeof $el.getAttribute !== "function") return false;
    const isNativeDisabled = $el.hasAttribute("disabled") || $el.disabled === true;
    const isAriaDisabled = $el.getAttribute("aria-disabled")?.trim().toLowerCase() === "true";
    return isNativeDisabled || isAriaDisabled;
  }
  function isElementVisuallyHiddenOrHidden(element) {
    if (element.offsetWidth === 0 && element.offsetHeight === 0 || element.clientHeight === 1 && element.clientWidth === 1) {
      return true;
    }
    return isElementHidden(element);
  }
  function stripAllSpecialCharacters(string) {
    if (typeof string !== "string" && typeof string !== "number") return "";
    return String(string).replace(/[^\p{L}\p{M}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();
  }
  const arabicOptionalMarksRegex = /[\u064B-\u0652\u0656-\u065F\u0670\u0640]/g;
  function foldForMatching(string) {
    if (typeof string !== "string" && typeof string !== "number") return "";
    return String(string).toLowerCase().normalize("NFD").replace(new RegExp("(\\p{Script=Greek})\\p{M}+", "gu"), "$1").replace(/i\u0307|\u0131/g, "i").replace(arabicOptionalMarksRegex, "").normalize("NFC");
  }
  function normalizeStopWord(string) {
    return foldForMatching(string).replace(/[^\p{L}\p{M}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();
  }
  const wordSegmenters = /* @__PURE__ */ new Map();
  function getWordSegmenter(locale) {
    if (typeof Intl === "undefined" || typeof Intl.Segmenter !== "function") return null;
    const key = typeof locale === "string" ? locale : "";
    let segmenter = wordSegmenters.get(key);
    if (!segmenter) {
      try {
        segmenter = new Intl.Segmenter(key || void 0, { granularity: "word" });
      } catch {
        segmenter = new Intl.Segmenter(void 0, { granularity: "word" });
      }
      wordSegmenters.set(key, segmenter);
    }
    return segmenter;
  }
  function containsWord(text, word, segmenter = getWordSegmenter(Lang._("LANG_CODE"))) {
    const haystack = foldForMatching(text);
    const needle = foldForMatching(word);
    if (!needle) return false;
    if (segmenter) {
      for (const { segment, isWordLike } of segmenter.segment(haystack)) {
        if (isWordLike && segment === needle) return true;
      }
      return false;
    }
    const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(?:^|[^\\p{L}\\p{M}\\p{N}])${escaped}(?![\\p{L}\\p{M}\\p{N}])`, "u").test(
      haystack
    );
  }
  const noSpaceScriptRegex = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
  function getUndescriptiveTitleType(title, entries = [], prefixes = []) {
    const text = foldForMatching(removeWhitespace(title));
    if (!text) return null;
    const prepare = (list) => (Array.isArray(list) ? list : []).map((entry) => foldForMatching(removeWhitespace(entry))).filter(Boolean);
    const prefixList = prepare(prefixes);
    const allEntries = [...prepare(entries), ...prefixList];
    const isNumbered = (rest) => {
      const stripped = rest.replace(/[\s\p{P}\p{S}]/gu, "");
      return stripped === "" || new RegExp("^\\p{Nd}+$", "u").test(stripped);
    };
    if (allEntries.some((entry) => text.startsWith(entry) && isNumbered(text.slice(entry.length)))) {
      return "error";
    }
    const isPrefix = (prefix) => text.startsWith(prefix) && (noSpaceScriptRegex.test(prefix.slice(-1)) || /^[^\p{L}\p{M}\p{N}]/u.test(text.slice(prefix.length)));
    return prefixList.some(isPrefix) ? "warning" : null;
  }
  const invalidProtocolRegex = /^\W*(javascript|data|vbscript)/i;
  const htmlEntitiesRegex = /&#(?:x([0-9a-f]+)|(\d+));?/gi;
  const htmlCtrlEntityRegex = /&(newline|tab);/gi;
  const ctrlCharactersRegex = (
    // biome-ignore lint/suspicious/noControlCharactersInRegex: Matching control characters is the purpose.
    /[\u0000-\u001F\u007F-\u009F\u2000-\u200D\uFEFF]/g
  );
  const urlSchemeRegex = /^.+?(:|&colon;)/i;
  const whitespaceEscapeCharsRegex = /(\\|%5[cC])((%(6[eE]|72|74))|[nrt])/g;
  const base64ImageRegex = /^data:image\/(?:png|gif|jpe?g|webp|avif|bmp|x-icon);base64,[a-z0-9+/=\t\n\f\r ]*$/i;
  const relativeFirstCharacters = [".", "/"];
  const BLANK_URL = "about:blank";
  function isRelativeUrlWithoutProtocol(url2) {
    return relativeFirstCharacters.indexOf(url2[0]) > -1;
  }
  function decodeCharacterReference(hex, dec) {
    const codePoint = hex !== void 0 ? Number.parseInt(hex, 16) : Number.parseInt(dec, 10);
    const isInvalid = !Number.isFinite(codePoint) || codePoint === 0 || codePoint > 1114111 || codePoint >= 55296 && codePoint <= 57343;
    return isInvalid ? "�" : String.fromCodePoint(codePoint);
  }
  function decodeHtmlCharacters(str) {
    const removedNullByte = str.replace(ctrlCharactersRegex, "");
    return removedNullByte.replace(
      htmlEntitiesRegex,
      (_match, hex, dec) => decodeCharacterReference(hex, dec)
    );
  }
  function isValidUrl(url2) {
    if (typeof URL.canParse === "function") {
      return URL.canParse(url2);
    }
    try {
      const parsedUrl = new URL(url2);
      return Boolean(parsedUrl);
    } catch {
      return false;
    }
  }
  const decodeURIs = (uri) => {
    try {
      return decodeURIComponent(uri);
    } catch {
      return uri;
    }
  };
  function sanitizeURL(url2) {
    if (!url2 || typeof url2 !== "string") return BLANK_URL;
    const trimmedInput = url2.trim();
    if (base64ImageRegex.test(trimmedInput)) return trimmedInput;
    let charsToDecode;
    let decodedUrl = decodeURIs(trimmedInput);
    do {
      decodedUrl = decodeHtmlCharacters(decodedUrl).replace(htmlCtrlEntityRegex, "").replace(ctrlCharactersRegex, "").replace(whitespaceEscapeCharsRegex, "").trim();
      decodedUrl = decodeURIs(decodedUrl);
      charsToDecode = decodedUrl.match(ctrlCharactersRegex) || decodedUrl.match(htmlEntitiesRegex) || decodedUrl.match(htmlCtrlEntityRegex) || decodedUrl.match(whitespaceEscapeCharsRegex);
    } while (charsToDecode && charsToDecode.length > 0);
    const sanitizedUrl = decodedUrl;
    if (!sanitizedUrl) return BLANK_URL;
    if (isRelativeUrlWithoutProtocol(sanitizedUrl)) return sanitizedUrl;
    const trimmedUrl = sanitizedUrl.trimStart();
    const urlSchemeParseResults = trimmedUrl.match(urlSchemeRegex);
    if (!urlSchemeParseResults) return sanitizedUrl;
    const urlScheme = urlSchemeParseResults[0].toLowerCase().trim();
    if (invalidProtocolRegex.test(urlScheme)) return BLANK_URL;
    const backSanitized = trimmedUrl.replace(/\\/g, "/");
    if (urlScheme === "http:" || urlScheme === "https:") {
      if (!isValidUrl(backSanitized)) return BLANK_URL;
      const url3 = new URL(backSanitized);
      url3.protocol = url3.protocol.toLowerCase();
      url3.hostname = url3.hostname.toLowerCase();
      return url3.toString();
    }
    return backSanitized;
  }
  const allowedTags = [
    "a",
    "abbr",
    "address",
    "article",
    "aside",
    "audio",
    "b",
    "bdo",
    "blockquote",
    "br",
    "button",
    "canvas",
    "cite",
    "code",
    "data",
    "dd",
    "del",
    "details",
    "dfn",
    "div",
    "dl",
    "dt",
    "em",
    "fieldset",
    "figcaption",
    "figure",
    "footer",
    "form",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "header",
    "hr",
    "i",
    "iframe",
    "img",
    "input",
    "ins",
    "kbd",
    "label",
    "li",
    "main",
    "mark",
    "meter",
    "nav",
    "noscript",
    "ol",
    "output",
    "p",
    "picture",
    "pre",
    "progress",
    "q",
    "rp",
    "rt",
    "s",
    "samp",
    "section",
    "select",
    "small",
    "source",
    "span",
    "strong",
    "sub",
    "summary",
    "sup",
    "svg",
    "table",
    "tbody",
    "td",
    "textarea",
    "tfoot",
    "th",
    "thead",
    "time",
    "tr",
    "track",
    "u",
    "ul",
    "var",
    "video",
    "wbr",
    "path"
  ];
  const attrWhitelist = {
    a: ["href", "title", "target", "rel", "download"],
    img: ["src", "alt", "title", "width", "height", "loading", "srcset", "sizes"],
    iframe: [
      "src",
      "width",
      "height",
      "title",
      "frameborder",
      "allowfullscreen",
      "loading",
      "sandbox"
    ],
    details: ["open"],
    ol: ["start", "type", "reversed"],
    li: ["value"],
    td: ["colspan", "rowspan"],
    th: ["colspan", "rowspan", "scope"],
    global: ["class", "id", "role", "lang", "dir", "name"],
    path: ["d", "fill", "fill-rule"]
  };
  function sanitizeHTML(string) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(string, "text/html");
    const allElements = doc.body.querySelectorAll("*");
    allElements.forEach((node) => {
      const tag = node.tagName.toLowerCase();
      if (!allowedTags.includes(tag)) {
        node.remove();
        return;
      }
      const allowedForThisTag = attrWhitelist[tag] || [];
      const globals = attrWhitelist.global;
      [...node.attributes].forEach(({ name, value }) => {
        const isAria = name.startsWith("aria-");
        const isAllowed = allowedForThisTag.includes(name) || globals.includes(name) || isAria;
        const isUrlAttr = ["src", "href", "srcset"].includes(name);
        if (!isAllowed) {
          node.removeAttribute(name);
        } else if (isUrlAttr) {
          const cleanURL = sanitizeURL(value);
          if (!cleanURL) {
            node.removeAttribute(name);
          } else {
            node.setAttribute(name, cleanURL);
          }
        }
      });
    });
    return doc.body.innerHTML;
  }
  const baseIgnores = "noscript,script,style,audio,video,form,iframe";
  function fnIgnore(element, selectors = []) {
    const ignoreQuery = selectors.length ? `${baseIgnores},${selectors.join(",")}` : baseIgnores;
    if (!element || element.nodeType !== Node.ELEMENT_NODE) {
      return element ? element.cloneNode(true) : null;
    }
    function cloneTree(node, isRoot = false) {
      const type = node.nodeType;
      if (type === Node.ELEMENT_NODE) {
        if (node.matches(ignoreQuery) && !isRoot) {
          return null;
        }
        const clone = node.cloneNode(false);
        if (node.matches(ignoreQuery) && isRoot) {
          return clone;
        }
        let child = node.firstChild;
        while (child) {
          const clonedChild = cloneTree(child);
          if (clonedChild) clone.appendChild(clonedChild);
          child = child.nextSibling;
        }
        return clone;
      }
      if (type === Node.TEXT_NODE) return node.cloneNode(true);
      return null;
    }
    return cloneTree(element, true);
  }
  let gotText = /* @__PURE__ */ new WeakMap();
  function getText(element) {
    if (gotText.has(element)) {
      return gotText.get(element);
    }
    const ignore = fnIgnore(element);
    const text = removeWhitespace(ignore.textContent);
    gotText.set(element, text);
    return text;
  }
  function resetGetText() {
    gotText = /* @__PURE__ */ new WeakMap();
  }
  let styleCaches = {};
  const getCachedStyle = (node, pseudoElt = null) => {
    if (!node) return null;
    const cacheKey = pseudoElt || "base";
    if (!styleCaches[cacheKey]) {
      styleCaches[cacheKey] = /* @__PURE__ */ new WeakMap();
    }
    const targetCache = styleCaches[cacheKey];
    if (!targetCache.has(node)) {
      targetCache.set(node, getComputedStyle(node, pseudoElt));
    }
    return targetCache.get(node);
  };
  const resetStyleCache = () => {
    styleCaches = {};
  };
  let parentCache = /* @__PURE__ */ new Map();
  function getCachedClosest(element, selector) {
    if (element?.nodeType !== 1) return null;
    if (typeof selector !== "string" || selector.trim() === "") return null;
    let cache = parentCache.get(selector);
    if (!cache) {
      try {
        element.matches(selector);
      } catch {
        return null;
      }
      cache = /* @__PURE__ */ new WeakMap();
      parentCache.set(selector, cache);
    }
    const path = [];
    let current = element;
    let result = null;
    while (current) {
      const cached = cache.get(current);
      if (cached !== void 0) {
        result = cached;
        break;
      }
      if (current.matches(selector)) {
        result = current;
        break;
      }
      path.push(current);
      current = current.parentElement;
    }
    if (result) cache.set(result, result);
    for (let i = 0; i < path.length; i++) cache.set(path[i], result);
    return result;
  }
  function resetParentCache() {
    parentCache = /* @__PURE__ */ new Map();
  }
  function removeWhitespace(string) {
    if (typeof string !== "string" && typeof string !== "number") return "";
    return String(string).replace(/\s+/g, " ").trim();
  }
  const junkCharactersRegex = /[\u0000-\u0008\u000E-\u001F\u007F-\u009F\uE000-\uF8FF]/g;
  function normalizeString(string) {
    if (typeof string !== "string" && typeof string !== "number") return "";
    return removeWhitespace(String(string).replace(junkCharactersRegex, ""));
  }
  function truncateString(string, maxLength) {
    if (typeof string !== "string" && typeof string !== "number") return "";
    const truncatedString = String(string).substring(0, maxLength).trimEnd();
    return string.length > maxLength ? `${truncatedString}...` : String(string);
  }
  const store = {
    getItem(key) {
      try {
        if (localStorage.getItem(key) === null) {
          return sessionStorage.getItem(key);
        }
        return localStorage.getItem(key);
      } catch {
        return false;
      }
    },
    setItem(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch {
        sessionStorage.setItem(key, value);
      }
      return true;
    },
    removeItem(key) {
      try {
        localStorage.removeItem(key);
      } catch {
        sessionStorage.removeItem(key);
      }
      return true;
    }
  };
  function prepareDismissal(string) {
    return String(string).replace(/[^\p{L}\p{N}]/gu, "").substring(0, 256);
  }
  const srcsetIntegerRegex = /^\d+$/;
  const srcsetFloatRegex = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][-+]?\d+)?$/;
  function parseSrcsetDescriptors(descriptors) {
    let width = null;
    let density = null;
    let height = null;
    for (const descriptor of descriptors.split(/\s+/)) {
      if (!descriptor) continue;
      const value = descriptor.slice(0, -1);
      const type = descriptor.slice(-1);
      if (type === "w" && srcsetIntegerRegex.test(value)) {
        if (width !== null || density !== null) return null;
        width = Number(value);
        if (width === 0) return null;
      } else if (type === "x" && srcsetFloatRegex.test(value)) {
        if (width !== null || density !== null || height !== null) return null;
        density = Number(value);
        if (!Number.isFinite(density) || density <= 0) return null;
      } else if (type === "h" && srcsetIntegerRegex.test(value)) {
        if (height !== null || density !== null) return null;
        height = Number(value);
        if (height === 0) return null;
      } else {
        return null;
      }
    }
    if (height !== null && width === null) return null;
    return { width, density: density ?? 1 };
  }
  function parseSrcset(srcset) {
    if (typeof srcset !== "string") return [];
    const candidates = [];
    const length = srcset.length;
    let position = 0;
    while (position < length) {
      while (position < length && /[\s,]/.test(srcset[position])) position += 1;
      if (position >= length) break;
      const urlStart = position;
      while (position < length && !/\s/.test(srcset[position])) position += 1;
      let url2 = srcset.slice(urlStart, position);
      let descriptors = "";
      if (url2.endsWith(",")) {
        url2 = url2.replace(/,+$/, "");
      } else {
        const descriptorStart = position;
        let inParens = false;
        while (position < length) {
          const char = srcset[position];
          if (char === "(") inParens = true;
          else if (char === ")") inParens = false;
          else if (char === "," && !inParens) break;
          position += 1;
        }
        descriptors = srcset.slice(descriptorStart, position).trim();
        position += 1;
      }
      if (!url2) continue;
      const parsed = parseSrcsetDescriptors(descriptors);
      if (parsed) candidates.push({ url: url2, ...parsed });
    }
    return candidates;
  }
  function getSmallestSrc(srcset) {
    const candidates = parseSrcset(srcset);
    if (!candidates.length) return void 0;
    const withWidth = candidates.filter((c) => c.width !== null);
    const pool = withWidth.length ? withWidth : candidates;
    const size = (c) => withWidth.length ? c.width : c.density;
    return pool.reduce((smallest, c) => size(c) < size(smallest) ? c : smallest).url;
  }
  function getBestImageSource(element) {
    const resolveUrl = (src) => {
      if (!src) return null;
      try {
        return new URL(src, window.location.href).href;
      } catch {
        return null;
      }
    };
    const pictureSrcset = () => getCachedClosest(element, "picture")?.querySelector("source[srcset]")?.getAttribute("srcset");
    return resolveUrl(element.getAttribute("data-src")?.trim()) || resolveUrl(getSmallestSrc(element.getAttribute("data-srcset"))) || resolveUrl(getSmallestSrc(element.getAttribute("srcset"))) || resolveUrl(getSmallestSrc(pictureSrcset())) || resolveUrl(element.getAttribute("src"));
  }
  const emojiRegex = /[\p{Emoji_Presentation}\p{Extended_Pictographic}\p{Emoji_Modifier}]|\u200D|\uFE0E|\uFE0F|\u20E3/gu;
  function isVisibleTextInAccName($el, accName, exclusions = [], linkIgnoreStrings) {
    let text = "";
    const excludeSelector = exclusions?.length ? exclusions.join(",") : "";
    const ignoreStrings = Array.isArray(linkIgnoreStrings) ? linkIgnoreStrings : null;
    const stripIgnored = (value = "") => ignoreStrings ? ignoreStrings.reduce((result, str) => result.replace(str, ""), value) : value;
    $el.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        text += stripIgnored(node.textContent);
      }
      if (node.nodeType !== Node.ELEMENT_NODE) {
        return;
      }
      if (excludeSelector && node.matches(excludeSelector)) {
        return;
      }
      if (!isElementVisuallyHiddenOrHidden(node)) {
        text += stripIgnored(getText(node));
      }
    });
    let visibleText = text.replace(emojiRegex, "");
    visibleText = removeWhitespace(visibleText).toLowerCase();
    if (/^[x×✕✖✗✘]$/.test(visibleText)) {
      return false;
    }
    return visibleText.length !== 0 && !accName.toLowerCase().includes(visibleText);
  }
  function standardizeHref($el, url2 = $el.getAttribute("href")) {
    let href = removeWhitespace(url2).toLowerCase();
    if (href.endsWith("/")) {
      href = href.slice(0, -1);
    }
    href = href.replace(/^https?:\/\/(www\.)?/, "");
    href = href.replace(/\.(html|php|htm|asp|aspx)$/i, "");
    return href;
  }
  function generateRegexString(input, matchStart = false) {
    if (!input) return null;
    let patterns = [];
    if (input instanceof RegExp) {
      patterns = [input];
    } else if (Array.isArray(input)) {
      patterns = input;
    } else if (typeof input === "string") {
      patterns = input.split(",").map((s) => s.trim());
    } else {
      return null;
    }
    const literals = patterns.filter((p) => typeof p === "string" && p.length > 0);
    const regexes = patterns.filter((p) => p instanceof RegExp && p.source !== "(?:)");
    if (literals.length === 0 && regexes.length === 0) return null;
    const escapeRegExp = (string) => {
      return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    };
    const parts = [];
    if (literals.length) {
      const joinedPatterns = literals.map(escapeRegExp).join("|");
      parts.push(matchStart ? `^(?:${joinedPatterns})` : `(?:${joinedPatterns})`);
    }
    regexes.forEach((regex) => {
      if (regex.multiline || regex.dotAll) {
        console.warn(
          `Sa11y: the "m" and "s" flags are not supported when combining patterns; ignoring them on /${regex.source}/${regex.flags}.`
        );
      }
      parts.push(`(?:${regex.source})`);
    });
    const finalPattern = parts.join("|");
    const flags = regexes.some((regex) => regex.unicode) ? "iu" : "i";
    try {
      return new RegExp(finalPattern, flags);
    } catch (error) {
      console.warn("Sa11y: could not combine patterns into one RegExp.", input, error);
      return null;
    }
  }
  function stripBidiControls(text) {
    return typeof text === "string" ? text.replace(/[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, "") : text;
  }
  async function dismissDigest(pepper, message) {
    const msgUint8 = new TextEncoder().encode(pepper + message);
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", msgUint8);
    if (Uint8Array.prototype.toHex) {
      return new Uint8Array(hashBuffer).toHex();
    }
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  let langCache;
  function validateLang(code, displayLangCode) {
    if (typeof code !== "string") return { valid: false };
    const norm = code.trim().replace(/_/g, "-");
    if (!langCache && typeof Intl !== "undefined") {
      try {
        langCache = new Intl.DisplayNames([displayLangCode], { type: "language", fallback: "none" });
      } catch {
      }
    }
    if (langCache) {
      const check = (val) => {
        try {
          return langCache.of(val);
        } catch {
          return false;
        }
      };
      if (check(code)) return { valid: true };
      if (check(norm)) return { valid: false, suggest: norm };
      return { valid: false };
    }
    return { valid: /^[a-z]{2,3}(-[a-z]{4})?(-[a-z]{2,4})?$/i.test(norm) };
  }
  function svgDrawsNothing(svg) {
    const { width, height } = svg.getBoundingClientRect();
    return width === 0 || height === 0 || !svg.querySelector(":scope > :not(defs, symbol, title, desc, style, script, metadata)");
  }
  const wrapPseudoContent = (element, string) => {
    const getAltText = (content) => {
      if (content === "none") {
        return "";
      }
      const match = content.includes("url(") || content.includes("image-set(") ? content.match(/\/\s*"([^"]+)"/) : content.match(/"([^"]+)"/);
      return match ? match[1] : "";
    };
    const before = getAltText(getCachedStyle(element, ":before").getPropertyValue("content"));
    const after = getAltText(getCachedStyle(element, ":after").getPropertyValue("content"));
    return `${before}${string}${after}`;
  };
  const nextTreeBranch = (tree) => {
    for (let i = 0; i < 1e3; i++) {
      if (tree.nextSibling()) {
        return tree.previousNode();
      }
      if (!tree.parentNode()) {
        return false;
      }
    }
    return false;
  };
  const computeAriaLabel = (element, recursing = false) => {
    if (State.option.ignoreAriaOnElements && element.matches(State.option.ignoreAriaOnElements)) {
      return "noAria";
    }
    if (State.option.ignoreTextInElements && element.matches(State.option.ignoreTextInElements)) {
      return "";
    }
    const labelledBy = element.getAttribute("aria-labelledby");
    if (!recursing && labelledBy) {
      const tree = element.getRootNode();
      const scope = tree.getElementById ? tree : element.ownerDocument;
      return labelledBy.split(/\s+/).filter((id) => id.trim()).map((id) => {
        const targetElement = scope.getElementById(id);
        return targetElement ? computeAccessibleName(targetElement, "", 1) : "";
      }).join(" ");
    }
    const { ariaLabel } = element;
    if (ariaLabel && ariaLabel.trim().length > 0) {
      return ariaLabel;
    }
    return "noAria";
  };
  const computeAccessibleName = (element, exclusions = [], recursing = 0) => {
    const ariaLabel = computeAriaLabel(element, recursing);
    if (ariaLabel !== "noAria") {
      return ariaLabel;
    }
    let computedText = "";
    const and = (word) => {
      computedText += ` ${word}`;
    };
    if (!element.children.length) {
      computedText = wrapPseudoContent(element, element.textContent);
      if (!computedText.trim() && element.hasAttribute("title")) {
        return element.getAttribute("title");
      }
      return computedText;
    }
    function createTreeWalker(root, showElement, showText) {
      const acceptNode = (node) => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          return NodeFilter.FILTER_ACCEPT;
        }
        if (node.nodeType === Node.TEXT_NODE) {
          return NodeFilter.FILTER_ACCEPT;
        }
        return NodeFilter.FILTER_REJECT;
      };
      return document.createTreeWalker(root, NodeFilter.SHOW_ALL, { acceptNode });
    }
    const treeWalker = createTreeWalker(element);
    const alwaysExclude = ["noscript", "style", "script", "video", "audio"];
    const excludeSelector = [...exclusions, ...alwaysExclude].join(", ");
    const exclude = excludeSelector ? element.querySelectorAll(excludeSelector) : [];
    let addTitleIfNoName = false;
    let aText = false;
    let count = 0;
    let continueWalker = true;
    while (treeWalker.nextNode() && continueWalker) {
      count += 1;
      const node = treeWalker.currentNode;
      const excluded = Array.from(exclude).some((ex) => ex.contains(node));
      if (excluded) {
        continue;
      }
      if (node.shadowRoot) {
        const shadowChildren = node.shadowRoot.querySelectorAll("*");
        for (let i = 0; i < shadowChildren.length; i++) {
          const child = shadowChildren[i];
          if (!excludeSelector || !getCachedClosest(child, excludeSelector)) {
            and(computeAccessibleName(child, exclusions, recursing + 1));
          }
        }
      }
      if (node.nodeType === Node.TEXT_NODE) {
        if (node.parentNode.tagName !== "SLOT") {
          and(node.nodeValue);
        }
        continue;
      }
      if (addTitleIfNoName && !getCachedClosest(node, "a")) {
        if (aText === computedText) {
          and(addTitleIfNoName);
        }
        addTitleIfNoName = false;
        aText = false;
      }
      if (node.ariaHidden === "true" && !(recursing && count < 3)) {
        if (!nextTreeBranch(treeWalker)) {
          continueWalker = false;
        }
        continue;
      }
      const aria = computeAriaLabel(node, recursing);
      if (aria !== "noAria") {
        and(aria);
        if (!nextTreeBranch(treeWalker)) {
          continueWalker = false;
        }
        continue;
      }
      switch (node.tagName) {
        case "IMG": {
          const role = node.getAttribute("role");
          if (node.hasAttribute("alt") && role !== "presentation" && role !== "none") {
            and(node.getAttribute("alt"));
          }
          break;
        }
        case "SVG":
          if (node.role === "img" || node.role === "graphics-document") {
            and(computeAriaLabel(node));
          } else {
            const title = node.querySelector("title");
            if (title) {
              and(title.textContent);
            }
          }
          break;
        case "A":
          if (node.hasAttribute("title")) {
            addTitleIfNoName = node.getAttribute("title");
            aText = computedText;
          } else {
            addTitleIfNoName = false;
            aText = false;
          }
          and(wrapPseudoContent(node, ""));
          break;
        case "INPUT":
          and(wrapPseudoContent(treeWalker.currentNode, ""));
          if (treeWalker.currentNode.hasAttribute("title")) {
            addTitleIfNoName = treeWalker.currentNode.getAttribute("title");
          }
          break;
        case "SLOT": {
          const children = node.assignedNodes?.() || [];
          let slotText = "";
          children.forEach((child) => {
            if (child.nodeType === Node.ELEMENT_NODE) {
              slotText += computeAccessibleName(child);
            } else if (child.nodeType === Node.TEXT_NODE) {
              slotText += child.nodeValue;
            }
          });
          and(slotText);
          and(wrapPseudoContent(node, ""));
          break;
        }
        case "SPAN": {
          and(wrapPseudoContent(treeWalker.currentNode, ""));
          if (treeWalker.currentNode.hasAttribute("title")) {
            addTitleIfNoName = treeWalker.currentNode.getAttribute("title");
          }
          break;
        }
        default:
          and(wrapPseudoContent(node, ""));
          break;
      }
    }
    if (addTitleIfNoName && !aText) {
      and(addTitleIfNoName);
    }
    computedText = computedText.replace(/[\uE000-\uF8FF]/gu, "");
    if (!computedText.trim()) {
      computedText = wrapPseudoContent(element, "");
      if (!computedText.trim() && element.hasAttribute("title")) {
        return element.getAttribute("title");
      }
    }
    return computedText;
  };
  const Elements = (function myElements() {
    const Found = {};
    const isExcludedLink = ($el) => isInert($el) || Constants.Exclusions.Links.some((s) => $el.matches(s));
    const contrastExcludedTags = /* @__PURE__ */ new Set([
      "AUDIO",
      "VIDEO",
      "IFRAME",
      "SVG",
      "SCRIPT",
      "STYLE",
      "NOSCRIPT",
      "TEMPLATE",
      "HEAD",
      "TITLE",
      "META",
      "BASE",
      "DATALIST",
      "PROGRESS",
      "METER",
      "LINK",
      "HR",
      "OPTION"
    ]);
    const contrastAncestorSelector = "audio,video,meter,progress,datalist,head,svg";
    let contrastAttrSelector = "";
    function buildContrastAttrSelector() {
      const base = ['input[type="color"]', 'input[type="range"]'];
      if (State.option.contrastIgnore) {
        const userSelectors = State.option.contrastIgnore.split(",").map((s) => s.trim()).flatMap((s) => [s, `${s} *`]);
        base.push(...userSelectors);
      }
      contrastAttrSelector = base.join(",");
    }
    const matchesContrastExclusion = ($el) => $el.matches(contrastAttrSelector);
    let _pageTextComputed = false;
    let _pageTextValue = null;
    let _readabilityComputed = false;
    let _readabilityValue = null;
    Object.defineProperty(Found, "pageText", {
      get() {
        if (!_pageTextComputed) {
          _pageTextValue = computePageText();
          _pageTextComputed = true;
        }
        return _pageTextValue;
      },
      set(val) {
        _pageTextValue = val;
        _pageTextComputed = true;
      },
      configurable: true,
      enumerable: true
    });
    Object.defineProperty(Found, "Readability", {
      get() {
        if (!_readabilityComputed) {
          _readabilityValue = computeReadabilityText();
          _readabilityComputed = true;
        }
        return _readabilityValue;
      },
      set(val) {
        _readabilityValue = val;
        _readabilityComputed = true;
      },
      configurable: true,
      enumerable: true
    });
    function computePageText() {
      const elementSet = new Set(Found.Everything);
      return Found.Everything.filter(($el) => {
        if ($el.tagName === "IMG") return true;
        let parent = $el.parentElement;
        while (parent) {
          if (elementSet.has(parent)) return false;
          parent = parent.parentElement;
        }
        return true;
      }).map(($el) => {
        let text = "";
        if ($el.tagName === "IMG") {
          text = $el.alt || "";
        } else if ($el.tagName === "LI") {
          text = Array.from($el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join(" ");
        } else {
          const clone = $el.cloneNode(true);
          if (clone.querySelectorAll) {
            const nestedLangNodes = clone.querySelectorAll("[lang]");
            for (const node of nestedLangNodes) node.remove();
          }
          text = getText(fnIgnore(clone));
        }
        return normalizeString(text);
      }).filter(Boolean);
    }
    function computeReadabilityText() {
      const readabilityExclusions = ($el) => Constants.Root.Readability.some((rootEl) => rootEl.contains($el)) && !Constants.Exclusions.Readability.some((selector) => $el.matches(selector));
      return [
        ...Found.Paragraphs.filter(readabilityExclusions),
        ...Found.Lists.filter(readabilityExclusions)
      ].map(($el) => getText(fnIgnore($el))).filter(Boolean);
    }
    function initializeElements() {
      _pageTextComputed = false;
      _pageTextValue = null;
      _readabilityComputed = false;
      _readabilityValue = null;
      buildContrastAttrSelector();
      const badLinkSourcesRaw = State.option.checks.QA_BAD_LINK?.sources;
      const badLinkSelectors = badLinkSourcesRaw?.length ? badLinkSourcesRaw.split(",").map((s) => s.trim()) : [];
      const nestedSources = State.option.checks.QA_NESTED_COMPONENTS.sources || '[role="tablist"], details';
      Found.Everything = find("*", "root", Constants.Exclusions.Sa11yElements);
      Found.Images = [];
      Found.Links = [];
      Found.Summary = [];
      Found.Paragraphs = [];
      Found.Lists = [];
      Found.Blockquotes = [];
      Found.Tables = [];
      Found.StrongItalics = [];
      Found.Subscripts = [];
      Found.Buttons = [];
      Found.Inputs = [];
      Found.Labels = [];
      Found.iframes = [];
      Found.Svg = [];
      Found.Contrast = [];
      Found.TabIndex = [];
      Found.NestedComponents = [];
      Found.CustomErrorLinks = [];
      Found.LangTags = [];
      const imageRoles = /* @__PURE__ */ new Set(["img", "graphics-document", "graphics-symbol", "graphics-object"]);
      const ariaInputRoles = /* @__PURE__ */ new Set([
        "textbox",
        "searchbox",
        "checkbox",
        "radio",
        "switch",
        "slider",
        "spinbutton",
        "combobox",
        "listbox",
        "menuitemcheckbox",
        "menuitemradio",
        "radiogroup"
      ]);
      for (let i = 0; i < Found.Everything.length; i++) {
        const $el = Found.Everything[i];
        if ($el?.nodeType !== 1) continue;
        const tag = $el.tagName;
        const role = $el.getAttribute("role")?.trim().toLowerCase();
        let handledByRole = false;
        if (role) {
          if (imageRoles.has(role) && !Constants.Exclusions.Images.some((s) => $el.matches(s))) {
            Found.Images.push($el);
            handledByRole = true;
          } else if (role === "link" && !isExcludedLink($el)) {
            Found.Links.push($el);
            handledByRole = true;
          } else if (role === "button") {
            Found.Buttons.push($el);
            handledByRole = true;
          } else if (ariaInputRoles.has(role)) {
            Found.Inputs.push($el);
            handledByRole = true;
          }
        }
        if (!handledByRole) {
          switch (tag) {
            case "IMG":
              if (!Constants.Exclusions.Images.some((s) => $el.matches(s))) Found.Images.push($el);
              break;
            case "A":
            // HTML anchor
            case "a":
              if ($el.hasAttribute("href") && !$el.matches('[role="button"]') && !isExcludedLink($el)) {
                Found.Links.push($el);
                if (badLinkSelectors.length > 0 && badLinkSelectors.some((s) => $el.matches(s))) {
                  Found.CustomErrorLinks.push($el);
                }
              }
              break;
            case "P":
              if (!Constants.Exclusions.Paragraphs.some((s) => $el.matches(s)))
                Found.Paragraphs.push($el);
              break;
            case "LI":
              Found.Lists.push($el);
              break;
            case "BLOCKQUOTE":
              Found.Blockquotes.push($el);
              break;
            case "TABLE":
              if (!$el.matches('[role="presentation"],[role="none"]')) Found.Tables.push($el);
              break;
            case "STRONG":
            case "EM":
              Found.StrongItalics.push($el);
              break;
            case "SUP":
            case "SUB":
              Found.Subscripts.push($el);
              break;
            case "BUTTON": {
              Found.Buttons.push($el);
              break;
            }
            case "INPUT":
            case "SELECT":
            case "TEXTAREA":
            case "METER":
            case "PROGRESS":
              Found.Inputs.push($el);
              break;
            case "LABEL":
              Found.Labels.push($el);
              break;
            case "IFRAME":
            case "AUDIO":
            case "VIDEO":
            case "EMBED":
              Found.iframes.push($el);
              break;
            case "svg":
              Found.Svg.push($el);
              break;
            case "SUMMARY":
              Found.Summary.push($el);
              break;
          }
        }
        if ($el.hasAttribute("tabindex") && $el.tabIndex >= 0) Found.TabIndex.push($el);
        if (nestedSources && $el.matches(nestedSources)) Found.NestedComponents.push($el);
        if (!contrastExcludedTags.has(tag)) {
          if (!getCachedClosest($el, contrastAncestorSelector)) {
            if (!matchesContrastExclusion($el)) {
              Found.Contrast.push($el);
            }
          }
        }
        if ($el.hasAttribute("lang")) {
          Found.LangTags.push($el);
        }
      }
      const headingScope = State.option.ignoreContentOutsideRoots || State.option.fixedRoots ? "root" : "document";
      Found.Headings = find(
        'h1, h2, h3, h4, h5, h6, [role="heading"][aria-level]',
        headingScope,
        Constants.Exclusions.Headings
      );
      Found.HeadingOne = Found.Headings.filter(
        ($el) => $el.tagName === "H1" || $el.matches('[role="heading"]') && $el.getAttribute("aria-level") === "1"
      );
      Found.HeadingOverrideStart = /* @__PURE__ */ new WeakMap();
      Found.HeadingOverrideEnd = /* @__PURE__ */ new WeakMap();
      if (State.option.initialHeadingLevel) {
        State.option.initialHeadingLevel.forEach((section) => {
          const headingsInSection = find(
            `${section.selector} :is(h1,h2,h3,h4,h5,h6,[aria-role=heading][aria-level])`,
            headingScope,
            Constants.Exclusions.Headings
          );
          if (headingsInSection.length > 0) {
            Found.HeadingOverrideStart.set(headingsInSection[0], section.previousHeading);
            Found.HeadingOverrideEnd.set(headingsInSection.pop(), section.previousHeading);
          }
        });
      }
      Found.ExcludedHeadings = [];
      Found.ExcludedOutlineHeadings = [];
      for (const heading of Found.Headings) {
        if (Constants.Exclusions.Headings.some((ex) => heading.matches(ex)))
          Found.ExcludedHeadings.push(heading);
        if (Constants.Exclusions.Outline.some((ex) => heading.matches(ex)))
          Found.ExcludedOutlineHeadings.push(heading);
      }
      Found.OutlineIgnore = Found.ExcludedOutlineHeadings.concat(Found.ExcludedHeadings);
      Found.Videos = [];
      Found.Audio = [];
      Found.Visualizations = [];
      Found.EmbeddedContent = [];
      for (const $el of Found.iframes) {
        let matched = false;
        if ($el.matches(Constants.Global.VideoSources)) {
          Found.Videos.push($el);
          matched = true;
        }
        if ($el.matches(Constants.Global.AudioSources)) {
          Found.Audio.push($el);
          matched = true;
        }
        if ($el.matches(Constants.Global.VisualizationSources)) {
          Found.Visualizations.push($el);
          matched = true;
        }
        if (!matched) {
          Found.EmbeddedContent.push($el);
        }
      }
      Found.html = document.querySelector("html");
      Found.Language = Found.html.getAttribute("lang")?.trim();
      Found.Focusable = [
        ...Elements.Found.Links || [],
        ...Elements.Found.Buttons || [],
        ...Elements.Found.Inputs || [],
        ...Elements.Found.TabIndex || []
      ];
    }
    function initializeFilterElements() {
      buildContrastAttrSelector();
      Found.Everything = find("*", "root", Constants.Exclusions.Sa11yElements);
      Found.Images = [];
      Found.Links = [];
      Found.Contrast = [];
      for (let i = 0; i < Found.Everything.length; i++) {
        const $el = Found.Everything[i];
        const tag = $el.tagName;
        switch (tag) {
          case "IMG":
            if (!Constants.Exclusions.Images.some((s) => $el.matches(s))) Found.Images.push($el);
            break;
          case "A":
          case "a":
            if ($el.hasAttribute("href") && !$el.matches('[role="button"]') && !isExcludedLink($el)) {
              Found.Links.push($el);
            }
            break;
        }
        if (!contrastExcludedTags.has(tag)) {
          if (!getCachedClosest($el, contrastAncestorSelector)) {
            if (!matchesContrastExclusion($el)) {
              Found.Contrast.push($el);
            }
          }
        }
      }
      Found.Headings = find(
        'h1, h2, h3, h4, h5, h6, [role="heading"][aria-level]',
        "root",
        Constants.Exclusions.Headings
      );
      Found.ExcludedHeadings = [];
      Found.ExcludedOutlineHeadings = [];
      for (const heading of Found.Headings) {
        if (Constants.Exclusions.Headings.some((ex) => heading.matches(ex)))
          Found.ExcludedHeadings.push(heading);
        if (Constants.Exclusions.Outline.some((ex) => heading.matches(ex)))
          Found.ExcludedOutlineHeadings.push(heading);
      }
      Found.OutlineIgnore = Found.ExcludedOutlineHeadings.concat(Found.ExcludedHeadings);
    }
    const Annotations = {};
    function initializeAnnotations() {
      Annotations.Array = find("sa11y-annotation", "document");
      Annotations.Array.forEach((annotation, i) => {
        annotation.setAttribute("data-sa11y-position", i);
      });
    }
    return {
      initializeElements,
      initializeFilterElements,
      matchesContrastExclusion,
      Found,
      initializeAnnotations,
      Annotations
    };
  })();
  function findShadowComponents(option) {
    if (!option) {
      option = State.option;
    }
    if (option.autoDetectShadowComponents) {
      if (option.fixedRoots) return;
      const ignore = Constants.Exclusions.Sa11yElements;
      const root = document.querySelector(option.checkRoot);
      const search = root ? Array.from(root.querySelectorAll(`*:not(${ignore})`)) : Array.from(document.body.querySelectorAll(`*:not(${ignore})`));
      search.forEach((component) => {
        if (component.shadowRoot && component.shadowRoot.mode === "open") {
          component.setAttribute("data-sa11y-has-shadow-root", "");
        }
      });
    } else if (option.shadowComponents) {
      const providedShadow = document.querySelectorAll(option.shadowComponents);
      providedShadow.forEach((component) => {
        if (!component.shadowRoot) return;
        component.setAttribute("data-sa11y-has-shadow-root", "");
      });
    }
  }
  const version = "3.0.5-1230";
  const sprite = {
    alts: '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 576 512"><path fill="currentColor" d="M160 80l352 0c9 0 16 7 16 16l0 224c0 8.8-7.2 16-16 16l-21 0L388 179c-4-7-12-11-20-11s-16 4-20 11l-52 80-12-17c-5-6-12-10-19-10s-15 4-19 10L176 336 160 336c-9 0-16-7-16-16l0-224c0-9 7-16 16-16zM96 96l0 224c0 35 29 64 64 64l352 0c35 0 64-29 64-64l0-224c0-35-29-64-64-64L160 32c-35 0-64 29-64 64zM48 120c0-13-11-24-24-24S0 107 0 120L0 344c0 75 61 136 136 136l320 0c13 0 24-11 24-24s-11-24-24-24l-320 0c-49 0-88-39-88-88l0-224zm208 24a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z"></path></svg>',
    close: '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 384 512"><path fill="currentColor" d="M343 151c13-13 13-33 0-46s-33-13-45 0L192 211 87 105c-13-13-33-13-45 0s-13 33 0 45L147 256 41 361c-13 13-13 33 0 45s33 13 45 0L192 301 297 407c13 13 33 13 45 0s13-33 0-45L237 256 343 151z"></path></svg>',
    cursor: '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 256 512"><path fill="currentColor" d="M0 29C-1 47 12 62 29 64l8 1C71 67 96 95 96 128L96 224l-32 0c-18 0-32 14-32 32s14 32 32 32l32 0 0 96c0 33-26 61-59 64l-8 1C12 450-1 465 0 483s17 31 35 29l8-1c34-3 64-19 85-43c21 24 51 40 85 43l8 1c18 2 33-12 35-29s-12-33-29-35l-8-1C186 445 160 417 160 384l0-96 32 0c18 0 32-14 32-32s-14-32-32-32l-32 0 0-96c0-33 26-61 59-64l8-1c18-2 31-17 29-35S239-1 221 0l-8 1C179 4 149 20 128 44c-21-24-51-40-85-43l-8-1C17-1 2 12 0 29z"/></svg>',
    dismiss: '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 512"><path fill="Currentcolor" d="M39 5C28-3 13-1 5 9S-1 35 9 43l592 464c10 8 26 6 34-4s6-26-4-34L526 387c39-41 66-86 78-118c3-8 3-17 0-25c-15-36-46-88-93-131C466 69 401 32 320 32c-68 0-125 26-169 61L39 5zM223 150C249 126 283 112 320 112c80 0 144 65 144 144c0 25-6 48-17 69L408 295c8-19 11-41 5-63c-11-42-48-69-89-71c-6-0-9 6-7 12c2 6 3 13 3 20c0 10-2 20-7 28l-90-71zM373 390c-16 7-34 10-53 10c-80 0-144-65-144-144c0-7 1-14 1-20L83 162C60 191 44 221 35 244c-3 8-3 17 0 25c15 36 46 86 93 131C175 443 239 480 320 480c47 0 89-13 126-33L373 390z"/></svg>',
    unDismiss: '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="10" viewBox="-30 0 640 512"><path fill="Currentcolor" d="M288 32c-81 0-146 37-193 81C49 156 17 208 3 244c-3 8-3 17 0 25C17 304 49 356 95 399C142.5 443 207 480 288 480s146-37 193-81c47-44 78-95 93-131c3-8 3-17 0-25c-15-36-46-88-93-131C434 69 369 32 288 32zM144 256a144 144 0 1 1 288 0 144 144 0 1 1 -288 0zm144-64c0 35-29 64-64 64c-7 0-14-1-20-3c-6-2-12 2-12 7c.3 7 1 14 3 21c14 51 66 82 118 68s82-66 68-118c-11-42-48-69-89-71c-6-.2-9 6-7 12c2 6 3 13 3 20z"></path></svg>',
    headings: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" aria-hidden="true"><path fill="currentColor" d="M0 96C0 78 14 64 32 64l384 0c18 0 32 14 32 32s-14 32-32 32L32 128C14 128 0 114 0 96zM64 256c0-18 14-32 32-32l384 0c18 0 32 14 32 32s-14 32-32 32L96 288c-18 0-32-14-32-32zM448 416c0 18-14 32-32 32L32 448c-18 0-32-14-32-32s14-32 32-32l384 0c18 0 32 14 32 32z"></path></svg>',
    readability: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512" aria-hidden="true"><path fill="currentColor" d="M528 47l-140 0c-48 0-90 33-100 80-11-47-52-80-100-80L48 47C22 47 0 68 0 95L0 340c0 27 22 48 48 48l90 0c102 0 133 24 147 75 .7 2.8 5.2 2.8 6 0 15-51 45-75 147-75l90 0c27 0 48-21 48-48l0-246c0-26-21-48-48-48zM242 312c0 1.9-1.5 3.5-3.5 3.5l-160 0c-1.9 0-3.5-1.5-3.5-3.5l0-23c0-1.9 1.5-3.5 3.5-3.5l160 0c1.9 0 3.5 1.5 3.5 3.5l0 23-.1 0zm0-61c0 1.9-1.5 3.5-3.5 3.5l-160 0c-1.9 0-3.5-1.5-3.5-3.5l0-23c0-1.9 1.5-3.5 3.5-3.5l160 0c1.9 0 3.5 1.5 3.5 3.5l0 23-.1 0zm0-61c0 1.9-1.5 3.5-3.5 3.5l-160 0c-1.9 0-3.5-1.5-3.5-3.5l0-23c0-1.9 1.5-3.5 3.5-3.5l160 0c1.9 0 3.5 1.5 3.5 3.5l0 23-.1 0zM501 312c0 1.9-1.5 3.5-3.5 3.5l-160 0c-1.9 0-3.5-1.5-3.5-3.5l0-23c0-1.9 1.5-3.5 3.5-3.5l160 0c1.9 0 3.5 1.5 3.5 3.5l0 23-.1 0zm0-61c0 1.9-1.5 3.5-3.5 3.5l-160 0c-1.9 0-3.5-1.5-3.5-3.5l0-23c0-1.9 1.5-3.5 3.5-3.5l160 0c1.9 0 3.5 1.5 3.5 3.5l0 23-.1 0zm0-61c0 1.9-1.5 3.5-3.5 3.5l-160 0c-1.9 0-3.5-1.5-3.5-3.5l0-23c0-1.9 1.5-3.5 3.5-3.5l160 0c1.9 0 3.5 1.5 3.5 3.5l0 23-.1 0z"/></svg>',
    next: '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="11" viewBox="0 -15 90 120"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="m30 00 50 50-50 50" stroke-width="18"></path></svg>',
    toggleErrors: '<svg class="errors-icon" xmlns="http://www.w3.org/2000/svg" width="10" aria-hidden="true" viewBox="0 0 448 512"><path fill="currentColor" d="M64 32C64 14 50 0 32 0S0 14 0 32L0 64 0 368 0 480c0 18 14 32 32 32s32-14 32-32l0-128 64-16c41-10 85-5 123 13c44.2 22 96 25 142 7l35-13c13-5 21-17 21-30l0-248c0-23-24-38-45-28l-10 5c-46 23-101 23-147 0c-35-18-75-22-114-13L64 48l0-16z"></path></svg>',
    togglePass: '<svg class="pass-icon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="-.75 -3.5 10 19"><path fill="currentColor" d="M3.7,11c-.36-.66-.64-1.1-.84-1.4l-.31-.49-.23-.36c-.51-.8-1-1.5-1.6-2 .32-.26.61-.39.88-.39.34,0,.63.12.9.37s.59.71.99,1.4c.45-1.5,1-2.9,1.7-4.2.39-.72.73-1.2,1-1.5s.7-.37,1.2-.37c.27,0,.59.041.98.12-1 .81-1.8,1.8-2.4,2.9s-1.4,3.1-2.3,5.9Z"/></svg>',
    toggleWarnings: '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="close-icon" viewBox="0 0 384 512"><path fill="currentColor" d="M343 151c13-13 13-33 0-46s-33-13-45 0L192 211 87 105c-13-13-33-13-45 0s-13 33 0 45L147 256 41 361c-13 13-13 33 0 45s33 13 45 0L192 301 297 407c13 13 33 13 45 0s13-33 0-45L237 256 343 151z"></path></svg>',
    linkBroken: '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 50 640 640"><path fill="currentColor" d="M452 160C435 160 419 165 405 173C389 157 371 143 350 133C378 109 414 96 452 96C538 96 608 166 608 253C608 294 592 334 562 363L491 434C462 464 422 480 381 480C294 480 224 410 224 324C224 322 224 321 224 319C225 301 239 287 257 288C275 288 289 303 288 321C288 322 288 323 288 323C288 375 330 416 381 416C405 416 429 406 446 389L517 318C534 300 544 277 544 252C544 201 503 160 452 160zM307 237C305 237 303 235 302 234C289 228 275 224 260 224C235 224 212 234 194 251L123 322C106 340 96 363 96 388C96 439 137 480 189 480C205 480 221 476 235 468C251 484 269 497 290 507C262 531 226 544 189 544C102 544 32 474 32 388C32 346 49 306 78 277L149 206C178 177 218 160 260 160C346 160 416 231 416 317C416 318 416 320 416 321C416 339 401 353 383 352C366 352 352 337 352 319C352 319 352 318 352 317C352 283 334 254 307 238z"/></svg>',
    seo: '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 512 512"><path fill="currentColor" d="M192 64c0-17.7 14.3-32 32-32l64 0c17.7 0 32 14.3 32 32l0 64c0 17.7-14.3 32-32 32l-8 0 0 64 120 0c39.8 0 72 32.2 72 72l0 56 8 0c17.7 0 32 14.3 32 32l0 64c0 17.7-14.3 32-32 32l-64 0c-17.7 0-32-14.3-32-32l0-64c0-17.7 14.3-32 32-32l8 0 0-56c0-13.3-10.7-24-24-24l-120 0 0 80 8 0c17.7 0 32 14.3 32 32l0 64c0 17.7-14.3 32-32 32l-64 0c-17.7 0-32-14.3-32-32l0-64c0-17.7 14.3-32 32-32l8 0 0-80-120 0c-13.3 0-24 10.7-24 24l0 56 8 0c17.7 0 32 14.3 32 32l0 64c0 17.7-14.3 32-32 32l-64 0c-17.7 0-32-14.3-32-32l0-64c0-17.7 14.3-32 32-32l8 0 0-56c0-39.8 32.2-72 72-72l120 0 0-64-8 0c-17.7 0-32-14.3-32-32l0-64z"/></svg>',
    linkHidden: '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 50 640 640"><path fill="currentColor" d="M73 39C64 30 48 30 39 39C30 49 30 64 39 73L567 601C576 611 592 611 601 601C610 592 610 577 601 567L479 445C483 442 487 438 491 434L562 363C591 334 608 294 608 253C608 166 538 96 451 96C414 96 378 109 350 133C370 143 389 157 405 173C419 165 435 160 451 160C503 160 544 202 544 253C544 277 534 301 517 318L446 389C442 393 438 397 433 400L386 352C402 351 415 338 416 321C416 320 416 318 416 317C416 231 346 160 259 160C240 160 221 164 204 170L73 39zM258 224C259 224 259 224 260 224C275 224 289 228 302 234C304 235 305 237 307 237C334 254 352 283 352 317C352 317 352 318 352 318L258 224zM378 480L224 326C225 410 294 479 378 480zM172 274L126 228L78 277C49 306 32 346 32 387C32 474 102 544 189 544C226 544 262 531 290 507C270 497 251 483 235 467C221 475 205 480 189 480C137 480 96 438 96 387C96 363 106 339 123 322L172 273z"/></svg>',
    visualize: '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="10" viewBox="0 10 512 512"><path fill="Currentcolor" d="M152 38c10 9 11 24 2 34l-72 80c-4 5-11 8-17 8s-13-2-18-7L7 113C-2 104-2 88 7 79s25-9 34 0l22 22 55-61c9-10 24-11 34-2zm0 160c10 9 11 24 2 34l-72 80c-4 5-11 8-17 8s-13-2-18-7L7 273c-9-9-9-25 0-34s25-9 35 0l22 22 55-61c9-10 24-11 34-2zM224 96c0-18 14-32 32-32l224 0c18 0 32 14 32 32s-14 32-32 32l-224 0c-18 0-32-14-32-32zm0 160c0-18 14-32 32-32l224 0c18 0 32 14 32 32s-14 32-32 32l-224 0c-18 0-32-14-32-32zM160 416c0-18 14-32 32-32l288 0c18 0 32 14 32 32s-14 32-32 32l-288 0c-18 0-32-14-32-32zM48 368a48 48 0 1 1 0 96 48 48 0 1 1 0-96z"/></svg>'
  };
  class ConsoleErrors extends HTMLElement {
    constructor(error) {
      super();
      this.error = error;
    }
    connectedCallback() {
      const shadow = this.attachShadow({ mode: "open" });
      const wrapper = document.createElement("div");
      wrapper.ariaLabel = Lang._("ERROR");
      wrapper.id = "dialog";
      wrapper.classList.add("ed11y-wrapper", "ed11y-tip-wrapper", "ed11y-console-error");
      wrapper.setAttribute("tabindex", "-1");
      const content = document.createElement("div");
      content.classList.add("content");
      const url2 = sanitizeURL(window.location.href);
      const template = `## Error Description
\`\`\`javascript
${this.error.stack}
\`\`\`

## Details
- **URL:** ${url2}
- **Version:** ${version}

## Comments
`;
      const encodedTemplate = encodeURIComponent(template);
      const github = `https://github.com/itmaybejj/editoria11y/issues/new?title=Bug%20report&body=${encodedTemplate}`;
      const closeWrapper = document.createElement("div");
      closeWrapper.innerHTML = `<button class="close ed11y-tip-close" title="Close">${sprite.close}</button>`;
      const closeBtn = closeWrapper.querySelector(".close");
      closeBtn.setAttribute("aria-label", Lang._("ALERT_CLOSE"));
      const h2 = document.createElement("h2");
      h2.classList.add("title");
      h2.textContent = Lang._("ERROR");
      const p1 = document.createElement("p");
      p1.className = "p1";
      let heading = Lang.sprintf("CONSOLE_ERROR");
      if (heading?.textContent === "CONSOLE_ERROR") {
        heading = Lang.sprintf(
          'There is an issue with the accessibility checker on this page. Please <a class="g-link">report it on GitHub</a>. Debug information:'
        );
        heading.querySelector("a span")?.style?.setProperty("position", "absolute");
        heading.querySelector("a span")?.style?.setProperty("opacity", "0");
      }
      p1.append(heading);
      if (p1.querySelector(".g-link")) {
        p1.querySelector(".g-link").href = github;
      }
      const p2 = document.createElement("p");
      p2.className = "error";
      p2.append(
        `Version: ${version}`,
        document.createElement("br"),
        document.createElement("br"),
        `URL: ${url2}`,
        document.createElement("br"),
        document.createElement("br"),
        this.error.stack,
        document.createElement("br"),
        document.createElement("br")
      );
      p2.style.setProperty("max-height", "min(66vh, 300px)");
      p2.style.setProperty("overflow", "auto");
      const optionsInfo = document.createElement("span");
      function safeStringify(root) {
        const MAX_DEPTH = 8;
        const seen = /* @__PURE__ */ new WeakSet();
        function quoteKey(k) {
          try {
            return JSON.stringify(String(k));
          } catch (_e) {
            return '"[unkey]"';
          }
        }
        function isHostObject(val) {
          try {
            if (typeof val.nodeType === "number") return true;
          } catch (_e) {
            return true;
          }
          try {
            if (val === val.window) return true;
          } catch (_e) {
            return true;
          }
          try {
            if (typeof val.documentElement === "object" && val.documentElement !== null) return true;
          } catch (_e) {
            return true;
          }
          return false;
        }
        function walk(val, depth) {
          if (val === null) return "null";
          if (val === void 0) return void 0;
          let type;
          try {
            type = typeof val;
          } catch (_e) {
            return '"[unreadable]"';
          }
          if (type === "string") {
            try {
              return JSON.stringify(val);
            } catch (_e) {
              return '"[unstringifiable-string]"';
            }
          }
          if (type === "number") return Number.isFinite(val) ? String(val) : "null";
          if (type === "boolean") return val ? "true" : "false";
          if (type === "bigint") return `"${String(val)}n"`;
          if (type === "function") return '"[Function]"';
          if (type === "symbol") return '"[Symbol]"';
          if (type !== "object") return '"[unknown]"';
          if (depth >= MAX_DEPTH) return '"[MaxDepth]"';
          if (isHostObject(val)) return '"[HostObject]"';
          try {
            if (seen.has(val)) return '"[Circular]"';
            seen.add(val);
          } catch (_e) {
            return '"[unreadable-object]"';
          }
          let isArr = false;
          try {
            isArr = Array.isArray(val);
          } catch (_e) {
          }
          if (isArr) {
            let len = 0;
            try {
              len = val.length >>> 0;
            } catch (_e) {
              return '"[unreadable-array]"';
            }
            const out2 = [];
            for (let i = 0; i < len; i++) {
              let child;
              try {
                child = val[i];
              } catch (_e) {
                out2.push('"[unreadable-item]"');
                continue;
              }
              const s = walk(child, depth + 1);
              out2.push(s === void 0 ? "null" : s);
            }
            return `[${out2.join(",")}]`;
          }
          let keys = [];
          try {
            keys = Object.keys(val);
          } catch (_e) {
            return '"[unreadable-object]"';
          }
          const out = [];
          for (const k of keys) {
            if (typeof k === "string" && (k.startsWith("__reactFiber") || k.startsWith("__reactProps") || k.startsWith("__reactEvents"))) {
              out.push(`${quoteKey(k)}:"[ReactInternal]"`);
              continue;
            }
            let child;
            try {
              child = val[k];
            } catch (_e) {
              out.push(`${quoteKey(k)}:"[unreadable-prop]"`);
              continue;
            }
            const s = walk(child, depth + 1);
            if (s !== void 0) out.push(`${quoteKey(k)}:${s}`);
          }
          return `{${out.join(",")}}`;
        }
        try {
          const result = walk(root, 0);
          return result === void 0 ? "null" : result;
        } catch (e) {
          try {
            return `"[StringifyFailed: ${String(e?.message).replace(/"/g, "'")}]"`;
          } catch (_e) {
            return '"[StringifyFailed]"';
          }
        }
      }
      try {
        if (State.option) {
          try {
            State.option.pepper = "hidden";
          } catch (_e) {
          }
          optionsInfo.textContent += `Options: ${safeStringify(State.option)}`;
        } else {
          optionsInfo.textContent += "Options object is not available.";
        }
      } catch (e) {
        try {
          optionsInfo.textContent += "Options object could not be serialized.";
        } catch (_e) {
        }
        try {
          console.warn("Editoria11y: options serialization failed.", e?.message);
        } catch (_e) {
        }
      }
      p2.append(optionsInfo);
      content.append(h2, p1, p2);
      wrapper.append(closeWrapper, content);
      shadow.appendChild(wrapper);
      setTimeout(
        () => {
          wrapper.focus();
          const close = content.querySelector(".close");
          close?.addEventListener("click", () => {
            wrapper.remove();
          });
        },
        0,
        wrapper
      );
    }
  }
  const UI = {
    // Mark adoption registry. Populated by drawResult, consulted by the
    // patched pushResult, swept for orphans after each run. Lets us reuse
    // an existing button/tip/highlight across rechecks when the same
    // (element, test) pair produces a result in the new run.
    // See docs/race-condition-plan.md.
    marks: /* @__PURE__ */ new WeakMap(),
    // Element -> Map<test, MarkEntry>
    markRegistry: /* @__PURE__ */ new Set(),
    // iterable view of live MarkEntry
    imageAlts: [],
    attachCSS: () => {
    },
    panel: false,
    message: {},
    panelElement: {},
    panelInitial: 1,
    panelNoCover: [],
    panelToggle: {},
    panelToggleTitle: {},
    panelCount: {},
    panelJumpNext: {},
    panelShowDismissed: {},
    theme: {},
    baseFont: document.createElement("div"),
    version,
    english: true,
    running: false,
    runGen: 0,
    // Milliseconds each phase of the latest check took, by name (see safeRun in run.js).
    // Read by tests/performance.htm; also handy when investigating a slow page.
    runTimings: {},
    runOrigin: false,
    watching: [],
    seen: [],
    ignore: "",
    ignoreAll: false,
    totalCount: 1,
    warningCount: 1,
    errorCount: 1,
    dismissedCount: 1,
    dismissedAlerts: {},
    activeRange: false,
    activeRangeFrame: false,
    inlineAlerts: false,
    incremental: false,
    interaction: false,
    forceFullCheck: false,
    browserSpeed: 1,
    browserLag: 1,
    recheckPendingOnClose: false,
    customTestsRemaining: 0,
    testsRemaining: 0,
    customTestTimeout: 0,
    loopStop: false,
    oldResults: [],
    results: [],
    dismissKeys: {},
    roots: [],
    headingOutlineOverrides: [],
    altMarks: /* @__PURE__ */ new Set(),
    elements: {
      // to be replaced by Sa11y find.
      delayedReset: []
    },
    splitConfiguration: {
      active: false,
      showDev: false,
      contentOptions: {},
      devChecks: /* @__PURE__ */ new Set(),
      devOptions: {},
      devResults: []
    },
    /* Panel initial state */
    once: false,
    bodyStyle: false,
    disabled: false,
    // Whether preventCheckingIfPresent or preventCheckingIfAbsent applied at the last look.
    prevented: false,
    onLoad: true,
    showPanel: false,
    showDismissed: false,
    nextText: "",
    panelAttachTo: document.body,
    visualizing: false,
    /* Annotations initial states */
    jumpList: [],
    openJumpPosition: -1,
    viaJump: false,
    toggledFrom: false,
    scrollPending: 0,
    scrollTicking: false,
    tipOpen: false,
    openTip: {
      button: {},
      tip: {}
    },
    uniqueId: 0,
    positionedFrames: [],
    recentlyAddedNodes: /* @__PURE__ */ new WeakMap()
  };
  function getElements(selector, desiredRoot, exclude = Constants.Exclusions.Sa11yElements) {
    return find(selector, desiredRoot, exclude);
  }
  function findElements(key, selector, rootRestrict = true) {
    const desiredRoot = rootRestrict ? "root" : "document";
    Elements.Found[key] = find(selector, desiredRoot, Constants.Exclusions.Sa11yElements);
  }
  const smush = (obj1, obj2, skip = []) => {
    Object.entries(obj2).forEach(([key, value]) => {
      if (!skip.includes(key)) {
        obj1[key] = value;
      }
    });
  };
  function rebuildExclusions() {
    Constants.initializeExclusions();
    Constants.Exclusions.Sa11yElements = [".ed11y-element", "ed11y-element-heading-label"];
    Constants.Exclusions.Container = ["style", "script", "noscript"];
    if (State.option.containerIgnore) {
      const containerSelectors = State.option.containerIgnore.split(",").map((item) => item.trim());
      Constants.Exclusions.Container = Constants.Exclusions.Container.concat(
        containerSelectors.flatMap((item) => [`${item} *`, item])
      );
    }
    if (State.option.ignoreElements) {
      const elementSelectors = State.option.ignoreElements.split(",").map((item) => item.trim());
      Constants.Exclusions.Container = Constants.Exclusions.Container.concat(elementSelectors);
    }
  }
  function ed11yInitializeRoot(desiredRoot, desiredReadabilityRoot, fixedRoots) {
    Constants.Root.areaToCheck = [];
    Constants.Root.Readability = [];
    if (fixedRoots) {
      Constants.Root.areaToCheck = fixedRoots;
      Constants.Root.Readability = fixedRoots;
      return;
    }
    try {
      const roots = document.querySelectorAll(desiredRoot);
      if (roots.length > 0) {
        roots.forEach((root) => {
          Constants.Root.areaToCheck.push(root);
        });
      } else {
        console.error(`Sa11y: The target readability root (${desiredRoot}) does not exist.`);
      }
    } catch {
      Constants.Root.areaToCheck.length = 0;
    }
    if (Constants.Root.areaToCheck.length === 0 && Constants.Global.headless === false) {
      console.warn(Lang.sprintf("MISSING_ROOT", `"${State.option.checkRoot}"`).textContent);
      Constants.Root.areaToCheck.push(document.querySelector("body"));
    }
    try {
      const roots = document.querySelectorAll(desiredReadabilityRoot);
      if (roots.length > 0) {
        roots.forEach((root) => {
          Constants.Root.Readability.push(root);
        });
      } else {
        console.error(`Sa11y: The target readability root does not exist.`);
      }
    } catch {
      Constants.Root.Readability.length = 0;
    }
    if (Constants.Root.Readability.length === 0 && Constants.Global.headless === false) {
      if (Constants.Root.areaToCheck.length === 0) {
        Constants.Root.Readability.push(document.body);
      } else {
        Constants.Root.Readability = Constants.Root.areaToCheck;
        setTimeout(() => {
          const { readabilityDetails, readabilityToggle } = Constants.Panel;
          const readabilityOn = readabilityToggle?.getAttribute("aria-pressed") === "true";
          const alert = Constants.Panel.readability.querySelector("#readability-alert");
          if (readabilityDetails && readabilityOn && !alert) {
            const roots = Constants.Root.areaToCheck.map((el) => {
              if (el.id) return `#${el.id}`;
              if (el.className) return `.${el.className.split(/\s+/).filter(Boolean).join(".")}`;
              return el.tagName.toLowerCase();
            }).join(", ");
            const note = document.createElement("div");
            note.id = "readability-alert";
            note.innerHTML = `<hr><p></p>`;
            note.querySelector("p").append(Lang.sprintf("MISSING_READABILITY_ROOT", roots, desiredReadabilityRoot));
            readabilityDetails.insertAdjacentElement("afterend", note);
          }
        }, 100);
      }
    }
  }
  function addedNodeReadyToCheck(el) {
    if (!UI.recentlyAddedNodes.has(el)) {
      return true;
    }
    const hasText = el.textContent.trim().length;
    if (!hasText && UI.recentlyAddedNodes.get(el) > Date.now() - 5e3 || UI.activeRange && el.contains(UI.activeRange.startContainer)) {
      return false;
    } else if (el.matches("table") && el.querySelectorAll("td:not(:empty)")) {
      let cumulativeText = "";
      if (hasText) {
        const cells = el.querySelectorAll("td:not(:empty)");
        cells.forEach((cell) => {
          cumulativeText += cell.textContent;
        });
      }
      if (!cumulativeText) {
        return false;
      } else {
        UI.recentlyAddedNodes.delete(el);
        return true;
      }
    } else {
      UI.recentlyAddedNodes.delete(el);
      return true;
    }
  }
  const dropSomeElements = (arrayRef, sendTo = false, readyCheck = true, hiddenCheck = false) => {
    for (let i = arrayRef.length - 1; i >= 0; i--) {
      if (hiddenCheck && !elementNotHidden(arrayRef[i]) || readyCheck && !addedNodeReadyToCheck(arrayRef[i])) {
        if (sendTo) {
          sendTo.push(arrayRef[i]);
        }
        arrayRef.splice(i, 1);
      }
    }
  };
  function buildElementList(onlyForFilter = false) {
    UI.ignoreAll = State.option.ignoreAllIfAbsent && document.querySelector(`:is(${State.option.ignoreAllIfAbsent})`) === null;
    if (!UI.ignoreAll && !!State.option.ignoreAllIfPresent) {
      UI.ignoreAll = document.querySelector(`:is(${State.option.ignoreAllIfPresent})`) !== null;
    }
    ed11yInitializeRoot(State.option.checkRoot, State.option.checkRoot, State.option.fixedRoots);
    for (let i = 0; i < UI.roots.length; i++) {
      if (State.option.fixedRoots) {
        UI.roots[i].dataset.ed11yRoot = `${i}`;
      }
      if (UI.roots[i].shadowRoot) {
        UI.roots[i].setAttribute("data-sa11y-has-shadow-root", "");
        detectShadow(UI.roots[i]);
        UI.roots[i] = UI.roots[i].shadowRoot;
      } else {
        detectShadow(UI.roots[i]);
      }
    }
    findShadowComponents(State.option);
    if (onlyForFilter) {
      Elements.initializeFilterElements();
    } else {
      State.headingOutline = [];
      Elements.initializeElements(State.option);
      dropSomeElements(Elements.Found.Headings, Elements.Found.OutlineIgnore, true, true);
      dropSomeElements(Elements.Found.Blockquotes);
      dropSomeElements(Elements.Found.Tables);
      if (typeof State.option.editableContent === "string") {
        Elements.Found.editable = getElements(State.option.editableContent, "document");
      } else {
        Elements.Found.editable = State.option.editableContent;
      }
      if (UI.inlineAlerts && Elements.Found.editable.length > 0) {
        UI.inlineAlerts = false;
        console.warn("Editable content detected; Editoria11y inline alerts disabled");
      }
      if (State.option.panelNoCover) {
        Elements.Found.panelNoCover = getElements(State.option.panelNoCover, "document");
      }
    }
  }
  function lagBounce(callback, wait) {
    let timeoutId;
    return (...args) => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        callback.apply(null, args);
      }, wait + UI.browserLag);
    };
  }
  function parents(el) {
    const nodes = [];
    nodes.push(el);
    while (el && !!el.parentElement && el.parentElement.tagName !== "HTML") {
      nodes.push(el.parentElement);
      el = el.parentElement;
    }
    return nodes;
  }
  function resetClass(classes) {
    classes?.forEach((cls) => {
      const reset2 = getElements(`.${cls}`, "document", []);
      reset2?.forEach((el) => {
        el.classList.remove(cls);
      });
    });
  }
  function checkVisibility(el, options = {}) {
    if (typeof el.checkVisibility === "function") {
      return el.checkVisibility(options);
    }
    if (!el.isConnected) {
      return false;
    }
    const checkOpacity = !!(options.opacityProperty || options.checkOpacity);
    const checkVisibilityProperty = !!(options.visibilityProperty || options.checkVisibilityCSS);
    let node = el;
    while (node) {
      const style = window.getComputedStyle(node);
      if (style.display === "none") {
        return false;
      }
      if (checkOpacity && style.opacity === "0") {
        return false;
      }
      if (node === el) {
        if (checkVisibilityProperty && (style.visibility === "hidden" || style.visibility === "collapse")) {
          return false;
        }
      } else if (style.contentVisibility === "hidden") {
        return false;
      }
      node = node.parentElement || node.getRootNode()?.host || null;
    }
    return true;
  }
  function visibleElement(el) {
    if (el) {
      if (!checkVisibility(el, {
        opacityProperty: true,
        visibilityProperty: true
      })) {
        return false;
      }
      const style = window.getComputedStyle(el);
      return !(el.closest(".sr-only, .visually-hidden") || style.getPropertyValue("z-index") < 0 || style.getPropertyValue("overflow") === "hidden" && (el.offsetWidth < 10 || el.offsetHeight < 10));
    }
  }
  function visible(el) {
    if (!visibleElement(el)) {
      return false;
    } else {
      const theParents = parents(el);
      const visibleParent = (parent) => visibleElement(parent);
      return theParents.every(visibleParent);
    }
  }
  function firstVisibleParent(el) {
    let parent = el.parentElement;
    if (parent) {
      if (!visibleElement(parent)) {
        parent = firstVisibleParent(parent);
        return parent;
      } else {
        return parent;
      }
    } else {
      return false;
    }
  }
  function elementNotHidden(el) {
    return checkVisibility(el) && !el.closest('[aria-hidden="true"]');
  }
  function detectShadow(container) {
    if (State.option.autoDetectShadowComponents) {
      const select = `*:not(${Constants.Exclusions.Container.join(", ")}, .ed11y-element)`;
      let search;
      if (container.shadowRoot && container.shadowRoot.mode === "open") {
        if (!container.matches("[data-sa11y-has-shadow-root]")) {
          container.setAttribute("data-sa11y-has-shadow-root", "");
          UI.attachCSS(container.shadowRoot);
          UI.attachCSS(container);
        }
        search = container.shadowRoot.querySelectorAll(select);
      } else {
        search = container.querySelectorAll(select);
      }
      search?.forEach((component) => {
        if (component.shadowRoot && component.shadowRoot.mode === "open") {
          detectShadow(component);
        }
      });
    } else if (State.option.shadowComponents) {
      const providedShadow = container.querySelectorAll(State.option.shadowComponents);
      providedShadow.forEach((component) => {
        if (component.shadowRoot && component.shadowRoot.mode === "open") {
          if (!component.matches("[data-sa11y-has-shadow-root]")) {
            component.setAttribute("data-sa11y-has-shadow-root", "");
            UI.attachCSS(component.shadowRoot);
            UI.attachCSS(component);
          }
          detectShadow(component);
        } else {
          console.warn(
            `Editoria11y: A specified shadow host has no shadowRoot: ${component.tagName}`
          );
        }
      });
    }
  }
  const handleInitialPanelInteraction = () => {
    hideInitialCount();
  };
  let pluralRules;
  let pluralRulesFor;
  const pluralCategory = (count) => {
    const code = Lang.langStrings.LANG_CODE;
    if (pluralRulesFor !== code) {
      pluralRulesFor = code;
      try {
        pluralRules = new Intl.PluralRules(code);
      } catch {
        pluralRules = null;
      }
    }
    return pluralRules ? pluralRules.select(count) : "other";
  };
  const pluralKey = (base, count, fallback = base) => {
    const key = `${base}_${pluralCategory(count)}`;
    return Lang.langStrings[key] ? key : fallback;
  };
  const initialPanel = (ifNo) => {
    if (UI.panelInitial && UI.totalCount >= UI.panelInitial) {
      UI.panelToggle.classList.add("ed11y-preview");
      UI.panelInitial = UI.totalCount;
      UI.panelToggleTitle.innerHTML = "";
      if (UI.totalCount > 2) {
        const suffix = pluralKey("main_toggle", UI.totalCount, "main_toggle_plural");
        UI.panelToggleTitle.textContent = `${UI.totalCount}${Lang._(suffix)}`;
      } else if (UI.totalCount > 1) {
        UI.panelToggleTitle.textContent = Lang._("main_toggle_2");
      } else {
        UI.panelToggleTitle.textContent = Lang._("main_toggle_1");
      }
      UI.panel.addEventListener("mouseover", handleInitialPanelInteraction);
      UI.panel.addEventListener("focus", handleInitialPanelInteraction);
    } else {
      UI.panelInitial = false;
      UI.panelToggle.classList.remove("ed11y-preview");
      UI.panelToggleTitle.textContent = ifNo;
    }
  };
  function panelLabel(show = UI.showPanel) {
    if (show) {
      if (UI.english) {
        initialPanel(
          UI.totalCount > 0 ? Lang._("main_toggle_hide_alerts") : Lang._("main_toggle_hide")
        );
      } else {
        initialPanel(Lang._("MAIN_TOGGLE_LABEL"));
        UI.panelToggle.ariaExpanded = "true";
      }
    } else {
      if (UI.english) {
        initialPanel(
          UI.totalCount > 0 ? Lang._("main_toggle_show_alerts") : Lang._("main_toggle_show")
        );
      } else {
        initialPanel(Lang._("MAIN_TOGGLE_LABEL"));
        UI.panelToggle.ariaExpanded = "false";
      }
    }
  }
  function hideInitialCount() {
    if (UI.panelInitial) {
      UI.panelInitial = false;
      panelLabel();
    }
    UI.panel.removeEventListener("mouseover", handleInitialPanelInteraction);
    UI.panel.removeEventListener("focus", handleInitialPanelInteraction);
  }
  function pauseObservers() {
    UI.watching?.forEach((observer) => {
      observer.observer.disconnect();
    });
  }
  function resumeObservers() {
    UI.watching?.forEach((observer) => {
      observer.observer.observe(observer.root, observer.config);
    });
  }
  function checkRunPrevent() {
    const warn = !UI.prevented;
    let preventCheck = State.option.preventCheckingIfPresent ? document.querySelector(State.option.preventCheckingIfPresent) : false;
    if (preventCheck && warn) {
      console.warn(
        `Editoria11y is disabled because an element matched the "preventCheckingIfPresent" parameter:  "${State.option.preventCheckingIfPresent}"`
      );
    } else if (!preventCheck && !!State.option.preventCheckingIfAbsent) {
      preventCheck = document.querySelector(`:is(${State.option.preventCheckingIfAbsent})`) === null;
      if (preventCheck && warn) {
        console.warn(
          `Editoria11y is disabled because no elements matched the "preventCheckingIfAbsent" parameter: "${State.option.preventCheckingIfAbsent}"`
        );
      }
    }
    UI.prevented = !!preventCheck;
    return UI.prevented;
  }
  function createDismissalKey(string) {
    return dismissDigest(State.option.pepper, prepareDismissal(string));
  }
  function matchAdoptions() {
    for (const result of State.results) {
      if (!result.element || result.markEntry) continue;
      const byTest = UI.marks.get(result.element);
      const existing = byTest?.get(result.test);
      if (existing) {
        result.markEntry = existing;
      }
    }
  }
  function teardownMark(entry) {
    if (entry.button?.parentElement) {
      entry.button.remove();
    }
    if (entry.tip?.parentElement) {
      entry.tip.remove();
    }
    if (entry.highlight?.parentElement) {
      entry.highlight.remove();
    }
    const byTest = UI.marks.get(entry.element);
    if (byTest) {
      byTest.delete(entry.test);
      if (byTest.size === 0) {
        UI.marks.delete(entry.element);
      }
    }
    UI.markRegistry.delete(entry);
  }
  function sweepOrphans() {
    for (const entry of [...UI.markRegistry]) {
      if (entry.generation !== UI.runGen) {
        teardownMark(entry);
      }
    }
  }
  function teardownAllMarks() {
    for (const entry of [...UI.markRegistry]) {
      teardownMark(entry);
    }
  }
  function resetResults(incremental) {
    UI.jumpList = [];
    UI.tipOpen = false;
    UI.openTip = {
      button: false,
      tip: false
    };
    UI.openJumpPosition = -1;
    resetClass([
      "ed11y-ring-red",
      "ed11y-ring-yellow",
      "ed11y-ring-related",
      "ed11y-hidden-highlight",
      "ed11y-warning-inline",
      "ed11y-warning-block",
      "ed11y-error-block",
      "ed11y-error-inline"
    ]);
    if (incremental) ;
    else {
      teardownAllMarks();
      Elements.Found.reset = getElements(
        "ed11y-element-heading-label, ed11y-element-alt",
        "document",
        []
      );
      Elements.Found.reset?.forEach((el) => {
        el.remove();
      });
    }
    UI.altMarks.clear();
    if (typeof UI.panelJumpNext === "function") {
      UI.panelJumpNext.querySelector(".ed11y-sr-only").textContent = UI.english ? Lang._("buttonFirstContent") : `${Lang._("SKIP_TO_ISSUE")} 1`;
    }
  }
  function newIncrementalResults() {
    if (UI.forceFullCheck || State.results.length !== UI.oldResults.length) {
      return true;
    }
    let newResultString = `${UI.errorCount} ${UI.warningCount}`;
    State.results.forEach((result) => {
      newResultString += result.test + result.element?.outerHTML;
    });
    const changed = newResultString !== UI.oldResultString;
    UI.oldResultString = newResultString;
    return changed;
  }
  function showError(error) {
    console.error("Editoria11y:", error);
    if (document.querySelector("sa11y-console-error")) {
      return;
    }
    const consoleErrors = new ConsoleErrors(error);
    document.body.appendChild(consoleErrors);
    UI.attachCSS(consoleErrors.shadowRoot);
  }
  function pushResult$1({
    test,
    element = null,
    type = "error",
    args = [],
    content = null,
    dismiss = "",
    dismissAll = false,
    developer = false,
    margin = null,
    inline = false,
    position = null,
    ...customProps
  }) {
    const rule = State.option.checks[test];
    if (!rule) return null;
    const rawContent = rule.content || content || test;
    const finalContent = typeof rawContent === "string" ? Lang.sprintf(rawContent, ...args) : rawContent;
    const result = {
      test,
      ...element && { element },
      type: rule.type || type,
      content: finalContent,
      ...args.length && { args },
      inline: rule.inline || inline,
      ...position && { position },
      dismiss: prepareDismissal(test + dismiss),
      dismissAll: rule.dismissAll ? test : dismissAll,
      developer: rule.developer ?? developer,
      ...margin && { margin },
      ...customProps
    };
    State.results.push(result);
    return result;
  }
  function checkHeaders() {
    let prevLevel;
    let prevHeadingText = "";
    Elements.Found.Headings.forEach(($el, i) => {
      const accName = computeAccessibleName($el, Constants.Exclusions.HeaderSpan);
      const headingText = removeWhitespace(
        accName.replace(Constants.Global.headerStringExclusionPattern, "")
      );
      const rootContainsHeading = Constants.Root.areaToCheck.some((root) => root.contains($el));
      const rootContainsShadowHeading = Constants.Root.areaToCheck.some(
        (root) => root.contains($el.getRootNode().host)
      );
      const isWithinRoot = rootContainsHeading || rootContainsShadowHeading;
      const headingStartsOverride = Elements.Found.HeadingOverrideStart.get($el);
      if (headingStartsOverride) prevLevel = headingStartsOverride;
      const level = parseInt($el.getAttribute("aria-level") || $el.tagName.slice(1), 10);
      const headingLength = headingText.length;
      const maxHeadingLength = State.option.checks.HEADING_LONG?.maxLength || 160;
      const logResult = (params) => pushResult$1({
        element: $el,
        dismiss: level + headingText,
        ...params
      });
      let result = null;
      const image = $el.querySelector("img");
      const alt = image?.getAttribute("alt");
      const hasEmptyImage = image && (!alt || alt.trim() === "" || accName === "");
      const rawText = $el.textContent || "";
      const isUnpronounceable = rawText?.trim() !== "" && !Constants.Global.unpronounceablePattern.test(headingText);
      if (headingLength === 0 && hasEmptyImage) {
        result = logResult({
          test: "HEADING_EMPTY_WITH_IMAGE",
          args: [level],
          margin: "-15px 30px"
        });
      } else if (isUnpronounceable) {
        result = logResult({
          test: "HEADING_UNPRONOUNCEABLE",
          args: [headingText]
        });
      } else if (headingLength === 0) {
        result = logResult({
          test: "HEADING_EMPTY",
          args: [level],
          margin: "0"
        });
      } else if (level - prevLevel > 1 && (i !== 0 || headingStartsOverride)) {
        result = logResult({
          test: "HEADING_SKIPPED_LEVEL",
          args: [
            prevLevel,
            level,
            truncateString(headingText, 60),
            truncateString(prevHeadingText, 60),
            prevLevel + 1
          ]
        });
      } else if (i === 0 && level !== 1 && level !== 2) {
        result = logResult({ test: "HEADING_FIRST" });
      } else if (headingLength > maxHeadingLength) {
        result = logResult({
          test: "HEADING_LONG",
          type: "warning",
          args: [maxHeadingLength, headingLength, headingText]
        });
      }
      if (!Elements.Found.OutlineIgnore.includes($el)) {
        State.headingOutline.push({
          element: $el,
          headingLevel: level,
          text: headingText,
          type: result?.type || null,
          dismiss: prepareDismissal(`${result?.test || ""}${level}${headingText}`.trim()),
          isWithinRoot
        });
      }
      prevLevel = level;
      prevHeadingText = headingText;
    });
    if (State.option.checks.HEADING_MISSING_ONE && Elements.Found.HeadingOne.length === 0) {
      pushResult$1({
        test: "HEADING_MISSING_ONE",
        type: "warning",
        dismiss: "HEADING_MISSING_ONE"
      });
    }
  }
  const cssFileTypeSelectors = 'a[href$=".pdf"], a[href$=".doc"], a[href$=".docx"], a[href$=".zip"], a[href$=".mp3"], a[href$=".txt"], a[href$=".exe"], a[href$=".dmg"], a[href$=".rtf"], a[href$=".pptx"], a[href$=".ppt"], a[href$=".xls"], a[href$=".xlsx"], a[href$=".csv"], a[href$=".mp4"], a[href$=".mov"], a[href$=".avi"]';
  const citationPattern = /(doi\.org\/|dl\.acm\.org\/|link\.springer\.com\/|pubmed\.ncbi\.nlm\.nih\.gov\/|scholar\.google\.com\/|ieeexplore\.ieee\.org\/|researchgate\.net\/publication\/|sciencedirect\.com\/science\/article\/|10\.\d{4,}\/)[a-z0-9/.-]+/i;
  const urlEndings = /\b(?:\.edu\/|\.gob\/|\.gov\/|\.app\/|\.com\/|\.net\/|\.org\/|\.us\/|\.ca\/|\.de\/|\.icu\/|\.uk\/|\.ru\/|\.info\/|\.top\/|\.xyz\/|\.tk\/|\.cn\/|\.ga\/|\.cf\/|\.nl\/|\.io\/|\.fr\/|\.pe\/|\.nz\/|\.pt\/|\.es\/|\.pl\/|\.ua\/)\b/i;
  const htmlSymbols = /([<>↣↳←→↓«»↴]+)/;
  const checkStopWords = (textContent, stopWordsSet, stripStrings) => {
    const stripped = (stripStrings ? textContent.replace(stripStrings, "") : textContent).replace(/\s+/g, " ").trim();
    if (stopWordsSet.has(stripped)) return stripped;
    return null;
  };
  function checkLinkText() {
    const linksByName = /* @__PURE__ */ new Map();
    const anchorNames = /* @__PURE__ */ new WeakMap();
    const hasNamedAnchor = (doc, name) => {
      let names = anchorNames.get(doc);
      if (!names) {
        names = /* @__PURE__ */ new Set();
        for (const a of doc.querySelectorAll("a[name]")) names.add(a.getAttribute("name"));
        anchorNames.set(doc, names);
      }
      return names.has(name);
    };
    const safeDecode = (value) => {
      try {
        return decodeURIComponent(value);
      } catch {
        return value;
      }
    };
    const inPageTargetExists = ($el, targetId) => {
      if (!targetId) return false;
      const doc = $el.ownerDocument;
      const ariaControls = $el.getAttribute("aria-controls");
      if (ariaControls && doc.getElementById(ariaControls)) return true;
      const ids = [.../* @__PURE__ */ new Set([targetId, safeDecode(targetId), encodeURIComponent(targetId)])];
      if (ids.some((id) => doc.getElementById(id)) || hasNamedAnchor(doc, targetId)) return true;
      const askHost = State.option.inPageTargetExists;
      return typeof askHost === "function" && ids.some((id) => askHost(id, $el));
    };
    Elements.Found.Links.forEach(($el) => {
      let hasIssue = false;
      let deferGoodLabel = null;
      const href = $el.href ? standardizeHref($el) : "";
      const titleAttr = $el.getAttribute("title");
      const targetBlank = $el.getAttribute("target")?.trim()?.toLowerCase() === "_blank";
      const ariaLabel = $el.getAttribute("aria-label");
      const ariaLabelledby = $el.getAttribute("aria-labelledby");
      const childLabelledby = !ariaLabelledby ? $el.querySelector("[aria-labelledby]") : null;
      const hasAriaLabelledby = ariaLabelledby || childLabelledby;
      const hasAria = hasAriaLabelledby || ariaLabel || $el.querySelector("[aria-label]");
      const accName = removeWhitespace(
        computeAccessibleName($el, Constants.Exclusions.LinkSpan)
      );
      const linkText = accName.replace(Constants.Global.linkIgnorePattern, "");
      const lowercaseLinkText = linkText.toLowerCase();
      const strippedLinkText = stripAllSpecialCharacters(lowercaseLinkText);
      const rawTextContent = getText($el);
      const textContent = rawTextContent.toLowerCase();
      const foldedLinkText = foldForMatching(linkText);
      const normalizedLinkText = normalizeStopWord(linkText);
      const foldedTextContent = foldForMatching(rawTextContent);
      const textContentIgnoredStrings = getText(
        fnIgnore($el, Constants.Exclusions.LinkSpan)
      ).replace(Constants.Global.linkIgnorePattern, "");
      const containsNewWindowPhrases = foldedLinkText.match(Constants.Global.newWindowRegex)?.[0] || foldedTextContent.match(Constants.Global.newWindowRegex)?.[0];
      const containsFileTypePhrases = lowercaseLinkText.match(Constants.Global.fileTypeRegex)?.[0] || textContent.match(Constants.Global.fileTypeRegex)?.[0];
      const fileTypeMatch = $el.matches(cssFileTypeSelectors);
      const logResult = (params) => {
        const type = params.type || "warning";
        if (type === "error" || type === "warning") {
          hasIssue = true;
        }
        return pushResult$1({
          element: $el,
          type,
          dismiss: params.dismiss || href,
          inline: true,
          ...params
        });
      };
      if (!$el.querySelector("img") || hasAria) {
        if (hasAria && linkText.length !== 0) {
          const excludeSpan = fnIgnore($el, Constants.Exclusions.LinkSpan);
          const visibleLinkText = getText(excludeSpan).replace(
            Constants.Global.linkIgnorePattern,
            ""
          );
          const stopword = checkStopWords(
            normalizeStopWord(visibleLinkText),
            Constants.Global.linkStopWords
          );
          const visibleTextInName = isVisibleTextInAccName(
            $el,
            accName,
            Constants.Exclusions.LinkSpan,
            State.option.linkIgnoreStrings
          );
          if (stopword !== null) {
            logResult({
              test: "LINK_STOPWORD_ARIA",
              args: [stopword, linkText],
              content: Lang._("LINK_STOPWORD_ARIA") + Lang._("LINK_TIP"),
              dismiss: strippedLinkText,
              developer: true
            });
          } else if (visibleTextInName && textContent.length !== 0) {
            logResult({
              test: "LABEL_IN_NAME",
              args: [textContentIgnoredStrings, linkText],
              content: Lang._("LABEL_IN_NAME") + Lang._("ACC_NAME_TIP"),
              dismiss: strippedLinkText,
              position: "afterend",
              developer: true
            });
          } else {
            const accessibleName = removeWhitespace(computeAccessibleName($el));
            deferGoodLabel = {
              test: "LINK_LABEL",
              type: "good",
              args: [accessibleName],
              content: Lang._("ACC_NAME") + Lang._("ACC_NAME_TIP"),
              dismiss: strippedLinkText,
              position: "afterend",
              developer: true
            };
          }
        }
        let oneStop = false;
        const triggerStopWord = () => {
          if (!oneStop && State.option.checks.LINK_STOPWORD) {
            oneStop = true;
            const textToDisplay = linkText.length === 0 ? rawTextContent : linkText;
            logResult({
              test: "LINK_STOPWORD",
              type: "error",
              args: [textToDisplay],
              content: Lang._("LINK_STOPWORD") + Lang._("LINK_TIP"),
              dismiss: strippedLinkText,
              position: "afterend"
            });
          }
        };
        const isLinkIgnoreStrings = checkStopWords(textContent, Constants.Global.linkIgnoreStrings);
        if (isLinkIgnoreStrings === textContent || isLinkIgnoreStrings === strippedLinkText) {
          triggerStopWord();
        } else if (containsNewWindowPhrases === foldedTextContent || containsNewWindowPhrases === normalizedLinkText) {
          triggerStopWord();
        }
        if (linkText.length === 0) {
          if (hasAriaLabelledby) {
            logResult({
              test: "LINK_EMPTY_LABELLEDBY",
              type: "error",
              position: "afterend",
              developer: true
            });
          } else if ($el.children.length) {
            let hasStopWordWarning = false;
            if (State.option.linkIgnoreSpan) {
              const spanEl = $el.querySelector(State.option.linkIgnoreSpan);
              if (spanEl) {
                const spanText = normalizeStopWord(spanEl.textContent);
                if (spanText && spanText === normalizeStopWord(rawTextContent)) {
                  triggerStopWord();
                  hasStopWordWarning = true;
                }
              }
            }
            if (!hasStopWordWarning) {
              logResult({
                test: "LINK_EMPTY_NO_LABEL",
                type: "error",
                position: "afterend"
              });
            }
          } else if (!isLinkIgnoreStrings) {
            logResult({
              test: "LINK_EMPTY",
              type: "error",
              position: "afterend"
            });
          }
          return;
        }
        const isStopWord = checkStopWords(
          normalizedLinkText,
          Constants.Global.linkStopWords,
          Constants.Global.newWindowRegex
        );
        const hasClickWord = normalizedLinkText.match(Constants.Global.clickRegex)?.[0] || foldedTextContent.match(Constants.Global.clickRegex)?.[0];
        const isCitation = lowercaseLinkText.match(citationPattern)?.[0];
        const isUrlFragment = lowercaseLinkText.startsWith("www.") || lowercaseLinkText.startsWith("http") || Boolean(lowercaseLinkText.match(urlEndings));
        const matchedSymbol = lowercaseLinkText.match(htmlSymbols)?.[0];
        if (isStopWord) {
          triggerStopWord();
        } else if (isCitation && linkText.length > 8) {
          logResult({
            test: "LINK_DOI",
            args: [linkText],
            dismiss: strippedLinkText
          });
        } else if (isUrlFragment && !hasAria && linkText.length > (State.option.checks.LINK_URL?.maxLength || 40)) {
          logResult({
            test: "LINK_URL",
            args: [linkText],
            content: Lang._("LINK_URL") + Lang._("LINK_TIP"),
            dismiss: strippedLinkText
          });
        } else if (matchedSymbol && linkText.length > 1) {
          logResult({
            test: "LINK_SYMBOLS",
            args: [matchedSymbol, linkText],
            dismiss: strippedLinkText
          });
        } else if (!Constants.Global.unpronounceablePattern.test(linkText) && !titleAttr) {
          const pua = /[\uE000-\uF8FF]/gu.test(linkText) ? "LINK_EMPTY_NO_LABEL" : "LINK_UNPRONOUNCEABLE";
          logResult({
            test: pua,
            type: "error",
            args: [linkText],
            content: Lang._(pua) + Lang._("LINK_TIP"),
            position: "afterend"
          });
        }
        if (hasClickWord) {
          logResult({
            test: "LINK_CLICK_HERE",
            args: [linkText],
            content: Lang._("LINK_CLICK_HERE") + Lang._("LINK_TIP"),
            dismiss: strippedLinkText
          });
        }
        if (textContent.length !== 0 && titleAttr?.toLowerCase() === linkText.toLowerCase()) {
          logResult({
            test: "DUPLICATE_TITLE",
            dismiss: strippedLinkText
          });
        }
      }
      if (strippedLinkText.length !== 0) {
        const ignored = isHiddenAndUnfocusable($el) || $el.hasAttribute("role") || isDisabled($el) || // Footnotes and "next section" links reuse a name by design.
        isSamePageBookmark($el);
        if (!ignored) {
          const destination = standardizeHref(
            $el,
            typeof $el.href === "string" ? $el.href : void 0
          );
          if (!linksByName.has(strippedLinkText)) {
            linksByName.set(strippedLinkText, { destinations: /* @__PURE__ */ new Set(), elements: [] });
          }
          const { destinations, elements: elements2 } = linksByName.get(strippedLinkText);
          const isNewDestination = !destinations.has(destination);
          destinations.add(destination);
          elements2.push($el);
          if (isNewDestination && destinations.size > 1) {
            const condition = linkText.toLowerCase() !== textContentIgnoredStrings.toLowerCase();
            logResult({
              test: "LINK_IDENTICAL_NAME",
              args: [textContentIgnoredStrings, linkText],
              content: Lang._("LINK_IDENTICAL_NAME") + (condition ? `<hr> ${Lang._("ACC_NAME")}` : `<hr> ${Lang._("LINK_TEXT")}`) + Lang._("LINK_TIP"),
              dismiss: strippedLinkText,
              // Shared by the group's results; complete once every link is read.
              relatedElements: elements2
            });
          }
        }
        if (targetBlank && !fileTypeMatch && !containsNewWindowPhrases) {
          const condition = linkText.toLowerCase() !== textContentIgnoredStrings.toLowerCase();
          logResult({
            test: "LINK_NEW_TAB",
            args: [linkText],
            content: Lang._("LINK_NEW_TAB") + (condition ? `<hr> ${Lang._("ACC_NAME") + Lang._("ACC_NAME_TIP")}` : `<hr> ${Lang._("LINK_TEXT")}`),
            dismiss: strippedLinkText
          });
        }
        if (fileTypeMatch && !containsFileTypePhrases) {
          logResult({
            test: "LINK_FILE_EXT",
            args: [linkText],
            dismiss: strippedLinkText
          });
        }
      }
      if (Constants.Global.pdfSources && $el.matches(Constants.Global.pdfSources)) {
        logResult({
          test: "QA_PDF",
          args: [linkText],
          dismissSuffix: href
        });
      } else if (Constants.Global.documentSources && $el.matches(Constants.Global.documentSources)) {
        logResult({
          test: "QA_DOCUMENT",
          args: [linkText],
          dismissSuffix: href
        });
      }
      if (State.option.checks.QA_IN_PAGE_LINK || State.option.checks.LINK_MAYBE_BUTTON) {
        const rawHref = $el.getAttribute("href");
        const hasAttributes = $el.hasAttribute("role") || $el.hasAttribute("aria-haspopup") || $el.hasAttribute("aria-expanded") || $el.hasAttribute("onclick") || isDisabled($el) || !!getCachedClosest($el, 'nav, [role="navigation"]');
        if ((!rawHref || rawHref.startsWith("#")) && getText($el).length !== 0 && !isHiddenAndUnfocusable($el) && !hasAttributes) {
          const targetId = rawHref?.substring(1);
          if (!inPageTargetExists($el, targetId)) {
            let isFauxButton = false;
            const foldedAccName = foldForMatching(accName);
            const matchedKeyword = Lang.list("POTENTIAL_UI_ELEMENTS").find(
              (word) => foldedAccName.includes(foldForMatching(word))
            );
            const isSlide = Object.keys($el.dataset).some(
              (key) => key.toLowerCase().includes("slide")
            );
            if ((matchedKeyword || isSlide) && accName.length <= 15) {
              isFauxButton = true;
              logResult({
                test: "LINK_MAYBE_BUTTON",
                type: "error",
                args: [accName],
                dismiss: matchedKeyword,
                developer: true
              });
            }
            if (!isFauxButton) {
              logResult({
                test: "QA_IN_PAGE_LINK",
                type: "error",
                args: [targetId, accName]
              });
            }
          }
        }
      }
      if (deferGoodLabel && !hasIssue) {
        logResult(deferGoodLabel);
      }
    });
  }
  const url = [
    ".avif",
    ".png",
    ".jpg",
    ".jpeg",
    ".webp",
    ".gif",
    ".tiff",
    ".svg",
    ".heif",
    ".heic",
    "http"
  ];
  const containsAltTextStopWords = (alt) => {
    const altLowerCase = foldForMatching(removeWhitespace(alt));
    const altOnlyLetters = removeWhitespace(altLowerCase.replace(/[^\p{L}\p{M}\s]/gu, ""));
    const hit = [null, null, null];
    for (const urlHit of url) {
      if (altLowerCase.includes(urlHit)) {
        hit[0] = urlHit;
        break;
      }
    }
    if (!hit[0]) {
      const match = altLowerCase.match(/\b\d{2,6}\s*x\s*\d{2,6}\b/);
      if (match) hit[0] = match[0];
    }
    const segmenter = getWordSegmenter(Lang._("LANG_CODE"));
    const allWords = segmenter ? [...segmenter.segment(altLowerCase)].filter((segment) => segment.isWordLike).map((segment) => segment.segment) : (
      // Fallback for browsers without Intl.Segmenter.
      altOnlyLetters.split(/\s+/).filter(Boolean)
    );
    const wordsToCheck = [...allWords.slice(0, 2), ...allWords.slice(-1)];
    const altNoSpaces = altOnlyLetters.replace(/\s/g, "");
    for (const [foldedWord, word] of Constants.Global.susAltWords) {
      if (wordsToCheck.includes(foldedWord) || noSpaceScriptRegex.test(foldedWord) && (altNoSpaces.startsWith(foldedWord) || altNoSpaces.endsWith(foldedWord))) {
        hit[1] = word;
        break;
      }
    }
    if (Constants.Global.placeholderAltSet.has(altLowerCase) || Constants.Global.placeholderAltSet.has(altOnlyLetters)) {
      hit[2] = alt;
    }
    if (Constants.Global.extraPlaceholderStopWords.length) {
      for (const word of Constants.Global.extraPlaceholderStopWords) {
        const index = altLowerCase.indexOf(word);
        if (index > -1 && index < 6) {
          hit[2] = word;
          break;
        }
      }
    }
    return hit;
  };
  function checkImages() {
    Elements.Found.Images.forEach(($el) => {
      const alt = computeAriaLabel($el) === "noAria" ? $el.getAttribute("alt") ?? $el.getAttribute("title") : computeAriaLabel($el);
      if ($el.height < 2 && $el.width < 2 && (isElementHidden($el) || alt === "")) return;
      const link = getCachedClosest(
        $el,
        State.option.imageWithinLightbox ? `a[href]:not(${State.option.imageWithinLightbox})` : "a[href]"
      );
      if (isHiddenAndUnfocusable(link)) return;
      const srcAttr = $el.getAttribute("src");
      const src = srcAttr ? srcAttr.split("?")[0] : $el.getAttribute("srcset");
      const linkText = link ? fnIgnore(link, Constants.Exclusions.LinkSpan).textContent.replace(
        Constants.Global.linkIgnoreStringPattern,
        ""
      ) : "";
      const linkTextLength = removeWhitespace(linkText).length;
      const logResult = (params) => pushResult$1({
        element: $el,
        type: params.type || "error",
        dismiss: params.dismiss || src,
        ...params
      });
      let test;
      let key;
      let type;
      if (alt === null) {
        if (link) {
          if (linkTextLength > 0 && (isPresentational($el) || isAriaHidden($el))) return;
          test = linkTextLength === 0 ? "MISSING_ALT_LINK" : "MISSING_ALT_LINK_HAS_TEXT";
          key = src + linkTextLength;
        } else {
          test = "MISSING_ALT";
          key = src;
        }
      } else if (alt === "") {
        const hasAria = $el.getAttribute("aria-label") || $el.getAttribute("aria-labelledby");
        if (hasAria) {
          test = "MISSING_ALT";
          key = hasAria + src;
        }
      }
      if (test && State.option.checks[test]) {
        logResult({ test, dismiss: key });
        return;
      }
      const altText = removeWhitespace(alt);
      const figure = getCachedClosest($el, "figure");
      const figcaption = figure?.querySelector("figcaption");
      const figcaptionText = figcaption ? getText(figcaption) : "";
      let decorative = alt === "";
      if (!decorative && Constants.Global.altPlaceholderPattern) {
        decorative = !!stripBidiControls(alt).match(Constants.Global.altPlaceholderPattern);
      }
      if (decorative) {
        if (getCachedClosest($el, `button, [role='button']`)) return;
        const carouselSources = State.option.checks.IMAGE_DECORATIVE_CAROUSEL?.sources;
        const carousel = carouselSources ? getCachedClosest($el, carouselSources) : null;
        if (carousel) {
          test = carousel.querySelectorAll("img").length === 1 ? "IMAGE_DECORATIVE" : "IMAGE_DECORATIVE_CAROUSEL";
          type = "warning";
        } else if (link) {
          if (link.getAttribute("aria-label") || link.getAttribute("aria-labelledby")) return;
          test = linkTextLength === 0 ? "LINK_IMAGE_NO_ALT_TEXT" : "LINK_IMAGE_TEXT";
          type = linkTextLength === 0 ? "error" : "good";
          key = src + linkTextLength;
        } else if (figure && figcaptionText.length) {
          test = "IMAGE_FIGURE_DECORATIVE";
          type = "warning";
          key = src + figcaptionText;
        } else {
          test = "IMAGE_DECORATIVE";
          type = "warning";
        }
        if (test) {
          if (State.option.checks[test]) {
            logResult({ test, type, dismiss: key || src });
            return;
          } else {
            if (!getCachedClosest($el, 'button, [role="button"]') && !Constants.Global.linkIgnoreStringPattern?.test(alt)) {
              logResult({ test: "IMAGE_PASS", type: "good", args: [altText], dismiss: src + alt });
            }
            return;
          }
        }
      }
      const unpTest = link ? "LINK_ALT_UNPRONOUNCEABLE" : "ALT_UNPRONOUNCEABLE";
      if (State.option.checks[unpTest]) {
        if (!Constants.Global.unpronounceablePattern.test(alt) && linkTextLength === 0) {
          logResult({
            test: unpTest,
            args: [altText]
          });
          return;
        }
      }
      const error = containsAltTextStopWords(altText);
      const qualityChecks = [
        {
          hit: error[0],
          test: link ? "LINK_ALT_FILE_EXT" : "ALT_FILE_EXT",
          type: "error",
          args: [error[0], altText]
        },
        {
          hit: error[2],
          test: link ? "LINK_PLACEHOLDER_ALT" : "ALT_PLACEHOLDER",
          type: "error",
          args: [altText]
        },
        {
          hit: error[1],
          test: link ? "LINK_SUS_ALT" : "SUS_ALT",
          type: "warning",
          args: [error[1], altText]
        }
      ];
      for (const check of qualityChecks) {
        if (check.hit !== null && State.option.checks[check.test] !== false) {
          logResult({
            test: check.test,
            type: check.type,
            args: check.args,
            dismiss: src + alt
          });
          return;
        }
      }
      const badAltTest = link ? "LINK_ALT_MAYBE_BAD" : "ALT_MAYBE_BAD";
      if (State.option.checks[badAltTest]) {
        const minLength = State.option.checks[badAltTest]?.minLength || 15;
        const isTooLongSingleWord = new RegExp(`^\\S{${minLength},}$`);
        const containsNonAlphaChar = /[^\p{L}\p{M}\-,.!? «»—]/u.test(altText);
        const isBadFilename = new RegExp(`^(?=[^_-]*([_-][^_-]*){3,})\\S{${minLength},}$`).test(
          altText
        );
        const containsCJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(altText);
        if (isBadFilename || !containsCJK && isTooLongSingleWord.test(alt) && containsNonAlphaChar) {
          logResult({
            test: badAltTest,
            args: [altText],
            dismiss: src + alt
          });
          return;
        }
      }
      const warningTest = link ? "LINK_ALT_MAYBE_BAD_WARNING" : "ALT_MAYBE_BAD_WARNING";
      if (State.option.checks[warningTest]) {
        const words = altText.trim().split(/\s+/);
        const wordCount2 = words.length;
        const totalDelimiterCount = (altText.match(/[_-]/g) || []).length;
        const isNumberString = /^(?:\s*\d){5,}\s*$/.test(altText);
        const isPureFilename = totalDelimiterCount >= 4 && wordCount2 <= 2;
        const containsSlug = words.some((word) => (word.match(/[_-]/g) || []).length >= 4);
        const hasTooMuchNoise = isNumberString || isPureFilename || containsSlug;
        if (hasTooMuchNoise) {
          logResult({
            test: warningTest,
            type: "warning",
            content: badAltTest,
            // We re-use this key for the tooltip.
            args: [altText],
            dismiss: `WARNING${src + alt}`
          });
          return;
        }
      }
      const tooLongTest = link ? "LINK_IMAGE_LONG_ALT" : "IMAGE_ALT_TOO_LONG";
      if (State.option.checks[tooLongTest]) {
        const maxAltChars = State.option.checks[tooLongTest]?.maxLength || 250;
        if (alt.length > maxAltChars) {
          logResult({
            test: tooLongTest,
            type: "warning",
            args: [alt.length, altText],
            dismiss: src + alt
          });
          return;
        }
      }
      if (link && !Constants.Global.linkIgnoreStringPattern?.test(alt)) {
        const latTestName = linkTextLength === 0 ? "LINK_IMAGE_ALT" : "LINK_IMAGE_ALT_AND_TEXT";
        const latRule = State.option.checks[latTestName];
        if (latRule) {
          const linkAccName = computeAccessibleName(link, Constants.Exclusions.LinkSpan);
          const accName = removeWhitespace(
            linkAccName.replace(Constants.Global.linkIgnoreStringPattern, "")
          );
          const tooltip2 = Lang.sprintf(
            linkTextLength === 0 ? Lang._("LINK_IMAGE_ALT") : Lang._("LINK_IMAGE_ALT_AND_TEXT") + Lang._("ACC_NAME_TIP"),
            altText,
            accName
          );
          logResult({
            test: latTestName,
            type: "warning",
            args: [altText, accName],
            content: latRule.content ? Lang.sprintf(latRule.content, altText, accName) : tooltip2,
            dismiss: src + alt
          });
          return;
        }
      }
      if (State.option.checks.IMAGE_FIGURE_DUPLICATE_ALT) {
        if (figure && figcaption && figcaptionText.toLowerCase() === alt.toLowerCase()) {
          logResult({
            test: "IMAGE_FIGURE_DUPLICATE_ALT",
            type: "warning",
            args: [altText]
          });
          return;
        }
      }
      const duplicateTitleTest = State.option.checks.DUPLICATE_TITLE;
      if (duplicateTitleTest) {
        const getVal = (attr) => $el.getAttribute(attr)?.trim().toLowerCase();
        if ($el.hasAttribute("title") && getVal("title") === getVal("alt")) {
          logResult({
            test: "DUPLICATE_TITLE",
            type: "warning",
            content: duplicateTitleTest.content ? Lang.sprintf(duplicateTitleTest.content, altText) : Lang.sprintf(`${Lang._("DUPLICATE_TITLE")}<hr>${Lang._("IMAGE_PASS")}`, altText),
            args: [altText],
            inline: true,
            dismiss: alt
          });
          return;
        }
      }
      if (!getCachedClosest($el, 'button, [role="button"]')) {
        if (Constants.Global.linkIgnoreStringPattern?.test(alt)) return;
        logResult({
          test: "IMAGE_PASS",
          type: "good",
          args: [altText],
          dismiss: src + alt
        });
      }
    });
    return;
  }
  function checkLabels() {
    if (!State.option.formLabelsPlugin) return;
    Elements.Found.Inputs.forEach(($el) => {
      const presentation = isPresentational($el) && isDisabled($el);
      if (isElementHidden($el) || isHiddenAndUnfocusable($el) || presentation || isInert($el))
        return;
      const computeName = computeAccessibleName($el);
      const inputName = removeWhitespace(computeName);
      const type = $el.getAttribute("type");
      const hasTitle = $el.getAttribute("title");
      const hasAria = $el.getAttribute("aria-label") || $el.getAttribute("aria-labelledby");
      const nativeTags = ["INPUT", "TEXTAREA", "SELECT", "METER", "PROGRESS"];
      const isNativeInput = nativeTags.includes($el.tagName.toUpperCase());
      if (["submit", "button", "hidden"].includes(type)) return;
      const logResult = (params) => pushResult$1({
        element: $el,
        type: params.type || "error",
        developer: params.developer || true,
        dismiss: type + inputName,
        ...params
      });
      if (type === "image") {
        if (inputName === "" && State.option.checks.LABELS_MISSING_IMAGE_INPUT) {
          logResult({ test: "LABELS_MISSING_IMAGE_INPUT" });
          return;
        }
      }
      if (type === "reset") {
        if (State.option.checks.LABELS_INPUT_RESET) {
          logResult({ test: "LABELS_INPUT_RESET", type: "warning", developer: false });
          return;
        }
      }
      const hasPlaceholder = $el.placeholder && $el.placeholder !== 0;
      if (hasPlaceholder) {
        logResult({ test: "LABELS_PLACEHOLDER", type: "warning" });
      }
      if (!isNativeInput && State.option.checks.ARIA_INPUT_FIELD_NAME) {
        const toggles = [
          "checkbox",
          "menu",
          "menuitemcheckbox",
          "menuitemradio",
          "radio",
          "radiogroup",
          "switch"
        ];
        const role = $el.getAttribute("role")?.trim().toLowerCase() || "";
        if (toggles.includes(role) && inputName.length !== 0) return;
        if (inputName.length === 0) {
          const outerHTML = truncateString($el.outerHTML, 100);
          const rule = State.option.checks.ARIA_INPUT_FIELD_NAME;
          const message = rule.content ? Lang.sprintf(rule.content) : Lang.sprintf(Lang._("ARIA_INPUT_FIELD_NAME") + Lang._("ACC_NAME_TIP"), outerHTML);
          logResult({
            test: "ARIA_INPUT_FIELD_NAME",
            args: [outerHTML],
            content: message
          });
          return;
        }
      }
      if (hasAria || hasTitle) {
        if (inputName.length === 0) {
          logResult({ test: "LABELS_MISSING_LABEL" });
        } else {
          const ariaLabelledBy = $el.getAttribute("aria-labelledby");
          if (ariaLabelledBy) {
            const ids = ariaLabelledBy.trim().split(/\s+/);
            if (ids.length === 1) {
              const target = find(`#${CSS.escape(ids[0])}`, "root")?.[0];
              if (target && !isElementHidden(target)) return;
            }
          }
          const rule = State.option.checks.LABELS_ARIA_LABEL_INPUT;
          if (rule) {
            const message = rule.content ? Lang.sprintf(rule.content, inputName) : Lang.sprintf(Lang._("LABELS_ARIA_LABEL_INPUT") + Lang._("ACC_NAME_TIP"), inputName);
            logResult({
              test: "LABELS_ARIA_LABEL_INPUT",
              type: "warning",
              args: [inputName],
              content: message
            });
          }
        }
        return;
      }
      if (isNativeInput) {
        const closestLabel = getCachedClosest($el, "label");
        const labelName = closestLabel ? computeAccessibleName(closestLabel) : "";
        if (closestLabel && labelName.length || hasPlaceholder) return;
      }
      const id = $el.getAttribute("id");
      if (id) {
        const hasMatchingLabel = Elements.Found.Labels.some(
          (label) => label.getAttribute("for") === id
        );
        if (hasMatchingLabel) return;
        logResult({ test: "LABELS_NO_FOR_ATTRIBUTE", args: [id] });
      } else {
        logResult({ test: "LABELS_MISSING_LABEL" });
      }
    });
  }
  function checkQA() {
    if (State.option.checks.QA_BAD_LINK) {
      Elements.Found.CustomErrorLinks.forEach(($el) => {
        const text = getText($el);
        pushResult$1({
          test: "QA_BAD_LINK",
          element: $el,
          args: [$el, text],
          inline: true,
          dismiss: $el.tagName + $el.textContent
        });
      });
    }
    if (State.option.checks.QA_STRONG_ITALICS) {
      Elements.Found.StrongItalics.forEach(($el) => {
        const text = getText($el);
        if (text.length !== 0 && text.length > 400) {
          pushResult$1({
            test: "QA_STRONG_ITALICS",
            element: $el.parentNode,
            type: "warning",
            args: [text],
            dismiss: $el.tagName + $el.textContent
          });
        }
      });
    }
    if (State.option.checks.QA_BLOCKQUOTE) {
      Elements.Found.Blockquotes.forEach(($el) => {
        const text = getText($el);
        if (text.length !== 0 && text.length < 25) {
          pushResult$1({
            test: "QA_BLOCKQUOTE",
            element: $el,
            type: "warning",
            args: [text],
            dismiss: text
          });
        }
      });
    }
    Elements.Found.Tables.forEach(($el) => {
      if (!$el) return;
      if (isElementHidden($el)) return;
      const role = $el.getAttribute("role")?.trim().toLowerCase();
      if (role && !["table", "grid", "treegrid"].includes(role)) return;
      const tableHeaders = $el.querySelectorAll('th, [role="columnheader"]');
      const semanticHeadings = $el.querySelectorAll("h1, h2, h3, h4, h5, h6");
      const firstRow = $el.querySelector("tr") ? $el.querySelector("tr").innerHTML : $el.innerHTML;
      const invalidIds = [];
      $el.querySelectorAll("[headers]").forEach((cell) => {
        (cell.getAttribute("headers") || "").split(/\s+/).filter(Boolean).forEach((id) => {
          try {
            const ref = $el.querySelector(`#${CSS.escape(id)}`);
            const role2 = ref?.getAttribute("role")?.trim().toLowerCase();
            const isHeader = ref && (ref.tagName === "TH" || role2 === "rowheader" || role2 === "columnheader");
            if (!isHeader) invalidIds.push(id);
          } catch {
            invalidIds.push(id);
          }
        });
      });
      if (invalidIds.length > 0) {
        pushResult$1({
          test: "TABLES_INVALID_HEADERS_REF",
          element: $el,
          args: [invalidIds.join(", ")],
          dismiss: firstRow,
          developer: true
        });
      }
      const rows = Array.from($el.rows);
      let rowGroup = null;
      let remainingRowSpan = 0;
      const singleColumn = rows.length > 0 && rows.every((row) => {
        if (row.parentElement !== rowGroup) {
          rowGroup = row.parentElement;
          remainingRowSpan = 0;
        }
        if (remainingRowSpan > 0) {
          remainingRowSpan -= 1;
          return row.cells.length === 0;
        }
        if (row.cells.length !== 1 || row.cells[0].colSpan !== 1) return false;
        remainingRowSpan = row.cells[0].rowSpan === 0 ? Infinity : row.cells[0].rowSpan - 1;
        return true;
      });
      const layoutRule = singleColumn ? rows.length === 1 ? "TABLES_SINGLE_CELL" : "TABLES_SINGLE_COLUMN" : null;
      const layoutWarningEnabled = layoutRule && State.option.checks[layoutRule];
      if (layoutWarningEnabled) {
        pushResult$1({
          test: layoutRule,
          element: $el,
          type: "warning",
          dismiss: firstRow
        });
      }
      if (tableHeaders.length === 0 && !(layoutWarningEnabled && layoutRule === "TABLES_SINGLE_CELL")) {
        pushResult$1({
          test: "TABLES_MISSING_HEADINGS",
          element: $el,
          dismiss: firstRow
        });
      }
      semanticHeadings.forEach((heading) => {
        pushResult$1({
          test: "TABLES_SEMANTIC_HEADING",
          element: heading,
          dismiss: firstRow
        });
      });
      tableHeaders.forEach((th) => {
        if (th.textContent.trim().length === 0) {
          pushResult$1({
            test: "TABLES_EMPTY_HEADING",
            element: th,
            dismiss: firstRow,
            position: "afterbegin"
          });
        }
      });
    });
    if (State.option.checks.QA_FAKE_HEADING) {
      const addResult = (element, text) => {
        pushResult$1({
          test: "QA_FAKE_HEADING",
          element,
          type: "warning",
          args: [text],
          dismiss: text,
          inline: true
        });
      };
      const isPreviousElementAHeading = (p) => {
        const previousElement = p.previousElementSibling;
        return previousElement && ["H1", "H2", "H3", "H4", "H5", "H6"].includes(previousElement.tagName);
      };
      const ignoreParents = 'h1, h2, h3, h4, h5, h6, [role="heading"][aria-level], blockquote, table';
      const computeLargeParagraphs = (p) => {
        const size = parseFloat(getCachedStyle(p).fontSize);
        const getText$1 = getText(p);
        const maybeSentence = getText$1.match(/[.;?!"]/) === null;
        const typicalHeadingLength = getText$1.length >= 4 && getText$1.length <= 120;
        if (size >= 24 && !getCachedClosest(p, ignoreParents) && typicalHeadingLength && maybeSentence && !isPreviousElementAHeading(p)) {
          addResult(p, getText$1);
        }
      };
      const computeBoldTextParagraphs = (p) => {
        const html = p.innerHTML.trim();
        if (html[0] !== "<") return;
        const likelyFakeHeading = /^<\s*(?:strong|b)\b[^>]*>[\s\S]*?<\/\s*(?:strong|b)\s*>(?:<\s*\/?\s*br\s*>|$)/i.test(html);
        if (!likelyFakeHeading || getCachedClosest(p, ignoreParents)) return;
        const possibleHeading = p.querySelector("strong, b");
        if (!possibleHeading) return;
        const text = getText(possibleHeading);
        if (text.length < 3 || text.length > 120 || /[.:;?!"']/.test(text)) return;
        const paragraph = fnIgnore(p, ["strong", "b"]).textContent.trim();
        if (paragraph && paragraph.length <= 250) return;
        addResult(possibleHeading, text);
      };
      Elements.Found.Paragraphs.forEach((p) => {
        computeLargeParagraphs(p);
        computeBoldTextParagraphs(p);
      });
    }
    if (State.option.checks.QA_FAKE_LIST) {
      const numberMatch = new RegExp(/(([023456789][\d\s])|(1\d))/, "");
      const alphabeticMatch = new RegExp(/(^[aA1αаΑ]|[^\p{Alphabetic}\s])[-\s.)\]]/, "u");
      const emojiMatch = new RegExp(/\p{Extended_Pictographic}/, "u");
      const secondTextNoMatch = ["a", "A", "α", "Α", "а", "А", "1"];
      const specialCharsMatch = /[([{#]/;
      const prefixDecrement = { 2: "1", b: "a", B: "A", β: "α", Β: "Α", б: "а", Б: "А" };
      const decrement = (element) => element.replace(/^b|^B|^б|^Б|^β|^В|^[2-9]/, (match) => prefixDecrement[match]);
      let activeMatch = "";
      let firstText = "";
      let lastHitWasEmoji = false;
      Elements.Found.Paragraphs.forEach((p, i) => {
        let secondText = false;
        let hit = false;
        firstText = firstText || getText(p).replace(/[([]/g, "");
        const firstPrefix = firstText.substring(0, 2);
        const isAlphabetic = firstPrefix.match(alphabeticMatch);
        const isNumber = firstPrefix.match(numberMatch);
        const isEmoji = firstPrefix.match(emojiMatch);
        const isSpecialChar = specialCharsMatch.test(firstPrefix.charAt(0));
        const isRoman = /^(I|i)[.)\]]/.test(firstPrefix);
        if (firstPrefix.length > 0 && firstPrefix !== activeMatch && !isNumber && (isAlphabetic || isEmoji || isSpecialChar || isRoman)) {
          if (/^[A-Z]\.[A-Z]\./.test(firstText)) return;
          const secondP = Elements.Found.Paragraphs[i + 1];
          if (secondP) {
            secondText = getText(secondP).replace(/[([]/g, "").substring(0, 2);
            if (secondTextNoMatch.includes(secondText?.toLowerCase().trim())) return;
            const secondPrefix = decrement(secondText);
            if (isRoman) {
              if (secondText.toLowerCase() === "ii") hit = true;
            } else if (isAlphabetic) {
              const firstChar = firstPrefix.charAt(0);
              const secondChar = secondText.charAt(0);
              if (decrement(secondChar) === firstChar && !/\w/.test(secondText.charAt(1))) hit = true;
            } else if (isEmoji && !lastHitWasEmoji) {
              if (secondPrefix.match(emojiMatch)) {
                hit = true;
                lastHitWasEmoji = true;
              }
            }
          }
          if (!hit) {
            const br = p?.querySelector("br");
            if (br) {
              let textAfterBreak = br.previousSibling?.textContent?.trim() ? br.nextSibling?.nodeValue : null;
              if (textAfterBreak) {
                textAfterBreak = textAfterBreak.replace(/<\/?[^>]+(>|$)/g, "").trim().substring(0, 2);
                if (specialCharsMatch.test(textAfterBreak.charAt(0)) || firstPrefix === decrement(textAfterBreak) || isRoman && textAfterBreak.toLowerCase() === "ii" || !lastHitWasEmoji && textAfterBreak.match(emojiMatch)) {
                  hit = true;
                }
              }
            }
          }
          if (hit) {
            pushResult$1({
              test: "QA_FAKE_LIST",
              element: p,
              type: "warning",
              args: [firstPrefix, firstText],
              dismiss: p.textContent
            });
            activeMatch = firstPrefix;
          } else {
            activeMatch = "";
          }
        } else {
          activeMatch = "";
        }
        firstText = secondText ? "" : secondText;
      });
    }
    if (State.option.checks.QA_UPPERCASE) {
      const checkCaps = ($el) => {
        let thisText = "";
        if ($el.tagName === "LI") {
          $el.childNodes.forEach((node) => {
            if (node.nodeType === 3) thisText += node.textContent;
          });
        } else {
          thisText = getText($el);
        }
        const uppercasePattern = /([A-Z]{2,}[ ])([A-Z]{2,}[ ])([A-Z]{2,}[ ])([A-Z]{2,})/g;
        const detectUpperCase = thisText.match(uppercasePattern);
        if (detectUpperCase && detectUpperCase[0].length > 10) {
          pushResult$1({
            test: "QA_UPPERCASE",
            element: $el,
            type: "warning",
            args: [thisText],
            dismiss: thisText
          });
        }
      };
      Elements.Found.Paragraphs.forEach(checkCaps);
      Elements.Found.Headings.forEach(checkCaps);
      Elements.Found.Lists.forEach(checkCaps);
      Elements.Found.Blockquotes.forEach(checkCaps);
    }
    const checkUnderline = State.option.checks.QA_UNDERLINE;
    const checkSmallText = State.option.checks.QA_SMALL_TEXT;
    const checkJustify = State.option.checks.QA_JUSTIFY;
    if (checkUnderline || checkJustify || checkSmallText) {
      const defaultSize = checkSmallText?.fontSize || 10;
      const interactiveSelector = 'a[href], button, abbr, [role="link"], [role="button"], [tabindex="0"], [onclick]';
      const hasDirectText = (el) => {
        let node = el.firstChild;
        while (node) {
          if (node.nodeType === 3 && node.nodeValue.trim().length > 0) return true;
          node = node.nextSibling;
        }
        return false;
      };
      for (let i = 0; i < Elements.Found.Everything.length; i++) {
        const $el = Elements.Found.Everything[i];
        if (!hasDirectText($el)) continue;
        const style = getCachedStyle($el);
        const parentStyle = getCachedStyle($el.parentElement);
        const text = getText($el);
        if (checkUnderline) {
          if ((style.textDecorationLine === "underline" || getCachedClosest($el, "u")) && !$el.matches(interactiveSelector) && !getCachedClosest($el, interactiveSelector)) {
            pushResult$1({
              test: "QA_UNDERLINE",
              element: $el,
              type: "warning",
              args: [text],
              dismiss: text,
              inline: true
            });
          }
        }
        if (checkSmallText) {
          const computedFontSize = parseFloat(style.fontSize);
          if (computedFontSize > 1 && computedFontSize <= defaultSize) {
            const parentFontSize = parentStyle ? parseFloat(parentStyle.fontSize) : null;
            if (parentFontSize !== computedFontSize && !getCachedClosest($el, "sup, sub")) {
              pushResult$1({
                test: "QA_SMALL_TEXT",
                element: $el,
                type: "warning",
                args: [text],
                dismiss: text,
                dismissAll: true
              });
            }
          }
        }
        if (checkJustify && style.textAlign === "justify") {
          const parentJustify = parentStyle ? parentStyle.textAlign : null;
          if (parentJustify !== style.textAlign) {
            pushResult$1({
              test: "QA_JUSTIFY",
              element: $el,
              type: "warning",
              args: [text],
              dismiss: text,
              dismissAll: true
            });
          }
        }
      }
    }
    if (State.option.checks.QA_SUBSCRIPT) {
      Elements.Found.Subscripts.forEach(($el) => {
        const text = getText($el);
        if (text.length >= 80) {
          pushResult$1({
            test: "QA_SUBSCRIPT",
            element: $el,
            type: "warning",
            args: [text],
            dismiss: $el.tagName + text,
            inline: true
          });
        }
      });
    }
    if (State.option.checks.QA_NESTED_COMPONENTS) {
      Elements.Found.NestedComponents.forEach(($el) => {
        const sources = State.option.checks.QA_NESTED_COMPONENTS.sources || '[role="tablist"], details';
        if ($el.querySelector(sources)) {
          pushResult$1({
            test: "QA_NESTED_COMPONENTS",
            element: $el,
            type: "warning",
            dismiss: $el.textContent
          });
        }
      });
    }
  }
  const SA98G = {
    mainTRC: 2.4,
    sRco: 0.2126729,
    sGco: 0.7151522,
    sBco: 0.072175,
    normBG: 0.56,
    normTXT: 0.57,
    revTXT: 0.62,
    revBG: 0.65,
    blkThrs: 0.022,
    blkClmp: 1.414,
    scaleBoW: 1.14,
    scaleWoB: 1.14,
    loBoWoffset: 0.027,
    loWoBoffset: 0.027,
    deltaYmin: 5e-4,
    loClip: 0.1
  };
  function APCAcontrast(txtY, bgY, places = -1) {
    const icp = [0, 1.1];
    if (isNaN(txtY) || isNaN(bgY) || Math.min(txtY, bgY) < icp[0] || Math.max(txtY, bgY) > icp[1]) {
      return 0;
    }
    let SAPC = 0;
    let outputContrast = 0;
    let polCat = "BoW";
    txtY = txtY > SA98G.blkThrs ? txtY : txtY + Math.pow(SA98G.blkThrs - txtY, SA98G.blkClmp);
    bgY = bgY > SA98G.blkThrs ? bgY : bgY + Math.pow(SA98G.blkThrs - bgY, SA98G.blkClmp);
    if (Math.abs(bgY - txtY) < SA98G.deltaYmin) {
      return 0;
    }
    if (bgY > txtY) {
      SAPC = (Math.pow(bgY, SA98G.normBG) - Math.pow(txtY, SA98G.normTXT)) * SA98G.scaleBoW;
      outputContrast = SAPC < SA98G.loClip ? 0 : SAPC - SA98G.loBoWoffset;
    } else {
      polCat = "WoB";
      SAPC = (Math.pow(bgY, SA98G.revBG) - Math.pow(txtY, SA98G.revTXT)) * SA98G.scaleWoB;
      outputContrast = SAPC > -0.1 ? 0 : SAPC + SA98G.loWoBoffset;
    }
    if (places < 0) {
      return outputContrast * 100;
    } else if (places == 0) {
      return Math.round(Math.abs(outputContrast) * 100) + "<sub>" + polCat + "</sub>";
    } else if (Number.isInteger(places)) {
      return (outputContrast * 100).toFixed(places);
    } else {
      return 0;
    }
  }
  function fontLookupAPCA(contrast, places = 2) {
    const fontMatrixAscend = [
      ["Lc", 100, 200, 300, 400, 500, 600, 700, 800, 900],
      [0, 999, 999, 999, 999, 999, 999, 999, 999, 999],
      [10, 999, 999, 999, 999, 999, 999, 999, 999, 999],
      [15, 777, 777, 777, 777, 777, 777, 777, 777, 777],
      [20, 777, 777, 777, 777, 777, 777, 777, 777, 777],
      [25, 777, 777, 777, 120, 120, 108, 96, 96, 96],
      [30, 777, 777, 120, 108, 108, 96, 72, 72, 72],
      [35, 777, 120, 108, 96, 72, 60, 48, 48, 48],
      [40, 120, 108, 96, 60, 48, 42, 32, 32, 32],
      [45, 108, 96, 72, 42, 32, 28, 24, 24, 24],
      [50, 96, 72, 60, 32, 28, 24, 21, 21, 21],
      [55, 80, 60, 48, 28, 24, 21, 18, 18, 18],
      [60, 72, 48, 42, 24, 21, 18, 16, 16, 18],
      [65, 68, 46, 32, 21.75, 19, 17, 15, 16, 18],
      [70, 64, 44, 28, 19.5, 18, 16, 14.5, 16, 18],
      [75, 60, 42, 24, 18, 16, 15, 14, 16, 18],
      [80, 56, 38.25, 23, 17.25, 15.81, 14.81, 14, 16, 18],
      [85, 52, 34.5, 22, 16.5, 15.625, 14.625, 14, 16, 18],
      [90, 48, 32, 21, 16, 15.5, 14.5, 14, 16, 18],
      [95, 45, 28, 19.5, 15.5, 15, 14, 13.5, 16, 18],
      [100, 42, 26.5, 18.5, 15, 14.5, 13.5, 13, 16, 18],
      [105, 39, 25, 18, 14.5, 14, 13, 12, 16, 18],
      [110, 36, 24, 18, 14, 13, 12, 11, 16, 18],
      [115, 34.5, 22.5, 17.25, 12.5, 11.875, 11.25, 10.625, 14.5, 16.5],
      [120, 33, 21, 16.5, 11, 10.75, 10.5, 10.25, 13, 15],
      [125, 32, 20, 16, 10, 10, 10, 10, 12, 14]
    ];
    const fontDeltaAscend = [
      ["∆Lc", 100, 200, 300, 400, 500, 600, 700, 800, 900],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [10, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [15, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [20, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [25, 0, 0, 0, 12, 12, 12, 24, 24, 24],
      [30, 0, 0, 12, 12, 36, 36, 24, 24, 24],
      [35, 0, 12, 12, 36, 24, 18, 16, 16, 16],
      [40, 12, 12, 24, 18, 16, 14, 8, 8, 8],
      [45, 12, 24, 12, 10, 4, 4, 3, 3, 3],
      [50, 16, 12, 12, 4, 4, 3, 3, 3, 3],
      [55, 8, 12, 6, 4, 3, 3, 2, 2, 0],
      [60, 4, 2, 10, 2.25, 2, 1, 1, 0, 0],
      [65, 4, 2, 4, 2.25, 1, 1, 0.5, 0, 0],
      [70, 4, 2, 4, 1.5, 2, 1, 0.5, 0, 0],
      [75, 4, 3.75, 1, 0.75, 0.188, 0.188, 0, 0, 0],
      [80, 4, 3.75, 1, 0.75, 0.188, 0.188, 0, 0, 0],
      [85, 4, 2.5, 1, 0.5, 0.125, 0.125, 0, 0, 0],
      [90, 3, 4, 1.5, 0.5, 0.5, 0.5, 0.5, 0, 0],
      [95, 3, 1.5, 1, 0.5, 0.5, 0.5, 0.5, 0, 0],
      [100, 3, 1.5, 0.5, 0.5, 0.5, 0.5, 1, 0, 0],
      [105, 3, 1, 0, 0.5, 1, 1, 1, 0, 0],
      [110, 1.5, 1.5, 0.75, 1.5, 1.125, 0.75, 0.375, 1.5, 1.5],
      [115, 1.5, 1.5, 0.75, 1.5, 1.125, 0.75, 0.375, 1.5, 1.5],
      [120, 1, 1, 0.5, 1, 0.75, 0.5, 0.25, 1, 1],
      [125, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    ];
    const weightArray = [0, 100, 200, 300, 400, 500, 600, 700, 800, 900];
    const weightArrayLen = weightArray.length;
    let returnArray = [contrast.toFixed(places), 0, 0, 0, 0, 0, 0, 0, 0, 0];
    returnArray.length;
    let tempFont = 777;
    contrast = Math.abs(contrast);
    const factor = 0.2;
    const index = contrast == 0 ? 1 : contrast * factor | 0;
    let w = 0;
    let scoreAdj = (contrast - fontMatrixAscend[index][w]) * factor;
    w++;
    for (; w < weightArrayLen; w++) {
      tempFont = fontMatrixAscend[index][w];
      if (tempFont > 400) {
        returnArray[w] = tempFont;
      } else if (contrast < 14.5) {
        returnArray[w] = 999;
      } else if (contrast < 29.5) {
        returnArray[w] = 777;
      } else {
        tempFont > 24 ? returnArray[w] = Math.round(tempFont - fontDeltaAscend[index][w] * scoreAdj) : returnArray[w] = tempFont - (2 * fontDeltaAscend[index][w] * scoreAdj | 0) * 0.5;
      }
    }
    return returnArray;
  }
  function sRGBtoY(rgb = [0, 0, 0]) {
    function simpleExp(chan) {
      return Math.pow(chan / 255, SA98G.mainTRC);
    }
    return SA98G.sRco * simpleExp(rgb[0]) + SA98G.sGco * simpleExp(rgb[1]) + SA98G.sBco * simpleExp(rgb[2]);
  }
  function alphaBlend(rgbaFG = [0, 0, 0, 1], rgbBG = [0, 0, 0], round = true) {
    rgbaFG[3] = Math.max(Math.min(rgbaFG[3], 1), 0);
    let compBlend = 1 - rgbaFG[3];
    let rgbOut = [0, 0, 0, 1, true];
    for (let i = 0; i < 3; i++) {
      rgbOut[i] = rgbBG[i] * compBlend + rgbaFG[i] * rgbaFG[3];
      if (round) rgbOut[i] = Math.min(Math.round(rgbOut[i]), 255);
    }
    return rgbOut;
  }
  const maxCacheSize = 500;
  const colorCache = /* @__PURE__ */ new Map();
  const legacyRgbPattern = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+(?:e[+-]?\d+)?)\s*)?\)$/i;
  const hexPattern = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
  const alphaPattern = /\s*\/\s*(?:(\d*\.?\d+(?:e[+-]?\d+)?)(%?)|none)\s*\)$/i;
  let sharedContext = null;
  function getSharedContext() {
    if (!sharedContext) {
      let canvas;
      if (typeof OffscreenCanvas !== "undefined") {
        canvas = new OffscreenCanvas(1, 1);
      } else {
        canvas = document.createElement("canvas");
        canvas.width = 1;
        canvas.height = 1;
      }
      sharedContext = canvas.getContext("2d", { colorSpace: "srgb", willReadFrequently: true });
    }
    return sharedContext;
  }
  function setCache(key, value) {
    if (colorCache.size >= maxCacheSize) {
      const firstKey = colorCache.keys().next().value;
      colorCache.delete(firstKey);
    }
    colorCache.set(key, value);
  }
  const clamp = (value, max) => Math.min(Math.max(value, 0), max);
  function parseHex(color) {
    let hex = color.slice(1);
    if (hex.length < 6) hex = hex.replace(/./g, "$&$&");
    const channel = (start) => parseInt(hex.slice(start, start + 2), 16);
    return [channel(0), channel(2), channel(4), hex.length === 8 ? channel(6) / 255 : 1];
  }
  function setFillStyle(ctx, color) {
    return ["#000000", "#ffffff"].some((sentinel) => {
      ctx.fillStyle = sentinel;
      ctx.fillStyle = color;
      return ctx.fillStyle !== sentinel;
    });
  }
  function convertWithCanvas(color) {
    const ctx = getSharedContext();
    if (!ctx) return "unsupported";
    const alphaMatch = color.match(alphaPattern);
    const opaqueColor = alphaMatch ? color.replace(alphaPattern, ")") : color;
    if (!setFillStyle(ctx, opaqueColor)) return "unsupported";
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, pixelAlpha] = ctx.getImageData(0, 0, 1, 1).data;
    let alpha = pixelAlpha / 255;
    if (alphaMatch) {
      const value = parseFloat(alphaMatch[1] ?? 0);
      alpha = clamp(alphaMatch[2] ? value / 100 : value, 1);
    }
    return [r, g, b, alpha];
  }
  function parseColor(color) {
    if (hexPattern.test(color)) return parseHex(color);
    const rgb = color.match(legacyRgbPattern);
    if (rgb) {
      const [r, g, b] = rgb.slice(1, 4).map((value) => clamp(Math.round(parseFloat(value)), 255));
      return [r, g, b, rgb[4] === void 0 ? 1 : clamp(parseFloat(rgb[4]), 1)];
    }
    return convertWithCanvas(color);
  }
  function convertToRGBA(color, opacity = 1) {
    if (typeof color !== "string") return "unsupported";
    let result = colorCache.get(color);
    if (result === void 0) {
      result = parseColor(color);
      setCache(color, result);
    }
    if (result === "unsupported" || !(opacity < 1)) return result;
    return [result[0], result[1], result[2], result[3] * opacity];
  }
  const white = [255, 255, 255, 1];
  const opaqueAlpha = 0.999;
  const maxGradientPairs = 64;
  function memoize(fn, keyResolver) {
    const cache = /* @__PURE__ */ new Map();
    const memoized = (...args) => {
      const key = keyResolver ? keyResolver(...args) : JSON.stringify(args);
      if (cache.has(key)) {
        return cache.get(key);
      }
      const result = fn.apply(this, args);
      cache.set(key, result);
      return result;
    };
    memoized.clear = () => {
      cache.clear();
    };
    return memoized;
  }
  function resetContrastCaches() {
    clearBackgroundCache();
    opacityCache = /* @__PURE__ */ new WeakMap();
    if (getLuminance.clear) getLuminance.clear();
    if (calculateContrast.clear) calculateContrast.clear();
    if (suggestColorWCAG.clear) suggestColorWCAG.clear();
    if (suggestColorAPCA.clear) suggestColorAPCA.clear();
    if (extractColorFromString.clear) extractColorFromString.clear();
  }
  function normalizeFontWeight(weight) {
    const numericWeight = parseInt(weight, 10);
    if (!Number.isNaN(numericWeight)) {
      return numericWeight;
    }
    const weightMap = {
      lighter: 100,
      normal: 400,
      bold: 700,
      bolder: 900
    };
    return weightMap[weight] || 400;
  }
  function getFontWeightIndex(fontWeight) {
    return Math.min(Math.max(Math.floor(fontWeight / 100) - 1, 0), 8);
  }
  let backgroundCache = /* @__PURE__ */ new WeakMap();
  let opacityCache = /* @__PURE__ */ new WeakMap();
  function stackTranslucent(fg, bg) {
    const fa = Math.max(Math.min(fg[3], 1), 0);
    const ba = Math.max(Math.min(bg[3], 1), 0);
    const outA = fa + ba * (1 - fa);
    if (outA === 0) return [0, 0, 0, 0];
    const out = [0, 0, 0, outA];
    for (let i = 0; i < 3; i++) {
      out[i] = (fg[i] * fa + bg[i] * ba * (1 - fa)) / outA;
    }
    return out;
  }
  function getVisualParent(node, shadowDetection) {
    if (!node) return null;
    if (shadowDetection) {
      if (node.assignedSlot) return node.assignedSlot;
      if (node.nodeType === 11 && node.host) return node.host;
    }
    return node.parentElement || node.parentNode;
  }
  function isInTopLayer(node) {
    const matches = (selector) => {
      try {
        return node.matches(selector);
      } catch {
        return false;
      }
    };
    return node.tagName === "DIALOG" && matches(":modal") || node.hasAttribute("popover") && matches(":popover-open");
  }
  function getLayerOpacity(node) {
    return parseFloat(getCachedStyle(node).opacity) || 1;
  }
  function getEffectiveOpacity($el, shadowDetection) {
    const path = [];
    let opacity = 1;
    let node = $el;
    while (node && (node.nodeType === 1 || node.nodeType === 11)) {
      if (node.nodeType === 11) {
        node = node.host;
        continue;
      }
      const cached = opacityCache.get(node);
      if (cached !== void 0) {
        opacity = cached;
        break;
      }
      path.push(node);
      if (isInTopLayer(node)) break;
      node = getVisualParent(node, shadowDetection);
    }
    for (let i = path.length - 1; i >= 0; i--) {
      opacity *= getLayerOpacity(path[i]);
      opacityCache.set(path[i], opacity);
    }
    return opacity;
  }
  const resolveCurrentColor = (bgImage, styles) => bgImage.replace(/\bcurrentcolor\b/gi, () => styles.color);
  function getBackground($el, shadowDetection) {
    if (backgroundCache.has($el)) {
      return backgroundCache.get($el);
    }
    const imageBackground = (el, styles, bgImage) => {
      const own = convertToRGBA(styles.backgroundColor);
      let base;
      if (own !== "unsupported") {
        if (own[3] === 1) {
          base = own;
        } else {
          const behind = resolveAbove(el, own[3] > 0 ? own : null);
          if (Array.isArray(behind)) base = behind;
        }
      }
      return { type: "image", value: resolveCurrentColor(bgImage, styles), ...base && { base } };
    };
    const resolveAbove = (fromEl, stacked) => {
      let layers = stacked;
      let parentEl = getVisualParent(fromEl, shadowDetection);
      while (parentEl && (parentEl.nodeType === 1 || parentEl.nodeType === 11)) {
        if (parentEl.nodeType === 11 && parentEl.host) {
          parentEl = parentEl.host;
          continue;
        }
        const parentStyles = getCachedStyle(parentEl);
        const parentBgImage = parentStyles.backgroundImage;
        if (parentBgImage && parentBgImage !== "none") {
          const image = imageBackground(parentEl, parentStyles, parentBgImage);
          return layers ? { ...image, overlay: layers } : image;
        }
        const parentBg = convertToRGBA(parentStyles.backgroundColor);
        if (parentBg === "unsupported") return "unsupported";
        if (parentBg[3] === 1) {
          return layers ? alphaBlend(layers, parentBg) : parentBg;
        }
        if (parentBg[3] > 0) {
          layers = layers ? stackTranslucent(layers, parentBg) : parentBg;
        }
        if (parentEl.tagName === "HTML") break;
        parentEl = getVisualParent(parentEl, shadowDetection);
      }
      return layers ? alphaBlend(layers, white) : white;
    };
    let targetEl = $el;
    let finalBackground = white;
    const path = [];
    while (targetEl && (targetEl.nodeType === 1 || targetEl.nodeType === 11)) {
      if (targetEl.nodeType === 11 && targetEl.host) {
        targetEl = targetEl.host;
        continue;
      }
      const cached = backgroundCache.get(targetEl);
      if (cached !== void 0) {
        finalBackground = cached;
        break;
      }
      path.push(targetEl);
      const styles = getCachedStyle(targetEl);
      const bgImage = styles.backgroundImage;
      if (bgImage && bgImage !== "none") {
        finalBackground = imageBackground(targetEl, styles, bgImage);
        break;
      }
      const bgColor = convertToRGBA(styles.backgroundColor);
      if (bgColor === "unsupported") {
        finalBackground = bgColor;
        break;
      }
      if (bgColor[3] !== 0) {
        if (bgColor[3] < 1) {
          finalBackground = resolveAbove(targetEl, bgColor);
          break;
        }
        finalBackground = bgColor;
        break;
      }
      if (targetEl.tagName === "HTML") {
        finalBackground = white;
        break;
      }
      targetEl = getVisualParent(targetEl, shadowDetection);
    }
    for (let i = 0; i < path.length; i++) backgroundCache.set(path[i], finalBackground);
    return finalBackground;
  }
  function clearBackgroundCache() {
    backgroundCache = /* @__PURE__ */ new WeakMap();
  }
  function getGradientPairs(color, image) {
    const stops = extractColorFromString(image.value);
    if (!stops) return null;
    const pairs = [];
    for (const stop of stops) {
      if (stop[3] < 1 && !image.base) return null;
      let background = stop[3] < 1 ? alphaBlend([...stop], image.base) : stop;
      if (image.overlay) background = alphaBlend([...image.overlay], background);
      pairs.push({ color, background });
    }
    return pairs;
  }
  function compositeWithOpacity($el, color, opacity, shadowDetection) {
    let layers = [{ color, background: [0, 0, 0, 0] }];
    let image = null;
    let inTopLayer = false;
    let node = $el;
    while (node && (node.nodeType === 1 || node.nodeType === 11)) {
      if (node.nodeType === 11) {
        node = node.host;
        continue;
      }
      const styles = getCachedStyle(node);
      if (layers?.some((layer) => layer.background[3] < opaqueAlpha)) {
        const paintBehind = (paints) => {
          layers = layers.flatMap(
            (layer) => paints.map((paint2) => ({
              color: stackTranslucent(layer.color, paint2),
              background: stackTranslucent(layer.background, paint2)
            }))
          );
        };
        const bgImage = styles.backgroundImage;
        if (bgImage && bgImage !== "none") {
          const value = resolveCurrentColor(bgImage, styles);
          if (!image || value.includes("url(")) image = { type: "image", value };
          const stops = value.includes("url(") ? null : extractColorFromString(value);
          if (stops && stops.length * layers.length <= maxGradientPairs) paintBehind(stops);
          else layers = null;
        }
        const bgColor = convertToRGBA(styles.backgroundColor);
        if (bgColor === "unsupported") return { color, background: bgColor, opacity };
        if (layers && bgColor[3] > 0) paintBehind([bgColor]);
      }
      const layerOpacity = inTopLayer ? 1 : getLayerOpacity(node);
      if (layers && layerOpacity < 1) {
        const fade = ([r, g, b, a]) => [r, g, b, a * layerOpacity];
        layers = layers.map((layer) => ({
          color: fade(layer.color),
          background: fade(layer.background)
        }));
      }
      inTopLayer ||= isInTopLayer(node);
      node = getVisualParent(node, shadowDetection);
    }
    const pairs = layers?.map((layer) => ({
      color: alphaBlend([...layer.color], white).slice(0, 4),
      background: alphaBlend([...layer.background], white).slice(0, 4)
    }));
    if (image) return { color, background: image, opacity, pairs: pairs || null };
    return { ...pairs[0], opacity };
  }
  function resolveContrastColors($el, color, shadowDetection) {
    const opacity = getEffectiveOpacity($el, shadowDetection);
    if (opacity < 1 && color !== "unsupported") {
      return compositeWithOpacity($el, color, opacity, shadowDetection);
    }
    const background = getBackground($el, shadowDetection);
    if (background.type !== "image" || color === "unsupported") {
      return { color, background, opacity };
    }
    return { color, background, opacity, pairs: getGradientPairs(color, background) };
  }
  const getLuminance = memoize(
    function getLuminance2(color) {
      const rgb = color.slice(0, 3).map((x) => {
        const normalized = x / 255;
        return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
    },
    (color) => color.join(",")
    // Key resolver: e.g., "255,255,255,1"
  );
  function getAPCAValue(color, bg) {
    return calculateContrast(color, bg, "APCA");
  }
  function getWCAG2Ratio(l1, l2) {
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }
  function brighten(color, amount) {
    return color.map((value, index) => {
      if (index < 3) {
        const newValue = Math.ceil(value + (255 - value) * amount);
        return Math.min(newValue, 255);
      }
      return value;
    });
  }
  function darken(color, amount) {
    return color.map((value, index) => {
      if (index < 3) {
        const newValue = Math.floor(value * (1 - amount));
        return Math.max(0, newValue);
      }
      return value;
    });
  }
  function getHex(color) {
    const [r, g, b] = color.map((value) => Math.min(255, Math.max(0, value)));
    const hexR = r.toString(16).padStart(2, "0");
    const hexG = g.toString(16).padStart(2, "0");
    const hexB = b.toString(16).padStart(2, "0");
    return `#${hexR}${hexG}${hexB}`;
  }
  function displayAPCAValue(value) {
    return Math.abs(Number(value.toFixed(1)));
  }
  function displayWCAGRatio(value) {
    const truncatedRatio = Math.trunc(value * 10) / 10;
    const formattedRatio = Number.isInteger(truncatedRatio) ? truncatedRatio.toFixed(0) : truncatedRatio;
    return `${formattedRatio}:1`;
  }
  function ratioToDisplay(value, contrastAlgorithm) {
    return contrastAlgorithm === "APCA" ? displayAPCAValue(value) : displayWCAGRatio(value);
  }
  const calculateContrast = memoize(
    function calculateContrast2(color, bg, contrastAlgorithm) {
      let ratio;
      const blendedColor = alphaBlend(color, bg).slice(0, 4);
      if (contrastAlgorithm === "APCA") {
        const foreground = sRGBtoY(blendedColor);
        const background = sRGBtoY(bg);
        ratio = APCAcontrast(foreground, background);
      } else {
        const foreground = getLuminance(blendedColor);
        const background = getLuminance(bg);
        ratio = getWCAG2Ratio(foreground, background);
      }
      return { ratio, blendedColor };
    },
    (color, bg, alg) => `${color.join(",")}|${bg.join(",")}|${alg}`
  );
  const suggestColorWCAG = memoize(
    function suggestColorWCAG2(color, background, isLargeText, contrastAlgorithm) {
      let minContrastRatio;
      if (contrastAlgorithm === "AAA") {
        minContrastRatio = isLargeText ? 4.5 : 7;
      } else {
        minContrastRatio = isLargeText ? 3 : 4.5;
      }
      const fgLuminance = getLuminance(color);
      const bgLuminance = getLuminance(background);
      const adjustMode = fgLuminance > bgLuminance ? getWCAG2Ratio(1, bgLuminance) > minContrastRatio : getWCAG2Ratio(0, bgLuminance) < minContrastRatio;
      const adjustColor = (foregroundColor, amount, mode) => mode ? brighten(foregroundColor, amount) : darken(foregroundColor, amount);
      let adjustedColor = color;
      let lastValidColor = adjustedColor;
      let contrastRatio = getWCAG2Ratio(fgLuminance, bgLuminance);
      let bestContrast = contrastRatio;
      let previousColor = color;
      let step = 0.16;
      const percentChange = 0.5;
      const precision = 0.01;
      let iterations = 0;
      const maxIterations = 100;
      while (step >= precision) {
        iterations += 1;
        if (iterations > maxIterations) {
          return { color: null };
        }
        adjustedColor = adjustColor(adjustedColor, step, adjustMode);
        const newLuminance = getLuminance(adjustedColor);
        contrastRatio = getWCAG2Ratio(newLuminance, bgLuminance);
        if (contrastRatio >= minContrastRatio) {
          lastValidColor = contrastRatio <= bestContrast ? adjustedColor : lastValidColor;
          bestContrast = contrastRatio;
          adjustedColor = previousColor;
          step *= percentChange;
        }
        previousColor = adjustedColor;
      }
      return { color: getHex(lastValidColor) };
    },
    (color, bg, isLargeText, alg) => `${color.join(",")}|${bg.join(",")}|${isLargeText}|${alg}`
  );
  const getOptimalAPCACombo = (background, fontWeight) => {
    const contrastWithDark = getAPCAValue(background, [0, 0, 0, 1]);
    const contrastWithLight = getAPCAValue(background, [255, 255, 255, 1]);
    const isDarkBetter = Math.abs(contrastWithDark.ratio) > Math.abs(contrastWithLight.ratio);
    const suggestedColor = isDarkBetter ? [0, 0, 0, 1] : [255, 255, 255, 1];
    const bestContrastRatio = isDarkBetter ? contrastWithDark.ratio : contrastWithLight.ratio;
    const newFontLookup = fontLookupAPCA(bestContrastRatio).slice(1);
    const size = Math.ceil(newFontLookup[getFontWeightIndex(fontWeight)]);
    return { suggestedColor, size };
  };
  const suggestColorAPCA = memoize(
    function suggestColorAPCA2(color, background, fontWeight, fontSize) {
      const graphicMinLc = 45;
      const isGraphic = fontWeight == null || fontSize == null;
      const bgLuminance = sRGBtoY(background);
      const adjustColor = (foregroundColor, amount) => bgLuminance <= 0.179 ? brighten(foregroundColor, amount) : darken(foregroundColor, amount);
      let adjustedColor = color;
      let contrast = getAPCAValue(adjustedColor, background);
      let { ratio } = contrast;
      let bestTextCombo = null;
      let bestContrast = ratio;
      let lastValidColor = null;
      let fontLookup;
      let minimumSizeRequired;
      const passesText = () => {
        fontLookup = fontLookupAPCA(ratio).slice(1);
        minimumSizeRequired = fontLookup[getFontWeightIndex(fontWeight)];
        return minimumSizeRequired <= fontSize && minimumSizeRequired !== 999 && minimumSizeRequired !== 777;
      };
      const passesGraphic = () => Math.abs(ratio) >= graphicMinLc;
      if (!isGraphic) {
        bestTextCombo = getOptimalAPCACombo(background, fontWeight);
        if (bestTextCombo.size > fontSize) {
          return {
            color: getHex(bestTextCombo.suggestedColor),
            size: bestTextCombo.size
          };
        }
        if (passesText()) {
          return { color: getHex(color), size: null };
        }
      } else if (passesGraphic()) {
        return { color: getHex(color), size: null };
      }
      let previousColor = color;
      let step = 0.16;
      const percentChange = 0.5;
      const precision = 0.01;
      let iterations = 0;
      const maxIterations = 50;
      while (step >= precision && iterations < maxIterations) {
        iterations += 1;
        adjustedColor = adjustColor(adjustedColor, step);
        contrast = getAPCAValue(adjustedColor, background);
        ratio = contrast.ratio;
        const passes = isGraphic ? passesGraphic() : passesText();
        if (passes) {
          if (Math.abs(ratio) <= Math.abs(bestContrast) || !lastValidColor) {
            lastValidColor = adjustedColor;
            bestContrast = ratio;
          }
          adjustedColor = previousColor;
          step *= percentChange;
        }
        previousColor = adjustedColor;
      }
      if (lastValidColor) {
        return { color: getHex(lastValidColor), size: null };
      }
      if (!isGraphic && bestTextCombo) {
        return {
          color: getHex(bestTextCombo.suggestedColor),
          size: bestTextCombo.size
        };
      }
      return { color: getHex(color), size: null };
    },
    (color, bg, weight, size) => `${color.join(",")}|${bg.join(",")}|${weight}|${size}`
  );
  function wcagAlgorithm($el, color, background, fontSize, fontWeight, opacity, contrastAlgorithm) {
    const { ratio, blendedColor } = calculateContrast(color, background);
    const isLargeText = fontSize >= 24 || fontSize >= 18.67 && fontWeight >= 700;
    const tagName = $el.tagName.toLowerCase();
    const isCloseIcon = /^[x×✕✖✗✘]$/i.test($el.textContent);
    const isCloseButton = (tagName === "button" || tagName === "a") && isCloseIcon;
    let hasLowContrast;
    if (isCloseButton) {
      hasLowContrast = ratio > 0 && ratio < 3;
    } else if (contrastAlgorithm === "AAA") {
      hasLowContrast = isLargeText ? ratio < 4.5 : ratio < 7;
    } else {
      const hasLowContrastNormalText = ratio > 0 && ratio < 4.5;
      hasLowContrast = isLargeText ? ratio < 3 : hasLowContrastNormalText;
    }
    if (hasLowContrast) {
      return {
        $el,
        ratio: displayWCAGRatio(ratio),
        color: blendedColor,
        background,
        fontSize,
        fontWeight,
        isLargeText,
        opacity,
        textUnderline: getCachedStyle($el).textDecorationLine
      };
    }
    return null;
  }
  function apcaAlgorithm($el, color, background, fontSize, fontWeight, opacity, contrastAlgorithm) {
    const { ratio, blendedColor } = calculateContrast(color, background, contrastAlgorithm);
    const fontLookup = fontLookupAPCA(ratio).slice(1);
    const minFontSize = fontLookup[getFontWeightIndex(fontWeight)];
    if (fontSize < minFontSize) {
      return {
        $el,
        ratio: displayAPCAValue(ratio),
        color: blendedColor,
        background,
        fontWeight,
        fontSize,
        opacity,
        textUnderline: getCachedStyle($el).textDecorationLine
      };
    }
    return null;
  }
  function checkElementContrast($el, color, background, fontSize, fontWeight, opacity, contrastAlgorithm) {
    const algorithm = contrastAlgorithm === "APCA" ? apcaAlgorithm : wcagAlgorithm;
    return algorithm($el, color, background, fontSize, fontWeight, opacity, contrastAlgorithm);
  }
  const urlPattern = /url\((?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^)]*)\)/gi;
  const colorTokenPattern = /#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)|\b[a-z]+\b/gi;
  const extractColorFromString = memoize(
    function extractColorFromString2(cssValue) {
      const tokens = cssValue.replace(urlPattern, "").match(colorTokenPattern) || [];
      const colors = [];
      for (const token of tokens) {
        if (/^[a-z]+$/i.test(token) && !CSS.supports("color", token)) continue;
        const color = convertToRGBA(token);
        if (color === "unsupported") return null;
        colors.push(color);
      }
      return colors.length ? colors : null;
    },
    (cssValue) => cssValue
  );
  const getTextColor = (style) => style.getPropertyValue("-webkit-text-fill-color") || style.getPropertyValue("color");
  const parseOpacity = (value) => {
    const opacity = parseFloat(value);
    return Number.isNaN(opacity) ? 1 : opacity;
  };
  function checkContrast() {
    if (!State.option.contrastPlugin) return;
    const contrastResults = [];
    const elements2 = Elements.Found.Contrast;
    const contrastAlgorithm = State.option.contrastAlgorithm;
    const shadowDetection = Constants.Global.shadowDetection;
    const inputTags = /* @__PURE__ */ new Set(["SELECT", "INPUT", "TEXTAREA"]);
    for (let i = 0; i < elements2.length; i++) {
      const $el = elements2[i];
      const checkInputs = inputTags.has($el.tagName);
      let text = "";
      if (!checkInputs) {
        const nodes = $el.childNodes;
        for (let j = 0; j < nodes.length; j++) {
          if (nodes[j].nodeType === 3) text += nodes[j].textContent;
        }
        text = text.trim();
        if (!text) continue;
      }
      const style = getCachedStyle($el);
      const ownOpacity = parseFloat(style.opacity);
      const fontSize = parseFloat(style.fontSize);
      if (ownOpacity === 0 || fontSize === 0 || isElementHidden($el)) continue;
      if (isScreenReaderOnly($el)) continue;
      const getControl = (label) => label?.getAttribute("for") === "" ? null : label?.control;
      if (isDisabled($el) || isDisabled(getControl(getCachedClosest($el, "label"))) || isDisabled(getCachedClosest($el, "fieldset")) || isDisabled(getCachedClosest($el, '[role="group"]')))
        continue;
      if (!checkInputs && !/[\p{L}\p{N}]/u.test(text)) continue;
      const textColor = convertToRGBA(getTextColor(style));
      if (textColor[3] === 0) continue;
      const fontWeight = normalizeFontWeight(style.fontWeight);
      const { color, background, opacity, pairs } = resolveContrastColors(
        $el,
        textColor,
        shadowDetection
      );
      const isLargeText = fontSize >= 24 || fontSize >= 18.67 && fontWeight >= 700;
      if (color === "unsupported" || background === "unsupported") {
        contrastResults.push({
          $el,
          type: "unsupported",
          fontSize,
          fontWeight,
          isLargeText,
          opacity,
          ...background !== "unsupported" && { background },
          ...color !== "unsupported" && { color }
        });
        continue;
      }
      if (background.type === "image") {
        const hasFailure = !pairs || pairs.some(
          (pair) => checkElementContrast(
            $el,
            pair.color,
            pair.background,
            fontSize,
            fontWeight,
            opacity,
            contrastAlgorithm
          )
        );
        if (hasFailure || background.value.includes("url(")) {
          contrastResults.push({
            $el,
            type: "background-image",
            color,
            isLargeText,
            background,
            fontSize,
            fontWeight,
            opacity
          });
        }
      } else if (getHex(color) !== getHex(background)) {
        const result = checkElementContrast(
          $el,
          color,
          background,
          fontSize,
          fontWeight,
          opacity,
          contrastAlgorithm
        );
        if (result) {
          result.type = checkInputs ? "input" : "text";
          contrastResults.push(result);
        }
      }
    }
    Elements.Found.Svg.forEach(($el) => {
      if (Elements.matchesContrastExclusion($el) || svgDrawsNothing($el)) return;
      const generalWarning = { $el, type: "svg-warning" };
      const { background, opacity } = resolveContrastColors(
        $el,
        [0, 0, 0, 0],
        shadowDetection
      );
      const hasBackground = background !== "unsupported" && background.type !== "image";
      const shapes = $el.querySelectorAll("path, rect, circle, ellipse, polygon, text, use");
      const complex = $el.querySelectorAll(
        "*:not(path):not(rect):not(circle):not(ellipse):not(polygon):not(text):not(use):not(title)"
      );
      let allSameColour = false;
      if (shapes.length) {
        const ref = getCachedStyle(shapes[0]);
        allSameColour = Array.from(shapes).every((node) => {
          const style = getCachedStyle(node);
          return style.fill === ref.fill && style.fillOpacity === ref.fillOpacity && style.stroke === ref.stroke && style.strokeOpacity === ref.strokeOpacity && style.opacity === ref.opacity;
        });
      }
      if ((shapes.length === 1 || allSameColour) && complex.length === 0) {
        const style = getCachedStyle(shapes[0]);
        const { fill, stroke, strokeWidth } = style;
        let strokePx = 0;
        const { width, height } = $el.getBBox();
        if (stroke && stroke !== "none") {
          if (strokeWidth.endsWith("%")) {
            strokePx = parseFloat(strokeWidth) / 100 * Math.min(width, height);
          } else {
            strokePx = ["inherit", "initial", "unset"].includes(strokeWidth) ? 1 : parseFloat(strokeWidth);
          }
        }
        const threshold = Math.min(width, height) < 50 ? 1 : 3;
        const resolvePaint = (paint2, paintOpacity) => {
          if (!paint2 || paint2 === "none") return null;
          if (paint2.startsWith("url(")) return "unsupported";
          const paintColor = convertToRGBA(
            paint2.toLowerCase() === "currentcolor" ? style.color : paint2,
            parseOpacity(paintOpacity) * parseOpacity(style.opacity)
          );
          if (paintColor[3] === 0) return null;
          return resolveContrastColors($el, paintColor, shadowDetection).color;
        };
        const resolvedFill = resolvePaint(fill, style.fillOpacity);
        const resolvedStroke = strokePx >= threshold ? resolvePaint(stroke, style.strokeOpacity) : null;
        const hasFill = resolvedFill !== null;
        const hasStroke = resolvedStroke !== null;
        const supported = ![resolvedFill, resolvedStroke].includes("unsupported");
        if (supported && hasBackground) {
          let contrastValue;
          const passes = (paintColor) => {
            contrastValue = calculateContrast(paintColor, background, contrastAlgorithm);
            return contrastAlgorithm === "APCA" ? Math.abs(contrastValue.ratio) >= 45 : contrastValue.ratio >= 3;
          };
          const fillPasses = hasFill && passes(resolvedFill);
          const strokePasses = hasStroke && passes(resolvedStroke);
          const failsBoth = hasFill && hasStroke && !fillPasses && !strokePasses;
          const failsFill = hasFill && !hasStroke && !fillPasses;
          const failsStroke = !hasFill && hasStroke && !strokePasses;
          if (failsBoth || failsFill || failsStroke) {
            const bgHex = getHex(background);
            const fillHex = hasFill && getHex(resolvedFill);
            const strokeHex = hasStroke && getHex(resolvedStroke);
            if (fillHex === bgHex && !hasStroke || strokeHex === bgHex && !hasFill) {
              return;
            }
            contrastResults.push({
              $el,
              ratio: ratioToDisplay(contrastValue.ratio, contrastAlgorithm),
              color: contrastValue.blendedColor,
              type: "svg-error",
              isLargeText: true,
              // To push a suggested colour (3:1).
              background,
              opacity: opacity * parseOpacity(style.opacity)
            });
          }
        } else {
          if (hasFill && resolvedFill !== "unsupported") {
            generalWarning.color = resolvedFill;
          } else if (hasStroke && resolvedStroke !== "unsupported") {
            generalWarning.color = resolvedStroke;
          }
          if (hasBackground) {
            generalWarning.background = background;
          }
          contrastResults.push(generalWarning);
        }
      } else {
        if (hasBackground) {
          generalWarning.background = background;
        }
        contrastResults.push(generalWarning);
      }
    });
    Elements.Found.Inputs.forEach(($el) => {
      if ($el.placeholder && $el.placeholder.length !== 0) {
        if (Elements.matchesContrastExclusion($el)) return;
        const placeholder = getCachedStyle($el, "::placeholder");
        const pOpacity = parseOpacity(placeholder.opacity);
        const pTextColor = convertToRGBA(getTextColor(placeholder), pOpacity);
        if (pTextColor[3] === 0) return;
        const pSize = parseFloat(placeholder.fontSize);
        const pWeight = normalizeFontWeight(placeholder.fontWeight);
        const { color, background, opacity } = resolveContrastColors(
          $el,
          pTextColor,
          shadowDetection
        );
        if (color === "unsupported" || background === "unsupported") {
          contrastResults.push({ $el, type: "placeholder-unsupported" });
        } else if (background.type === "image") ;
        else {
          const result = checkElementContrast(
            $el,
            color,
            background,
            pSize,
            pWeight,
            opacity * pOpacity,
            contrastAlgorithm
          );
          if (result) {
            result.type = "placeholder";
            contrastResults.push(result);
          }
        }
      }
    });
    const processWarnings = (warnings) => {
      const backgroundImages = warnings.filter((warning) => warning.type === "background-image");
      const otherWarnings = warnings.filter((warning) => warning.type !== "background-image");
      let processedBackgroundWarnings;
      if (State.option.contrastAlgorithm === "APCA") {
        processedBackgroundWarnings = backgroundImages.map((warning) => ({ ...warning }));
      } else {
        const groupedWarnings = backgroundImages.reduce((groups, warning) => {
          const grouped = groups;
          const groupKey = JSON.stringify({
            background: warning.background.value,
            color: warning.color,
            isLargeText: warning.isLargeText
          });
          if (!grouped[groupKey]) {
            grouped[groupKey] = [];
          }
          grouped[groupKey].push(warning);
          return grouped;
        }, {});
        processedBackgroundWarnings = Object.values(groupedWarnings).map((group2) => ({
          ...group2[0]
        }));
      }
      return [...processedBackgroundWarnings, ...otherWarnings];
    };
    const processedResults = processWarnings(contrastResults);
    processedResults.forEach((item) => {
      const { $el, ratio } = item;
      const updatedItem = item;
      const element = $el.tagName === "OPTION" ? getCachedClosest($el, "datalist, select, optgroup") : $el;
      const nodeText = fnIgnore(element, ["option:not(option:first-child)"]);
      const text = getText(nodeText);
      const truncatedText = truncateString(text, 80);
      let previewText;
      if (item.type === "placeholder" || item.type === "placeholder-unsupported") {
        previewText = $el.placeholder;
      } else if (item.type === "svg-error" || item.type === "svg-warning") {
        previewText = "";
      } else {
        previewText = truncatedText;
      }
      updatedItem.previewText = previewText;
      const isWcag = State.option.contrastAlgorithm === "AA" || State.option.contrastAlgorithm === "AAA";
      const normal = State.option.contrastAlgorithm === "AAA" ? "7:1" : "4.5:1";
      const large = State.option.contrastAlgorithm === "AAA" ? "4.5:1" : "3:1";
      const ratioToDisplay2 = item.isLargeText ? large : normal;
      const ratioRequirementKey = item.isLargeText ? "CONTRAST_LARGE" : "CONTRAST_NORMAL";
      const logResult = (params) => pushResult$1({
        element: $el,
        type: params.type || "warning",
        dismiss: params.dismiss || previewText,
        contrastDetails: updatedItem,
        ...params
      });
      switch (item.type) {
        case "text":
          logResult({
            test: "CONTRAST_ERROR",
            type: "error",
            content: Lang.sprintf(
              isWcag ? `${Lang._("CONTRAST_ERROR")} ${Lang._(ratioRequirementKey)}` : Lang._("CONTRAST_ERROR"),
              ratioToDisplay2
            ),
            args: [ratioToDisplay2]
          });
          break;
        case "input":
          logResult({
            test: "CONTRAST_INPUT",
            type: "error",
            content: Lang.sprintf(
              isWcag ? `${Lang._("CONTRAST_INPUT")} ${Lang._(ratioRequirementKey)}` : Lang._("CONTRAST_INPUT"),
              ratio,
              ratioToDisplay2
            ),
            args: [ratio, ratioToDisplay2],
            dismiss: $el.tagName + ($el.name || "") + ($el.id || ""),
            developer: true
          });
          break;
        case "placeholder":
          logResult({
            test: "CONTRAST_PLACEHOLDER",
            type: "error",
            content: Lang.sprintf(
              isWcag ? `${Lang._("CONTRAST_PLACEHOLDER")} ${Lang._(ratioRequirementKey)}` : Lang._("CONTRAST_PLACEHOLDER"),
              ratioToDisplay2
            ),
            args: [ratioToDisplay2],
            position: "afterend",
            dismiss: $el.tagName + ($el.id || "") + previewText,
            developer: true
          });
          break;
        case "svg-error":
          logResult({
            test: "CONTRAST_ERROR_GRAPHIC",
            type: "error",
            content: Lang.sprintf(
              State.option.contrastAlgorithm !== "APCA" ? `${Lang._("CONTRAST_ERROR_GRAPHIC")} ${Lang._("CONTRAST_TIP_GRAPHIC")}` : Lang._("CONTRAST_ERROR_GRAPHIC")
            ),
            dismiss: $el.outerHTML,
            developer: true,
            margin: "-25px"
          });
          break;
        case "placeholder-unsupported":
          logResult({
            test: "CONTRAST_PLACEHOLDER_UNSUPPORTED",
            content: Lang.sprintf(
              isWcag ? `${Lang._("CONTRAST_PLACEHOLDER_UNSUPPORTED")} ${Lang._(ratioRequirementKey)}` : Lang._("CONTRAST_PLACEHOLDER_UNSUPPORTED"),
              ratioToDisplay2
            ),
            args: [ratioToDisplay2],
            position: "afterend",
            dismiss: $el.tagName + ($el.id || "") + previewText,
            developer: true
          });
          break;
        case "svg-warning":
          logResult({
            test: "CONTRAST_WARNING_GRAPHIC",
            content: Lang.sprintf(
              State.option.contrastAlgorithm !== "APCA" ? `${Lang._("CONTRAST_WARNING_GRAPHIC")} ${Lang._("CONTRAST_TIP_GRAPHIC")}` : Lang._("CONTRAST_WARNING_GRAPHIC")
            ),
            dismiss: $el.outerHTML,
            developer: true,
            margin: "-25px"
          });
          break;
        case "background-image":
          logResult({
            test: "CONTRAST_WARNING",
            content: Lang.sprintf(
              isWcag ? `${Lang._("CONTRAST_WARNING")} ${Lang._(ratioRequirementKey)}` : Lang._("CONTRAST_WARNING"),
              ratioToDisplay2
            ),
            args: [ratioToDisplay2]
          });
          break;
        case "unsupported":
          logResult({
            test: "CONTRAST_UNSUPPORTED",
            content: Lang.sprintf(
              isWcag ? `${Lang._("CONTRAST_WARNING")} ${Lang._(ratioRequirementKey)}` : Lang._("CONTRAST_WARNING"),
              ratioToDisplay2
            ),
            args: [ratioToDisplay2]
          });
          break;
      }
    });
  }
  function checkDeveloper() {
    if (!Elements.Found.Language) {
      pushResult$1({ test: "META_LANG" });
    } else {
      const { valid, suggest } = validateLang(Elements.Found.Language, Lang._("LANG_CODE"));
      if (!valid) {
        if (suggest) {
          pushResult$1({
            test: "META_LANG_SUGGEST",
            args: [Elements.Found.Language, suggest],
            developer: true
          });
        } else {
          pushResult$1({
            test: "META_LANG_VALID",
            args: ["html", Elements.Found.Language],
            developer: true
          });
        }
      }
    }
    if (Elements.Found.LangTags?.length > 0) {
      Elements.Found.LangTags.forEach(($el) => {
        const langValue = $el.getAttribute("lang")?.trim();
        const { valid, suggest } = validateLang(langValue, Lang._("LANG_CODE"));
        if (!valid) {
          const text = $el.tagName === "IMG" ? $el.getAttribute("alt") || "" : $el.nodeType === 3 ? getText($el) : "";
          if (suggest) {
            pushResult$1({
              test: "META_LANG_SUGGEST",
              element: $el,
              args: [langValue, suggest],
              developer: true,
              dismiss: langValue + text
            });
          } else {
            pushResult$1({
              test: "META_LANG_VALID",
              element: $el,
              args: [$el.tagName.toLowerCase(), langValue],
              developer: true,
              dismiss: langValue + text
            });
          }
        }
      });
    }
    const metaTitle = document.querySelector("title:not(svg title)");
    const title = metaTitle ? getText(metaTitle).trim() : "";
    if (!title) {
      pushResult$1({ test: "META_TITLE", developer: true });
    } else {
      const flag = getUndescriptiveTitleType(
        title,
        Lang.list("META_TITLE_UNDESCRIPTIVE_STRINGS"),
        Lang.list("META_TITLE_UNDESCRIPTIVE_PREFIXES")
      );
      if (flag) {
        pushResult$1({
          test: "META_TITLE_UNDESCRIPTIVE",
          type: flag,
          args: [title],
          developer: true,
          dismiss: title
        });
      }
    }
    const content = document.querySelector('meta[name="viewport"]')?.getAttribute("content");
    if (content) {
      const params = content.split(",").reduce((acc, param) => {
        const [key, value] = param.split("=").map((s) => s.trim());
        acc[key] = value;
        return acc;
      }, {});
      if (["no", "0"].includes(params["user-scalable"])) {
        pushResult$1({ test: "META_SCALABLE", developer: true });
      }
      const maxScale = parseFloat(params["maximum-scale"]);
      if (!Number.isNaN(maxScale) && maxScale < 2) {
        pushResult$1({ test: "META_MAX", developer: true });
      }
    }
    const actuallyRefreshes = Array.from(
      document.querySelectorAll('meta[http-equiv="refresh" i]')
    ).some((tag) => parseInt(tag.getAttribute("content"), 10) > 0);
    if (actuallyRefreshes) {
      pushResult$1({ test: "META_REFRESH", developer: true });
    }
    if (State.option.checks.DUPLICATE_ID) {
      const documents = State.option.fixedRoots ? [...new Set(State.option.fixedRoots.map((root) => root.ownerDocument || root))] : [document];
      const scopes = documents.flatMap((doc) => [
        doc.body,
        ...Array.from(
          doc.querySelectorAll("[data-sa11y-has-shadow-root]"),
          (host) => host.shadowRoot
        )
      ]);
      const exclude = Constants.Exclusions.Container.join(", ");
      scopes.forEach((scope) => {
        getReferencedDuplicateIds(scope, exclude).forEach(({ element: $el, group: group2 }) => {
          pushResult$1({
            test: "DUPLICATE_ID",
            element: $el,
            args: [$el.id],
            dismiss: `${$el.id}${$el.textContent}`,
            developer: true,
            relatedElements: group2,
            // List what each element says; where links go is not the problem.
            relatedList: "text"
          });
        });
      });
    }
    Elements.Found.Buttons.forEach(($el) => {
      const presentation = isPresentational($el) && isDisabled($el);
      if (presentation || isInert($el) || isHiddenAndUnfocusable($el) || isElementHidden($el))
        return;
      const accName = computeAccessibleName($el);
      const buttonText = accName.replace(/['"-\.\s]+/g, "").toLowerCase();
      const textContent = getText($el);
      const dismissBase = $el.tagName + $el.id + $el.className;
      const hasAria = $el.querySelector(":scope [aria-labelledby], :scope [aria-label]") || $el.getAttribute("aria-labelledby") || $el.getAttribute("aria-label");
      const hasAriaLabelledby = $el.querySelector(":scope [aria-labelledby]") || $el.getAttribute("aria-labelledby");
      if (buttonText.length === 0 || !Constants.Global.unpronounceablePattern.test(buttonText)) {
        if (hasAriaLabelledby) {
          pushResult$1({
            test: "BTN_EMPTY_LABELLEDBY",
            element: $el,
            content: Lang._("BTN_EMPTY_LABELLEDBY") + Lang._("BTN_TIP"),
            dismiss: dismissBase + accName,
            developer: true
          });
        } else {
          pushResult$1({
            test: "BTN_EMPTY",
            element: $el,
            content: Lang._("BTN_EMPTY") + Lang._("BTN_TIP"),
            dismiss: dismissBase,
            developer: true
          });
        }
        return;
      }
      const isVisibleTextInAccName$1 = isVisibleTextInAccName($el, accName);
      if (hasAria && isVisibleTextInAccName$1) {
        pushResult$1({
          test: "LABEL_IN_NAME",
          element: $el,
          type: "warning",
          args: [textContent, accName],
          content: Lang._("LABEL_IN_NAME") + Lang._("ACC_NAME_TIP"),
          dismiss: dismissBase + accName,
          developer: true
        });
      }
      if (containsWord(accName, Lang._("BTN"))) {
        pushResult$1({
          test: "BTN_ROLE_IN_NAME",
          element: $el,
          type: "warning",
          args: [accName],
          content: Lang._("BTN_ROLE_IN_NAME") + Lang._("ACC_NAME_TIP") + Lang._("BTN_TIP"),
          dismiss: dismissBase + accName,
          developer: true
        });
      }
    });
    Elements.Found.Lists.forEach(($el) => {
      if (!getCachedClosest($el, "ul, ol, menu")) {
        const text = getText($el);
        pushResult$1({
          test: "UNCONTAINED_LI",
          element: $el,
          args: [text],
          dismiss: text,
          developer: true
        });
      }
    });
    Elements.Found.Summary.forEach(($el) => {
      const details = $el.parentElement;
      const isControl = details?.tagName === "DETAILS" && details.querySelector(":scope > summary") === $el;
      if (!isControl || computeAccessibleName($el).trim()) return;
      pushResult$1({
        test: "SUMMARY_EMPTY",
        element: details,
        args: [details],
        content: Lang._("SUMMARY_EMPTY") + Lang._("ACC_NAME_TIP"),
        dismiss: $el.outerHTML,
        developer: true
      });
    });
    Elements.Found.TabIndex.forEach(($el) => {
      if ($el.tabIndex > 0) {
        pushResult$1({
          test: "TABINDEX_ATTR",
          element: $el,
          dismiss: $el.tagName + $el.id + $el.className,
          developer: true
        });
      }
    });
    const flaggedForAriaHidden = /* @__PURE__ */ new Set();
    Elements.Found.Focusable.forEach(($el) => {
      const isNativeDisabled = $el.hasAttribute("disabled") || $el.disabled === true;
      if (flaggedForAriaHidden.has($el) || isNativeDisabled || isNegativeTabindex($el) || isElementHidden($el)) {
        return;
      }
      const ariaHiddenContainer = getCachedClosest($el, '[aria-hidden="true"]');
      if (ariaHiddenContainer) {
        const isContainerHidden = isElementHidden(ariaHiddenContainer);
        if (!isContainerHidden) {
          pushResult$1({
            test: "HIDDEN_FOCUSABLE",
            element: $el,
            args: [truncateString($el.outerHTML, 100)],
            dismiss: $el.tagName + $el.id + $el.className,
            developer: true,
            margin: "0"
          });
          flaggedForAriaHidden.add($el);
        }
      }
    });
    if (State.option.checks.SVG_NO_ACCESSIBLE_NAME) {
      const svgContainerSelector = [
        "a[href]",
        "button",
        "label",
        "summary",
        "select",
        "option",
        "svg",
        ...[
          "link",
          "button",
          "tab",
          "menuitem",
          "menuitemcheckbox",
          "menuitemradio",
          "option",
          "switch",
          "checkbox",
          "radio",
          "treeitem",
          "img",
          "graphics-document",
          "graphics-object",
          "graphics-symbol"
        ].map((role) => `[role="${role}"]`)
      ].join(", ");
      Elements.Found.Svg.forEach((element) => {
        if (isPresentational(element) || hasAriaHiddenAncestor(element) || isElementHidden(element) || getCachedClosest(element.parentElement, svgContainerSelector) || svgDrawsNothing(element) || computeAccessibleName(element).trim()) {
          return;
        }
        pushResult$1({
          test: "SVG_NO_ACCESSIBLE_NAME",
          element,
          type: "warning",
          args: [element],
          developer: true,
          dismiss: element.outerHTML
        });
      });
    }
  }
  const HOLD_MS = 1e3;
  let holdTimer = 0;
  function holdMark(mark, now) {
    mark.held = true;
    const first = mark.heldSince === void 0;
    if (first) {
      mark.heldSince = now;
    }
    mark.holdExpired = now - mark.heldSince >= HOLD_MS;
    return first;
  }
  function scheduleHoldExpiry() {
    if (holdTimer) {
      return;
    }
    holdTimer = window.setTimeout(() => {
      holdTimer = 0;
      if (!UI.showPanel || !UI.jumpList?.length) {
        return;
      }
      if (UI.running) {
        scheduleHoldExpiry();
        return;
      }
      alignButtons();
    }, HOLD_MS);
  }
  function hideMark(mark) {
    mark.classList.add("ed11y-offscreen");
    mark.style.transform = "translate(0px, -50px)";
    mark.style.pointerEvents = "none";
    if (mark.getAttribute("data-ed11y-open") === "true") {
      mark.setAttribute("data-ed11y-action", "shut");
    }
  }
  function showMark(mark) {
    mark.classList.remove("ed11y-offscreen");
    mark.style.pointerEvents = "auto";
  }
  const intersect = (a, b, x = 10) => {
    return a.left - x <= b.right && b.left - x <= a.right && a.top - x <= b.bottom && b.top - x <= a.bottom;
  };
  const overlap = (rect1Left, rect1Top, rect2Left, rect2Top, size = 17) => {
    return !(rect1Left + size < rect2Left || rect1Left > rect2Left + size || rect1Top + size < rect2Top || rect1Top > rect2Top + size);
  };
  const nudgeMark = (el, x, y) => {
    if (el.style.transform) {
      const computedStyle = window.getComputedStyle(el);
      let matrix = computedStyle.getPropertyValue("transform");
      matrix = matrix.split(",");
      el.style.transform = `translate(${parseFloat(matrix[4]) + x}px, ${parseFloat(matrix[5]) + y}px)`;
    } else {
      el.style.transform = `translate(${x}px, ${y}px)`;
    }
  };
  const scrollableElem = (el) => {
    let overflowing = el.clientHeight && el.clientHeight < el.scrollHeight;
    if (overflowing) {
      const styles = window.getComputedStyle(el);
      overflowing = styles.overflowY !== "visible";
    }
    return overflowing;
  };
  function closestScrollable(el) {
    if (State.option.constrainButtons && el.closest(State.option.constrainButtons)) {
      return el.closest(State.option.constrainButtons);
    }
    let parent = el.parentElement;
    if (parent && parent.tagName !== "BODY") {
      if (scrollableElem(parent)) {
        return parent;
      } else {
        parent = closestScrollable(parent);
        return parent;
      }
    } else {
      return false;
    }
  }
  function focusLoop(wrapper) {
    const focusLoopLeft = document.createElement("div");
    focusLoopLeft.setAttribute("tabIndex", "0");
    focusLoopLeft.classList.add("focus-looper");
    const focusLoopRight = document.createElement("div");
    focusLoopRight.setAttribute("tabindex", "0");
    focusLoopRight.classList.add("focus-looper");
    wrapper.insertAdjacentElement("afterbegin", focusLoopLeft);
    wrapper.appendChild(focusLoopRight);
    const focusables = wrapper.querySelectorAll('a, button, [tabindex="0"]');
    const count = focusables.length;
    focusables[0].addEventListener("focus", () => {
      focusables[count - 2].focus();
    });
    focusables[count - 1].addEventListener("focus", () => {
      focusables[1].focus();
    });
  }
  function alignPanel() {
    if (!UI.panel || typeof UI.panel.classList?.add !== "function") {
      return false;
    }
    if (State.option.panelPosition === "left") {
      UI.panel.classList.add("ed11y-pin-left");
    }
    let xMost = 0;
    let yMost = 0;
    if (Elements.Found.panelNoCover) {
      Elements.Found.panelNoCover.forEach((el) => {
        const bounds = el.getBoundingClientRect();
        if (State.option.panelPosition === "right") {
          xMost = window.innerWidth - bounds.left > xMost && bounds.left > window.innerWidth / 3 ? window.innerWidth - bounds.left : xMost;
        } else {
          xMost = bounds.right > xMost && xMost + bounds.right < window.innerWidth / 3 ? xMost + bounds.right : xMost;
        }
        yMost = bounds.height > yMost && bounds.height + yMost < window.innerHeight / 2 ? yMost + bounds.height : yMost;
      });
    }
    if (xMost > 0 && xMost < window.innerWidth - 240) {
      UI.panelElement.style.setProperty(State.option.panelPosition, `${xMost + 10}px`);
      UI.panelElement.style.setProperty("bottom", State.option.panelOffsetY);
    } else if (xMost > 0 && xMost > window.innerWidth - 240 && yMost > 0) {
      UI.panelElement.style.setProperty(State.option.panelPosition, State.option.panelOffsetX);
      UI.panelElement.style.setProperty("bottom", `calc(${State.option.panelOffsetY} + ${yMost}px)`);
    } else {
      UI.panelElement.style.setProperty(State.option.panelPosition, State.option.panelOffsetX);
      UI.panelElement.style.setProperty("bottom", State.option.panelOffsetY);
    }
  }
  function alignAlts() {
    UI.imageAlts?.forEach((mark) => {
      if (!mark.mark) {
        return;
      }
      const el = mark.mark;
      el.style.setProperty("transform", null);
      el.style.setProperty("height", null);
      el.style.setProperty("width", null);
      let img = mark.element;
      if (img.tagName !== "IMG") {
        img = img.querySelector("img");
      }
      const markOffset = el.getBoundingClientRect();
      const imgOffset = img.getBoundingClientRect();
      const newOffset = imgOffset.left - markOffset.left;
      let height = getComputedStyle(img).height;
      height = height === "auto" ? img.offsetHeight : Math.max(img.offsetHeight, parseInt(height, 10));
      el.style.setProperty("transform", `translate(${newOffset}px, 0px)`);
      el.style.setProperty("height", `${height}px`);
      el.style.setProperty("width", `${img.offsetWidth}px`);
    });
  }
  function editableFocused() {
    const selector = "[contenteditable]:focus, [contenteditable] :focus";
    if (document.querySelector(selector)) {
      return true;
    }
    if (Array.isArray(State.option.fixedRoots)) {
      return State.option.fixedRoots.some((root) => {
        const doc = root?.ownerDocument;
        return doc && doc !== document && !!doc.querySelector(selector);
      });
    }
    return false;
  }
  function toMainDocRect(rect, frame) {
    const scale = frame.scale || 1;
    return {
      top: rect.top * scale + frame.top,
      left: rect.left * scale + frame.left,
      bottom: rect.bottom * scale + frame.top,
      right: rect.right * scale + frame.left
    };
  }
  const ZERO_FRAME = { top: 0, left: 0, scale: 1 };
  const frameFor = (fixedRoot) => fixedRoot && UI.positionedFrames[fixedRoot] ? UI.positionedFrames[fixedRoot] : ZERO_FRAME;
  const fixedRootOf = (el) => State.option.fixedRoots && el.closest("[data-ed11y-root]")?.dataset.ed11yRoot || false;
  function scrollBoundsFor(result) {
    const rect = result.scrollableParent.getBoundingClientRect();
    const frame = frameFor(result.fixedRoot);
    if (frame === ZERO_FRAME) {
      return rect;
    }
    const bounds = toMainDocRect(rect, frame);
    if (typeof frame.bottom === "number") {
      bounds.top = Math.max(bounds.top, frame.top);
      bounds.left = Math.max(bounds.left, frame.left);
      bounds.bottom = Math.min(bounds.bottom, frame.bottom);
      bounds.right = Math.min(bounds.right, frame.right);
    }
    bounds.width = Math.max(0, bounds.right - bounds.left);
    bounds.height = Math.max(0, bounds.bottom - bounds.top);
    return bounds;
  }
  function measureFrame(positioner) {
    const rect = positioner.getBoundingClientRect();
    let scale = positioner.offsetWidth > 0 && rect.width > 0 ? rect.width / positioner.offsetWidth : 1;
    if (Math.abs(scale - 1) < 5e-3) scale = 1;
    const isFrame = positioner.tagName === "IFRAME";
    return {
      top: rect.top + (isFrame ? positioner.clientTop * scale : 0),
      left: rect.left + (isFrame ? positioner.clientLeft * scale : 0),
      right: rect.right,
      bottom: rect.bottom,
      scale
    };
  }
  function resolveAlertAttachTo(value) {
    if (!value) {
      return false;
    }
    let container = value;
    if (typeof value === "string") {
      try {
        container = document.querySelector(value);
      } catch {
        container = null;
      }
    }
    if (container?.nodeType !== 1) {
      console.warn(
        typeof value === "string" ? `Editoria11y: alertAttachTo "${value}" matches no element; alerts attach to panelAttachTo instead.` : "Editoria11y: alertAttachTo is not an element; alerts attach to panelAttachTo instead."
      );
      return false;
    }
    if (container.isConnected && getComputedStyle(container).position === "static") {
      console.warn(
        "Editoria11y: the alertAttachTo container is not positioned. Give it position: relative (or any value but static), or alerts will be misplaced."
      );
    }
    return container;
  }
  let warnedDetached = false;
  function alertAttachTarget() {
    const container = State.option.alertAttachTo;
    if (!container) {
      return null;
    }
    if (container.isConnected) {
      warnedDetached = false;
      return container;
    }
    if (!warnedDetached) {
      warnedDetached = true;
      console.warn(
        "Editoria11y: the alertAttachTo container was removed from the page; alerts attach to panelAttachTo until Ed11y.setAlertAttachTo() is given a new one."
      );
    }
    return null;
  }
  const alertContainer = () => alertAttachTarget() || UI.panelAttachTo;
  function alertOrigin() {
    const container = alertAttachTarget();
    if (!container) {
      return { top: -window.scrollY, left: 0 };
    }
    const rect = container.getBoundingClientRect();
    return {
      top: rect.top + container.clientTop - container.scrollTop,
      left: rect.left + container.clientLeft - container.scrollLeft
    };
  }
  function checkEditableIntersects(focusKnown = false) {
    if (!UI.activeRange || !focusKnown && !editableFocused()) {
      UI.jumpList?.forEach((el) => {
        if (el.matches(".intersecting")) {
          el.classList.remove("intersecting");
        }
      });
      return;
    }
    updateFixedRootPositions();
    const rangeRect = toMainDocRect(
      UI.activeRange.getBoundingClientRect(),
      frameFor(UI.activeRangeFrame)
    );
    UI.jumpList?.forEach((el) => {
      const toggle = el.shadowRoot.querySelector(".toggle");
      const targetRect = toMainDocRect(
        el.result.element.getBoundingClientRect(),
        frameFor(el.result.fixedRoot)
      );
      if (intersect(rangeRect, targetRect, 0) || intersect(rangeRect, toggle.getBoundingClientRect(), 0)) {
        el.classList.add("intersecting");
        toggle.classList.add("intersecting");
      } else {
        el.classList.remove("intersecting", "was-intersecting");
        toggle.classList.remove("intersecting", "was-intersecting");
      }
    });
  }
  function updateFixedRootPositions() {
    UI.positionedFrames.length = 0;
    if (!Array.isArray(State.option.framePositioners)) return;
    State.option.framePositioners.forEach((positioner) => {
      UI.positionedFrames.push(positioner ? measureFrame(positioner) : { top: 0, left: 0, scale: 1 });
    });
  }
  function alignButtons() {
    if (UI.jumpList.length === 0) {
      return;
    }
    updateFixedRootPositions();
    let previousNudgeTop = 0;
    let previousNudgeLeft = 0;
    const attachedTo = UI.inlineAlerts ? null : alertAttachTarget();
    const origin = UI.inlineAlerts ? { top: -window.scrollY, left: 0 } : alertOrigin();
    const scrollTop = -origin.top;
    const now = performance.now();
    let holding = false;
    let needsRecheck = false;
    UI.jumpList.forEach((mark) => {
      mark.held = false;
    });
    if (!UI.inlineAlerts) {
      for (let i = 0; i < UI.jumpList.length; i++) {
        const mark = UI.jumpList[i];
        if (!mark.result.element) {
          console.warn("Editoria11y debug: element disappeared");
          continue;
        }
        if (!mark.isConnected) {
          needsRecheck = true;
        }
        const placed = typeof mark.markTop === "number" && typeof mark.markLeft === "number";
        if (!mark.result.element.isConnected) {
          needsRecheck = true;
          if (placed) {
            holdMark(mark, now);
            holding ||= !mark.holdExpired;
            continue;
          }
          mark.style.display = "none";
        }
        let targetOffset = mark.result.element.getBoundingClientRect();
        const frameScale = frameFor(mark.result.fixedRoot).scale || 1;
        let top = targetOffset.top * frameScale + scrollTop;
        if (!visible(mark.result.element)) {
          const theFirstVisibleParent = firstVisibleParent(mark.result.element);
          if (!theFirstVisibleParent && placed) {
            if (holdMark(mark, now)) {
              needsRecheck = true;
            }
            holding ||= !mark.holdExpired;
            continue;
          }
          targetOffset = theFirstVisibleParent ? theFirstVisibleParent.getBoundingClientRect() : targetOffset;
          top = targetOffset.top * frameScale + scrollTop;
        }
        let left = targetOffset.left * frameScale;
        if (mark.result.element.tagName === "IMG") {
          top = top + 10;
          left = left + 10;
        } else {
          left = UI.inlineAlerts ? left - 34 : left;
        }
        if (mark.result.fixedRoot && UI.positionedFrames[mark.result.fixedRoot]) {
          top = top + UI.positionedFrames[mark.result.fixedRoot].top;
          left = left + UI.positionedFrames[mark.result.fixedRoot].left;
        }
        if (mark.result.scrollableParent) {
          UI.jumpList[i].bounds = scrollBoundsFor(mark.result);
          if (left < UI.jumpList[i].bounds.left) {
            left = UI.jumpList[i].bounds.left;
          } else if (left + 40 > UI.jumpList[i].bounds.right) {
            left = UI.jumpList[i].bounds.right - 40;
          }
        } else if (mark.result.fixedRoot && UI.positionedFrames[mark.result.fixedRoot]) {
          UI.jumpList[i].bounds = UI.positionedFrames[mark.result.fixedRoot];
          if (left < UI.jumpList[i].bounds.left) {
            left = UI.jumpList[i].bounds.left;
          } else if (left + 40 > UI.jumpList[i].bounds.right) {
            left = UI.jumpList[i].bounds.right - 40;
          }
        }
        UI.jumpList[i].targetOffset = targetOffset;
        UI.jumpList[i].markTop = top;
        UI.jumpList[i].markLeft = left;
        mark.heldSince = void 0;
        mark.holdExpired = false;
      }
    } else {
      UI.jumpList.forEach((mark) => {
        if (mark.style.transform) {
          const computedStyle = window.getComputedStyle(mark);
          let matrix = computedStyle.getPropertyValue("transform");
          matrix = matrix.split(",");
          mark.xOffset = parseFloat(matrix[4]);
          mark.yOffset = parseFloat(matrix[5]);
        } else {
          mark.xOffset = 0;
          mark.yOffset = 0;
        }
      });
      UI.jumpList.forEach((mark) => {
        mark.style.setProperty("transform", null);
        mark.style.setProperty("top", "initial");
        mark.style.setProperty("left", "initial");
      });
      UI.jumpList.forEach((mark) => {
        mark.markOffset = mark.getBoundingClientRect();
        mark.markLeft = mark.markOffset.left;
        mark.markTop = mark.markOffset.top;
        if (mark.result.scrollableParent) {
          mark.bounds = scrollBoundsFor(mark.result);
        }
      });
    }
    UI.jumpList.forEach((mark, i) => {
      if (mark.held) {
        previousNudgeTop = mark.nudgeTop || 0;
        previousNudgeLeft = mark.nudgeLeft || 0;
        return;
      }
      let nudgeTop = 10;
      let nudgeLeft = mark.result.element.tagName === "IMG" ? 10 : -34;
      if (!attachedTo && mark.markTop + scrollTop < 0) {
        nudgeTop = -1 * (mark.markTop + scrollTop) - 6;
      }
      if (i > 0 && overlap(
        mark.markLeft,
        mark.markTop,
        UI.jumpList[i - 1].markLeft,
        UI.jumpList[i - 1].markTop
      ) || i > 1 && overlap(
        mark.markLeft,
        mark.markTop,
        UI.jumpList[i - 2].markLeft,
        UI.jumpList[i - 2].markTop
      ) || i > 2 && overlap(
        mark.markLeft,
        mark.markTop,
        UI.jumpList[i - 3].markLeft,
        UI.jumpList[i - 3].markTop
      )) {
        nudgeTop = nudgeTop + 14 + previousNudgeTop;
        nudgeLeft = 14 + previousNudgeLeft;
      }
      let constrainLeft = 0;
      let constrainRight = window.innerWidth;
      if (mark.result.scrollableParent) {
        constrainLeft = mark.bounds.left;
        constrainRight = constrainLeft + mark.bounds.width;
      } else if (mark.result.fixedRoot && UI.positionedFrames[mark.result.fixedRoot]) {
        constrainLeft = UI.positionedFrames[mark.result.fixedRoot].left;
        constrainRight = UI.positionedFrames[mark.result.fixedRoot].right;
      }
      let needNudge = false;
      if (mark.markLeft + nudgeLeft - constrainLeft < 44) {
        nudgeLeft = 44 - mark.markLeft + nudgeLeft + constrainLeft;
        needNudge = true;
      } else if (mark.markLeft + nudgeLeft + 80 > constrainRight) {
        needNudge = true;
        nudgeLeft = constrainRight - nudgeLeft - mark.markLeft - 100;
      } else if (nudgeTop !== 0) {
        needNudge = true;
      }
      if (!UI.inlineAlerts) {
        const writeLeft = mark.markLeft - origin.left;
        if (needNudge) {
          mark.style.transform = `translate(${writeLeft + nudgeLeft}px, ${mark.markTop + nudgeTop}px)`;
        } else {
          mark.style.transform = `translate(${writeLeft}px, ${mark.markTop}px)`;
        }
      } else {
        nudgeMark(mark, nudgeLeft, nudgeTop);
      }
      mark.nudgeLeft = nudgeLeft;
      mark.nudgeTop = nudgeTop;
      previousNudgeTop = nudgeTop;
      previousNudgeLeft = nudgeLeft;
    });
    if (!UI.inlineAlerts) {
      UI.jumpList.forEach((mark) => {
        if (mark.held) {
          if (mark.holdExpired) {
            hideMark(mark);
          } else {
            mark.style.pointerEvents = "none";
          }
          return;
        }
        const keepShown = () => mark.matches(':focus, :focus-within, [data-ed11y-open="true"]');
        if (mark.result.scrollableParent) {
          const targetTop = toMainDocRect(mark.targetOffset, frameFor(mark.result.fixedRoot)).top;
          if (!!mark.bounds && (targetTop - mark.bounds.top < 0 || targetTop - mark.bounds.bottom > 0) && !keepShown()) {
            hideMark(mark);
          } else {
            showMark(mark);
          }
        } else if (mark.result.fixedRoot && UI.positionedFrames[mark.result.fixedRoot]) {
          const targetTop = mark.bounds ? toMainDocRect(mark.targetOffset, mark.bounds).top - mark.bounds.top : 0;
          if (!!mark.bounds && (targetTop < -40 || targetTop > mark.bounds.bottom - mark.bounds.top - 10) && !keepShown()) {
            hideMark(mark);
          } else {
            showMark(mark);
          }
        } else {
          showMark(mark);
        }
      });
    }
    if (holding) {
      scheduleHoldExpiry();
    }
    if (needsRecheck) {
      UI.forceFullCheck = true;
      UI.interaction = true;
      incrementalCheckDebounce();
    }
    window.setTimeout(() => {
      UI.jumpList?.forEach((mark) => {
        mark.classList.remove("ed11y-preload");
      });
    }, 0);
  }
  function pauseControlFor(video) {
    const root = video.getRootNode();
    if (!root?.querySelectorAll) return null;
    const selector = 'button[aria-controls], [role="button"][aria-controls], input[type="button"][aria-controls]';
    const isVisible = (el) => el.checkVisibility ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : el.offsetWidth > 0 || el.offsetHeight > 0;
    for (const control of root.querySelectorAll(selector)) {
      if (control.disabled || control.getAttribute("aria-disabled") === "true" || !isVisible(control)) {
        continue;
      }
      const ids = control.getAttribute("aria-controls").trim().split(/\s+/);
      const hasTarget = ids.some((id) => {
        const target = root.getElementById ? root.getElementById(id) : root.querySelector?.(`#${CSS.escape(id)}`);
        return target?.contains(video);
      });
      if (hasTarget) return control;
    }
    return null;
  }
  function isUnpausableAutoplay($el) {
    if ($el.tagName !== "VIDEO") return false;
    if (!$el.autoplay && $el.paused) return false;
    if ($el.controls) return false;
    if (!$el.loop && Number.isFinite($el.duration) && $el.duration <= 5) return false;
    const rect = $el.getBoundingClientRect();
    if (rect.width < 64 && rect.height < 64) return false;
    return !pauseControlFor($el);
  }
  function checkEmbeddedContent() {
    if (!State.option.embeddedContentPlugin) return;
    const src = ($el) => $el.getAttribute("src") || $el.querySelector("source[src]")?.getAttribute("src") || $el.querySelector("[src]")?.getAttribute("src") || null;
    Elements.Found.Audio.forEach(($el) => {
      pushResult$1({
        test: "EMBED_AUDIO",
        element: $el,
        type: "warning",
        dismiss: src($el)
      });
    });
    Elements.Found.Videos.forEach(($el) => {
      const track = $el.querySelector("track");
      const trackSrc = track?.getAttribute("src");
      if (!track || !trackSrc || trackSrc.trim().length === 0) {
        pushResult$1({
          test: "EMBED_VIDEO",
          element: $el,
          type: "warning",
          dismiss: src($el)
        });
      }
      if (State.option.checks.EMBED_VIDEO_AUTOPLAY && isUnpausableAutoplay($el)) {
        pushResult$1({
          element: $el,
          test: "EMBED_VIDEO_AUTOPLAY",
          type: "warning",
          developer: true,
          dismiss: src($el)
        });
      }
    });
    Elements.Found.Visualizations.forEach(($el) => {
      pushResult$1({
        test: "EMBED_DATA_VIZ",
        element: $el,
        type: "warning",
        dismiss: src($el)
      });
    });
    Elements.Found.iframes.forEach(($el) => {
      if (isElementHidden($el) || isHiddenAndUnfocusable($el) || isPresentational($el) || isInert($el) || ["VIDEO", "AUDIO"].includes($el.tagName)) {
        return;
      }
      if (isNegativeTabindex($el)) {
        if (State.option.checks.EMBED_UNFOCUSABLE) {
          pushResult$1({
            test: "EMBED_UNFOCUSABLE",
            element: $el,
            dismiss: src($el),
            developer: true
          });
          return;
        }
      }
      const aria = computeAriaLabel($el);
      const checkTitle = aria === "noAria" ? $el.getAttribute("title") || "" : aria;
      if (removeWhitespace(checkTitle).length === 0) {
        const tagName = $el?.tagName.toLowerCase();
        pushResult$1({
          test: "EMBED_MISSING_TITLE",
          element: $el,
          dismiss: src($el),
          developer: true,
          content: Lang.sprintf("EMBED_MISSING_TITLE", tagName),
          args: [tagName]
        });
      }
    });
    Elements.Found.EmbeddedContent.forEach(($el) => {
      if (isElementHidden($el) || isHiddenAndUnfocusable($el) || isInert($el) || ["VIDEO", "AUDIO"].includes($el.tagName)) {
        return;
      }
      pushResult$1({
        test: "EMBED_GENERAL",
        element: $el,
        type: "warning",
        dismiss: src($el)
      });
    });
  }
  const defaults = {
    // Default options.
    // Sa11y properties =======================
    // Target area to check
    checkRoot: false,
    // Editoria11y uses "checkRoots" below.
    fixedRoots: false,
    // Array of root elements to check, e.g. [editableEl].
    framePositioners: false,
    // Parallel array of wrapper elements outside each
    // iframe; framePositioners[i] offsets annotations for fixedRoots[i]. Use
    // false (or omit) when roots are in the main document.
    alertAttachTo: false,
    // Positioned element (or a selector for one) to
    // append alert buttons and highlights to, instead of panelAttachTo. They
    // are positioned relative to it, so they scroll and clip with it. Tips
    // still attach to panelAttachTo. If it leaves the page, alerts fall back to
    // panelAttachTo; pass a replacement to Ed11y.setAlertAttachTo().
    // Exclusions
    containerIgnore: "",
    contrastIgnore: ".sr-only",
    outlineIgnore: "",
    headerIgnore: "",
    headerIgnoreSpan: "ed11y-element-heading-label, .ed11y-wrapper",
    headerIgnoreStrings: "",
    imageIgnore: 'img[aria-hidden="true"], [aria-hidden="true"] img, img[role="presentation"], a[href][aria-label] img, button[aria-label] img, a[href][aria-labelledby] img, button[aria-labelledby] img',
    ignoreByTest: {},
    linkIgnore: '[aria-hidden="true"][tabindex="-1"]',
    linkIgnoreSpan: ".ed11y-element",
    linkIgnoreStrings: [],
    // @todo cms/documentation this changed to array
    // Called as (id, link) when the target of a same-page link is not on the page, with the ID as
    // written in the link and, if that is not known, decoded and encoded. Return true if the target
    // exists: an editor may not print IDs until the page is saved. Must answer synchronously.
    inPageTargetExists: null,
    ignoreContentOutsideRoots: false,
    // @todo cms/documentation was headingsOnlyFromCheckRoots
    // Control panel settings
    // aboutContent: '', // @todo implement?
    panelPosition: "right",
    // @todo use?
    // showMovePanelToggle: true, // @todo implement?
    // checkAllHideToggles: false, // @todo implement?
    developerChecksOnByDefault: false,
    // @todo cms use?
    // Page outline
    showHinPageOutline: false,
    showTitleInPageOutline: false,
    // Image outline
    showImageOutline: true,
    editImageURLofCMS: "",
    relativePathImageSRC: "",
    relativePathImageID: "",
    ignoreEditImageURL: [],
    ignoreEditImageClass: [],
    // Other features
    delayCheck: 0,
    delayCustomCheck: 500,
    detectSPArouting: false,
    doNotRun: "",
    headless: false,
    selectorPath: false,
    shadowComponents: "",
    autoDetectShadowComponents: false,
    // Annotations
    showGoodImageButton: true,
    showGoodLinkButton: true,
    dismissAnnotations: true,
    dismissAll: true,
    ignoreHiddenOverflow: "",
    // Not yet implemented.
    insertAnnotationBefore: "",
    // Readability
    readabilityPlugin: false,
    readabilityRoot: "main",
    readabilityIgnore: "",
    // Contrast
    contrastPlugin: false,
    contrastAlgorithm: "AA",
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
    customRules: [],
    // Rulebuilder. Provide an array of objects:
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
    brokenLinksShowChecks: ["access", "unverifiable", "redirect", "serverError"],
    // Whether editors may Mark OK and Mark broken on flagged links. Null
    // follows allowOK.
    allowLinkMarks: null,
    linksAdvancedPlugin: true,
    formLabelsPlugin: true,
    embeddedContentPlugin: true,
    developerPlugin: false,
    // @todo CMS enable following
    externalDeveloperChecks: false,
    colourFilterPlugin: false,
    exportResultsPlugin: false,
    // Options for accName computation: Ignore ARIA on these elements.
    ignoreAriaOnElements: false,
    // e.g. 'h1,h2,h3,h4,h5,h6'
    ignoreTextInElements: false,
    // e.g. '.inner-node-hidden-in-CSS'
    // Shared properties for some checks
    susAltStopWords: "",
    linkStopWords: "",
    extraPlaceholderStopWords: "",
    imageWithinLightbox: "",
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
    seoChecks: ["HREF_UNALIASED"],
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
    alertMode: "userPreference",
    // 'headless': do not draw run
    // 'userPreference: respect user preference.
    // 'polite': open for new issues.
    // 'assertive': open for any issues.
    // 'active': always open.
    // CMS integrations can switch between polite & headless at runtime.
    inlineAlerts: true,
    watchForChanges: "checkRoots",
    // 'document', false, 'checkRoots';
    // This covers CKEditor, TinyMCE and Gutenberg. Being less specific may help performance.
    editableContent: '[contenteditable="true"]:not(.gutenberg__editor [contenteditable]), .gutenberg__editor .run-run-skeleton__content',
    // Dismissed alerts
    currentPage: window.location.pathname,
    allowHide: true,
    // Enables end-user ignore button
    allowOK: true,
    // Enables end-user mark OK button
    syncedDismissals: false,
    // Provide empty or populated object {} to enable sync functions
    pepper: window.location.hostname,
    // Provide a string to seed hashes.
    reportsURL: false,
    // Provides a link to site-wide reports
    showDismissed: false,
    // start panel with dismissed items visible; used when coming directly from a dashboard
    // Hide all alerts if these elements are absent, e.g., ".edit-button"
    // Used to not heckle editors on pages they cannot fix; they can still click a "show hidden" button to check manually.
    ignoreAllIfAbsent: false,
    ignoreAllIfPresent: false,
    // @todo CMS test.
    // Disable checker altogether if these elements are present or absent, e.g., ".live-editing-toolbar, .frontpage" or ".editable-content"
    preventCheckingIfPresent: false,
    preventCheckingIfAbsent: false,
    // Disable the "is this element visible" check on themes that have 0-height elements.
    checkVisible: true,
    // Selector list for elements where the tip opening JS should wait for your theme to modify the DOM or CSS before opening the tip.
    hiddenHandlers: "",
    panelOffsetX: "min(25px, 2vw)",
    panelOffsetY: "min(25px, 2vh)",
    panelNoCover: "",
    // select other buttons to avoid.
    panelAttachTo: document.body,
    // Selector list for elements that hide overflow, truncating buttons.
    constrainButtons: false,
    // Interface
    theme: "sleekTheme",
    sleekTheme: {
      bg: "#eff2ff",
      bgHighlight: "#7b1919",
      bgOutlines: "#276499",
      code: "#b2cbff",
      text: "#20160c",
      primary: "#276499",
      primaryText: "#eff2ff",
      button: "transparent",
      // deprecate?
      panelBar: "#1e517c",
      panelBarText: "#fffdf7",
      panelBarShadow: "0 0 0 1px #276499",
      activeTab: "#276499",
      activeTabText: "#fffffe",
      focusRing: "#007aff",
      outlineWidth: "1px",
      borderRadius: "3px",
      ok: "#1f5381",
      warning: "rgb(250, 216, 89)",
      warningText: "#20160c",
      alert: "rgb(184, 5, 25)",
      alertText: "#f4f7ff"
    },
    darkTheme: {
      bg: "#0a2051",
      bgHighlight: "#7b1919",
      bgOutlines: "#f4f7ff",
      code: "#cbd8f3",
      text: "#f4f7ff",
      primary: "#cbd8f3",
      // '#3052a0',
      primaryText: "#00081d",
      // '#f4f7ff',
      button: "transparent",
      panelBar: "#3052a0",
      panelBarText: "#f4f7ff",
      panelBarShadow: "inset 0 0 1px, 0 0 0 1px #0a2051",
      activeTab: "#0a2051",
      activeTabText: "#fffffe",
      focusRing: "cyan",
      outlineWidth: "2px",
      borderRadius: "3px",
      ok: "#0a307a",
      warning: "rgb(250, 216, 89)",
      warningText: "#20160c",
      alert: "rgb(184, 5, 25)",
      alertText: "#f4f7ff"
    },
    lightTheme: {
      bg: "#fffffe",
      bgHighlight: "#7b1919",
      bgOutlines: "#0a307a",
      code: "#b2cbff",
      text: "#20160c",
      primary: "#0a307a",
      primaryText: "#fffdf7",
      panelBar: "#0a307a",
      panelBarText: "#f4f7ff",
      panelBarShadow: "0 0 0 1px #0a307a",
      button: "transparent",
      activeTab: "#b9c0cf",
      activeTabText: "#20160c",
      focusRing: "#007aff",
      outlineWidth: "0px",
      borderRadius: "3px",
      ok: "#0a307a",
      warning: "rgb(250, 216, 89)",
      warningText: "#20160c",
      alert: "rgb(184, 5, 25)",
      alertText: "#f4f7ff"
    },
    // Base z-index for buttons.
    // 1299 maximizes TinyMCE compatibility.
    buttonZIndex: 1299,
    // CSS overrides and additions.
    baseFontSize: "clamp(14px, 1.6vw, 16px)",
    baseFontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif',
    linksUrls: false,
    // get from language pack
    linksMeaningless: false,
    // get from language pack
    // CMS text shown in place of an empty alt (e.g. WP's "This image has an
    // empty alt attribute; its file name is %s"). String entries match the start
    // of the alt; RegExp entries are used as authored, for templates whose
    // variable part can come first. Bidi control characters are ignored.
    altPlaceholder: [],
    editLinks: false,
    // Add links to edit content in tooltips.
    userPrefersShut: store.getItem("editoria11yShow") === "0",
    // Sa11y checks ==================
    checks: {
      // Sa11y: Heading checks
      HEADING_SKIPPED_LEVEL: {
        type: "warning"
      },
      HEADING_EMPTY_WITH_IMAGE: true,
      HEADING_EMPTY: true,
      HEADING_FIRST: {
        type: "warning"
      },
      // @todo CMS
      HEADING_LONG: {
        maxLength: 170
      },
      HEADING_MISSING_ONE: false,
      HEADING_UNPRONOUNCEABLE: true,
      // @todo
      // Sa11y: Image checks
      MISSING_ALT_LINK: true,
      MISSING_ALT_LINK_HAS_TEXT: true,
      MISSING_ALT: true,
      IMAGE_DECORATIVE_CAROUSEL: false,
      // Todo consider.
      LINK_IMAGE_NO_ALT_TEXT: {
        type: "error"
      },
      LINK_IMAGE_TEXT: false,
      // Not interested.
      IMAGE_FIGURE_DECORATIVE: {
        type: "warning"
      },
      // New
      IMAGE_DECORATIVE: {
        type: "warning"
      },
      LINK_ALT_FILE_EXT: true,
      ALT_FILE_EXT: true,
      LINK_PLACEHOLDER_ALT: true,
      ALT_PLACEHOLDER: true,
      LINK_SUS_ALT: true,
      SUS_ALT: true,
      LINK_IMAGE_LONG_ALT: {
        maxLength: 160
      },
      IMAGE_ALT_TOO_LONG: {
        maxLength: 160
      },
      LINK_IMAGE_ALT: false,
      // Not interested.
      LINK_IMAGE_ALT_AND_TEXT: true,
      IMAGE_FIGURE_DUPLICATE_ALT: true,
      IMAGE_PASS: false,
      // Could be used to visualize alt content.
      ALT_UNPRONOUNCEABLE: true,
      LINK_ALT_UNPRONOUNCEABLE: true,
      ALT_MAYBE_BAD: {
        minLength: 15
      },
      LINK_ALT_MAYBE_BAD: {
        minLength: 15
      },
      ALT_MAYBE_BAD_WARNING: true,
      LINK_ALT_MAYBE_BAD_WARNING: true,
      SVG_NO_ACCESSIBLE_NAME: true,
      // Sa11y: Link checks
      DUPLICATE_TITLE: false,
      // Todo pro.
      LINK_EMPTY_LABELLEDBY: false,
      // Todo pro.
      LINK_EMPTY_NO_LABEL: true,
      LINK_STOPWORD: {
        type: "warning"
      },
      LINK_STOPWORD_ARIA: false,
      // Todo pro.
      LINK_SYMBOLS: true,
      LINK_CLICK_HERE: false,
      LINK_DOI: true,
      // Todo consider.
      LINK_URL: {
        maxLength: 20
      },
      LINK_LABEL: {
        dismissAll: true
      },
      LINK_EMPTY: true,
      LINK_IDENTICAL_NAME: false,
      // Todo pro.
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
        sources: ""
      },
      EMBED_VIDEO: {
        sources: "youtube-nocookie.com"
      },
      EMBED_DATA_VIZ: {
        sources: ""
      },
      EMBED_UNFOCUSABLE: true,
      EMBED_GENERAL: true,
      EMBED_MISSING_TITLE: true,
      // Quality assurance checks
      QA_BAD_LINK: {
        sources: ""
      },
      // useless without sources.
      // Editoria11y checks in rulesets/custom-ruleset.js. Both are opt-in.
      // true, or { maxWords: 300 }: words allowed between headings.
      QA_NO_SUBHEADINGS: false,
      // { patterns: ['^/node/\\d+/?(?:\\?|$)'] }: regular expressions tested
      // against the path and query string of links to the page's own host.
      // Useless without patterns.
      HREF_UNALIASED: false,
      QA_STRONG_ITALICS: true,
      QA_IN_PAGE_LINK: true,
      QA_DOCUMENT: false,
      // Todo CMS consider.
      QA_PDF: {
        sources: "a[href$='.pdf'], a[href*='.pdf?'], a[href*='/pdf/']",
        dismissAll: true
      },
      QA_BLOCKQUOTE: true,
      QA_FAKE_HEADING: true,
      QA_FAKE_LIST: true,
      QA_UPPERCASE: true,
      QA_UNDERLINE: true,
      QA_SUBSCRIPT: true,
      QA_NESTED_COMPONENTS: false,
      // Todo pro.
      QA_JUSTIFY: true,
      // Todo pro.
      QA_SMALL_TEXT: false,
      // Todo pro.
      SUMMARY_EMPTY: true,
      TABLES_MISSING_HEADINGS: true,
      TABLES_SEMANTIC_HEADING: true,
      TABLES_EMPTY_HEADING: true,
      TABLES_INVALID_HEADERS_REF: true,
      TABLES_SINGLE_COLUMN: true,
      TABLES_SINGLE_CELL: true,
      // Sa11y: Meta checks
      META_LANG: false,
      // Todo pro.
      META_SCALABLE: false,
      // Not interested.
      META_MAX: false,
      // Not interested.
      META_REFRESH: false,
      // Todo pro.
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
      BTN_UNPRONOUNCEABLE: true,
      // @todo
      EMBED_VIDEO_AUTOPLAY: true,
      // Sa11y: Contrast checks
      // Todo pro.
      CONTRAST_WARNING: false,
      // dismissAll
      CONTRAST_INPUT: false,
      CONTRAST_ERROR: false,
      CONTRAST_PLACEHOLDER: false,
      CONTRAST_PLACEHOLDER_UNSUPPORTED: false,
      // Show error on unsupported color spaces.
      CONTRAST_ERROR_GRAPHIC: false,
      CONTRAST_WARNING_GRAPHIC: false,
      // Don't enable.
      CONTRAST_UNSUPPORTED: false
      // Show error on unsupported color spaces.
      // @todo remove from CMS and deprecate.
      // EMBED_CUSTOM: { sources: '#embed', },
    }
  };
  const linkTypes = {
    link: { badge: "linkBrokenBadge", className: "ed11y-link-broken", severity: "error" },
    linkManual: { badge: "linkManualBadge", className: "ed11y-link-manual", severity: "warning" }
  };
  const isLinkResult = (result) => typeof result?.type === "string" && Object.hasOwn(linkTypes, result.type);
  const isWarningStyled = (result) => result?.type !== "error" && linkTypes[result?.type]?.severity !== "error";
  const isQuestion = (title) => /[?？\u061F]|[;\u037E]\s*$/.test(title ?? "");
  const isManualLink = (result) => result?.type === "linkManual";
  let seoSource = null;
  let seoTests = new Set(defaults.seoChecks);
  const seoTestKeys = () => {
    const list = State.option.seoChecks;
    if (list !== seoSource) {
      seoSource = list;
      if (Array.isArray(list)) {
        seoTests = new Set(list.filter((key) => typeof key === "string"));
      } else {
        console.warn("Editoria11y: seoChecks must be an array of test keys.", list);
        seoTests = new Set(defaults.seoChecks);
      }
    }
    return seoTests;
  };
  const isSeoResult = (result) => typeof result?.test === "string" && seoTestKeys().has(result.test);
  const isVisualizerOnly = (result) => result?.visualizerOnly === true;
  const isHiddenByDefault = (result) => !!result?.dismissalStatus || isVisualizerOnly(result);
  const shouldDraw = (result) => !isHiddenByDefault(result) || UI.showDismissed || isVisualizerOnly(result) && !result.dismissalStatus && UI.visualizing;
  function syncResults(results) {
    if (!UI.incremental) {
      document.dispatchEvent(
        new CustomEvent("ed11yResults", {
          // @todo cms/document new detail
          detail: {
            results,
            incremental: UI.incremental,
            userAction: UI.runOrigin
          }
        })
      );
      UI.runOrigin = false;
    }
  }
  const pushResult = async (i, inContent) => {
    if (!inContent) {
      UI.splitConfiguration.devResults[i].outsideContentRoots = true;
      UI.splitConfiguration.devResults[i].dismiss = `≈dev§${UI.splitConfiguration.devResults[i].dismiss}`;
      await checkDismissed(i, true);
      if (UI.splitConfiguration.showDev) {
        State.results.push(UI.splitConfiguration.devResults[i]);
      }
    } else if (UI.splitConfiguration.devChecks.has(UI.splitConfiguration.devResults[i].test)) {
      await checkDismissed(i, true);
      if (UI.splitConfiguration.showDev) {
        State.results.push(UI.splitConfiguration.devResults[i]);
      }
    } else {
      await checkDismissed(i, true);
      State.results.push(UI.splitConfiguration.devResults[i]);
    }
  };
  async function handleSyncOnlyResults() {
    UI.splitConfiguration.devResults.length = 0;
    UI.splitConfiguration.devResults = Array.from(State.results);
    State.results.length = 0;
    await filterAlerts(true).then();
    Object.assign(State.option, UI.splitConfiguration.contentOptions);
    rebuildExclusions();
    buildElementList(true);
    let everything = false;
    let headings = false;
    let images = false;
    let contrast = false;
    let links = false;
    for (let i = 0; i < UI.splitConfiguration.devResults.length; i++) {
      const result = UI.splitConfiguration.devResults[i];
      if (!result.element) {
        UI.splitConfiguration.devResults.splice(i, 1);
        continue;
      }
      if (!everything) {
        everything = new WeakSet(Elements.Found.Everything);
      }
      if (result.test.indexOf("HEADING") === 0) {
        if (!headings) {
          headings = new WeakSet(Elements.Found.Headings);
          new WeakSet(Elements.Found.ExcludedHeadings);
        }
        await pushResult(i, headings.has(result.element));
        continue;
      }
      if (result.test.indexOf("CONTRAST") > -1) {
        if (!contrast) {
          contrast = new WeakSet(Elements.Found.Contrast);
        }
        await pushResult(i, contrast.has(result.element));
        continue;
      }
      if (result.element.matches("img")) {
        if (!images) {
          images = new WeakSet(Elements.Found.Images);
        }
        await pushResult(i, images.has(result.element));
        continue;
      }
      if (result.element.matches("a")) {
        links = new WeakSet(Elements.Found.Links);
        await pushResult(i, links.has(result.element));
        continue;
      }
      await pushResult(i, everything.has(result.element));
    }
    syncResults(UI.splitConfiguration.devResults);
    Object.assign(State.option, UI.splitConfiguration.devOptions);
    rebuildExclusions();
  }
  function countAlerts() {
    UI.dismissedCount = 0;
    UI.errorCount = 0;
    UI.warningCount = 0;
    UI.dismissedCount = 0;
    const insertBefore = 'a, button, input, iframe, [role="button"], [role="link"]';
    for (let i = State.results.length - 1; i >= 0; i--) {
      if (State.results[i].dismissalStatus) {
        UI.dismissedCount++;
      } else if (isVisualizerOnly(State.results[i])) {
        if (UI.visualizing) {
          UI.warningCount++;
        } else {
          UI.dismissedCount++;
        }
      } else if (isWarningStyled(State.results[i])) {
        UI.warningCount++;
      } else {
        UI.errorCount++;
      }
      State.results[i].position = "beforebegin";
      if (!State.results[i].element) {
        State.results[i].element = Elements.Found.Everything[0] ?? document.body;
      }
      State.results[i].flaggedElement ??= State.results[i].element;
      if (State.results[i].element.shadowRoot) {
        while (State.results[i].element.parentElement?.shadowRoot) {
          State.results[i].element = State.results[i].element.parentElement;
        }
      }
      if (State.option.insertAnnotationBefore && State.results[i].element.closest(State.option.insertAnnotationBefore)) {
        State.results[i].element = State.results[i].element.closest(
          State.option.insertAnnotationBefore
        );
      } else if (State.results[i].element.closest(`${insertBefore}, img, svg`)) {
        State.results[i].element = State.results[i].element.closest(insertBefore) ?? State.results[i].element;
      } else if (State.results[i].element.matches(
        "p, strong, em, i, u, table, td, th, li, blockquote, h1, h2, h3, h4, h5, h6"
      )) {
        State.results[i].position = "afterbegin";
      }
    }
    UI.totalCount = UI.errorCount + UI.warningCount;
    if (UI.ignoreAll) {
      UI.dismissedCount = UI.totalCount + UI.dismissedCount;
      UI.errorCount = 0;
      UI.warningCount = 0;
      UI.totalCount = 0;
    } else if (UI.showDismissed) {
      UI.totalCount += UI.dismissedCount;
    }
  }
  const inDismissals = (result, i, splitConfiguration, digest) => {
    if (State.option.currentPage in UI.dismissedAlerts && result.test in UI.dismissedAlerts[State.option.currentPage] && digest in UI.dismissedAlerts[State.option.currentPage][result.test]) {
      if (splitConfiguration) {
        UI.splitConfiguration.devResults[i].dismissalStatus = UI.dismissedAlerts[State.option.currentPage][result.test][digest];
      } else {
        State.results[i].dismissalStatus = UI.dismissedAlerts[State.option.currentPage][result.test][digest];
      }
    }
  };
  async function checkDismissed(i, splitConfiguration) {
    const result = splitConfiguration ? UI.splitConfiguration.devResults[i] : State.results[i];
    const digested = UI.dismissKeys[result.dismiss];
    if (digested) {
      if (splitConfiguration) {
        UI.splitConfiguration.devResults[i].dismiss = digested;
      } else {
        State.results[i].dismiss = digested;
      }
      inDismissals(result, i, splitConfiguration, digested);
    } else {
      await dismissDigest(State.option.pepper, result.dismiss).then((digest) => {
        UI.dismissKeys[result.dismiss] = digest;
        if (splitConfiguration) {
          UI.splitConfiguration.devResults[i].dismiss = digest;
        } else {
          State.results[i].dismiss = digest;
        }
        inDismissals(result, i, splitConfiguration, digest);
      });
    }
  }
  async function filterAlerts(splitConfiguration) {
    const results = splitConfiguration ? UI.splitConfiguration.devResults : State.results;
    if (!results.length) {
      return;
    }
    for (let i = results.length - 1; i >= 0; i--) {
      let splice = false;
      const checkIgnored = State.option.ignoreByTest[results[i].test];
      if (checkIgnored && results[i].element.matches(checkIgnored)) {
        splice = true;
      } else if (results[i].test === "READABILITY") {
        UI.readability = results[i];
        if (UI.visualizing) {
          const badge = Constants.Panel.readabilityInfo?.querySelector(".readability-score");
          if (badge) {
            const badgeClass = results[i].difficultyToken === "GOOD" ? "readability-score" : "readability-score ed11y-warning";
            badge.setAttribute("class", badgeClass);
          }
        }
        splice = true;
      } else if (results[i].type === "good") {
        splice = true;
      } else if (!results[i].element) {
        if (Elements.Found.Headings.length > 0) {
          if (splitConfiguration) {
            UI.splitConfiguration.devResults[i].element = Elements.Found.Everything[0];
            UI.splitConfiguration.devResults[i].outsideContentRoots = true;
          } else {
            State.results[i].element = Elements.Found.Everything[0];
          }
        }
      } else if (results[i].test === "TABLES_EMPTY_HEADING" && results[i].element.matches(":first-child")) {
        results[i].type = "warning";
      } else if (!splitConfiguration) {
        await checkDismissed(i, false);
      }
      if (splice) {
        if (splitConfiguration) {
          UI.splitConfiguration.devResults.splice(i, 1);
        } else {
          State.results.splice(i, 1);
        }
      }
    }
  }
  function computeReadability(textArray, lang2) {
    const readabilityArray = [];
    const punctuation = [".", "?", "!"];
    textArray.forEach((text) => {
      const lastCharacter = text[text.length - 1];
      const sentence = punctuation.includes(lastCharacter) ? text : `${text}.`;
      readabilityArray.push(sentence);
    });
    const pageText = readabilityArray.join(" ").replace(/[\u0000-\u001F\u007F-\u009F]/g, "");
    if (pageText.length === 0) return null;
    if (["en", "es", "fr", "de", "nl", "it", "pt"].includes(lang2)) {
      const numberOfSyllables = (el) => {
        let wordCheck = el;
        wordCheck = wordCheck.toLowerCase().replaceAll(".", "").replaceAll("\n", "");
        if (wordCheck.length <= 3) {
          return 1;
        }
        wordCheck = wordCheck.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "");
        wordCheck = wordCheck.replace(/^y/, "");
        const syllableString = wordCheck.match(/[aeiouy]{1,2}/g);
        let syllables = 0;
        if (syllableString) {
          syllables = syllableString.length;
        }
        return syllables;
      };
      const wordsRaw = pageText.replace(/[.!?-]+/g, " ").split(" ");
      let words = 0;
      for (let i = 0; i < wordsRaw.length; i++) {
        if (wordsRaw[i].trim() !== "") {
          words += 1;
        }
      }
      const sentenceRaw = pageText.split(/[.!?]+/);
      let sentences = 0;
      for (let i = 0; i < sentenceRaw.length; i++) {
        if (sentenceRaw[i] !== "") {
          sentences += 1;
        }
      }
      let totalSyllables = 0;
      let syllables1 = 0;
      let syllables2 = 0;
      for (let i = 0; i < wordsRaw.length; i++) {
        const word = wordsRaw[i];
        if (word.length > 0) {
          const syllableCount = numberOfSyllables(word);
          if (syllableCount === 1) {
            syllables1 += 1;
          } else if (syllableCount === 2) {
            syllables2 += 1;
          }
          totalSyllables += syllableCount;
        }
      }
      let flesch = false;
      if (lang2 === "en") {
        flesch = 206.835 - 1.015 * (words / sentences) - 84.6 * (totalSyllables / words);
      } else if (lang2 === "fr") {
        flesch = 207 - 1.015 * (words / sentences) - 73.6 * (totalSyllables / words);
      } else if (lang2 === "es") {
        flesch = 206.84 - 1.02 * (words / sentences) - 0.6 * (100 * (totalSyllables / words));
      } else if (lang2 === "de") {
        flesch = 180 - words / sentences - 58.5 * (totalSyllables / words);
      } else if (lang2 === "nl") {
        flesch = 206.84 - 0.77 * (100 * (totalSyllables / words)) - 0.93 * (words / sentences);
      } else if (lang2 === "it") {
        flesch = 217 - 1.3 * (words / sentences) - 0.6 * (100 * (totalSyllables / words));
      } else if (lang2 === "pt") {
        flesch = 248.835 - 1.015 * (words / sentences) - 84.6 * (totalSyllables / words);
      }
      if (flesch > 100) {
        flesch = 100;
      } else if (flesch < 0) {
        flesch = 0;
      }
      const fleschScore = Number(flesch.toFixed(1));
      const avgWordsPerSentence = Number((words / sentences).toFixed(1));
      const complexWords = Math.round(100 * ((words - (syllables1 + syllables2)) / words));
      let difficultyToken;
      if (fleschScore <= 30) {
        difficultyToken = "VERY_DIFFICULT";
      } else if (fleschScore <= 50) {
        difficultyToken = "DIFFICULT";
      } else if (fleschScore <= 60) {
        difficultyToken = "FAIRLY_DIFFICULT";
      } else {
        difficultyToken = "GOOD";
      }
      return {
        score: fleschScore,
        averageWordsPerSentence: avgWordsPerSentence,
        complexWords,
        difficultyToken,
        wordCount: words,
        charCount: pageText.length
      };
    }
    if (["sv", "fi", "da", "no", "nb", "nn"].includes(lang2)) {
      const lixWords = () => pageText.replace(/[-'.]/gi, "").split(/[^a-zA-ZöäåÖÄÅÆæØø0-9]/g).filter(Boolean);
      const splitSentences = () => {
        const splitter = /\?|!|\.|\n/g;
        return pageText.split(splitter).filter(Boolean);
      };
      const wordsArr = lixWords();
      const wordCount2 = wordsArr.length;
      const longWordsCount = wordsArr.filter((w) => w.length > 6).length;
      const sentenceCount = splitSentences().length || 1;
      const score = Math.round(wordCount2 / sentenceCount + longWordsCount * 100 / wordCount2);
      const avgWordsPerSentence = Number((wordCount2 / sentenceCount).toFixed(1));
      const complexWords = Math.round(100 * (longWordsCount / wordCount2));
      let difficultyToken;
      if (score <= 40) {
        difficultyToken = "GOOD";
      } else if (score <= 50) {
        difficultyToken = "FAIRLY_DIFFICULT";
      } else if (score <= 60) {
        difficultyToken = "DIFFICULT";
      } else {
        difficultyToken = "VERY_DIFFICULT";
      }
      return {
        score,
        averageWordsPerSentence: avgWordsPerSentence,
        complexWords,
        difficultyToken,
        wordCount: wordCount2,
        charCount: pageText.length
      };
    }
    return null;
  }
  function checkReadability() {
    const computed = computeReadability(Elements.Found.Readability, Constants.Readability.Lang);
    let result;
    if (computed) {
      result = {
        test: "READABILITY",
        difficultyLevel: Lang._(computed.difficultyToken),
        ...computed
      };
      State.results.push(result);
    }
    if (State.option.headless) return;
    if (computed && result.wordCount > 30) {
      const { score, difficultyLevel, averageWordsPerSentence, complexWords, wordCount: wordCount2 } = result;
      Constants.Panel.readabilityInfo.innerHTML = `${Math.ceil(score)} <span class="readability-score">${difficultyLevel}</span>`;
      const details = [
        [Lang._("AVG_SENTENCE"), Math.ceil(averageWordsPerSentence)],
        [Lang._("COMPLEX_WORDS"), `${complexWords}%`],
        [Lang._("TOTAL_WORDS"), wordCount2]
      ].map(([label, value]) => `<li><strong>${label}</strong> ${value}</li>`).join("");
      Constants.Panel.readabilityDetails.innerHTML = details;
    } else {
      Constants.Panel.readabilityInfo.innerHTML = `<br>${Lang._("READABILITY_NOT_ENOUGH")}`;
    }
  }
  const stripPrefix = (path, prefix) => {
    const clean = String(prefix ?? "").replace(/\/+$/, "");
    if (!clean || !path.startsWith(clean)) {
      return path;
    }
    const rest = path.slice(clean.length);
    if (rest === "") {
      return "/";
    }
    return rest.startsWith("/") ? rest : path;
  };
  const paramName = (pair) => {
    const name = pair.split("=", 1)[0];
    try {
      return decodeURIComponent(name);
    } catch {
      return name;
    }
  };
  const isWeb = (url2) => url2.protocol === "http:" || url2.protocol === "https:";
  const REDACTED_CREDENTIALS = "***";
  const hasCredentials = (url2) => url2.username !== "" || url2.password !== "";
  class UrlNormalizer {
    /**
     * @param {Object} [config]
     * @param {string[]} [config.internalHosts] Hosts (with any port) of this site.
     * @param {string[]} [config.prefixes] Path prefixes to strip, in order.
     * @param {?string[]} [config.preserve] Parameters that identify an internal
     *   link. Any other is dropped; null keeps every parameter.
     * @param {string[]} [config.strip] Parameters always dropped.
     * @param {string} [config.base] Resolves relative hrefs; without it they do
     *   not parse.
     */
    constructor({ internalHosts, prefixes, preserve, strip, base } = {}) {
      this.internalHosts = new Set(
        (Array.isArray(internalHosts) ? internalHosts : []).map((host) => String(host).toLowerCase())
      );
      this.prefixes = Array.isArray(prefixes) ? prefixes : [];
      this.preserve = Array.isArray(preserve) ? new Set(preserve) : null;
      this.strip = new Set(Array.isArray(strip) ? strip : []);
      this.base = base;
    }
    // The canonical form with its whole query. For rules that read parameters
    // the stored form drops, such as an ignored "?destination=" route.
    canonical(href) {
      return this.reduce(href, (url2) => url2.search);
    }
    // The form the checker stores: canonical, less the dropped parameters.
    identity(href) {
      return this.reduce(href, (url2) => this.filteredSearch(url2));
    }
    // The URL as written but without the dropped parameters, for reporting an
    // anchor to the server. Returns what it was given when there is nothing to
    // filter or the URL does not parse.
    stripParams(href) {
      const url2 = this.parse(href);
      if (!url2 || !this.isInternal(url2)) {
        return href;
      }
      url2.search = this.filteredSearch(url2);
      return url2.href;
    }
    // Whether a parsed URL is a web link to this site, without credentials.
    isInternal(url2) {
      return isWeb(url2) && !hasCredentials(url2) && this.internalHosts.has(url2.host.toLowerCase());
    }
    parse(href) {
      try {
        return new URL(String(href), this.base);
      } catch {
        return null;
      }
    }
    reduce(href, internalSearch) {
      const url2 = this.parse(href);
      if (!url2) {
        return null;
      }
      if (hasCredentials(url2)) {
        url2.username = REDACTED_CREDENTIALS;
        url2.password = "";
        url2.hash = "";
        return url2.href;
      }
      if (!isWeb(url2)) {
        url2.hash = "";
        return url2.href;
      }
      if (this.isInternal(url2)) {
        const path = this.prefixes.reduce(stripPrefix, url2.pathname);
        return `${path}${internalSearch(url2)}`;
      }
      return `${url2.origin}${url2.pathname}${url2.search}`;
    }
    // Names are compared decoded; pairs keep their encoding and order.
    filteredSearch(url2) {
      const kept = url2.search.slice(1).split("&").filter((pair) => {
        if (pair === "") {
          return false;
        }
        const name = paramName(pair);
        return !this.strip.has(name) && (this.preserve === null || this.preserve.has(name));
      });
      return kept.length ? `?${kept.join("&")}` : "";
    }
  }
  const LINK_STATUSES = {
    broken: { test: "HREF_BROKEN", type: "link", label: "linkStatusBroken" },
    unpublished: { test: "HREF_UNPUBLISHED", type: "link", label: "linkStatusUnpublished" },
    markedBroken: { test: "HREF_MARKED_BROKEN", type: "link", label: "linkStatusMarkedBroken" },
    access: { test: "HREF_ACCESS", type: "linkManual", label: "linkStatusAccess" },
    unverifiable: { test: "HREF_UNVERIFIABLE", type: "linkManual", label: "linkStatusUnverifiable" },
    redirect: { test: "HREF_REDIRECT", type: "linkManual", label: "linkStatusRedirect" },
    serverError: { test: "HREF_SERVER_ERROR", type: "linkManual", label: "linkStatusServerError" }
  };
  const EMBED_TESTS = {
    broken: "SRC_BROKEN",
    unpublished: "SRC_UNPUBLISHED",
    markedBroken: "SRC_MARKED_BROKEN",
    access: "SRC_ACCESS",
    unverifiable: "SRC_UNVERIFIABLE",
    redirect: "SRC_REDIRECT",
    serverError: "SRC_SERVER_ERROR"
  };
  const EMBED_SOURCES = "iframe[src], embed[src], video[src], audio[src], source[src], track[src]";
  const LINK_REASONS = {
    broken: {
      invalid_host: { test: "HREF_BAD_HOST", label: "linkReasonBadHost" },
      malformed_url: { test: "HREF_MALFORMED", label: "linkReasonMalformed" },
      scheme_typo: { test: "HREF_SCHEME_TYPO", label: "linkReasonSchemeTypo" },
      missing_scheme: { test: "HREF_MISSING_HTTPS", label: "linkReasonMissingHttps" },
      missing_mailto: { test: "HREF_MISSING_MAILTO", label: "linkReasonMissingMailto" },
      invalid_email: { test: "HREF_EMAIL_INVALID", label: "linkReasonEmailInvalid" },
      invalid_phone: { test: "HREF_PHONE_INVALID", label: "linkReasonPhoneInvalid" },
      local_file: { test: "HREF_LOCAL_FILE", label: "linkReasonLocalFile" }
    },
    unverifiable: {
      private: { test: "HREF_PRIVATE", label: "linkReasonPrivate" },
      private_address: { test: "HREF_PRIVATE", label: "linkReasonPrivate" },
      userinfo: { test: "HREF_USERINFO", label: "linkReasonUserinfo" },
      ftp_link: { test: "HREF_FTP", label: "linkReasonFtp" },
      app_scheme: { test: "HREF_APP_LINK", label: "linkReasonAppLink" }
    },
    redirect: {
      redirect_scheme: { test: "HREF_REDIRECT_APP", label: "linkReasonRedirectApp" }
    }
  };
  const describeEntry = (entry) => {
    const status = LINK_STATUSES[entry.status];
    const reason = typeof entry.reason === "string" && Object.hasOwn(LINK_REASONS[entry.status] ?? {}, entry.reason) ? LINK_REASONS[entry.status][entry.reason] : null;
    return { ...status, ...reason };
  };
  const DISMISSED_LABELS = { ok: "linkDismissedOk", hide: "linkDismissedHide" };
  const UNFLAGGED = "unflagged";
  const isKnownLinkStatus = (status) => typeof status === "string" && Object.hasOwn(LINK_STATUSES, status);
  const isKnownCheckerStatus = (status) => status === UNFLAGGED || isKnownLinkStatus(status) && status !== "markedBroken";
  const isKnownDismissal = (dismissed) => typeof dismissed === "string" && Object.hasOwn(DISMISSED_LABELS, dismissed);
  const MANUAL_LINK_STATUSES = Object.keys(LINK_STATUSES).filter(
    (status) => LINK_STATUSES[status].type === "linkManual"
  );
  const showsLinkCheck = (status) => Array.isArray(State.option.brokenLinksShowChecks) && State.option.brokenLinksShowChecks.includes(status);
  const linkMarksAllowed = () => typeof State.option.allowLinkMarks === "boolean" ? State.option.allowLinkMarks : !!State.option.allowOK;
  const linkStatusLabel = (entry) => {
    if (isKnownDismissal(entry.dismissed)) {
      return Lang._(DISMISSED_LABELS[entry.dismissed]);
    }
    return isKnownLinkStatus(entry.status) ? Lang._(describeEntry(entry).label) : entry.status;
  };
  const displayHref = (href) => String(href).replace(/^https?:\/\//i, "");
  const matchNormalizer = () => new UrlNormalizer({
    internalHosts: [
      window.location.host,
      ...Array.isArray(State.option.brokenLinksInternalHosts) ? State.option.brokenLinksInternalHosts : []
    ],
    prefixes: State.option.brokenLinksPathPrefixes,
    preserve: State.option.brokenLinksPreserveParams,
    strip: State.option.brokenLinksStripParams,
    base: document.baseURI
  });
  function prepareBrokenLinks() {
    if (!Array.isArray(State.option.brokenLinks)) {
      if (State.option.brokenLinks) {
        console.warn("Editoria11y: brokenLinks must be an array of { href, status } objects.");
      }
      State.option.brokenLinks = [];
      return;
    }
    State.option.brokenLinks = State.option.brokenLinks.filter((entry) => {
      const valid = entry && typeof entry.href === "string" && entry.href && isKnownLinkStatus(entry.status);
      if (!valid) {
        console.warn(
          "Editoria11y: skipped a brokenLinks entry without a valid href and status.",
          entry
        );
        return false;
      }
      if (entry.dismissed && !isKnownDismissal(entry.dismissed)) {
        console.warn(`Editoria11y: ignored an unknown brokenLinks dismissal "${entry.dismissed}".`);
        delete entry.dismissed;
      }
      if (Object.hasOwn(entry, "checkerStatus")) {
        if (entry.status !== "markedBroken") {
          delete entry.checkerStatus;
        } else if (!isKnownCheckerStatus(entry.checkerStatus)) {
          console.warn(
            `Editoria11y: ignored an unknown brokenLinks checkerStatus "${entry.checkerStatus}".`
          );
          delete entry.checkerStatus;
        }
      }
      return true;
    });
    const preserve = State.option.brokenLinksPreserveParams;
    if (preserve !== null && preserve !== void 0 && !Array.isArray(preserve)) {
      console.warn("Editoria11y: brokenLinksPreserveParams must be an array of names or null.");
      State.option.brokenLinksPreserveParams = null;
    }
    const strip = State.option.brokenLinksStripParams;
    if (strip !== void 0 && !Array.isArray(strip)) {
      console.warn("Editoria11y: brokenLinksStripParams must be an array of names.");
      State.option.brokenLinksStripParams = [];
    }
    if (State.option.brokenLinksRoots && typeof State.option.brokenLinksRoots !== "string") {
      console.warn("Editoria11y: brokenLinksRoots must be a CSS selector string.");
      State.option.brokenLinksRoots = false;
    }
    if (typeof State.option.brokenLinksEmbeds !== "boolean") {
      if (State.option.brokenLinksEmbeds !== void 0) {
        console.warn("Editoria11y: brokenLinksEmbeds must be true or false.");
      }
      State.option.brokenLinksEmbeds = false;
    }
    if (!Array.isArray(State.option.brokenLinksShowChecks)) {
      console.warn("Editoria11y: brokenLinksShowChecks must be an array of statuses.");
      State.option.brokenLinksShowChecks = [...MANUAL_LINK_STATUSES];
    }
    State.option.brokenLinksShowChecks.forEach((status) => {
      if (!MANUAL_LINK_STATUSES.includes(status)) {
        console.warn(
          `Editoria11y: brokenLinksShowChecks lists "${status}", which is not a manual check.`
        );
      }
    });
  }
  const indexEntries = (normalizer) => {
    const byHref = /* @__PURE__ */ new Map();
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
  const buildContent = (entry, test) => {
    const content = Lang.sprintf(test, entry.redirectsTo ?? null);
    const target = document.createElement("p");
    const linkWrap = document.createElement("i");
    const link = document.createElement("a");
    link.classList.add("ed11y-link-target");
    link.href = entry.href;
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
    const prefix = document.createElement("strong");
    link.textContent = displayHref(entry.href);
    prefix.textContent = entry.redirectsTo ? Lang._("linkRedirectOriginal") : Lang._("linksCheckThis");
    prefix.textContent += " ";
    target.append(prefix);
    linkWrap.append(link);
    target.append(linkWrap);
    content.append(target);
    return content;
  };
  const linkAnchors = () => {
    const roots = State.option.brokenLinksRoots;
    if (typeof roots !== "string" || !roots.trim()) {
      return Elements.Found.Links;
    }
    try {
      return find("a[href]", roots, Constants.Exclusions.Sa11yElements);
    } catch (error) {
      console.warn(`Editoria11y: could not search brokenLinksRoots "${roots}".`, error);
      return Elements.Found.Links;
    }
  };
  const embedSources = () => {
    if (State.option.brokenLinksEmbeds !== true) {
      return [];
    }
    const roots = State.option.brokenLinksRoots;
    const where = typeof roots === "string" && roots.trim() ? roots : "root";
    try {
      return find(EMBED_SOURCES, where, Constants.Exclusions.Sa11yElements);
    } catch (error) {
      console.warn(`Editoria11y: could not search brokenLinksRoots "${roots}".`, error);
      return find(EMBED_SOURCES, "root", Constants.Exclusions.Sa11yElements);
    }
  };
  const embedTarget = (source) => source.matches("source, track") ? source.closest("video, audio") : source;
  const paintEntry = (element, entry, embed) => {
    const status = describeEntry(entry);
    const test = embed ? EMBED_TESTS[entry.status] : status.test;
    const hash = entry.hash ?? entry.href;
    const data = { hash, href: entry.href, status: entry.status, redirectsTo: entry.redirectsTo };
    if (embed) {
      data.kind = "embed";
    }
    const result = {
      test,
      element,
      type: status.type,
      content: buildContent(entry, test),
      dismiss: prepareDismissal(`link${hash}`),
      data,
      brokenLink: entry
    };
    if (entry.dismissed) {
      result.dismissalStatus = entry.dismissed;
    }
    if (status.type === "linkManual" && !showsLinkCheck(entry.status)) {
      result.visualizerOnly = true;
    }
    State.results.push(result);
  };
  function checkBrokenLinks() {
    if (!State.option.brokenLinks?.length) {
      return;
    }
    const normalizer = matchNormalizer();
    const byHref = indexEntries(normalizer);
    const entryFor = (resolved, written) => {
      const entry = byHref.get(normalizer.identity(resolved)) ?? byHref.get(written);
      return entry && entry.status !== UNFLAGGED ? entry : null;
    };
    for (const anchor of linkAnchors()) {
      if (!anchor.matches("a[href]")) {
        continue;
      }
      const entry = entryFor(anchor.href, anchor.getAttribute("href"));
      if (entry) {
        paintEntry(anchor, entry, false);
      }
    }
    for (const source of embedSources()) {
      const element = embedTarget(source);
      const entry = element && entryFor(source.src, source.getAttribute("src"));
      if (entry) {
        paintEntry(element, entry, true);
      }
    }
  }
  const liftBrokenMark = (entry) => {
    if (entry.status !== "markedBroken" || !isKnownCheckerStatus(entry.checkerStatus)) {
      return;
    }
    entry.status = entry.checkerStatus;
    delete entry.checkerStatus;
  };
  function applyLinkVerdict(result, action) {
    const entry = result?.brokenLink;
    if (!entry) {
      return false;
    }
    switch (action) {
      case "broken":
        if (entry.status !== "markedBroken") {
          entry.checkerStatus = entry.status;
          entry.status = "markedBroken";
        }
        delete entry.dismissed;
        return true;
      case "ok":
        liftBrokenMark(entry);
        entry.dismissed = "ok";
        return true;
      case "hide":
        entry.dismissed = "hide";
        return true;
      case "reset":
        delete entry.dismissed;
        if (linkMarksAllowed()) {
          liftBrokenMark(entry);
        }
        return true;
      default:
        return false;
    }
  }
  const linkTypeClasses = Object.values(linkTypes).map((type) => type.className);
  const iconClasses = ["ed11y-link", "ed11y-seo", ...linkTypeClasses];
  const decorateToggle = (toggle, result, dismissed) => {
    const hadIcon = toggle.classList.contains("ed11y-link") || toggle.classList.contains("ed11y-seo");
    toggle.classList.remove(...iconClasses);
    toggle.classList.toggle("dismissable", isWarningStyled(result) && !dismissed);
    toggle.classList.toggle(
      "question",
      isWarningStyled(result) && !dismissed && isQuestion(Lang.testNames[result.test])
    );
    const severityLabel = () => result.type !== "error" ? Lang._("WARNING") : Lang._("ERROR");
    if (isLinkResult(result)) {
      const linkType = linkTypes[result.type];
      toggle.classList.add("ed11y-link", linkType.className);
      toggle.setAttribute("aria-label", Lang._(linkType.badge));
      toggle.innerHTML = dismissed ? sprite.linkHidden : sprite.linkBroken;
    } else if (!dismissed && isSeoResult(result)) {
      toggle.classList.add("ed11y-seo");
      toggle.setAttribute("aria-label", severityLabel());
      toggle.innerHTML = sprite.seo;
    } else if (hadIcon) {
      toggle.setAttribute("aria-label", severityLabel());
      toggle.innerHTML = dismissed ? sprite.dismiss : "";
    }
  };
  const showAltPanel = () => {
    const altList = UI.panel !== false && UI.panel.querySelector("#ed11y-alt-list");
    if (!altList) {
      return;
    }
    UI.imageAlts = [];
    Elements.Found.Images.forEach((img) => {
      const match = State.results.find((i) => i.element === img);
      if (match) {
        UI.imageAlts.push({
          element: img,
          type: match.type,
          dismiss: match.dismiss,
          developer: match.developer,
          test: match.test
        });
      } else {
        UI.imageAlts.push({
          element: img,
          type: "pass"
        });
      }
    });
    if (UI.imageAlts.length > 0) {
      altList.innerHTML = "";
      const oldMarks = getElements("ed11y-element-alt", "root", []);
      oldMarks?.forEach((mark) => {
        mark.remove();
      });
      for (let i = 0; i < UI.imageAlts.length; i++) {
        const image = UI.imageAlts[i];
        const altText = computeAriaLabel(image.element) === "noAria" ? image.element.getAttribute("alt") : computeAriaLabel(image.element);
        UI.imageAlts[i].altText = altText;
        if (UI.inlineAlerts) {
          const mark = document.createElement("ed11y-element-alt");
          mark.classList.add("ed11y-element");
          mark.dataset.ed11yImg = i.toString();
          mark.setAttribute("id", `ed11y-alt-${i}`);
          mark.setAttribute("tabindex", "-1");
          mark.title = Lang.testNames[image.test];
          UI.imageAlts[i].mark = mark;
          image.element.insertAdjacentElement("beforebegin", mark);
        }
        const userText = document.createElement("span");
        if (altText === "") {
          const decorative = document.createElement("span");
          decorative.classList.add("ed11y-decorative");
          decorative.textContent = Lang._("DECORATIVE");
          userText.append(decorative);
        } else if (altText === null) {
          const decorative = document.createElement("span");
          decorative.classList.add("ed11y-decorative");
          decorative.textContent = Lang.testNames[image.test];
          userText.append(decorative);
        } else {
          userText.textContent = altText;
        }
        const li = document.createElement("li");
        li.classList.add(`ed11y-${image.type}`);
        const img = document.createElement("img");
        img.setAttribute("src", getBestImageSource(image.element));
        img.setAttribute("alt", "");
        if (UI.inlineAlerts) {
          const a = document.createElement("a");
          a.href = `#ed11y-alt-${i}`;
          a.classList.add("alt-parent");
          a.title = Lang.testNames[image.test];
          li.append(a);
          a.append(img);
          a.append(userText);
        } else {
          li.classList.add("alt-parent");
          li.append(img);
          li.append(userText);
        }
        altList.append(li);
      }
      if (UI.inlineAlerts) {
        alignAlts();
      } else {
        UI.imageAlts.length = 0;
      }
    } else {
      const noImages = document.createElement("p");
      const noItalic = document.createElement("em");
      noItalic.textContent = Lang._("NO_IMAGES");
      noImages.appendChild(noItalic);
      altList.innerHTML = "";
      altList.appendChild(noImages);
    }
  };
  const showLinksPanel = () => {
    const linkList = UI.panel !== false && UI.panel.querySelector("#ed11y-link-list");
    if (!linkList) {
      return;
    }
    linkList.innerHTML = "";
    const links = State.results.filter((result) => isLinkResult(result) && result.brokenLink);
    links.reverse();
    if (links.length === 0) {
      const none = document.createElement("p");
      const em = document.createElement("em");
      em.textContent = Lang._("PANEL_NO_LINKS");
      none.append(em);
      linkList.append(none);
      return;
    }
    links.forEach((result) => {
      const entry = result.brokenLink;
      const dismissed = !!result.dismissalStatus;
      const li = document.createElement("li");
      li.classList.add("ed11y-link-row");
      if (!dismissed) {
        li.classList.add(isWarningStyled(result) ? "ed11y-warning" : "ed11y-error");
      }
      const markWrapper = document.createElement("span");
      markWrapper.classList.add("ed11y-result-wrapper", "ed11y-link-row-mark");
      const button = document.createElement("button");
      button.setAttribute("type", "button");
      button.classList.add("toggle");
      if (dismissed) {
        button.classList.add("dismissed");
      }
      decorateToggle(button, result, dismissed);
      button.setAttribute("title", Lang._("linkJumpTitle"));
      button.setAttribute(
        "aria-label",
        `${Lang._("linkJumpTitle")}: ${linkStatusLabel(entry)}, ${displayHref(entry.href)}`
      );
      const index = State.results.indexOf(result);
      if (index > -1) {
        button.dataset.ed11yResult = `${index}`;
      }
      button.addEventListener("click", (event) => {
        event.preventDefault();
        const mark = result.toggle;
        if (!mark?.isConnected || mark.dataset.ed11yJumpPosition === void 0) {
          return;
        }
        UI.openJumpPosition = Number.parseInt(mark.dataset.ed11yJumpPosition, 10) - 1;
        jumpTo();
      });
      markWrapper.append(button);
      const status = document.createElement("span");
      status.classList.add("ed11y-link-status");
      status.textContent = linkStatusLabel(entry);
      const link = document.createElement("a");
      link.href = entry.href;
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
      link.textContent = displayHref(entry.href);
      li.append(markWrapper, status, link);
      linkList.append(li);
    });
  };
  function visualize() {
    if (!UI.panel) {
      return;
    }
    if (UI.inlineAlerts) {
      const reset2 = getElements(
        "ed11y-element-heading-label, ed11y-element-alt, ed11y-element-highlight",
        "document",
        []
      );
      reset2?.forEach((el) => {
        el.remove();
      });
      UI.altMarks.clear();
    }
    if (UI.visualizing) {
      UI.visualizing = false;
      UI.panel.querySelector("#ed11y-visualize .ed11y-sr-only").textContent = Lang._("PANEL_HEADING");
      UI.panel.querySelector("#ed11y-visualize").setAttribute("data-ed11y-pressed", "false");
      UI.panel.querySelector("#ed11y-visualizers").setAttribute("hidden", "true");
      return;
    }
    UI.visualizing = true;
    UI.panel.querySelector("#ed11y-visualize .ed11y-sr-only").textContent = Lang._("buttonToolsActive");
    UI.panel.querySelector("#ed11y-visualize").setAttribute("data-ed11y-pressed", "true");
    UI.panel.querySelector("#ed11y-visualizers").removeAttribute("hidden");
    showAltPanel();
    showHeadingsPanel();
    showLinksPanel();
    if (State.option.readabilityPlugin) {
      showReadability();
    }
  }
  const showReadability = () => {
    checkReadability();
    for (let i = State.results.length - 1; i >= 0; i--) {
      if (!State.results[i].element) {
        State.results.splice(i, 1);
      }
    }
  };
  function showHeadingsPanel() {
    const panelOutline = UI.panel !== false && UI.panel.querySelector("#ed11y-outline");
    if (!panelOutline) {
      return;
    }
    const oldHeadingMarks = getElements("ed11y-element-heading-label", "root", []);
    oldHeadingMarks?.forEach((mark) => {
      mark.remove();
    });
    if (State.headingOutline.length) {
      panelOutline.innerHTML = "";
      State.headingOutline.forEach((result, i) => {
        if (UI.inlineAlerts) {
          const mark = document.createElement("ed11y-element-heading-label");
          mark.classList.add("ed11y-element", "ed11y-element-heading");
          mark.dataset.ed11yHeadingOutline = i.toString();
          mark.setAttribute("id", `ed11y-heading-${i}`);
          mark.setAttribute("tabindex", "-1");
          result.element.insertAdjacentElement("afterbegin", mark);
          UI.attachCSS(mark.shadowRoot);
        }
        const leftPad = 7 * result.headingLevel - 7;
        const li = document.createElement("li");
        li.classList.add(`level${result.headingLevel}`);
        li.style.setProperty("margin-inline-start", `${leftPad}px`);
        const levelPrefix = document.createElement("strong");
        levelPrefix.textContent = `H${result.headingLevel}: `;
        const userText = document.createElement("span");
        userText.textContent = result.text;
        const link = document.createElement("a");
        if (UI.inlineAlerts) {
          link.setAttribute("href", `#ed11y-heading-${i}`);
          li.append(link);
          link.append(levelPrefix);
          link.append(userText);
        } else {
          li.append(levelPrefix);
          li.append(userText);
        }
        if (result.type) {
          li.classList.add(`ed11y-${result.type}`);
        }
        panelOutline.append(li);
      });
    } else {
      panelOutline.innerHTML = `<p><em>${Lang._("PANEL_NO_HEADINGS")}</em></p>`;
    }
  }
  function drawResult(result, index) {
    const adopted = result.markEntry;
    if (adopted?.button?.isConnected) {
      const mark2 = adopted.button;
      mark2.setAttribute("id", `ed11y-result-${index}`);
      mark2.setAttribute("data-ed11y-result", index);
      mark2.resultID = `${index}`;
      mark2.result = result;
      mark2.toggle.setAttribute("data-ed11y-result", `${index}`);
      const nextDismissable = result.type !== "error";
      const nextDismissed = !!result.dismissalStatus;
      if (mark2.dismissable !== nextDismissable || mark2.dismissed !== nextDismissed) {
        mark2.dismissable = nextDismissable;
        mark2.dismissed = nextDismissed;
        mark2.toggle.classList.toggle("dismissed", nextDismissed);
        mark2.toggle.innerHTML = nextDismissed ? sprite.dismiss : "";
      }
      decorateToggle(mark2.toggle, result, nextDismissed);
      if (mark2.tip) {
        mark2.tip.remove();
        mark2.tip = null;
      }
      mark2.tipNeedsBuild = true;
      if (UI.inlineAlerts && result.element) {
        result.element.insertAdjacentElement(result.position, mark2);
      }
      adopted.result = result;
      adopted.generation = UI.runGen;
      UI.jumpList.unshift(mark2);
      result.toggle = mark2;
      return;
    }
    const mark = document.createElement("ed11y-element-result");
    if (UI.bodyStyle !== true) {
      mark.classList.add("ed11y-preload");
    }
    mark.classList.add("ed11y-element");
    mark.setAttribute("id", `ed11y-result-${index}`);
    mark.setAttribute("data-ed11y-result", index);
    mark.setAttribute("data-ed11y-open", "false");
    if (!UI.inlineAlerts) {
      mark.classList.add("ed11y-editable-result");
      alertContainer().insertAdjacentElement("beforeend", mark);
    } else {
      result.element.insertAdjacentElement(result.position, mark);
    }
    const shadow = mark.attachShadow({ mode: "open" });
    mark.resultID = mark.dataset.ed11yResult;
    mark.result = State.results[mark.resultID];
    mark.wrapper = document.createElement("div");
    mark.dismissable = mark.result.type !== "error";
    mark.dismissed = !!mark.result.dismissalStatus;
    mark.wrapper.classList.add("ed11y-wrapper", "ed11y-result-wrapper");
    mark.wrapper.style.setProperty("opacity", "0");
    mark.wrapper.classList.add("ed11y-result");
    mark.toggle = document.createElement("button");
    mark.toggle.setAttribute("class", "toggle");
    const label = mark.dismissable ? Lang._("WARNING") : Lang._("ERROR");
    mark.toggle.setAttribute("aria-label", label);
    mark.toggle.setAttribute("aria-haspopup", "dialog");
    mark.toggle.setAttribute("data-ed11y-result", mark.dataset.ed11yResult);
    mark.toggle.setAttribute("data-ed11y-ready", "false");
    mark.toggle.setAttribute("data-ed11y-race", "false");
    if (!UI.inlineAlerts) {
      mark.toggle.style.setProperty("font-size", "16px");
    }
    if (mark.dismissed) {
      mark.toggle.innerHTML = sprite.dismiss;
      mark.toggle.classList.add("dismissed");
    }
    decorateToggle(mark.toggle, mark.result, mark.dismissed);
    mark.wrapper.appendChild(mark.toggle);
    mark.toggle.addEventListener("click", mark.toggleClick);
    mark.toggle.addEventListener("focus", mark.handleFocus);
    mark.toggle.addEventListener("mouseover", mark.handleHover);
    mark.tipNeedsBuild = true;
    UI.attachCSS(shadow);
    shadow.appendChild(mark.wrapper);
    UI.jumpList.unshift(mark);
    State.results[index].toggle = mark;
    if (result.element) {
      const entry = {
        result,
        button: mark,
        tip: null,
        highlight: null,
        generation: UI.runGen,
        element: result.element,
        test: result.test
      };
      let byTest = UI.marks.get(result.element);
      if (!byTest) {
        byTest = /* @__PURE__ */ new Map();
        UI.marks.set(result.element, byTest);
      }
      byTest.set(result.test, entry);
      UI.markRegistry.add(entry);
      result.markEntry = entry;
    }
  }
  const TEXT_BLOCKS = /* @__PURE__ */ new Set(["P", "LI", "BLOCKQUOTE", "DD", "DT", "FIGCAPTION", "TD", "TH"]);
  const NESTED_TEXT_BLOCKS = "p, li, blockquote, dd, dt, figcaption, td, th";
  const HEADING_TAG = /^H[1-6]$/;
  const SUBHEADING_MAX_WORDS = 300;
  function wordCount(text) {
    return String(text ?? "").trim().split(/\s+/u).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
  }
  const isHeading = ($el) => HEADING_TAG.test($el.tagName) || $el.getAttribute("role") === "heading" && $el.hasAttribute("aria-level");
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
      const words = wordCount(getText($el));
      if (!words) return;
      if (!section) {
        section = { element: $el, words: 0 };
        sections.push(section);
      }
      section.words += words;
    });
    sections.filter((part) => part.words > maxWords).forEach((part) => {
      pushResult$1({
        test: "QA_NO_SUBHEADINGS",
        element: part.element,
        type: "warning",
        args: [part.words, maxWords],
        dismiss: getText(part.element).slice(0, 100)
      });
    });
  }
  let unaliasedSource = null;
  let unaliasedPatterns = [];
  function compilePatterns(patterns) {
    const list = Array.isArray(patterns) ? patterns : [patterns];
    return list.filter((pattern) => typeof pattern === "string" && pattern !== "").flatMap((pattern) => {
      try {
        return [new RegExp(pattern, "i")];
      } catch (error) {
        console.warn(`Editoria11y: HREF_UNALIASED pattern ${pattern} is invalid`, error);
        return [];
      }
    });
  }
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
      const href = $el.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      let url2;
      try {
        url2 = new URL(href, document.baseURI);
      } catch {
        return;
      }
      if (!/^https?:$/.test(url2.protocol) || url2.host !== host) return;
      const path = url2.pathname + url2.search;
      if (unaliasedPatterns.some((pattern) => pattern.test(path))) {
        pushResult$1({
          test: "HREF_UNALIASED",
          element: $el,
          type: "warning",
          args: [href],
          inline: true,
          dismiss: href
        });
      }
    });
  }
  function prepareCustomRuleset() {
    State.option.customRules?.forEach((cr) => {
      Lang.testNames[cr.testKey] = cr.testName;
      Lang.langStrings[cr.testKey] = `<div class="title" tabindex="-1">${sanitizeHTML(cr.testName)}</div>${sanitizeHTML(cr.tipContent)}`;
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
      case "text":
        dismissKey = text || getText(el);
        break;
      case "attributes": {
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
    State.results.push({
      test: cr.testKey,
      element: el,
      type: cr.type || "error",
      content: Lang.sprintf(cr.testKey),
      // inline: true, // Ed11y computes this.
      // position: 'beforebegin', // Ed11y computes this.
      dismiss: prepareDismissal(dismissKey)
      // dismissAll: cr.dismissAll || false, // Ed11y computes this.
      // developer: cr.developer || true, // Ed11y computes this.
    });
  };
  function checkCustomRuleset() {
    State.option.customRules?.forEach((cr) => {
      cr.elementSet?.forEach((found) => {
        let elements2 = Elements.Found[found];
        if (!elements2.length) return;
        if (cr.filterSelector) {
          elements2 = elements2.filter((el) => el.matches(cr.filterSelector));
        }
        if (elements2.length && (cr.includeText.length || cr.excludeText.length)) {
          elements2.forEach((el) => {
            let text = getText(el);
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
        } else if (elements2.length > 0) {
          elements2.forEach((el) => {
            pushCustomRule(cr, el);
          });
        }
      });
    });
    if (State.option.checks.EMBED_CUSTOM) {
      const matchedEmbeds = getElements(State.option.checks.EMBED_CUSTOM.sources, "root");
      matchedEmbeds.forEach(($el) => {
        State.results.push({
          test: "EMBED_GENERAL",
          element: $el,
          type: "warning",
          inline: false,
          dismiss: prepareDismissal($el.tagName + $el.getAttribute("src")),
          content: Lang.sprintf(State.option.checks.EMBED_GENERAL.content || "EMBED_GENERAL"),
          dismissAll: State.option.checks.EMBED_GENERAL.dismissAll ? "EMBED_GENERAL" : false,
          developer: State.option.checks.EMBED_GENERAL.developer || false
        });
      });
    }
    checkNoSubheadings();
    checkUnaliasedLinks();
  }
  const RELATED_RING = "ed11y-ring-related";
  const RELATED_OUTLINE = "3px dashed var(--ed11y-primary, #276499)";
  const MAX_TEXT = 100;
  let group = null;
  const relatedElements = (result) => {
    const elements2 = Array.isArray(result?.relatedElements) ? result.relatedElements.filter((el) => el?.isConnected) : [];
    return elements2.length > 1 ? elements2 : [];
  };
  const startIndex = (result, elements2) => Math.max(0, elements2.indexOf(result.flaggedElement ?? result.element));
  const linkUrl = (el) => el.matches("a[href]") && typeof el.href === "string" ? el.href : "";
  const displayUrl = (url2) => url2.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
  const displayText = (el) => truncateString(removeWhitespace(computeAccessibleName(el)), MAX_TEXT) || `<${el.localName}>`;
  const rowElements = /* @__PURE__ */ new WeakMap();
  const buildRow = (text, elements2, url2 = "") => {
    const row = document.createElement("li");
    const label = document.createElement(/^https?:/i.test(url2) ? "a" : "span");
    label.classList.add("ed11y-related-label");
    label.textContent = text;
    if (label.matches("a")) {
      label.href = url2;
      label.setAttribute("target", "_blank");
      label.setAttribute("rel", "noopener noreferrer");
    }
    row.append(label);
    rowElements.set(row, new Set(elements2));
    return row;
  };
  const urlRows = (elements2) => {
    const groups = /* @__PURE__ */ new Map();
    elements2.forEach((el) => {
      const text = displayUrl(linkUrl(el));
      groups.set(text, [...groups.get(text) ?? [], el]);
    });
    return [...groups].map(([text, group2]) => buildRow(text, group2, linkUrl(group2[0])));
  };
  const textRows = (elements2) => elements2.map((el) => buildRow(displayText(el), [el]));
  const buildList = (result, elements2) => {
    let rows = [];
    if (result.relatedList === "text") rows = textRows(elements2);
    else if (elements2.every(linkUrl)) rows = urlRows(elements2);
    if (!rows.length) return null;
    const list = document.createElement("ul");
    list.classList.add("ed11y-related-list");
    list.append(...rows);
    return list;
  };
  const describe = (section, elements2, index, start) => {
    const position = (index - start + elements2.length) % elements2.length + 1;
    section.querySelector(".ed11y-related-count").textContent = `${position} / ${elements2.length}`;
    let currentText = "";
    section.querySelectorAll(".ed11y-related-list li").forEach((row) => {
      if (rowElements.get(row)?.has(elements2[index])) {
        currentText = row.textContent;
        row.setAttribute("aria-current", "true");
        const list = row.parentElement;
        if (list.clientHeight) {
          list.scrollTop = row.offsetTop - list.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
        }
      } else {
        row.removeAttribute("aria-current");
      }
    });
    section.querySelector(".ed11y-related-status").textContent = currentText;
  };
  function drawRelated(result, content) {
    const elements2 = relatedElements(result);
    if (!elements2.length) return;
    let section = content.querySelector(".ed11y-related");
    if (!section) {
      section = document.createElement("div");
      section.classList.add("ed11y-related");
      content.append(section);
    }
    const start = startIndex(result, elements2);
    const list = buildList(result, [...elements2.slice(start), ...elements2.slice(0, start)]);
    if (list) section.append(list);
    const step = document.createElement("p");
    step.classList.add("ed11y-related-step");
    const button = document.createElement("button");
    button.type = "button";
    button.classList.add("ed11y-tip-button", "ed11y-related-next");
    button.textContent = Lang._("relatedNext");
    button.addEventListener("click", highlightNext);
    const status = document.createElement("span");
    status.setAttribute("role", "status");
    status.innerHTML = '<span class="ed11y-related-count"></span> <span class="ed11y-related-status visually-hidden"></span>';
    step.append(button, status);
    section.append(step);
    describe(section, elements2, start, start);
  }
  const ringFor = (result) => isWarningStyled(result) ? "ed11y-ring-yellow" : "ed11y-ring-red";
  const paint = () => {
    const { result, elements: elements2, current, marks } = group;
    if (UI.inlineAlerts) {
      const ring = ringFor(result);
      resetClass(["ed11y-hidden-highlight"]);
      result.element.classList.remove(ring);
      elements2.forEach((el) => {
        el.classList.toggle(ring, el === current);
        el.classList.toggle(RELATED_RING, el !== current);
      });
      return;
    }
    elements2.forEach((el) => {
      if (!marks.has(el)) {
        const mark = createHighlight();
        mark.classList.add("ed11y-related-mark");
        mark.style.setProperty("outline", RELATED_OUTLINE);
        marks.set(el, mark);
      }
      marks.get(el).style.setProperty("opacity", el === current ? "0" : "1");
    });
    if (result.markEntry) result.markEntry.highlightTarget = current;
    alignRelated();
  };
  function showRelated(result, tip) {
    hideRelated();
    const elements2 = relatedElements(result);
    if (!elements2.length) return;
    const current = elements2[startIndex(result, elements2)];
    group = { result, tip, elements: elements2, current, anchor: null, marks: /* @__PURE__ */ new Map() };
    paint();
  }
  function hideRelated() {
    if (!group) return;
    group.marks.forEach((mark) => {
      mark.remove();
    });
    resetClass([RELATED_RING, ringFor(group.result)]);
    const section = group.tip.shadowRoot?.querySelector(".ed11y-related");
    if (section) {
      const start = startIndex(group.result, group.elements);
      describe(section, group.elements, start, start);
    }
    group = null;
  }
  function alignRelated() {
    group?.marks.forEach((mark, el) => {
      positionHighlight(mark, el);
    });
  }
  const relatedAnchor = (tip) => group?.tip === tip ? group.anchor : null;
  const scrollWithRoom = (el, tip, center) => {
    el.scrollIntoView({ block: center ? "center" : "start", behavior: "instant" });
    if (group.result.fixedRoot) return;
    const tipHeight = tip.shadowRoot.querySelector(".tip").offsetHeight;
    const { top, height } = el.getBoundingClientRect();
    const highest = Math.max(20, window.innerHeight - tipHeight - Math.min(height, 38) - 30);
    if (top > highest) window.scrollBy({ top: top - highest, behavior: "instant" });
  };
  function highlightNext() {
    if (!group) return;
    const { result, tip, elements: elements2 } = group;
    const from = elements2.indexOf(group.current);
    let index = from;
    do {
      index = (index + 1) % elements2.length;
    } while (!elements2[index].isConnected && index !== from);
    const el = elements2[index];
    group.current = el;
    paint();
    const start = startIndex(result, elements2);
    describe(tip.shadowRoot.querySelector(".ed11y-related"), elements2, index, start);
    for (let details = el.closest("details:not([open])"); details; details = details.parentElement?.closest("details:not([open])")) {
      if (!el.closest("summary") || el.closest("summary").parentElement !== details) {
        details.open = true;
      }
    }
    const isShown = !State.option.checkVisible || visible(el);
    const target = isShown ? el : firstVisibleParent(el);
    tip.shadowRoot.querySelector(".invisible-alert").textContent = isShown ? "" : Lang._("NOT_VISIBLE");
    if (!isShown && target && UI.inlineAlerts) {
      target.classList.add("ed11y-hidden-highlight");
    }
    group.anchor = index === start ? null : target;
    const scrollTarget = group.anchor ?? (UI.inlineAlerts ? result.toggle : result.element);
    if (scrollTarget) scrollWithRoom(scrollTarget, tip, isShown);
    UI.scrollPending = 2;
    updateTipLocations();
  }
  function resetCaches() {
    resetGetText();
    resetStyleCache();
    resetParentCache();
    resetContrastCaches();
  }
  function showResults() {
    buildJumpList();
    if (UI.visualizing) {
      showLinksPanel();
    }
    document.dispatchEvent(new CustomEvent("ed11yPanelOpened"));
    alignButtons();
    if (!UI.inlineAlerts) {
      checkEditableIntersects();
      intersectionObservers();
    }
  }
  const panelJumpTo = (event) => {
    event.preventDefault();
    pauseObservers();
    UI.toggledFrom = event.target.closest("button");
    if (!UI.showPanel) {
      togglePanel();
      window.setTimeout(() => {
        pauseObservers();
        jumpTo();
        resumeObservers();
      }, 500);
    } else {
      jumpTo();
      resumeObservers();
    }
  };
  function updatePanel() {
    pauseObservers();
    if (UI.inlineAlerts && document.querySelector("[contenteditable]")) {
      UI.forceFullCheck = true;
      UI.inlineAlerts = false;
      hideRelated();
      teardownAllMarks();
    }
    if (UI.incremental) {
      if (UI.forceFullCheck || newIncrementalResults()) {
        UI.forceFullCheck = false;
        hideRelated();
        resetResults(true);
      } else {
        State.results.push(...UI.oldResults);
        alignButtons();
        alignPanel();
        UI.running = false;
        resumeObservers();
        return;
      }
    } else {
      if (UI.totalCount > 0) {
        UI.seen[encodeURI(State.option.currentPage)] = UI.totalCount;
        store.setItem("editoria11yResultCount", JSON.stringify(UI.seen));
      } else {
        delete UI.seen[encodeURI(State.option.currentPage)];
      }
    }
    if (!State.option.headless) {
      if (!UI.bodyStyle) {
        paintReady();
      }
      if (UI.onLoad === true) {
        UI.onLoad = false;
        UI.panelElement = document.createElement("ed11y-element-panel");
        UI.panelElement.classList.add("ed11y-preload");
        document.body.appendChild(UI.panelElement);
        UI.panel = UI.panelElement.shadowRoot.getElementById("ed11y-panel");
        UI.attachCSS(UI.panelElement.shadowRoot);
        UI.panelToggle = UI.panel.querySelector("#ed11y-toggle");
        UI.panelToggleTitle = UI.panel.querySelector("#ed11y-toggle .ed11y-sr-only");
        UI.panelCount = UI.panel.querySelector(".toggle-count");
        UI.panelJumpNext = UI.panel.querySelector(".ed11y-jump.next");
        UI.panelJumpNext.addEventListener("click", panelJumpTo);
        UI.panelShowDismissed = UI.panel.querySelector("#ed11y-show-hidden");
        UI.message = UI.panel.querySelector("#ed11y-message");
        if (State.option.readabilityPlugin) {
          const detailsTab = document.createElement("details");
          detailsTab.id = "ed11y-readability-tab";
          detailsTab.innerHTML = `
            <summary>${sprite.readability}<span class="summary-title"></span><span class="close-details">${sprite.close}</span>
            </summary>
            <div class="details">
							<div id="readability-content">
								<p id="readability-info"></p>
								<ul id="readability-details"></ul>
							</div>
						</div>`;
          UI.panel.querySelector("#ed11y-visualizers").appendChild(detailsTab);
          UI.panel.querySelector("#readability-info").appendChild(Constants.Panel.readabilityInfo);
          UI.panel.querySelector("#readability-details").appendChild(Constants.Panel.readabilityDetails);
          UI.panel.querySelector("#ed11y-readability-tab .summary-title").textContent = Lang._("READABILITY");
          focusLoop(detailsTab);
        }
        if (State.option.brokenLinks?.length) {
          const linksTab = document.createElement("details");
          linksTab.id = "ed11y-links-tab";
          linksTab.innerHTML = `
            <summary>${sprite.linkBroken}<span class="summary-title"></span><span class="close-details">${sprite.close}</span>
            </summary>
            <div class="details ed11y-small">
              <p class="details-title"></p>
              <ul id="ed11y-link-list"></ul>
            </div>`;
          linksTab.querySelector(".summary-title").textContent = Lang._("LINKS");
          linksTab.querySelector(".details-title").textContent = Lang._("panelCheckLinks");
          linksTab.addEventListener("toggle", () => {
            if (linksTab.open && !UI.showDismissed) {
              setShowDismissals(true);
            }
          });
          focusLoop(linksTab);
          UI.panel.querySelector("#ed11y-visualizers").appendChild(linksTab);
        }
        window.setTimeout(
          () => {
            UI.panelElement.classList.remove("ed11y-preload");
          },
          0,
          UI.panel
        );
        UI.panel.querySelector("#ed11y-visualize .ed11y-sr-only").textContent = Lang._("PANEL_HEADING");
        UI.panel.querySelector("#ed11y-headings-tab .summary-title").textContent = Lang._("OUTLINE");
        UI.panel.querySelector("#ed11y-alts-tab .summary-title").textContent = Lang._("IMAGES");
        UI.panel.querySelector("#ed11y-headings-tab .details-title").textContent = Lang._("panelCheckOutline");
        UI.panel.querySelector("#ed11y-alts-tab .details-title").textContent = Lang._("panelCheckAltText");
        UI.panel.querySelector(".jump-next.ed11y-sr-only").textContent = Lang._("buttonFirstContent");
        UI.panel.setAttribute("aria-label", Lang._("CONTAINER_LABEL"));
        if (State.option.reportsURL) {
          const reportLink = document.createElement("a");
          reportLink.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="currentColor" d="M0 96C0 61 29 32 64 32l384 0c35 0 64 29 64 64l0 320c0 35-29 64-64 64L64 480c-35 0-64-29-64-64L0 96zm64 0l0 64 64 0 0-64L64 96zm384 0L192 96l0 64 256 0 0-64zM64 224l0 64 64 0 0-64-64 0zm384 0l-256 0 0 64 256 0 0-64zM64 352l0 64 64 0 0-64-64 0zm384 0l-256 0 0 64 256 0 0-64z"/></svg><span class="ed11y-sr-only"></span>';
          reportLink.setAttribute("id", "ed11y-reports-link");
          reportLink.setAttribute("href", State.option.reportsURL);
          reportLink.setAttribute("aria-label", Lang._("reportsLink"));
          reportLink.querySelector(".ed11y-sr-only").textContent = Lang._("reportsLink");
          UI.panelShowDismissed.insertAdjacentElement("beforebegin", reportLink);
        }
        const escapeWatch = (event) => {
          if (event.keyCode === 27) {
            if (event.target.closest("ed11y-element-panel") && UI.panelToggle.getAttribute("aria-expanded") === "true") {
              UI.panelToggle.focus();
              UI.panelToggle.click();
            } else if (event.target.hasAttribute("data-ed11y-open")) {
              if (UI.tipOpen) {
                if (UI.toggledFrom) {
                  UI.toggledFrom.focus();
                }
                UI.openTip.button.shadowRoot.querySelector("button").click();
              }
            }
          }
        };
        document.addEventListener("keyup", (event) => {
          escapeWatch(event);
        });
        if (UI.ignoreAll || !UI.inlineAlerts && UI.totalCount > 99) {
          UI.showPanel = false;
        } else if (State.option.alertMode === "active" || !State.option.userPrefersShut || UI.showDismissed) {
          UI.showPanel = true;
        } else if (UI.totalCount > 0 && !UI.ignoreAll && (State.option.alertMode === "assertive" || State.option.alertMode === "polite" && UI.seen[encodeURI(State.option.currentPage)] !== UI.totalCount)) {
          UI.showPanel = true;
        }
        UI.panelInitial = State.option.alertMode !== "polite" ? 1 : false;
      } else if (!UI.inlineAlerts) {
        UI.oldResultString = `${UI.errorCount} ${UI.warningCount}`;
        State.results.forEach((result) => {
          UI.oldResultString += result.test + result.element?.outerHTML;
        });
      }
      if (!UI.showPanel) {
        reset();
      } else {
        UI.showPanel = true;
        UI.panel.classList.remove("ed11y-shut");
        UI.panel.classList.add("ed11y-active");
        const preferredDismissHide = UI.dismissedCount > 1 ? Lang.sprintf(pluralKey("buttonHideHiddenAlerts", UI.dismissedCount), UI.dismissedCount).textContent : Lang._("buttonHideHiddenAlert");
        if (UI.dismissedCount === 0) {
          UI.panelShowDismissed.setAttribute("hidden", "");
          UI.panelShowDismissed.setAttribute("data-ed11y-pressed", "false");
          UI.showDismissed = false;
        } else if (UI.dismissedCount === 1) {
          UI.panelShowDismissed.querySelector(".ed11y-sr-only").textContent = UI.showDismissed ? preferredDismissHide : Lang._("buttonShowHiddenAlert");
          UI.panelShowDismissed.dataset.ed11yPressed = `${UI.showDismissed}`;
          if (!UI.english) {
            UI.panelShowDismissed.ariaPressed = UI.showDismissed;
          }
          UI.panelShowDismissed.removeAttribute("hidden");
        } else {
          UI.panelShowDismissed.querySelector(".ed11y-sr-only").textContent = UI.showDismissed ? preferredDismissHide : Lang.sprintf(pluralKey("PANEL_DISMISS_BUTTON", UI.dismissedCount), UI.dismissedCount).textContent;
          UI.panelShowDismissed.dataset.ed11yPressed = `${UI.showDismissed}`;
          if (!UI.english) {
            UI.panelShowDismissed.ariaPressed = UI.showDismissed;
          }
          UI.panelShowDismissed.removeAttribute("hidden");
        }
        window.setTimeout(() => {
          if (!UI.ignoreAll) {
            requestAnimationFrame(() => showResults());
          }
        }, 0);
      }
      panelLabel();
      if (UI.totalCount > 0 || UI.showDismissed && UI.dismissedCount > 0) {
        UI.panelJumpNext.removeAttribute("hidden");
        if (UI.errorCount > 0) {
          UI.panel.classList.remove("ed11y-warnings", "ed11y-pass");
          UI.panel.classList.add("ed11y-errors");
          document.documentElement.style.setProperty("--ed11y-activeBackground", UI.theme.alert);
          document.documentElement.style.setProperty("--ed11y-activeColor", "#fff");
          document.documentElement.style.setProperty("--ed11y-activeBorder", "#fff7");
          document.documentElement.style.setProperty("--ed11y-activePanelBorder", "#def");
        } else if (UI.warningCount > 0) {
          UI.panel.classList.remove("ed11y-errors", "ed11y-pass");
          UI.panel.classList.add("ed11y-warnings");
          document.documentElement.style.setProperty("--ed11y-activeBackground", UI.theme.warning);
          document.documentElement.style.setProperty("--ed11y-activeColor", "#111");
          document.documentElement.style.setProperty("--ed11y-activeBorder", "#947605");
          document.documentElement.style.setProperty("--ed11y-activePanelBorder", "#947605");
        } else {
          UI.panel.classList.remove("ed11y-errors", "ed11y-warnings");
          UI.panel.classList.add("ed11y-pass");
          document.documentElement.style.setProperty("--ed11y-activeBackground", UI.theme.panelBar);
          document.documentElement.style.setProperty("--ed11y-activeColor", UI.theme.panelBarText);
          document.documentElement.style.setProperty(
            "--ed11y-activeBorder",
            `${UI.theme.panelBarText}44`
          );
          document.documentElement.style.setProperty(
            "--ed11y-activePanelBorder",
            `${UI.theme.panelBarText}88`
          );
        }
        if (UI.dismissedCount > 0 && UI.totalCount === 0) {
          UI.panelCount.textContent = UI.dismissedCount;
        } else {
          UI.panelCount.textContent = UI.totalCount > 99 ? "99+" : UI.totalCount;
        }
      } else {
        UI.panelJumpNext.setAttribute("hidden", "");
        document.documentElement.style.setProperty("--ed11y-activeBackground", UI.theme.panelBar);
        document.documentElement.style.setProperty("--ed11y-activeColor", UI.theme.panelBarText);
        document.documentElement.style.setProperty(
          "--ed11y-activeBorder",
          `${UI.theme.panelBarText}44`
        );
        document.documentElement.style.setProperty(
          "--ed11y-activePanelBorder",
          `${UI.theme.panelBarText}88`
        );
        UI.panelCount.style.display = "display: none;";
        UI.panel.classList.remove("ed11y-warnings", "ed11y-errors");
        UI.panel.classList.add("ed11y-pass");
        if (UI.dismissedCount > 0) {
          UI.panelCount.textContent = "i";
          if (!UI.showPanel) {
            UI.panelToggleTitle.textContent = UI.dismissedCount > 1 ? Lang.sprintf(
              pluralKey("PANEL_DISMISS_BUTTON", UI.dismissedCount),
              UI.dismissedCount
            ).textContent : Lang._("buttonShowHiddenAlert");
          }
        }
      }
      UI.panelToggle.classList.remove("disabled");
      UI.panelToggle.removeAttribute("aria-disabled");
      alignPanel();
      UI.panel.classList.remove("ed11y-preload");
    }
    resumeObservers();
    UI.running = false;
  }
  function buildJumpList() {
    UI.jumpList = [];
    pauseObservers();
    for (let i = State.results.length - 1; i >= 0; i--) {
      if (!State.results[i].element || !State.results[i].element.isConnected) {
        State.results.splice(i, 1);
        continue;
      }
      let top = State.results[i].element.getBoundingClientRect().top;
      if (!top) {
        const visibleParent = firstVisibleParent(State.results[i].element);
        if (visibleParent) {
          top = visibleParent.getBoundingClientRect().top;
        }
      }
      top = top + window.scrollY;
      if (State.option.fixedRoots) {
        State.results[i].fixedRoot = fixedRootOf(State.results[i].element);
      }
      State.results[i].scrollableParent = closestScrollable(State.results[i].element);
      if (State.results[i].scrollableParent) {
        top = top * 1e-6;
      }
      State.results[i].sortPos = top;
    }
    State.results.sort((a, b) => b.sortPos - a.sortPos);
    matchAdoptions();
    State.results?.forEach((result, i) => {
      if (result.element && shouldDraw(result)) {
        drawResult(result, i);
      }
    });
    sweepOrphans();
    UI.jumpList.forEach((el, i) => {
      el.dataset.ed11yJumpPosition = `${i}`;
      let oldLabel = el.shadowRoot.querySelector(".toggle").getAttribute("aria-label");
      if (oldLabel?.includes(",")) {
        oldLabel = oldLabel.split(",").slice(1).join(",").trim();
      }
      const newLabel = `${Lang._("ALERT_TEXT")} ${i + 1}, ${oldLabel}`;
      el.shadowRoot.querySelector(".toggle").setAttribute("aria-label", newLabel);
    });
    const tipsPainted = new CustomEvent("ed11yResultsPainted");
    document.dispatchEvent(tipsPainted);
    resumeObservers();
  }
  function dispatchDismissalUpdate(dismissalType, test, dismissalKey, result) {
    const dismissalDetail = {
      dismissPage: State.option.currentPage,
      dismissTest: test,
      dismissKey: dismissalKey,
      dismissAction: dismissalType,
      dismissType: result?.type ?? null,
      dismissData: result?.data ?? null
    };
    document.dispatchEvent(new CustomEvent("ed11yDismissalUpdate", { detail: dismissalDetail }));
  }
  function dismissOne(dismissalType, test, dismissalKey, result = null) {
    if (UI.dismissKeys[dismissalKey]) {
      dismissalKey = UI.dismissKeys[dismissalKey];
    }
    const isLinkVerdict = applyLinkVerdict(result, dismissalType);
    if (dismissalType === "reset") {
      const pageDismissals = UI.dismissedAlerts[State.option.currentPage];
      if (pageDismissals?.[test]) {
        delete pageDismissals[test][dismissalKey];
        if (Object.keys(pageDismissals[test]).length === 0) {
          delete pageDismissals[test];
        }
      }
      if (pageDismissals && Object.keys(pageDismissals).length === 0) {
        delete UI.dismissedAlerts[State.option.currentPage];
      }
    } else if (isLinkVerdict) {
      UI.panelShowDismissed.removeAttribute("hidden");
    } else {
      const dismissal = {};
      dismissal[dismissalKey] = dismissalType;
      if (typeof UI.dismissedAlerts[State.option.currentPage] === "undefined") {
        const store2 = {};
        store2[test] = dismissal;
        UI.dismissedAlerts[State.option.currentPage] = store2;
      } else if (typeof UI.dismissedAlerts[State.option.currentPage][test] === "undefined") {
        UI.dismissedAlerts[State.option.currentPage][test] = dismissal;
      } else {
        UI.dismissedAlerts[State.option.currentPage][test][dismissalKey] = dismissalType;
      }
      UI.panelShowDismissed.removeAttribute("hidden");
    }
    if (State.option.syncedDismissals === false) {
      store.setItem("ed11ydismissed", JSON.stringify(UI.dismissedAlerts));
    }
    dispatchDismissalUpdate(dismissalType, test, dismissalKey, result);
  }
  function createHighlight() {
    const el = document.createElement("ed11y-element-highlight");
    el.classList.add("ed11y-element");
    el.style.setProperty("position", "absolute");
    el.style.setProperty("pointer-events", "none");
    el.style.setProperty("z-index", "calc(var(--ed11y-buttonZIndex, 9999) - 1)");
    el.style.setProperty("border-radius", "3px");
    alertContainer().appendChild(el);
    return el;
  }
  function positionHighlight(el, target) {
    let targetOffset = target.getBoundingClientRect();
    if (!visible(target)) {
      const visibleParent = firstVisibleParent(target);
      if (visibleParent) targetOffset = visibleParent.getBoundingClientRect();
    }
    const frame = frameFor(fixedRootOf(target));
    const scale = frame.scale || 1;
    const origin = alertOrigin();
    el.style.setProperty("width", `${targetOffset.width * scale + 6}px`);
    el.style.setProperty("height", `${targetOffset.height * scale + 6}px`);
    el.style.setProperty("top", `${targetOffset.top * scale + frame.top - origin.top - 3}px`);
    el.style.setProperty("left", `${targetOffset.left * scale + frame.left - origin.left - 3}px`);
  }
  function editableHighlighter(resultID, show, firstVisible) {
    const result = State.results[resultID];
    if (!result) return;
    const entry = result.markEntry;
    if (!entry) return;
    if (!show) {
      entry.highlight?.style.setProperty("opacity", "0");
      return;
    }
    if (!firstVisible && !result.element) return;
    let el = entry.highlight;
    if (!el?.isConnected) {
      el?.remove();
      el = createHighlight();
      entry.highlight = el;
    }
    entry.highlightTarget = firstVisible || result.element;
    const zIndex = result.dismissalStatus ? "calc(var(--ed11y-buttonZIndex, 9999) - 2)" : "calc(var(--ed11y-buttonZIndex, 9999) - 1)";
    el.style.setProperty("z-index", zIndex);
    let outline = "0 0 0 1px #fff, inset 0 0 0 2px var(--ed11y-alert, #b80519), 0 0 0 3px var(--ed11y-alert, #b80519), 0 0 1px 3px";
    if (isWarningStyled(result)) {
      outline = "0 0 0 1px #fff, inset 0 0 0 2px var(--ed11y-warning, #fad859), 0 0 0 3px var(--ed11y-warning, #fad859), 0 0 0 4px var(--ed11y-primary)";
    }
    el.style.setProperty("box-shadow", outline);
    updateFixedRootPositions();
    positionHighlight(el, entry.highlightTarget);
    el.style.setProperty("opacity", "1");
  }
  function transferFocus() {
    if (!UI.tipOpen) {
      return;
    }
    const id = UI.openTip.tip.dataset.ed11yResult;
    const target = State.results[id].element;
    const editable = target.closest("[contenteditable]");
    if (!editable && !target.closest("textarea, input")) {
      if (target.closest("a, button")) {
        UI.toggledFrom = target.closest("a, button");
      } else if (target.getAttribute("tabindex") !== null) {
        UI.toggledFrom = target;
      } else {
        target.setAttribute("tabindex", "0");
        UI.toggledFrom = target;
      }
      UI.openTip.tip.shadowRoot.querySelector(".close").click();
    } else {
      UI.toggledFrom = false;
      if (target.getAttribute("contenteditable") === "true") {
        UI.toggledFrom = target;
      } else if (target.closest('p[contenteditable="true"]')) {
        UI.toggledFrom = target.closest('p[contenteditable="true"]');
      } else {
        UI.toggledFrom = false;
      }
      UI.openTip.tip.shadowRoot.querySelector(".close").click();
      if (!UI.toggledFrom && editable) {
        editable.focus();
        const range = document.createRange();
        const sel = window.getSelection();
        range.setStart(target, 0);
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
  }
  function paintReady() {
    if (!State.option.cssUrls) {
      const cssLink = document.querySelector(
        'link[href*="editoria11y.css"], link[href*="editoria11y.min.css"]'
      );
      if (cssLink) {
        State.option.cssUrls = [cssLink.getAttribute("href")];
      } else {
        console.warn("Editoria11y CSS file parameter is missing; attempting to load from CDN.");
        State.option.cssUrls = [
          `https://cdn.jsdelivr.net/gh/itmaybejj/editoria11y@${UI.version}/dist/editoria11y.min.css`
        ];
      }
    }
    for (const [key, value] of Object.entries(UI.theme)) {
      document.documentElement.style.setProperty(`--ed11y-${key}`, `${value}`);
    }
    UI.baseFont.style.setProperty("visibility", "hidden");
    UI.baseFont.style.setProperty("pointer-events", "none");
    UI.baseFont.style.setProperty("width", "1rem");
    UI.baseFont.ariaHidden = true;
    document.documentElement.appendChild(UI.baseFont);
    if (document.querySelector("body")) {
      UI.attachCSS(document);
    }
    UI.roots.forEach((root) => {
      if (State.option.shadowComponents) {
        root.querySelectorAll(State.option.shadowComponents)?.forEach((shadowHost) => {
          if (shadowHost.shadowRoot) {
            UI.attachCSS(shadowHost.shadowRoot);
          }
        });
      }
    });
    UI.bodyStyle = "drawing";
    window.setTimeout(() => {
      UI.bodyStyle = true;
    }, 1e3);
  }
  function alertOnInvisibleTip(button, target) {
    let delay = 100;
    if (State.option.hiddenHandlers.length > 0 && !!target.closest(State.option.hiddenHandlers)) {
      delay = 333;
      document.dispatchEvent(
        new CustomEvent("ed11yShowHidden", {
          detail: {
            result: button.getAttribute("data-ed11y-result"),
            viaJump: UI.viaJump === "jump"
          }
        })
      );
    }
    const details = target.closest("details");
    if (details && !details.open) {
      details.open = true;
      delay = 333;
    }
    window.setTimeout(
      (button2, target2) => {
        UI.message.textContent = "";
        let firstVisible = false;
        let alertMessage;
        if (State.option.checkVisible && !visible(target2)) {
          button2.dataset.ed11yHiddenResult = "true";
          firstVisible = firstVisibleParent(target2);
          alertMessage = Lang._("NOT_VISIBLE");
        } else if (target2.closest('[aria-hidden="true"]')) {
          firstVisible = target2.closest('[aria-hidden="true"]');
          firstVisible = firstVisible.closest(':not([aria-hidden="true"])');
          alertMessage = Lang._("NOT_VISIBLE");
        }
        if (firstVisible) {
          const tipAlert = UI.openTip.tip?.shadowRoot.querySelector(".invisible-alert");
          tipAlert.textContent = alertMessage;
        }
        if (UI.viaJump === "jump") {
          const scrollPin = window.innerHeight > 900 || window.innerWidth > 800 && window.innerHeight > 600 ? "center" : "start";
          let scrollTarget = UI.inlineAlerts ? button2 : target2;
          if (button2.dataset.ed11yHiddenResult || !visible(scrollTarget)) {
            scrollTarget = firstVisibleParent(target2);
          }
          if (scrollTarget && typeof scrollTarget.scrollIntoView === "function") {
            scrollTarget.scrollIntoView({ block: scrollPin, behavior: "instant" });
          } else {
            hardRefresh(true);
            return false;
          }
        }
        if (!UI.inlineAlerts) {
          editableHighlighter(button2.dataset.ed11yResult, true, firstVisible);
        } else {
          if (firstVisible) {
            firstVisible.classList.add("ed11y-hidden-highlight");
          }
        }
        const activeTip = document.querySelector('ed11y-element-tip[data-ed11y-open="true"]');
        if (!activeTip && !button2.userClosed) {
          button2.setAttribute("data-ed11y-action", "open");
        }
      },
      delay,
      button,
      target
    );
  }
  function jumpTo(next = true) {
    if (!UI.showPanel) {
      return false;
    }
    UI.viaJump = "jump";
    resetClass(["ed11y-hidden-highlight"]);
    if (UI.jumpList.length === 0) {
      buildJumpList();
    }
    const count = UI.jumpList.length;
    if (count === 0) {
      return false;
    }
    const current = Number.isInteger(+UI.openJumpPosition) ? +UI.openJumpPosition : -1;
    const goNum = ((next ? current + 1 : current - 1) % count + count) % count;
    UI.openJumpPosition = goNum;
    const goto = UI.jumpList[goNum];
    UI.nextText = `${Lang._("SKIP_TO_ISSUE")} ${(goNum + 1) % count + 1}`;
    window.setTimeout(() => {
      UI.panelJumpNext.querySelector(".ed11y-sr-only").textContent = UI.nextText;
    }, 1e3);
    const result = goto.getAttribute("data-ed11y-result");
    const gotoResult = State.results[result];
    const target = gotoResult.element;
    const scrollPin = window.innerHeight > 900 || window.innerWidth > 800 && window.innerHeight > 600 ? "center" : "start";
    let scrollTarget = UI.inlineAlerts ? goto : target;
    if (goto.dataset.ed11yHiddenResult || !visible(scrollTarget)) {
      scrollTarget = firstVisibleParent(target);
    }
    if (scrollTarget && typeof scrollTarget.scrollIntoView === "function") {
      scrollTarget.scrollIntoView({ block: scrollPin, behavior: "instant" });
    } else {
      hardRefresh(true);
      return false;
    }
    goto.setAttribute("data-ed11y-action", "open");
    UI.scrollPending = 2;
    updateTipLocations();
  }
  let tipLocationsQueued = false;
  function queueTipLocations() {
    if (tipLocationsQueued) return;
    tipLocationsQueued = true;
    requestAnimationFrame(() => {
      tipLocationsQueued = false;
      updateTipLocations();
    });
  }
  function incrementalAlign() {
    UI.scrollPending = Math.max(UI.scrollPending, 1);
    queueTipLocations();
  }
  function realign() {
    incrementalAlign();
  }
  function alignTip(button, toolTip, recheck = 0, reveal = false) {
    if (!toolTip) {
      return;
    }
    const arrow = toolTip.shadowRoot.querySelector(".arrow");
    const tip = arrow.nextElementSibling;
    const loopCount = recheck - 1;
    if (recheck > 0) {
      requestAnimationFrame(() => {
        window.setTimeout(() => {
          alignTip(button, toolTip, loopCount, reveal);
        }, 200 / loopCount);
      });
    }
    if (reveal) {
      window.setTimeout(
        () => {
          toolTip.style.setProperty("opacity", "1");
        },
        140,
        toolTip,
        tip
      );
    }
    let containWidth = window.innerWidth;
    if (UI.baseFont && (containWidth < 20 * UI.baseFont.clientWidth || window.innerHeight < 20 * UI.baseFont.clientWidth)) {
      tip.removeAttribute("style");
      tip.classList.add("overflow");
      return;
    } else {
      tip.classList.remove("overflow");
    }
    const mark = button.getRootNode().host;
    const resultNum = button.dataset.ed11yResult;
    const result = State.results[resultNum];
    const scrollTop = window.scrollY;
    const leftAdd = UI.inlineAlerts ? window.scrollX : 0;
    let buttonOffset = button.getBoundingClientRect();
    let buttonSize = buttonOffset.width;
    let buttonLeft = buttonOffset.left + leftAdd;
    let buttonTop = buttonOffset.top + scrollTop;
    const anchor = relatedAnchor(toolTip);
    const { fixedRoot, scrollableParent } = anchor ? { fixedRoot: fixedRootOf(anchor), scrollableParent: closestScrollable(anchor) } : result ?? {};
    if (anchor) {
      updateFixedRootPositions();
      buttonOffset = toMainDocRect(anchor.getBoundingClientRect(), frameFor(fixedRoot));
      buttonSize = Math.min(buttonOffset.bottom - buttonOffset.top, 38);
      buttonLeft = buttonOffset.left + leftAdd;
      buttonTop = buttonOffset.top + scrollTop;
    }
    let containTop = scrollTop;
    let containLeft = 0;
    let containBottom = window.innerHeight + scrollTop;
    let absoluteBottom = containBottom;
    if (!UI.inlineAlerts && scrollableParent) {
      updateFixedRootPositions();
      const bounds = scrollBoundsFor({ fixedRoot, scrollableParent });
      if (bounds.width > 0) {
        containLeft = Math.max(0, bounds.left);
        containWidth = Math.min(containWidth, bounds.width - 30);
        containBottom = bounds.bottom + scrollTop;
        containTop = bounds.top + scrollTop;
        absoluteBottom = bounds.top + scrollableParent.scrollHeight * (frameFor(fixedRoot).scale || 1);
      }
    } else if (!anchor && (mark.dataset.ed11yHiddenResult === "true" || !(visible(mark) || buttonOffset.top === 0 && buttonOffset.left === 0))) {
      const theFirstVisibleParent = firstVisibleParent(mark.result.element);
      if (theFirstVisibleParent) {
        buttonOffset = theFirstVisibleParent.getBoundingClientRect();
        buttonLeft = buttonOffset.left;
        buttonTop = buttonOffset.top;
      } else {
        tip.style.setProperty("max-width", "none");
      }
      buttonSize = window.innerWidth > 800 ? 38 : 33;
    }
    document.documentElement.style.setProperty("--ed11y-buttonWidth", `${buttonSize}px`);
    tip.style.setProperty("max-width", `min(${containWidth > 280 ? containWidth : 280}px, 90vw)`);
    const containRight = Math.min(window.innerWidth, containLeft + containWidth);
    const tipWidth = tip.offsetWidth;
    const tipHeight = tip.offsetHeight;
    const footer = tip.querySelector(".footer");
    const footerElements = tip.querySelectorAll(".footer > *");
    let footerWidth = 0;
    footerElements?.forEach((el) => {
      footerWidth += el.clientWidth;
    });
    toolTip.style.setProperty("top", `${buttonOffset.top + scrollTop}px`);
    toolTip.style.setProperty("left", `${buttonOffset.left + leftAdd}px`);
    if (footerWidth > tipWidth + 5) {
      footer.classList.add("overflow");
    } else {
      footer.classList.remove("overflow");
    }
    let direction = "under";
    if (buttonTop === 0 && buttonLeft === 0) {
      direction = "whompWhomp";
    } else if (buttonTop + tipHeight + scrollTop + buttonSize + 22 > containBottom) {
      if (
        // Beside an anchor would be on top of it.
        !anchor && containRight > buttonSize + tipWidth + buttonLeft + 30 && containTop + tipHeight + 30 < containBottom
      ) {
        direction = "right";
      } else if (buttonTop - tipHeight - 15 > containTop) {
        direction = "above";
      } else if (!anchor && containLeft < buttonLeft - (buttonSize + tipWidth + 30) && containTop + tipHeight + 30 < containBottom) {
        direction = "left";
      } else if (buttonTop + tipHeight + buttonSize > absoluteBottom && buttonTop - tipHeight > 0) {
        direction = "above";
      }
    }
    arrow.dataset.direction = direction;
    let nudgeX = 0;
    let nudgeY = 0;
    const align = (container, alignTo, size, direction2) => {
      const over = container - (alignTo + size + buttonSize);
      if (over < 0) {
        if (direction2 === "horizontal" && alignTo + over < 0) {
          return Math.max(0 - alignTo, 4 - size);
        }
        return Math.max(over, buttonSize + 10 - size);
      }
      return 0;
    };
    switch (direction) {
      case "under":
        nudgeX = align(containRight, buttonLeft, tipWidth, "horizontal");
        arrow.style.setProperty("top", `${buttonSize}px`);
        arrow.style.setProperty("right", "auto");
        arrow.style.setProperty("bottom", "auto");
        arrow.style.setProperty("left", `${buttonSize / 2 - 10}px`);
        tip.style.setProperty("top", `${buttonSize + 10}px`);
        tip.style.setProperty("right", "auto");
        tip.style.setProperty("bottom", "auto");
        tip.style.setProperty("left", "-4px");
        break;
      case "above":
        nudgeX = align(containRight, buttonLeft, tipWidth, "horizontal");
        arrow.style.setProperty("top", "auto");
        arrow.style.setProperty("right", "auto");
        arrow.style.setProperty("bottom", "2px");
        arrow.style.setProperty("left", `${buttonSize / 2 - 10}px`);
        tip.style.setProperty("top", "auto");
        tip.style.setProperty("right", "auto");
        tip.style.setProperty("bottom", "12px");
        tip.style.setProperty("left", "-4px");
        break;
      case "right":
        nudgeY = align(containBottom, buttonTop, tipHeight, "vertical");
        arrow.style.setProperty("top", `${buttonSize / 2 - 10}px`);
        arrow.style.setProperty("right", "auto");
        arrow.style.setProperty("bottom", "auto");
        arrow.style.setProperty("left", `${buttonSize}px`);
        tip.style.setProperty("top", "-4px");
        tip.style.setProperty("right", "auto");
        tip.style.setProperty("bottom", "auto");
        tip.style.setProperty("left", `${buttonSize + 10}px`);
        break;
      case "left":
        nudgeY = align(containBottom, buttonTop, tipHeight, "vertical");
        arrow.style.setProperty("top", `${buttonSize / 2 - 10}px`);
        arrow.style.setProperty("right", "0");
        arrow.style.setProperty("bottom", "auto");
        arrow.style.setProperty("left", "auto");
        tip.style.setProperty("top", "-4px");
        tip.style.setProperty("right", "10px");
        tip.style.setProperty("bottom", "auto");
        tip.style.setProperty("left", "auto");
        break;
      case "whompWhomp":
        nudgeY = align(containBottom, buttonTop, tipHeight, "horizontal");
        arrow.style.setProperty("top", "0");
        arrow.style.setProperty("right", "0");
        arrow.style.setProperty("bottom", "0");
        arrow.style.setProperty("left", "0");
        tip.style.setProperty("top", `calc(50vh - ${tipWidth / 2}px)`);
        tip.style.setProperty("right", "auto");
        tip.style.setProperty("bottom", "auto");
        tip.style.setProperty("left", `calc(50vh - ${tipHeight / 2}px)`);
        break;
    }
    if (nudgeX || nudgeY) {
      tip.style.setProperty("transform", `translate(${nudgeX}px, ${nudgeY}px)`);
    } else {
      tip.style.setProperty("transform", "none");
    }
    alignHighlights();
  }
  function updateTipLocations() {
    if (!UI.showPanel || !UI.jumpList?.length) {
      UI.scrollPending = 0;
      return;
    }
    UI.scrollPending = Math.min(UI.scrollPending, 2);
    if (!UI.scrollTicking && UI.scrollPending > 0 && !UI.running) {
      UI.scrollTicking = true;
      try {
        alignButtons();
        if (UI.tipOpen) {
          alignTip(UI.openTip.button.shadowRoot.querySelector("button"), UI.openTip.tip);
        }
      } finally {
        UI.scrollTicking = false;
      }
      UI.scrollPending--;
    }
    if (UI.scrollPending > 0) {
      queueTipLocations();
    }
  }
  function alignHighlights() {
    const button = UI.openTip.button;
    if (!button || typeof button !== "object" || !button.result) return;
    const entry = button.result.markEntry;
    if (!entry?.highlight?.parentElement) return;
    updateFixedRootPositions();
    positionHighlight(entry.highlight, entry.highlightTarget || button.result.element);
    alignRelated();
  }
  const slowIncremental = lagBounce(() => {
    UI.interaction = true;
    incrementalCheckDebounce();
  }, 500);
  function windowResize() {
    if (UI.panel !== false && UI.panel.classList?.contains("ed11y-active") === true) {
      alignAlts();
      alignButtons();
    }
    if (UI.tipOpen) {
      alignTip(UI.openTip.button.shadowRoot.querySelector("button"), UI.openTip.tip);
    }
    alignPanel();
  }
  const scrollWatch = (container) => {
    const stampHost = typeof container.documentElement === "object" ? container.documentElement : container;
    if (stampHost?.dataset?.ed11yScrollWatch === "true") return;
    if (stampHost?.dataset) stampHost.dataset.ed11yScrollWatch = "true";
    container.addEventListener(
      "scroll",
      () => {
        if (!UI.inlineAlerts) {
          UI.scrollPending = Math.min(UI.scrollPending + 1, 2);
          queueTipLocations();
        } else if (UI.tipOpen) {
          alignTip(UI.openTip.button.shadowRoot.querySelector("button"), UI.openTip.tip);
        }
      },
      {
        passive: true
      }
    );
  };
  const attachIntegrationListeners = (doc) => {
    if (!doc || doc.documentElement?.dataset?.ed11yIntegrationListeners === "true") return;
    doc.documentElement.dataset.ed11yIntegrationListeners = "true";
    doc.addEventListener(
      "keydown",
      () => {
        UI.interaction = true;
      },
      { passive: true }
    );
    doc.addEventListener(
      "click",
      () => {
        UI.interaction = true;
      },
      { passive: true }
    );
    doc.addEventListener(
      "selectionchange",
      () => {
        if (!UI.running) {
          selectionChanged(doc);
        }
      },
      { passive: true }
    );
  };
  function intersectionObservers() {
    Elements.Found.editable?.forEach((editable) => {
      scrollWatch(editable);
    });
    scrollWatch(document);
    attachIntegrationListeners(document);
    if (Array.isArray(State.option.fixedRoots)) {
      State.option.fixedRoots.forEach((root) => {
        const foreignDoc = root?.ownerDocument;
        if (foreignDoc && foreignDoc !== document) {
          scrollWatch(foreignDoc);
          attachIntegrationListeners(foreignDoc);
        }
      });
    }
  }
  const selectionChanged = lagBounce((doc = document) => {
    if (rangeChange(null, doc)) {
      updateTipLocations();
      checkEditableIntersects();
    }
  }, 100);
  function rangeChange(anchorNode, doc = document) {
    const selection = doc && typeof doc.getSelection === "function" ? doc.getSelection() : window.getSelection();
    let anchor = selection?.anchorNode;
    const expandable = anchor?.parentNode && typeof anchor.parentNode === "object" && typeof anchor.parentNode.matches === "function";
    if (!anchor || expandable && (Array.prototype.includes.call(UI.roots, anchor.parentNode) || anchor.parentNode.matches('div[contenteditable="true"]'))) {
      UI.activeRange = false;
      UI.activeRangeFrame = false;
      return false;
    }
    if (expandable) {
      const textParent = anchor.parentNode.closest("p, td, th, li, h2, h3, h4, h5, h6");
      if (textParent) {
        anchor = textParent;
      }
    }
    const range = (anchor.ownerDocument || document).createRange();
    if (typeof anchor === "object") {
      range.setStartBefore(anchor);
      range.setEndAfter(anchor);
    }
    if (typeof range !== "object" || typeof range.getBoundingClientRect !== "function") {
      if (UI.activeRange) {
        UI.activeRange = false;
        UI.activeRangeFrame = false;
        return true;
      } else {
        return false;
      }
    } else {
      const sameRange = UI.activeRange && range.startContainer === UI.activeRange.startContainer && range.startOffset === UI.activeRange.startOffset;
      UI.activeRange = range;
      const anchorEl = anchor.nodeType === 1 ? anchor : anchor.parentElement;
      const activeRoot = anchorEl?.closest?.("[data-ed11y-root]");
      UI.activeRangeFrame = activeRoot ? activeRoot.dataset.ed11yRoot : false;
      return !sameRange;
    }
  }
  function startObserver(root) {
    if (typeof root.closest === "function") {
      if (root.closest("[data-editoria11y-observer]")) {
        return;
      } else {
        root.dataset.editoria11yObserver = "true";
      }
    } else {
      if (typeof root.host !== "function" || root.host.dataset.editoria11yObserver !== void 0) {
        return;
      } else {
        root.host.dataset.editoria11yObserver = "true";
      }
    }
    const config = { childList: true, subtree: true, characterData: true };
    const logNode = (node) => {
      if (!node || node.nodeType !== 1 || !node.isConnected || node.closest("script, link, head, .ed11y-wrapper, .ed11y-style, .ed11y-element")) {
        return 0;
      }
      if (UI.inlineAlerts) {
        return 1;
      }
      if (!node.matches("[contenteditable] *")) {
        return 0;
      }
      if (UI.inlineAlerts) {
        return true;
      }
      const searchList = "table, h1, h2, h3, h4, h5, h6, blockquote";
      if (!UI.inlineAlerts && !node.matches(node.matches(searchList)) && node.matches("[contenteditable] *")) {
        if (node.matches("table *")) {
          node = node.closest("table");
        } else if (!node.matches(searchList)) {
          node = node.querySelector(searchList);
        }
      }
      if (node?.matches(searchList)) {
        UI.recentlyAddedNodes.set(node, Date.now());
        incrementalAlign();
        return 0;
      }
      return 1;
    };
    const callback = (mutationList) => {
      let align = 0;
      for (const mutation of mutationList) {
        if (mutation.type === "characterData" && mutation.target.parentElement && mutation.target.parentElement.matches("[contenteditable] *, [contenteditable]")) {
          incrementalAlign();
          slowIncremental();
          return;
        } else if (mutation.type === "childList") {
          if (mutation.removedNodes.length > 0) {
            align += 1;
          } else if (mutation.addedNodes.length > 0) {
            mutation.addedNodes.forEach((node) => {
              align += logNode(node);
            });
          }
        }
      }
      if (!align) return;
      incrementalAlign();
      incrementalCheckDebounce();
    };
    const observer = new MutationObserver(callback);
    observer.observe(root, config);
    UI.watching.push({
      observer,
      root,
      config
    });
    if (!UI.globalListenersAttached) {
      UI.globalListenersAttached = true;
      document.addEventListener(
        "readystatechange",
        () => {
          window.setTimeout(() => {
            UI.scrollPending++;
            updateTipLocations();
          }, 100);
        },
        {
          passive: true
        }
      );
      document.addEventListener(
        "paste",
        () => {
          UI.scrollPending++;
          updateTipLocations();
          window.setTimeout(() => {
            UI.forceFullCheck = true;
            incrementalCheckDebounce();
          }, 100);
        },
        {
          passive: true
        }
      );
    }
    window.setTimeout(() => {
      UI.scrollPending++;
      updateTipLocations();
    }, 1e3);
  }
  function failRun(error) {
    showError(error);
    UI.running = false;
    UI.incrementalRetryPending = false;
    UI.forceFullCheck = true;
    try {
      watchForEdits();
    } catch (watchError) {
      console.error("Editoria11y:", watchError);
    }
    resumeObservers();
  }
  const safeRun = (fn, name) => {
    const start = performance.now();
    try {
      fn();
    } catch (error) {
      showError(error);
    }
    UI.runTimings[name] = performance.now() - start;
  };
  const enqueueTests = (queue) => {
    const test = queue.pop();
    switch (test) {
      case "group1":
        safeRun(checkHeaders, "checkHeaders");
        safeRun(checkImages, "checkImages");
        safeRun(checkEmbeddedContent, "checkEmbeddedContent");
        safeRun(checkCustomRuleset, "checkCustomRuleset");
        safeRun(checkQA, "checkQA");
        break;
      case "group2":
        safeRun(checkLinkText, "checkLinkText");
        break;
      case "checkLabels":
        safeRun(checkLabels, "checkLabels");
        break;
      case "checkContrast":
        safeRun(checkContrast, "checkContrast");
        break;
      case "checkDeveloper":
        safeRun(checkDeveloper, "checkDeveloper");
        break;
      case "checkBrokenLinks":
        safeRun(checkBrokenLinks, "checkBrokenLinks");
        break;
    }
    UI.testsRemaining--;
    if (queue.length > 0) {
      if (UI.browserSpeed < 100 || State.option.headless) {
        enqueueTests(queue);
      } else {
        window.setTimeout(
          (queue2) => {
            try {
              enqueueTests(queue2);
            } catch (error) {
              failRun(error);
            }
          },
          0,
          queue
        );
      }
    } else if (UI.customTestsRemaining === 0) {
      continueCheck().then();
    }
  };
  function removeCustomTest() {
    console.error(
      "Editoria11y has disabled a custom test that is not returning results within 1000ms."
    );
    State.option.customTests--;
    UI.customTestsRemaining = 0;
    if (UI.testsRemaining === 0) {
      continueCheck().then();
    }
    if (State.option.customTests === 0) {
      document.removeEventListener("ed11yResume", onCustomTestResume);
    }
  }
  function onCustomTestResume(event) {
    const runId = event?.detail?.runId;
    if (runId !== void 0 && runId !== null && Number(runId) !== UI.runGen) {
      return;
    }
    if (UI.customTestsRemaining <= 0) {
      return;
    }
    UI.customTestsRemaining--;
    if (UI.testsRemaining === 0 && UI.customTestsRemaining === 0) {
      continueCheck().then();
    }
  }
  UI.testsRemaining = 0;
  function checkAll() {
    try {
      return startRun();
    } catch (error) {
      failRun(error);
      return false;
    }
  }
  function startRun() {
    if (UI.tipOpen) {
      UI.running = false;
      return false;
    }
    resetCaches();
    UI.runTimings = {};
    UI.runGen = UI.runGen + 1 | 0;
    UI.activeRunGen = UI.runGen;
    UI.disabled = false;
    if (checkRunPrevent()) {
      disable();
      UI.forceFullCheck = true;
      resumeObservers();
      return false;
    }
    UI.running = true;
    UI.customTestsRunning = false;
    if (UI.splitConfiguration.active) {
      Object.assign(State.option, UI.splitConfiguration.devOptions);
    }
    UI.roots = [];
    if (State.option.fixedRoots) {
      State.option.fixedRoots.forEach((root) => {
        UI.roots.push(root);
      });
    } else {
      UI.roots = [...document.querySelectorAll(`:is(${State.option.checkRoot})`)];
    }
    if (UI.roots.length === 0 && State.option.headless === false) {
      if (UI.onLoad) {
        console.warn(Lang.sprintf("MISSING_ROOT", `"${State.option.checkRoot}"`).textContent);
      }
      disable();
      return;
    }
    if (UI.incremental) {
      UI.oldResults = [...State.results];
    }
    State.results.length = 0;
    UI.splitConfiguration.devResults.length = 0;
    const buildStart = performance.now();
    buildElementList();
    UI.runTimings.buildElementList = performance.now() - buildStart;
    const queue = ["group1", "group2"];
    if (State.option.formLabelsPlugin) {
      queue.push("checkLabels");
    }
    if (State.option.developerPlugin) {
      queue.push("checkDeveloper");
    }
    if (State.option.contrastPlugin) {
      queue.push("checkContrast");
    }
    if (State.option.brokenLinks?.length) {
      queue.push("checkBrokenLinks");
    }
    UI.testsRemaining = queue.length;
    if (State.option.customTests > 0) {
      UI.customTestsRemaining = State.option.customTests;
      const customTests = new CustomEvent("ed11yRunCustomTests", {
        detail: { runId: UI.runGen }
      });
      document.dispatchEvent(customTests);
      window.clearTimeout(UI.customTestTimeout);
      const customTestRace = performance.now();
      UI.customTestRace = customTestRace;
      UI.customTestTimeout = window.setTimeout(
        () => {
          if (UI.customTestRace === customTestRace && UI.customTestsRemaining > 0) {
            removeCustomTest();
          }
        },
        1e3,
        customTestRace
      );
    }
    enqueueTests(queue);
  }
  async function continueCheck() {
    const runGenAtDispatch = UI.runGen;
    try {
      await finishRun(runGenAtDispatch);
    } catch (error) {
      if (UI.runGen === runGenAtDispatch) {
        failRun(error);
      } else {
        showError(error);
      }
    }
  }
  async function finishRun(runGenAtDispatch) {
    if (UI.splitConfiguration.active && State.results.length > 0) {
      await handleSyncOnlyResults();
    } else {
      await filterAlerts(false);
      syncResults(State.results);
    }
    if (UI.runGen !== runGenAtDispatch) {
      return;
    }
    countAlerts();
    if (typeof UI.panelToggle.querySelector === "function") {
      panelLabel();
    }
    if (UI.visualizing) {
      if (State.option.readabilityPlugin && (!UI.incremental || UI.visualizing)) {
        checkReadability(
          UI.splitConfiguration.active ? UI.splitConfiguration.devResults : State.results,
          State.option
        );
      }
      showHeadingsPanel();
      showAltPanel();
    }
    updatePanel();
    window.setTimeout(watchForEdits, 0);
  }
  function watchForEdits() {
    if (!State.option.watchForChanges) {
      return;
    }
    Elements.Found.editable?.forEach((editable) => {
      if (!editable.matches(".drag-observe")) {
        editable.classList.add("drag-observe");
        editable.addEventListener("drop", () => {
          UI.forceFullCheck = true;
          incrementalCheckDebounce();
        });
      }
    });
    if (State.option.watchForChanges === "checkRoots") {
      UI.roots?.forEach((root) => {
        startObserver(root);
      });
    } else {
      startObserver(document.body);
    }
    resumeObservers();
  }
  function incrementalCheck() {
    if (!UI.running) {
      UI.incrementalRetryPending = false;
      if (UI.tipOpen) {
        UI.recheckPendingOnClose = true;
        return;
      }
      if (!UI.interaction && !UI.forceFullCheck) {
        return;
      }
      if (UI.prevented && checkRunPrevent()) {
        return;
      }
      UI.interaction = false;
      UI.running = true;
      let runTime = performance.now();
      UI.incremental = true;
      if (UI.disabled && UI.closedByDisable) {
        UI.showPanel = true;
        UI.closedByDisable = false;
        UI.disabled = false;
      }
      checkAll();
      window.setTimeout(() => {
        if (UI.visualizing) {
          document.dispatchEvent(new CustomEvent("ed11yEndVisualization"));
        }
      }, 500);
      runTime = performance.now() - runTime;
      UI.browserSpeed = runTime > 100 ? 100 : (UI.browserSpeed + runTime) / 2;
      UI.browserLag = UI.browserSpeed < 1 ? 0 : UI.browserSpeed * 40 + UI.totalCount;
    } else if (!UI.incrementalRetryPending) {
      UI.incrementalRetryPending = true;
      window.setTimeout(() => {
        incrementalCheckDebounce();
      }, 250);
    }
  }
  const incrementalCheckDebounce = lagBounce(() => {
    incrementalCheck();
  }, 250);
  function refresh() {
    incrementalCheckDebounce();
  }
  function setAlertAttachTo(container) {
    State.option.alertAttachTo = resolveAlertAttachTo(container);
    const target = alertContainer();
    for (const entry of UI.markRegistry) {
      if (!UI.inlineAlerts && entry.button?.isConnected) {
        target.append(entry.button);
      }
      if (entry.highlight?.isConnected) {
        target.append(entry.highlight);
      }
    }
    realign();
  }
  function setFixedRoots(newFixedRoots, newFramePositioners, newEditableContent) {
    State.option.fixedRoots = Array.isArray(newFixedRoots) && newFixedRoots.length > 0 ? newFixedRoots : false;
    State.option.framePositioners = Array.isArray(newFramePositioners) && newFramePositioners.length > 0 ? newFramePositioners : false;
    if (typeof newEditableContent !== "undefined") {
      State.option.editableContent = newEditableContent;
    }
    if (Array.isArray(newFixedRoots)) {
      newFixedRoots.forEach((root) => {
        const foreignDoc = root?.ownerDocument;
        if (foreignDoc && foreignDoc !== document) {
          attachIntegrationListeners(foreignDoc);
        }
      });
    }
    UI.forceFullCheck = true;
    refresh();
  }
  function resetPanel() {
    UI.visualizing = true;
    visualize();
    if (UI.totalCount === 0 && UI.dismissedCount > 0) {
      UI.panelCount.textContent = "i";
      UI.panelToggleTitle.textContent = UI.dismissedCount === 1 ? Lang._("buttonShowHiddenAlert") : Lang.sprintf(pluralKey("PANEL_DISMISS_BUTTON", UI.dismissedCount), UI.dismissedCount).textContent;
    }
    if (typeof UI.panel === "object") {
      UI.panel.classList.add("ed11y-shut");
      UI.panel.classList.remove("ed11y-active");
      UI.panelToggle.ariaExpanded = false;
      if (!UI.showDismissed && typeof UI.panelShowDismissed === "function") {
        UI.panelShowDismissed.setAttribute("data-ed11y-pressed", "false");
        UI.panelShowDismissed.querySelector(".ed11y-sr-only").textContent = UI.dismissedCount === 1 ? Lang._("buttonShowHiddenAlert") : Lang.sprintf(pluralKey("PANEL_DISMISS_BUTTON", UI.dismissedCount), UI.dismissedCount).textContent;
      }
    }
  }
  function repaintAfterVisualizerToggle() {
    if (!State.results.some((result) => isVisualizerOnly(result))) {
      return;
    }
    UI.forceFullCheck = true;
    UI.showPanel = true;
    hideRelated();
    resetResults();
    incrementalCheck();
  }
  window.addEventListener("ed11yEndVisualization", () => {
    UI.visualizing = false;
    pauseObservers();
    visualize();
    resumeObservers();
    repaintAfterVisualizerToggle();
  });
  function dismissThis(dismissalType, button) {
    const tip = button.closest(".ed11y-wrapper");
    const test = tip.querySelector("[data-test]").dataset.test;
    const dismissKey = tip.dataset.ed11yDismiss;
    const tipResult = tip.getRootNode()?.host?.result ?? null;
    UI.runOrigin = "dismissal";
    if (dismissalType === "broken") {
      applyLinkVerdict(tipResult, dismissalType);
      dispatchDismissalUpdate(dismissalType, test, dismissKey, tipResult);
    } else if (button.dataset.ed11yAll === "true") {
      State.results.forEach((result) => {
        if (result.test === test && (!result.dismissalStatus || result.dismissalStatus !== dismissalType)) {
          dismissOne(dismissalType, test, result.dismiss, result);
        }
      });
    } else {
      dismissOne(dismissalType, test, dismissKey, tipResult);
    }
    pauseObservers();
    reset();
    const toClear = tip?.getRootNode()?.host;
    if (toClear) {
      toClear.remove();
    }
    UI.showPanel = true;
    checkAll();
    resumeObservers();
    const rememberGoto = UI.openJumpPosition;
    window.setTimeout(
      () => {
        if (UI.jumpList.length > 0) {
          UI.openJumpPosition = rememberGoto - 1;
          UI.panelJumpNext?.focus();
        } else {
          window.setTimeout(() => {
            UI.panelToggle?.focus();
          }, 100);
        }
      },
      500,
      rememberGoto,
      tip
    );
  }
  function setShowDismissals(show) {
    UI.ignoreAll = false;
    UI.showDismissed = show;
    UI.forceFullCheck = true;
    UI.showPanel = true;
    hideRelated();
    resetResults();
    incrementalCheck();
    UI.panelShowDismissed.setAttribute("data-ed11y-pressed", `${UI.showDismissed}`);
  }
  function toggleShowDismissals() {
    setShowDismissals(!UI.showDismissed);
    window.setTimeout(() => {
      UI.panelShowDismissed.focus();
    }, 0);
  }
  function togglePanel() {
    UI.ignoreAll = false;
    if (!UI.doubleClickPrevent) {
      if (UI.running !== true) {
        UI.running = true;
        if (!UI.showPanel) {
          UI.onLoad = false;
          UI.incremental = false;
          UI.showPanel = true;
          if (UI.dismissedCount > 0 && UI.warningCount === 0 && UI.errorCount === 0) {
            UI.ignoreAll = false;
            UI.showDismissed = true;
            UI.panelShowDismissed.setAttribute("data-ed11y-pressed", `${UI.showDismissed}`);
          }
          checkAll();
          State.option.userPrefersShut = false;
          store.setItem("editoria11yShow", "1");
        } else {
          UI.showDismissed = false;
          UI.showPanel = false;
          reset();
          State.option.userPrefersShut = true;
          store.setItem("editoria11yShow", "0");
        }
        panelLabel();
      }
    }
    UI.doubleClickPrevent = true;
    window.setTimeout(() => {
      UI.doubleClickPrevent = false;
    }, 200);
    return false;
  }
  function hardRefresh(reJump) {
    if (UI.loopStop) {
      return;
    }
    const cacheState = UI.showPanel;
    UI.loopStop = true;
    reset();
    UI.showPanel = cacheState;
    checkAll();
    window.setTimeout(
      () => {
        if (State.results.length > 0 && UI.loopStop) {
          {
            jumpTo();
          }
          UI.loopStop = false;
        }
      },
      100,
      UI.loopStop,
      reJump
    );
  }
  function disable() {
    if (UI.showPanel && !UI.closedByDisable) {
      UI.closedByDisable = true;
    }
    UI.disabled = true;
    reset();
    document.documentElement.style.setProperty("--ed11y-activeBackground", UI.theme.panelBar);
    document.documentElement.style.setProperty("--ed11y-activeColor", UI.theme.panelBarText);
    document.documentElement.style.setProperty("--ed11y-activeBorder", `${UI.theme.panelBarText}44`);
    document.documentElement.style.setProperty("--ed11y-activePanelBorder", "transparent");
    if (UI.panel !== false && typeof UI.panelToggle.querySelector === "function") {
      UI.panel.classList.remove("ed11y-errors", "ed11y-warnings");
      UI.panelCount.textContent = "i";
      UI.panelJumpNext.setAttribute("hidden", "");
      UI.panelToggle.classList.add("disabled");
      UI.panelToggle.querySelector(".ed11y-sr-only").textContent = UI.english ? Lang._("toggleDisabled") : Lang._("CONTAINER_LABEL");
    }
  }
  function reset() {
    pauseObservers();
    hideRelated();
    resetResults();
    resetPanel();
    resetCaches();
    UI.incremental = false;
    UI.running = false;
    UI.showPanel = false;
  }
  class Ed11yElementAlt extends HTMLElement {
    connectedCallback() {
      if (!this.initialized) {
        const shadow = this.attachShadow({ mode: "open" });
        const altTextWrapper = document.createElement("div");
        altTextWrapper.classList.add("ed11y-wrapper", "ed11y-alt-wrapper", "ed11y-small");
        const img = UI.imageAlts[this.dataset.ed11yImg];
        const altSpan = document.createElement("span");
        if (img.altText === "") {
          const decorative = document.createElement("span");
          decorative.classList.add("ed11y-decorative");
          decorative.textContent = Lang._("DECORATIVE");
          altSpan.append(decorative);
          altSpan.classList.add(`ed11y-${img.type}`);
        } else if (img.altText === null) {
          const decorative = document.createElement("span");
          decorative.classList.add("ed11y-decorative");
          decorative.textContent = img.type === "pass" ? Lang._("MISSING") : Lang.testNames[img.test];
          altSpan.append(decorative);
          altSpan.classList.add(`ed11y-error`);
        } else {
          altSpan.textContent = img.altText;
          altSpan.classList.add(`ed11y-pass`);
        }
        altTextWrapper.appendChild(altSpan);
        UI.attachCSS(shadow);
        shadow.appendChild(altTextWrapper);
        this.initialized = true;
      }
    }
  }
  class Ed11yElementResult extends HTMLElement {
    connectedCallback() {
      if (!this.initialized) {
        this.open = false;
        this.racing = false;
        this.style.setProperty("outline", "0px solid transparent");
        this.initialized = true;
      }
    }
    handleHover(event) {
      event.preventDefault();
      const host = this.getRootNode().host;
      if (!this.classList.contains("intersecting") && host.open !== true && host.racing === false && window.innerWidth > 320) {
        this.open = true;
        host.racing = true;
        host.toggleTip(true);
        UI.toggledFrom = this;
        window.setTimeout(
          () => {
            host.racing = false;
          },
          250,
          host
        );
      }
    }
    handleFocus() {
      const host = this.getRootNode().host;
      if (this.getRootNode().host.classList.contains("ed11y-offscreen")) {
        host.result.element.scrollIntoView();
        alignButtons();
      }
    }
    toggleClick(event) {
      event.preventDefault();
      UI.viaJump = "toggle";
      const host = this.getRootNode().host;
      if (host.racing === false) {
        host.racing = true;
        UI.toggledFrom = this;
        const stateChange = host.getAttribute("data-ed11y-open") === "false" ? "open" : "close";
        if (stateChange === "close") {
          host.userClosed = true;
        }
        host.setAttribute("data-ed11y-action", stateChange);
        window.setTimeout(
          () => {
            host.racing = false;
          },
          250,
          host
        );
      }
    }
    closeOtherTips(tip) {
      if (UI.tipOpen && UI.openTip.button !== tip) {
        UI.openTip.button.setAttribute("data-ed11y-action", "close");
      }
    }
    buildTip() {
      this.tipNeedsBuild = false;
      const tip = document.createElement("ed11y-element-tip");
      tip.result = this.result;
      tip.setAttribute("data-ed11y-result", this.resultID);
      tip.classList.add("ed11y-element");
      tip.style.setProperty("opacity", "0");
      UI.panelAttachTo.insertAdjacentElement("beforeend", tip);
      this.tip = tip;
    }
    toggleTip(changeTo) {
      if (this.tipNeedsBuild) {
        this.buildTip();
      }
      const highlightOutline = isWarningStyled(this.result) ? "ed11y-ring-yellow" : "ed11y-ring-red";
      if (UI.inlineAlerts) {
        resetClass([
          "ed11y-hidden-highlight",
          "ed11y-ring-red",
          "ed11y-ring-yellow",
          "ed11y-warning-block",
          "ed11y-error-block",
          "ed11y-warning-inline",
          "ed11y-error-inline"
        ]);
      } else {
        editableHighlighter(this.resultID, changeTo);
      }
      if (changeTo === true) {
        this.userClosed = false;
        this.tip.style.setProperty("opacity", "0");
        document.dispatchEvent(
          new CustomEvent("ed11yPop", {
            detail: {
              id: `ed11y-result-${this.toggle.getAttribute("data-ed11y-result")}`,
              result: this.result,
              tip: this.tip
            }
          })
        );
        if (UI.viaJump) {
          window.setTimeout(() => {
            if (UI.openTip.tip === this.tip) {
              this.tip.shadowRoot.querySelector(".close")?.focus();
            }
          }, 500);
        }
        UI.viaJump = false;
        this.closeOtherTips(this);
        UI.tipOpen = true;
        UI.openTip = {
          button: this,
          tip: this.tip
        };
        this.tip.setAttribute("data-ed11y-action", "open");
        if (UI.inlineAlerts) {
          this.result.element.classList.add(highlightOutline);
        }
        showRelated(this.result, this.tip);
        requestAnimationFrame(() => alignTip(this.toggle, this.tip, 4, true));
        if (UI.jumpList.length === 0) {
          console.warn("Editoria11y race condition: toggle without jump list");
          buildJumpList();
        }
        UI.openJumpPosition = Number(this.getAttribute("data-ed11y-jump-position"));
        this.result.highlight?.style.setProperty("opacity", "1");
      } else {
        document.dispatchEvent(
          new CustomEvent("ed11yShut", {
            detail: { id: `ed11y-result-${this.toggle.getAttribute("data-ed11y-result")}` }
          })
        );
        this.tip.setAttribute("data-ed11y-action", "shut");
        hideRelated();
        this.result.highlight?.style.setProperty("opacity", "0");
        UI.tipOpen = false;
        UI.openTip = {
          button: false,
          tip: false
        };
        if (UI.recheckPendingOnClose) {
          UI.recheckPendingOnClose = false;
          UI.interaction = true;
          incrementalCheckDebounce();
        }
      }
      this.setAttribute("data-ed11y-open", changeTo);
      this.open = changeTo;
    }
    static get observedAttributes() {
      return ["data-ed11y-action"];
    }
    attributeChangedCallback(attr, _oldValue, newValue) {
      if (this.initialized) {
        switch (attr) {
          case "data-ed11y-action":
            if (newValue !== "false") {
              const changeTo = newValue === "open";
              this.setAttribute("data-ed11y-action", "false");
              this.toggleTip(changeTo);
            }
            break;
        }
      }
    }
  }
  class Ed11yElementPanel extends HTMLElement {
    template() {
      return `
    <div class='ed11y-buttonbar'>
      <button id='ed11y-show-hidden' data-ed11y-pressed='false' hidden>
        ${sprite.unDismiss}
        ${sprite.dismiss}
        <span class="ed11y-sr-only"></span>
      </button>
      <button id='ed11y-visualize' data-ed11y-pressed="false" class='ed11y-panel-fa'>
        ${sprite.visualize}
        <span class="ed11y-sr-only"></span>
      </button>
      <div id='ed11y-visualizers' class="content" hidden>
          <details id="ed11y-headings-tab">
              <summary>${sprite.headings}<span class="summary-title"></span><span class="close-details">${sprite.close}</span>
              </summary>
              <div class="details ed11y-small">
                  <p class="details-title"></p>
                  <ul id='ed11y-outline'></ul>
              </div>
          </details>
          <details id="ed11y-alts-tab">
            <summary>${sprite.alts}<span class="summary-title"></span><span class="close-details">${sprite.close}</span>
            </summary>
            <div class="details ed11y-small">
                <p class="details-title"></p>
                <ul id='ed11y-alt-list'></ul>
            </div>
        </details>
        </div>
      <button type='button' id='ed11y-toggle'><span class="ed11y-sr-only"></span><span class="ed11y-toggle-circle"><span class='icon'>${sprite.toggleErrors}${sprite.togglePass}${sprite.toggleWarnings}</span></span></button>
      <button class='ed11y-jump next' data-ed11y-goto='0' aria-haspopup="dialog">${sprite.next}<span class='toggle-count'></span><span class='jump-next ed11y-sr-only'></span></button>
     </div>
    </div>
    <div id="ed11y-message" aria-live="polite"></div>
    `;
    }
    connectedCallback() {
      if (!this.initialized) {
        this.style.setProperty("outline", "0");
        this.classList.add("ed11y-element");
        const shadow = this.attachShadow({ mode: "open" });
        const wrapper = document.createElement("aside");
        wrapper.style.setProperty("opacity", "0");
        wrapper.setAttribute("id", "ed11y-panel");
        wrapper.classList.add("ed11y-wrapper", "ed11y-panel-wrapper", "ed11y-pass", "ed11y-preload");
        wrapper.innerHTML = this.template();
        shadow.appendChild(wrapper);
        const panelTabs = wrapper.querySelectorAll(".ed11y-buttonbar button");
        panelTabs.forEach((tab) => {
          tab.addEventListener("click", this.handleBarClick);
        });
        const visualizers = wrapper.querySelector("#ed11y-visualizers");
        visualizers.addEventListener(
          "toggle",
          (event) => {
            const opened = event.target;
            if (!opened.open || opened.parentElement !== visualizers) {
              return;
            }
            visualizers.querySelectorAll(":scope > details[open]").forEach((details) => {
              if (details !== opened) {
                details.removeAttribute("open");
              }
            });
          },
          true
        );
        this.initialized = true;
      }
    }
    handleBarClick(event) {
      event.preventDefault();
      UI.message.textContent = "";
      const id = event.currentTarget.getAttribute("id");
      switch (id) {
        case "ed11y-toggle":
          togglePanel();
          break;
        case "ed11y-show-hidden":
          toggleShowDismissals();
          break;
        case "ed11y-visualize":
          if (!UI.showPanel) {
            togglePanel();
            window.setTimeout(() => {
              visualize();
              repaintAfterVisualizerToggle();
            }, 500);
          } else {
            visualize();
            repaintAfterVisualizerToggle();
          }
          break;
      }
    }
  }
  class Ed11yElementHeadingLabel extends HTMLElement {
    connectedCallback() {
      if (!this.initialized) {
        const shadow = this.attachShadow({ mode: "open" });
        const wrapper = document.createElement("div");
        wrapper.classList.add("ed11y-wrapper", "ed11y-heading-wrapper");
        const i = this.dataset.ed11yHeadingOutline;
        const result = State.headingOutline[i];
        wrapper.innerHTML = `H${result.headingLevel}`;
        const fontSize = Math.max(52 - 8 * result.headingLevel, 12);
        wrapper.style.setProperty("font-size", `${fontSize}px`);
        shadow.appendChild(wrapper);
        this.initialized = true;
      }
    }
  }
  function generateContrastTools(contrastDetails) {
    const { previewText, color, background, fontWeight, fontSize, ratio, textUnderline } = contrastDetails;
    const hasBackgroundColor = background && background.type !== "image";
    const backgroundHex = hasBackgroundColor ? getHex(background) : "#000000";
    const foregroundHex = color ? getHex(color) : "#000000";
    const unknownFG = color ? "" : 'class="unknown"';
    const unknownBG = background && background.type !== "image" ? "" : 'class="unknown"';
    const unknownFGText = color ? "" : `<span id="fg-input-unknown" class="visually-hidden">(${Lang._("UNKNOWN")})</span>`;
    const unknownBGText = background ? "" : `<span id="bg-input-unknown" class="visually-hidden">(${Lang._("UNKNOWN")})</span>`;
    let displayedRatio;
    if (Constants.Global.contrastAlgorithm === "APCA") {
      displayedRatio = Math.abs(ratio) === 0 ? 0 : Math.abs(ratio) || Lang._("UNKNOWN");
    } else {
      displayedRatio = ratio || Lang._("UNKNOWN");
    }
    const contrastTools = document.createElement("div");
    contrastTools.id = "contrast-tools";
    contrastTools.innerHTML = `
      <hr aria-hidden="true">
      <div id="contrast" class="badge">${Lang._("CONTRAST")}</div>
      <div id="value" class="badge">${displayedRatio}</div>
      <div id="good" class="badge good-contrast" hidden>${Lang._("GOOD")} <span class="good-icon"></span></div>
      <div id="contrast-preview"></div>
      <div id="color-pickers">
        <label for="fg-text">${Lang._("FG")} ${unknownFGText}
          <div id="fg-color-wrapper" ${unknownFG}>
            <input type="color" id="fg-input" value="${foregroundHex}" ${unknownFG}/>
          </div>
        </label>
        <label for="bg">${Lang._("BG")} ${unknownBGText}
          <div id="bg-color-wrapper" ${unknownBG}>
            <input type="color" id="bg-input" value="${backgroundHex}" ${unknownBG}/>
          </div>
        </label>
      </div>`;
    const preview = contrastTools.querySelector("#contrast-preview");
    preview.textContent = previewText;
    preview.style.color = foregroundHex;
    if (hasBackgroundColor) preview.style.background = backgroundHex;
    if (fontWeight) preview.style.fontWeight = fontWeight;
    if (fontSize) preview.style.fontSize = `${fontSize}px`;
    if (textUnderline) preview.style.textDecoration = textUnderline;
    return contrastTools;
  }
  function initializeContrastTools(container, contrastDetails) {
    const contrastTools = container?.querySelector("#contrast-tools");
    if (!contrastTools) return;
    const { fontSize: initialFontSize, fontWeight, type, isLargeText } = contrastDetails;
    const contrast = container.querySelector("#contrast");
    const contrastPreview = container.querySelector("#contrast-preview");
    const fgInput = container.querySelector("#fg-input");
    const bgInput = container.querySelector("#bg-input");
    const ratio = container.querySelector("#value");
    const good = container.querySelector("#good");
    const toggleBadges = (elements2, condition) => {
      elements2.forEach(($el) => {
        $el.classList.toggle("good-contrast", condition);
        $el.classList.toggle("error-badge", !condition);
      });
    };
    const getPreviewFontSize = () => {
      if (contrastPreview.style.fontSize) {
        const match = contrastPreview.style.fontSize.match(/([\d.]+)/);
        if (match) return parseFloat(match[1]);
      }
      const computed = getCachedStyle(contrastPreview).fontSize;
      if (computed) {
        const match = computed.match(/([\d.]+)/);
        if (match) return parseFloat(match[1]);
      }
      return initialFontSize;
    };
    const updatePreview = (e) => {
      const fgColor = fgInput.value;
      const bgColor = bgInput.value;
      const currentFontSize = getPreviewFontSize();
      setTimeout(() => {
        const unknownFG = fgInput.classList.contains("unknown");
        const unknownBG = bgInput.classList.contains("unknown");
        contrastPreview.style.color = unknownFG ? "" : fgColor;
        contrastPreview.style.backgroundColor = unknownBG ? "" : bgColor;
        contrastPreview.style.backgroundImage = unknownBG ? "" : "none";
      }, 0);
      if (e?.target) {
        e.target.classList.remove("unknown");
        e.target.parentElement.classList.remove("unknown");
        container.querySelector(`#${e.target.id}-unknown`)?.remove();
      }
      if (fgInput.classList.contains("unknown") || bgInput.classList.contains("unknown")) return;
      const algorithm = Constants.Global.contrastAlgorithm;
      const contrastValue = calculateContrast(
        convertToRGBA(fgColor),
        convertToRGBA(bgColor),
        Constants.Global.contrastAlgorithm
      );
      const elementsToToggle = [ratio, contrast];
      if (algorithm === "APCA") {
        const value = contrastValue.ratio;
        ratio.textContent = displayAPCAValue(value);
        const fontArray = fontLookupAPCA(value).slice(1);
        const nonTextPasses = Math.abs(value) >= 45 && fontArray[0] >= 0 && fontArray[0] <= 777;
        let passes;
        switch (type) {
          case "svg-error":
          case "svg-warning": {
            good.hidden = !nonTextPasses;
            passes = nonTextPasses;
            toggleBadges(elementsToToggle, passes);
            break;
          }
          default: {
            const minFontSize = fontArray[getFontWeightIndex(fontWeight)];
            passes = currentFontSize >= minFontSize;
            toggleBadges(elementsToToggle, passes);
            good.hidden = !passes;
            break;
          }
        }
      } else {
        const value = contrastValue.ratio;
        ratio.textContent = displayWCAGRatio(value);
        const useAAA = algorithm === "AAA";
        const nonTextThreshold = 3;
        const normalTextThreshold = useAAA ? 7 : 4.5;
        const largeTextThreshold = useAAA ? 4.5 : 3;
        const passesNonText = value >= nonTextThreshold;
        const dynamicIsLargeText = currentFontSize >= 24 || currentFontSize >= 18.66 && fontWeight >= 700 || isLargeText;
        const passesNormalText = value >= normalTextThreshold;
        const passesLargeText = value >= largeTextThreshold;
        switch (type) {
          case "svg-error":
          case "svg-text":
          case "svg-warning": {
            good.hidden = !passesNonText;
            toggleBadges(elementsToToggle, passesNonText);
            break;
          }
          default: {
            if (dynamicIsLargeText) {
              toggleBadges([ratio, contrast], passesLargeText);
              good.hidden = !passesLargeText;
            } else {
              toggleBadges([ratio, contrast], passesNormalText);
              good.hidden = !passesNormalText;
            }
            break;
          }
        }
      }
    };
    fgInput.addEventListener("input", updatePreview);
    bgInput.addEventListener("input", updatePreview);
    setTimeout(() => {
      const bindSuggest = (id, action) => {
        const el = container.querySelector(id);
        if (!el) return;
        el.addEventListener("click", () => {
          action(el.textContent);
          updatePreview();
          navigator.clipboard.writeText(el.textContent).catch(() => {
          });
        });
      };
      bindSuggest("#suggest", (val) => {
        fgInput.value = val;
      });
      bindSuggest("#suggest-size", (val) => {
        contrastPreview.style.fontSize = val;
      });
    }, 0);
  }
  function generateColorSuggestion(contrastDetails) {
    const { color, background, fontWeight, fontSize, isLargeText, type, opacity } = contrastDetails;
    if (!color || !background || background.type === "image" || !(type === "text" || type === "svg-error" || type === "input" || type === "placeholder")) {
      return;
    }
    const suggested = Constants.Global.contrastAlgorithm === "APCA" ? suggestColorAPCA(color, background, fontWeight, fontSize) : suggestColorWCAG(
      color,
      background,
      isLargeText,
      Constants.Global.contrastAlgorithm
    );
    const adviceContainer = document.createElement("div");
    adviceContainer.id = "advice";
    const createHr = () => {
      const hr = document.createElement("hr");
      hr.setAttribute("aria-hidden", "true");
      return hr;
    };
    const createColorBadge = (suggestedColor) => {
      const btn = document.createElement("button");
      btn.id = "suggest";
      btn.className = "badge";
      const bgHex = getHex(background);
      btn.style.color = suggestedColor;
      btn.style.backgroundColor = bgHex;
      btn.textContent = suggestedColor;
      return btn;
    };
    const createSizeBadge = (size) => {
      const btn = document.createElement("button");
      btn.id = "suggest-size";
      btn.className = "normal-badge";
      btn.textContent = `${size}px`;
      return btn;
    };
    if (opacity < 1) {
      adviceContainer.append(createHr(), " ", Lang.sprintf("CONTRAST_OPACITY"));
      return adviceContainer;
    }
    const algo = Constants.Global.contrastAlgorithm;
    if (algo === "AA" || algo === "AAA") {
      if (suggested.color === null) {
        adviceContainer.append(createHr(), " ", Lang._("NO_SUGGESTION"));
      } else {
        adviceContainer.append(
          createHr(),
          " ",
          Lang._("CONTRAST_COLOR"),
          " ",
          createColorBadge(suggested.color)
        );
      }
    } else {
      const hasColor = !!suggested.color;
      const hasSize = !!suggested.size;
      if (hasColor || hasSize) {
        adviceContainer.append(createHr(), " ");
        if (hasColor && hasSize) {
          adviceContainer.append(
            Lang._("CONTRAST_APCA"),
            " ",
            createColorBadge(suggested.color),
            " ",
            createSizeBadge(suggested.size)
          );
        } else if (hasColor) {
          adviceContainer.append(Lang._("CONTRAST_COLOR"), " ", createColorBadge(suggested.color));
        } else if (hasSize) {
          adviceContainer.append(Lang._("CONTRAST_SIZE"), " ", createSizeBadge(suggested.size));
        }
      }
    }
    return adviceContainer;
  }
  class Ed11yElementTip extends HTMLElement {
    connectedCallback() {
      if (!this.initialized && this.result) {
        this.renderOnce();
      }
    }
    renderOnce() {
      this.initialized = true;
      this.open = true;
      hideInitialCount();
      this.style.setProperty("opacity", "0");
      this.style.setProperty("outline", "0px solid transparent");
      const shadow = this.attachShadow({ mode: "open" });
      this.issueIndex = Number.parseInt(this.result.toggle.dataset.ed11yJumpPosition, 10);
      this.dismissable = this.result.type !== "error";
      this.dismissed = !!this.result.dismissalStatus;
      this.isLink = isLinkResult(this.result);
      let badge = this.dismissable && isQuestion(Lang.testNames[this.result.test]) ? Lang._("WARNING") : Lang._("ERROR");
      if (this.isLink) {
        badge = this.dismissed ? Lang._("linkHiddenBadge") : Lang._(linkTypes[this.result.type].badge);
      }
      this.wrapper = document.createElement("dialog");
      this.wrapper.dataset.ed11yDismiss = this.result.dismiss;
      this.wrapper.classList.add("ed11y-tip-wrapper", "ed11y-wrapper");
      this.wrapper.style.setProperty("opacity", "0");
      this.wrapper.innerHTML = `
		<div class="tip">
			<button class="close ed11y-tip-close">${sprite.close}</button>
			<div class="content">
				<div class="message"></div>
				<div class="content-footer">
					<div class="edit-links"></div>
					<div class="count"><span class="count-text"></span> <span class="count-number"></span></div>
				</div>
			</div>
			<div class="footer">
				<div class="error-badge">${badge}</div>
				<div class="ed11y-tip-dismissals">
					<details class="ed11y-bulk-actions dismiss ed11y-hidden"><summary></summary><div class="ed11y-bulk-actions-content"></div></details>
				</div>
				<button class="prev">${sprite.next}</button>
				<button class="next">${sprite.next}</button>
		</div>
		`;
      this.wrapper.querySelector(".content").dataset.test = this.result.test;
      if (this.isLink) {
        this.wrapper.querySelector(".error-badge").classList.add("ed11y-link", linkTypes[this.result.type].className);
      }
      this.addEventListener("mouseover", this.handleHover, {
        passive: true
      });
      UI.attachCSS(shadow);
      this.tip = this.wrapper.querySelector(".tip");
      const content = this.wrapper.querySelector(".message");
      if (typeof this.result.content === "string") {
        const wrapped = document.createElement("div");
        wrapped.innerHTML = this.result.content;
        this.result.content = wrapped;
      }
      let contentTitle = this.result.content.querySelector(".title");
      if (contentTitle) {
        content.appendChild(this.result.content);
        const sallyTips = content.querySelectorAll("hr, hr ~ *");
        if (sallyTips) {
          const tipSet = Array.from(sallyTips);
          for (let i = tipSet.length; i >= 0; i--) {
            const el = tipSet[i];
            if (el) {
              el.nextSibling?.remove();
              el.remove();
            }
          }
        }
      } else {
        const innerContent = document.createElement("div");
        contentTitle = document.createElement("div");
        contentTitle.classList.add("title");
        contentTitle.setAttribute("tabindex", "-1");
        contentTitle.style.setProperty("position", "absolute");
        innerContent.append(contentTitle);
        innerContent.appendChild(this.result.content);
        content.append(innerContent);
        console.warn(`Editoria11y tip title not found for ${this.result.test}.`);
      }
      const invisibleAlert = document.createElement("div");
      invisibleAlert.classList.add("invisible-alert");
      contentTitle.append(invisibleAlert);
      UI.uniqueId++;
      contentTitle.setAttribute("id", `ed11y-title-${UI.uniqueId}`);
      this.wrapper.setAttribute("aria-labelledby", `ed11y-title-${UI.uniqueId}`);
      drawRelated(this.result, content);
      if (this.result.contrastDetails) {
        const contrastDiv = document.createElement("div");
        contrastDiv.classList.add("ed11y-contrast-tools");
        content.append(contrastDiv);
        const tools = generateContrastTools(this.result.contrastDetails);
        contrastDiv.appendChild(tools);
        initializeContrastTools(contrastDiv, this.result.contrastDetails);
        const suggestion = generateColorSuggestion(this.result.contrastDetails);
        if (suggestion) contrastDiv.appendChild(suggestion);
      }
      if (!UI.inlineAlerts || State.option.editLinks) {
        const editBar = document.createElement("div");
        if (!UI.inlineAlerts) {
          editBar.classList.add("ed11y-tip-buttons");
          const focusTransfer = document.createElement("button");
          const transferIcon = document.createElement("span");
          transferIcon.classList.add("ed11y-transfer-icon");
          transferIcon.innerHTML = sprite.cursor;
          focusTransfer.textContent = Lang._("transferFocus");
          focusTransfer.prepend(transferIcon);
          focusTransfer.classList.add("ed11y-tip-button", "ed11y-transfer-focus");
          editBar.append(focusTransfer);
          focusTransfer.addEventListener("click", () => {
            transferFocus();
          });
        } else {
          editBar.classList.add("ed11y-custom-edit-links");
          editBar.append(State.option.editLinks.cloneNode(true));
        }
        this.contentFooter = this.wrapper.querySelector(".content-footer");
        const why2 = this.wrapper.querySelector(".why");
        if (why2) {
          why2.insertAdjacentElement("beforebegin", this.contentFooter);
        }
        this.contentFooter.prepend(editBar);
      }
      const buttonBar = this.wrapper.querySelector(".ed11y-tip-dismissals");
      if (this.dismissable) {
        const dismissIcon = document.createElement("span");
        dismissIcon.classList.add("ed11y-dismiss-icon");
        dismissIcon.innerHTML = sprite.dismiss;
        if (this.isLink) {
          this.drawLinkActions(buttonBar, dismissIcon);
        } else if (UI.showDismissed && this.dismissed) {
          const okd = this.result.dismissalStatus === "ok";
          if (okd && State.option.allowOK || !okd) {
            const unDismissButton = document.createElement("button");
            const unDismissIcon = document.createElement("span");
            unDismissIcon.classList.add("ed11y-dismiss-icon");
            unDismissIcon.innerHTML = sprite.unDismiss;
            unDismissButton.classList.add("dismiss");
            unDismissButton.textContent = okd ? Lang._("unDismissOKButton") : Lang._("unDismissHideButton");
            unDismissButton.dataset.ed11yAll = "false";
            unDismissButton.prepend(unDismissIcon);
            buttonBar.prepend(unDismissButton);
            unDismissButton.addEventListener("click", (e) => {
              dismissThis("reset", e.target.closest("button"));
            });
          } else {
            const restoreNote = document.createElement("div");
            restoreNote.classList.add("dismissed-note");
            restoreNote.textContent = Lang._("unDismissNotePermissions");
            buttonBar.prepend(restoreNote);
          }
        } else {
          const pageActions = this.wrapper.querySelector(".ed11y-bulk-actions");
          const pageActionsSummary = pageActions.querySelector("summary");
          pageActionsSummary.textContent = Lang._("dismissActions");
          const othersLikeThis = State.results.filter((el) => el.test === this.result.test).length;
          const pageActionsContent = pageActions.querySelector(".ed11y-bulk-actions-content");
          const showPageActions = othersLikeThis > 3 && (State.option.allowHide || State.option.allowOK);
          if (showPageActions) {
            pageActions.classList.remove("ed11y-hidden");
          }
          if (State.option.allowOK) {
            const check = document.createElement("span");
            check.setAttribute("aria-hidden", "true");
            check.textContent = "✓";
            const OkButton = document.createElement("button");
            OkButton.classList.add("dismiss", "ok");
            if (State.option.syncedDismissals) {
              OkButton.setAttribute("title", Lang._("dismissOkTitle"));
            }
            const OkText = document.createElement("span");
            OkText.classList.add("text");
            OkText.textContent = Lang._("dismissOkButtonContent");
            OkButton.append(OkText);
            buttonBar.prepend(OkButton);
            if (showPageActions) {
              const OkAllButton = OkButton.cloneNode(true);
              const OkAllText = OkAllButton.querySelector(".text");
              OkAllText.textContent = Lang._("dismissOkAllButton");
              const icon = check.cloneNode(true);
              OkAllButton.prepend(icon);
              OkAllButton.dataset.ed11yAll = "true";
              pageActionsContent.insertAdjacentElement("afterbegin", OkAllButton);
              OkAllButton.addEventListener("click", (e) => {
                dismissThis("ok", e.target.closest("button"));
              });
            }
            OkButton.prepend(check);
            OkButton.dataset.ed11yAll = "false";
            OkButton.addEventListener("click", (e) => {
              dismissThis("ok", e.target.closest("button"));
            });
          }
          if (State.option.allowHide) {
            const ignoreButton = document.createElement("button");
            ignoreButton.classList.add("dismiss", "ignore");
            if (State.option.syncedDismissals) {
              ignoreButton.setAttribute("title", `${Lang._("dismissHideTitle")}`);
            }
            const ignoreText = document.createElement("span");
            ignoreText.classList.add("text");
            ignoreText.textContent = Lang._("DISMISS");
            ignoreButton.append(ignoreText);
            ignoreButton.prepend(dismissIcon.cloneNode(true));
            ignoreButton.dataset.ed11yAll = "false";
            buttonBar.prepend(ignoreButton);
            ignoreButton.addEventListener("click", (e) => {
              dismissThis("hide", e.target.closest("button"));
            });
            if (showPageActions) {
              const ignoreAllButton = document.createElement("button");
              ignoreAllButton.classList.add("dismiss");
              const ignoreAllText = document.createElement("span");
              ignoreAllText.classList.add("text");
              ignoreAllText.textContent = Lang._("DISMISS_ALL");
              ignoreAllButton.append(ignoreAllText);
              const icon = dismissIcon.cloneNode(true);
              ignoreAllButton.prepend(icon);
              ignoreAllButton.dataset.ed11yAll = "true";
              pageActionsContent.appendChild(ignoreAllButton);
              ignoreAllButton.addEventListener("click", (e) => {
                dismissThis("hide", e.target.closest("button"));
              });
            }
          }
        }
      }
      const countNumber = this.wrapper.querySelector(".count-number");
      countNumber.textContent = `${this.issueIndex + 1} / ${UI.jumpList.length}`;
      const countText = this.wrapper.querySelector(".count-text");
      countText.textContent = Lang._("ALERT_TEXT");
      if (isSeoResult(this.result)) {
        let prefix = "";
        prefix = Lang._("issueSEO");
        if (prefix) {
          const countPrefix = document.createElement("span");
          countPrefix.textContent = prefix;
          countText.insertAdjacentElement("beforebegin", countPrefix);
          countPrefix.insertAdjacentElement("afterend", document.createElement("br"));
        }
      } else if (UI.splitConfiguration.active && UI.splitConfiguration.showDev) {
        let prefix = "";
        if (this.result.outsideContentRoots) {
          prefix = Lang._("issueTemplate");
        } else if (UI.splitConfiguration.devChecks.has(this.result.test)) {
          prefix = Lang._("issueDeveloper");
        }
        if (prefix) {
          const countPrefix = document.createElement("span");
          countPrefix.textContent = prefix;
          countText.insertAdjacentElement("beforebegin", countPrefix);
          countPrefix.insertAdjacentElement("afterend", document.createElement("br"));
        }
      }
      if (UI.jumpList.length > 1) {
        this.prev = this.wrapper.querySelector(".prev");
        this.prev.setAttribute("aria-label", Lang._("buttonPrev"));
        this.prev.addEventListener("click", (event) => {
          event.preventDefault();
          jumpTo(false);
        });
        this.next = this.wrapper.querySelector(".next");
        this.next.setAttribute("aria-label", Lang._("buttonNext"));
        this.next.addEventListener("click", (event) => {
          event.preventDefault();
          jumpTo();
        });
      }
      const closeButton = this.wrapper.querySelector(".close");
      closeButton.setAttribute("title", Lang._("ALERT_CLOSE"));
      const arrow = document.createElement("div");
      arrow.classList.add("arrow");
      closeButton.addEventListener("click", (event) => {
        event.preventDefault();
        if (this.open) {
          if (UI.toggledFrom) {
            UI.toggledFrom.focus();
          }
          this.setAttribute("data-ed11y-action", "shut");
          if (this.result?.toggle) {
            this.result.toggle.userClosed = true;
            this.result.toggle.setAttribute("data-ed11y-action", "shut");
          }
        }
      });
      this._handleDocumentClick = (event) => {
        if (this.open && !event.target.closest(".ed11y-element")) {
          const toggle = getElements('ed11y-element-result[data-ed11y-open="true"]', "document", []);
          if (toggle[0] && event.isTrusted) {
            toggle[0].userClosed = true;
          }
          toggle[0]?.setAttribute("data-ed11y-action", "shut");
          this.setAttribute("data-ed11y-action", "shut");
        }
      };
      document.addEventListener("click", this._handleDocumentClick);
      this.wrapper.appendChild(arrow);
      this.wrapper.appendChild(this.tip);
      shadow.appendChild(this.wrapper);
      focusLoop(this.wrapper);
      this.initialized = true;
      this.rendering = false;
    }
    // Link-check results offer only the verdicts that would change anything.
    // No bulk actions: each link target is its own decision.
    //
    //   broken (type "link")        Mark OK, or Ignore for users who may not
    //                               mark things OK.
    //   manual check ("linkManual") Mark OK or Ignore, plus Mark broken.
    //   marked OK (dismissalStatus  Restore, which clears the mark so the
    //   "ok", shown with hidden     checker decides again.
    //   alerts)
    //   ignored ("hide")            Restore, as for any ignored alert.
    //
    // Mark OK and Mark broken are site-wide marks on the link, so a site may
    // grant them separately from the page-level allowOK option through
    // allowLinkMarks.
    drawLinkActions(buttonBar, dismissIcon) {
      const allowMark = linkMarksAllowed();
      const makeButton = (classes, text, title, icon) => {
        const button = document.createElement("button");
        button.classList.add("dismiss", ...classes);
        if (title && State.option.syncedDismissals) {
          button.setAttribute("title", title);
        }
        const label = document.createElement("span");
        label.classList.add("text");
        label.textContent = text;
        button.append(label);
        button.prepend(icon);
        button.dataset.ed11yAll = "false";
        return button;
      };
      const markBroken = () => {
        const brokenIcon = document.createElement("span");
        brokenIcon.classList.add("ed11y-dismiss-icon");
        brokenIcon.innerHTML = sprite.linkBroken;
        const brokenButton = makeButton(
          ["broken"],
          Lang._("dismissBrokenButton"),
          Lang._("dismissBrokenTitle"),
          brokenIcon
        );
        brokenButton.addEventListener("click", (e) => {
          dismissThis("broken", e.target.closest("button"));
        });
        buttonBar.append(brokenButton);
      };
      if (this.result.dismissalStatus === "hide") {
        const restoreIcon = document.createElement("span");
        restoreIcon.classList.add("ed11y-dismiss-icon");
        restoreIcon.innerHTML = sprite.unDismiss;
        const restoreButton = makeButton([], Lang._("unDismissHideButton"), null, restoreIcon);
        restoreButton.addEventListener("click", (e) => {
          dismissThis("reset", e.target.closest("button"));
        });
        buttonBar.append(restoreButton);
        return;
      }
      if (this.result.dismissalStatus === "ok") {
        if (allowMark) {
          const restoreIcon = document.createElement("span");
          restoreIcon.classList.add("ed11y-dismiss-icon");
          restoreIcon.innerHTML = sprite.unDismiss;
          const restoreButton = makeButton([], Lang._("unDismissOKButton"), null, restoreIcon);
          restoreButton.addEventListener("click", (e) => {
            dismissThis("reset", e.target.closest("button"));
          });
          buttonBar.append(restoreButton);
        } else {
          const note = document.createElement("div");
          note.classList.add("dismissed-note");
          note.textContent = Lang._("unDismissNotePermissions");
          buttonBar.prepend(note);
        }
        return;
      }
      if (allowMark) {
        const check = document.createElement("span");
        check.setAttribute("aria-hidden", "true");
        check.textContent = "✓";
        const okButton = makeButton(
          ["ok"],
          Lang._("dismissOkButtonContent"),
          Lang._("dismissOkTitle"),
          check
        );
        okButton.addEventListener("click", (e) => {
          dismissThis("ok", e.target.closest("button"));
        });
        buttonBar.append(okButton);
      } else if (State.option.allowHide) {
        const ignoreButton = makeButton(
          ["ignore"],
          Lang._("DISMISS"),
          Lang._("dismissHideTitle"),
          dismissIcon.cloneNode(true)
        );
        ignoreButton.addEventListener("click", (e) => {
          dismissThis("hide", e.target.closest("button"));
        });
        buttonBar.append(ignoreButton);
      }
      if (allowMark && isManualLink(this.result)) {
        markBroken();
      }
    }
    disconnectedCallback() {
      if (this._handleDocumentClick) {
        document.removeEventListener("click", this._handleDocumentClick);
      }
      this.removeEventListener("mouseover", this.handleHover);
    }
    toggleTip(changeTo) {
      if (changeTo) {
        if (window.innerWidth < 320 || window.innerHeight < 320) {
          this.wrapper.showModal();
        } else {
          this.wrapper.show();
        }
        alertOnInvisibleTip(this.result.toggle, this.result.element);
      } else {
        this.wrapper.requestClose();
      }
      this.setAttribute("data-ed11y-open", changeTo);
    }
    static get observedAttributes() {
      return ["data-ed11y-action"];
    }
    attributeChangedCallback(attr, _oldValue, newValue) {
      if (!this.initialized && this.result) {
        this.renderOnce();
      }
      if (this.initialized) {
        switch (attr) {
          case "data-ed11y-action":
            if (newValue !== "false") {
              const changeTo = newValue === "open";
              this.open = changeTo;
              this.setAttribute("data-ed11y-action", "false");
              this.toggleTip(changeTo);
            }
            break;
        }
      }
    }
  }
  const ruleset = {
    SUS_ALT_STOPWORDS: ["image", "graphic", "picture", "photo", "thumbnail", "icon", "portrait"],
    PLACEHOLDER_ALT_STOPWORDS: [
      "alt",
      "chart",
      "decorative",
      "image",
      "graphic",
      "photo",
      "portrait",
      "placeholder",
      "placeholder image",
      "spacer",
      "tbd",
      "todo",
      "to do",
      "thumbnail",
      "icon",
      "test",
      "hero image",
      "hero image",
      "hero slide",
      "slide image",
      "homepage feature image",
      "featured image",
      "untitled",
      "untitled image",
      "unnamed",
      "copy",
      "undefined"
    ],
    LINK_STOPWORDS: [
      "click",
      "click here",
      "click here for more",
      "click here to learn more",
      "clicking here",
      "check out",
      "detailed here",
      "discover",
      "download",
      "download here",
      "explore",
      "find out",
      "find out more",
      "form",
      "here",
      "info",
      "information",
      "link",
      "learn",
      "learn more",
      "learn to",
      "more",
      "page",
      "paper",
      "read more",
      "read",
      "read this",
      "this",
      "this page",
      "this link",
      "this website",
      "this form",
      "view",
      "view our",
      "website",
      "article",
      "go",
      "workshop",
      "follow us on"
    ],
    CLICK: ["click"],
    NEW_WINDOW_PHRASES: [
      "external",
      "new tab",
      "new window",
      "pop-up",
      "pop up",
      "opens new tab",
      "opens new window",
      "opens in a new window",
      "opens in a new tab"
    ],
    FILE_TYPE_PHRASES: [
      "document",
      "spreadsheet",
      "calculation sheet",
      "compressed file",
      "archived file",
      "worksheet",
      "powerpoint",
      "presentation",
      "install",
      "video",
      "audio",
      "pdf"
    ],
    POTENTIAL_UI_ELEMENTS: [
      "menu",
      "close",
      "toggle",
      "open",
      "expand",
      "collapse",
      "next",
      "prev",
      "previous",
      "play",
      "pause",
      "submenu",
      "show",
      "hide",
      "dropdown",
      "back",
      "forward",
      "skip",
      "submit",
      "cancel",
      "save",
      "edit",
      "delete",
      "remove",
      "search",
      "filter",
      "sort",
      "stop",
      "mute",
      "unmute",
      "fullscreen",
      "minimize",
      "maximize",
      "slide",
      "modal"
    ],
    META_TITLE_UNDESCRIPTIVE_STRINGS: [
      "untitled",
      "document",
      "page",
      "title",
      "default",
      "undefined",
      "index",
      "new",
      "placeholder",
      "webpage",
      "no title",
      "insert title here",
      "hello world",
      "my app",
      "my site",
      "my website",
      "site title",
      "your site title"
    ],
    // Titles that are non-descriptive at the START of a title ("Untitled document").
    // Keep these specific: the list above is only matched as a whole title or with a number.
    META_TITLE_UNDESCRIPTIVE_PREFIXES: [
      "untitled",
      "no title",
      "undefined",
      "placeholder",
      "insert title here"
    ]
  };
  const ui = {
    LANG_CODE: "en-US",
    MAIN_TOGGLE_LABEL: "Check Accessibility",
    CONTAINER_LABEL: "Accessibility Checker",
    ERROR: "Error",
    ERRORS: "Errors",
    WARNING: "Warning",
    WARNINGS: "Warnings",
    GOOD: "Good",
    REVIEW: "Review",
    ON: "On",
    OFF: "Off",
    ALERT_TEXT: "Alert",
    ALERT_CLOSE: "Close",
    OUTLINE: "Outline",
    READABILITY_DESC: "Shows the readability score in the <strong>Outline</strong> tab to help gauge reading difficulty.",
    TITLE: "Title",
    ALT: "ALT",
    IMAGES: "Images",
    EDIT: "Edit",
    NO_IMAGES: "No images found.",
    DECORATIVE: "Decorative",
    MISSING: "Missing",
    PAGE_ISSUES: "Page Issues",
    SETTINGS: "Settings",
    DEVELOPER_CHECKS: "Developer checks",
    DEVELOPER_DESC: "Checks for issues that may need coding knowledge to fix, such as HTML attributes, forms, and more.",
    DARK_MODE: "Dark mode",
    SHORTCUT_SR: "Skip to issue. Keyboard shortcut: Alt S",
    SKIP_TO_ISSUE: "Skip to issue",
    NEW_TAB: "Opens new tab",
    LINKED: "Linked",
    PANEL_HEADING: "Accessibility check",
    NO_ERRORS_FOUND: "No errors found.",
    WARNINGS_FOUND: "warnings found.",
    TOTAL_FOUND: "total issues found.",
    NOT_VISIBLE: "Item is not visible; it may be hidden or inside of an accordion or tab component.",
    MISSING_ROOT: "The full page was checked for accessibility because the target area <code>%(root)</code> does not exist.",
    MISSING_READABILITY_ROOT: "The readability score is based on the <code>%(fallback)</code> content area, because the target area <code>%(root)</code> does not exist.",
    SKIP_TO_PAGE_ISSUES: "Skip to Page Issues",
    CONSOLE_ERROR: 'Sorry, but there is an issue with the accessibility checker on this page. Can you please <a href="https://forms.gle/sjzK9XykETaoqZv99">report it through this form</a> or on <a href="https://github.com/ryersondmp/sa11y/issues/new?title=Bug%20report">GitHub</a>?',
    APPEARANCE: "Appearance",
    MOVE_PANEL: "Move panel",
    HIDDEN: "Hidden",
    // Export
    DATE: "Date",
    PAGE_TITLE: "Page title",
    RESULTS: "Results",
    EXPORT_RESULTS: "Export results",
    GENERATED: 'Results generated with <a href="https://sa11y.netlify.app">Sa11y.</a>',
    PREVIEW: "Preview",
    ELEMENT: "Element",
    PATH: "Path",
    // Dismiss
    PANEL_DISMISS_BUTTON: "Show %(dismissCount) dismissed",
    DISMISS: "Dismiss",
    DISMISS_ALL: "Dismiss all",
    DISMISSED: "Dismissed",
    DISMISS_REMINDER: "Please note that warnings are only <strong>temporarily</strong> dismissed. Clearing your browser history and cookies will restore all previously dismissed warnings across all pages.",
    // Colour filters
    COLOUR_FILTER: "Color filter",
    PROTANOPIA: "Protanopia",
    DEUTERANOPIA: "Deuteranopia",
    TRITANOPIA: "Tritanopia",
    MONOCHROMACY: "Monochromacy",
    COLOUR_FILTER_MESSAGE: "Check for elements that are difficult to perceive or distinguish against other colors.",
    RED_EYE: "Red blind.",
    GREEN_EYE: "Green blind.",
    BLUE_EYE: "Blue blind.",
    MONO_EYE: "Red, blue, and green blind.",
    COLOUR_FILTER_HIGH_CONTRAST: "Color filters do not work in high contrast mode.",
    // Readability
    READABILITY: "Readability",
    AVG_SENTENCE: "Average words per sentence:",
    COMPLEX_WORDS: "Complex words:",
    TOTAL_WORDS: "Words:",
    VERY_DIFFICULT: "Very difficult",
    DIFFICULT: "Difficult",
    FAIRLY_DIFFICULT: "Fairly difficult",
    READABILITY_NOT_ENOUGH: "Not enough content to calculate readability score."
  };
  const tooltip = {
    // Headings
    HEADING_SKIPPED_LEVEL: `Headings should not skip levels or jump from <strong>Heading %(PREV_LEVEL)</strong> to <strong {C}>Heading %(LEVEL)</strong>, as this disrupts the content's order and hierarchy, making it harder to follow. <hr> <strong {B}>Heading</strong> <strong {C}>%(HEADING)</strong> <hr> <strong>Tip!</strong> If this heading falls under the "<em>%(PREV_HEADING)</em>" section, then consider formatting it as a Heading %(level) instead.`,
    HEADING_EMPTY: "Empty heading found! To fix, delete this line or change its format from <strong {C}>Heading %(level)</strong> to <strong>Normal</strong> or <strong>Paragraph</strong>.",
    HEADING_LONG: "Heading is long! Headings should be used to organize content and convey structure. They should be brief, informative, and unique. Please keep headings less than %(MAX_LENGTH) characters (no more than a sentence). <hr> <strong {B}>Heading</strong> <strong {B}>%(HEADING_LENGTH) Characters</strong> <strong {C}>%(TEXT)</strong>",
    HEADING_FIRST: 'The first heading on a page should usually be a Heading 1 or Heading 2. Heading 1 should be the start of the main content section, and is the main heading that describes the overall purpose of the page. Learn more about <a href="https://www.w3.org/WAI/tutorials/page-structure/headings/">heading structure.</a>',
    HEADING_MISSING_ONE: 'Missing Heading 1. Heading 1 should be the start of the main content area, and is the main heading that describes the overall purpose of the page. Learn more about <a href="https://www.w3.org/WAI/tutorials/page-structure/headings/">heading structure.</a>',
    HEADING_EMPTY_WITH_IMAGE: "Heading has no text, but contains an image. If this is not a heading, change its format from <strong {C}>Heading %(level)</strong> to <strong>Normal</strong> or <strong>Paragraph</strong>. Otherwise, please add alt text to the image if it is not decorative.",
    HEADING_UNPRONOUNCEABLE: "Heading text only contains symbols or unpronounceable characters. If you think this is an error due to a copy/paste bug, consider deleting it. <hr> <strong {B}>Heading text</strong> <strong {C}>%(TEXT)</strong>",
    PANEL_HEADING_MISSING_ONE: "Missing Heading 1!",
    PANEL_NO_HEADINGS: "No headings found.",
    // Links
    LINK_EMPTY: "Remove empty links without any text.",
    LINK_EMPTY_LABELLEDBY: "Link has an <code>aria-labelledby</code> value that is empty or does not match the <code>id</code> value of another element on the page.",
    LINK_EMPTY_NO_LABEL: 'Link does not have discernible text that is visible to screen readers and other assistive technology. To fix: <ul><li>Add concise text that describes where the link takes you.</li><li>If it is an <a href="https://a11y-101.com/development/icons-and-links">icon link or SVG,</a> it is likely missing a descriptive label.</li><li>If you think this link is an error due to a copy/paste bug, consider deleting it.</li></ul>',
    LINK_STOPWORD: "Link text may not be descriptive enough out of context. <hr> <strong {B}>Link text</strong> <strong {C}>%(ERROR)</strong>",
    LINK_STOPWORD_ARIA: "Although an accessible name was provided, consider revising the visible link text. Phrases like &quot;<strong {C}>%(ERROR)</strong>&quot; are not meaningful.",
    LINK_TIP: "<hr> <strong>Tip!</strong> Use clear and unique link text that describes the destination of the link, typically the page or document title.",
    LINK_CLICK_HERE: 'The phrase "click" or "click here" places focus on mouse mechanics, when many people do not use a mouse or may be viewing this website on a mobile device. Consider using a different verb that relates to the task. <hr> <strong {B}>Link text</strong> <strong {C}>%(TEXT)</strong>',
    DUPLICATE_TITLE: 'The <code>title</code> attribute on links and images is meant to provide extra information, and should be <strong>different</strong> than the text or alt text. The title text appears when hovering over an element, but is not accessible with a keyboard or touch input. Consider <a href="https://www.a11yproject.com/posts/title-attributes/">avoiding the title attribute completely.</a>',
    LINK_SYMBOLS: "Avoid using symbols as calls to action within link text unless they are hidden from assistive technologies. Screen readers may read the symbols out loud, which can be confusing. Consider removing: <strong {C}>%(ERROR)</strong> <hr> <strong {B}>Link text</strong> <strong {C}>%(TEXT)</strong>",
    LINK_URL: "Longer, less intelligible URLs used as link text might be difficult to comprehend with assistive technology. In most cases, it is better to use human-readable text instead of the URL. Short URLs (such as a site's homepage) are okay. <hr> <strong {B}>Link text</strong> <strong {C}>%(TEXT)</strong>",
    LINK_DOI: 'For web pages or online-only resources, the <a href="https://apastyle.apa.org/style-grammar-guidelines/paper-format/accessibility/urls#:~:text=descriptive%20links">APA Style guide</a> recommends using descriptive links by wrapping the URL or DOI of the work around its title. Longer, less intelligible URLs used as link text might be difficult to comprehend with assistive technology. <hr> <strong {B}>Link text</strong> <strong {C}>%(TEXT)</strong>',
    LINK_NEW_TAB: `Link opens in a new tab or window without warning. Doing so can be disorienting, especially for people who have difficulty perceiving visual content. Secondly, it is not always a good practice to control someone's experience or make decisions for them. Indicate that the link opens in a new window within the link text. Learn best practices when <a href="https://www.nngroup.com/articles/new-browser-windows-and-tabs/">opening links in new browser windows and tabs.</a>`,
    LINK_FILE_EXT: 'Link points to a PDF or downloadable file (e.g. MP3, Zip, Word Doc) without warning. Indicate the file type within the link text. If it is a large file, consider including the file size. For example: "Executive Report (PDF, 3MB)" <hr> <strong {B}>Link text</strong> <strong {C}>%(TEXT)</strong>',
    LINK_IDENTICAL_NAME: "Multiple links on this page use the same link text but point to different places. This may cause confusion for assistive technology users. To fix, make this link text more descriptive.",
    LINK_UNPRONOUNCEABLE: "Link text only contains symbols. If you think this link is an error due to a copy/paste bug, consider deleting it.  <hr> <strong {B}>Link text</strong> <strong {C}>%(TEXT)</strong>",
    // Images
    ALT_UNPRONOUNCEABLE: "The alt text only contains unpronounceable symbols and/or spaces. Screen readers will announce the image and then pause. If the image is decorative, ensure there are no spaces within the alt text. <hr> {ALT} <strong {C}>%(ALT_TEXT)</strong>",
    LINK_ALT_UNPRONOUNCEABLE: "The alt text within this linked image only contains unpronounceable symbols and/or spaces. Screen readers will announce the image and then pause. Ensure the alt text describes the destination of the link. <hr> {L} {ALT} <strong {C}>%(ALT_TEXT)</strong>",
    MISSING_ALT_LINK_HAS_TEXT: "Image is being used as a link with surrounding text, although the alt attribute should be marked as decorative.",
    MISSING_ALT_LINK: "Image is being used as a link but is missing alt text! Please ensure alt text describes where the link takes you.",
    MISSING_ALT: "Missing alt text! If the image conveys a story, mood, or important information, make sure to describe it clearly.",
    LINK_ALT_FILE_EXT: "Alt text should not include file extensions or image dimensions. Ensure the alt text describes the destination of the link, not a literal description of the image. Remove: <strong {C}>%(ERROR)</strong> <hr> {L} {ALT} <strong {C}>%(ALT_TEXT)</strong>",
    LINK_PLACEHOLDER_ALT: "Non-descript or placeholder alt text within a linked image found. Ensure the alt text describes the destination of the link, not a literal description of the image. Replace the following alt text. <hr> {L} {ALT} <strong {C}>%(ALT_TEXT)</strong>",
    LINK_SUS_ALT: "Assistive technologies already indicate that this is an image, so &quot;<strong {C}>%(ERROR)</strong>&quot; may be redundant. Ensure the alt text describes the destination of the link, not a literal description of the image. <hr> {L} {ALT} <strong {C}>%(ALT_TEXT)</strong>",
    ALT_FILE_EXT: "Alt text should not include file extensions or image dimensions. If the image conveys a story, mood, or important information, be sure to describe the image. Remove: <strong {C}>%(ERROR)</strong>. <hr> {ALT} <strong {C}>%(ALT_TEXT)</strong>",
    ALT_PLACEHOLDER: "Non-descript or placeholder alt text found. Replace the following alt text with something more meaningful. <hr> {ALT} <strong {C}>%(ALT_TEXT)</strong>",
    SUS_ALT: "Assistive technologies already indicate that this is an image, so &quot;<strong {C}>%(ERROR)</strong>&quot; may be redundant. <hr> {ALT} <strong {C}>%(ALT_TEXT)</strong>",
    LINK_IMAGE_NO_ALT_TEXT: "Image within link is marked as decorative and there is no link text. Please add alt text to the image that describes the destination of the link.",
    LINK_IMAGE_TEXT: "Image is marked as decorative, although the link is using the surrounding text as a descriptive label.",
    LINK_IMAGE_LONG_ALT: "Alt text description on a linked image is <strong>too long</strong>. The alt text on linked images should describe where the link takes you, not a literal description of the image. <strong>Consider using the title of the page it links to as the alt text.</strong> <hr> {L} {ALT} <strong {B}>%(altLength) Characters</strong> <strong {C}>%(ALT_TEXT)</strong>",
    LINK_IMAGE_ALT: "Image link contains alt text. Does the alt text describe where the link takes you? <strong>Consider using the title of the page it links to as the alt text.</strong> <hr> {L} {ALT} <strong {C}>%(ALT_TEXT)</strong>",
    LINK_IMAGE_ALT_AND_TEXT: "Image link contains <strong>both alt text and surrounding link text.</strong> If this image is decorative and is being used as a functional link to another page, consider marking the image as decorative. The surrounding link text should suffice. <hr> {ALT} <strong {C}>%(ALT_TEXT)</strong> <hr> <strong {B}>Accessible Name</strong> {L} <strong {C}>%(TEXT)</strong>",
    IMAGE_FIGURE_DECORATIVE: 'Image is marked as <strong>decorative</strong> and will be ignored by assistive technology. <hr> Although a <strong>caption</strong> was provided, the image should also have alt text in most cases. <ul><li>The alt text should provide a concise description of what is in the image.</li><li>The caption should usually provide context to relate the image back to the surrounding content, or give attention to a particular piece of information.</li></ul> Learn more: <a href="https://thoughtbot.com/blog/alt-vs-figcaption#the-figcaption-element">alt versus figcaption.</a>',
    IMAGE_FIGURE_DUPLICATE_ALT: 'Do not use the exact same words for both the alt and caption text. Screen readers will announce the information twice.<ul><li>The alt text should provide a concise description of what is in the image.</li><li>The caption should usually provide context to relate the image back to the surrounding content, or give attention to a particular piece of information.</li></ul> Learn more: <a href="https://thoughtbot.com/blog/alt-vs-figcaption#the-figcaption-element">alt versus figcaption.</a> <hr> {ALT} <strong {C}>%(ALT_TEXT)</strong>',
    IMAGE_DECORATIVE: "Image is marked as <strong>decorative</strong> and will be ignored by assistive technology. If the image conveys a story, mood, or important information, make sure to add alt text.",
    IMAGE_DECORATIVE_CAROUSEL: "Image is marked as <strong>decorative</strong>, but all images in a carousel or gallery should include descriptive alt text to ensure an equivalent experience for everyone.",
    IMAGE_ALT_TOO_LONG: "Alt text description is <strong>too long</strong>. Alt text should be concise, yet meaningful like a <em>tweet</em> (around 100 characters). If this is a complex image or a graph, consider putting the long description of the image in the text below or an accordion component. <hr> {ALT} <strong {B}>%(altLength) Characters</strong> <strong {C}>%(ALT_TEXT)</strong>",
    IMAGE_PASS: "{ALT} <strong {C}>%(ALT_TEXT)</strong>",
    LINK_ALT_MAYBE_BAD: "Image link has alt text that may not provide useful information or contains non-descript text. Ensure the alt text describes the destination of the link. <hr> {ALT} <strong {C}>%(ALT_TEXT)</strong>",
    ALT_MAYBE_BAD: "Alt text may not provide useful information or contains non-descript text. Improve the following alt text: <hr> {ALT} <strong {C}>%(ALT_TEXT)</strong>",
    // Labels
    LABELS_MISSING_IMAGE_INPUT: "Image button is missing alt text. Please add alt text to provide an accessible name. For example: <em>Search</em> or <em>Submit</em>.",
    LABELS_INPUT_RESET: 'Reset buttons should not be used unless specifically needed because they are easy to activate by mistake. <hr> <strong>Tip!</strong> Learn why <a href="https://www.nngroup.com/articles/reset-and-cancel-buttons/">Reset and Cancel buttons pose usability issues.</a>',
    LABELS_ARIA_LABEL_INPUT: "Input has an accessible name, although please ensure there is a visible label too. <hr> <strong {B}>Accessible Name</strong> <strong {C}>%(TEXT)</strong>",
    LABELS_NO_FOR_ATTRIBUTE: "There is no label associated with this input. Add a <code>for</code> attribute to the label that matches the <code>id</code> of this input. <hr> <strong {B}>ID</strong> <strong {C}>#%(id)</strong>",
    LABELS_MISSING_LABEL: "There is no label associated with this input. Please add an <code>id</code> to this input, and add a matching <code>for</code> attribute to the label.",
    LABELS_PLACEHOLDER: 'Disappearing placeholder text makes it hard for people to remember what information belongs in a field and to identify and correct validation issues. Instead, consider using a permanently visible hint before the form field. <hr> Learn more: <a href="https://www.nngroup.com/articles/form-design-placeholders/">Placeholders in form fields are harmful.</a>',
    ARIA_INPUT_FIELD_NAME: 'ARIA input or toggle field is missing an accessible name. To fix, provide a valid <code>aria-labelledby</code>, <code>aria-label</code>, or <code>title</code> attribute. If the input is toggleable (e.g., checkbox, switch, radio), adding visible inner text will also resolve this. <div class="cp-none"><hr> <strong {B}>Element</strong> <pre><code>%(EL)</code></pre></div>',
    // Embedded content
    EMBED_VIDEO: "Please ensure <strong>all videos have closed captioning.</strong> Providing captions for all audio and video content is a mandatory Level A requirement. Captions support people who are D/deaf or hard-of-hearing.",
    EMBED_AUDIO: "Please ensure to provide a <strong>transcript for all podcasts.</strong> Providing transcripts for audio content is a mandatory Level A requirement. Transcripts support people who are D/deaf or hard-of-hearing, but can benefit everyone. Consider placing the transcript below or within an accordion panel.",
    EMBED_DATA_VIZ: `Data visualization widgets like this are often problematic for people who use a keyboard or screen reader to navigate, and can present significant difficulties for people who have low vision or colorblindness. It's recommended to provide the same information in an alternative (text or table) format below the widget. <hr> Learn more about <a href="https://www.w3.org/WAI/tutorials/images/complex">complex images.</a>`,
    EMBED_MISSING_TITLE: 'Embedded content requires an accessible name that describes its contents. Please provide a unique <code>title</code> or <code>aria-label</code> attribute on the <code>&lt;%(ELEMENT)&gt;</code> element. Learn more about <a href="https://web.dev/learn/accessibility/more-html#iframes">iFrames.</a>',
    EMBED_GENERAL: 'Unable to check embedded content. Please make sure that images have alt text, videos have captions, text has sufficient contrast, and interactive components are <a href="https://webaim.org/techniques/keyboard/">keyboard accessible.</a>',
    EMBED_UNFOCUSABLE: '<code>&lt;iframe&gt;</code> with focusable elements should not have <code>tabindex="-1"</code>. The embedded content will not be keyboard accessible.',
    EMBED_VIDEO_AUTOPLAY: 'Auto-playing videos that cannot be paused can distract people and interfere with screen readers. Please ensure users can stop the video by adding the <code>controls</code> attribute, providing a visible pause button, or removing the <code>autoplay</code> attribute. <hr> Learn more about <a href="https://www.w3.org/WAI/WCAG21/Understanding/pause-stop-hide.html">Pause, Stop, Hide.</a>',
    // Quality assurance
    QA_BAD_LINK: "Bad link found. Link appears to point to a development environment. <hr> {L} <strong {C}>%(LINK)</strong>",
    QA_STRONG_ITALICS: "Bold and italic tags have semantic meaning, and should <strong>not</strong> be used to highlight entire paragraphs. Bolded text should be used to provide strong <strong>emphasis</strong> on a word or phrase. Italics should be used to highlight proper names (i.e. book and article titles), foreign words, quotes. Long quotes should be formatted as a blockquote. <hr> <strong {B}>Text</strong> <strong {C}>%(TEXT)</strong>",
    QA_PDF: 'Unable to check PDFs for accessibility. PDFs are considered web content and must be made accessible as well. PDFs often contain issues for people who use screen readers (missing structural tags or missing form field labels) and people who have low vision (text does not reflow when enlarged). <ul><li>If this is a form, consider using an accessible HTML form as an alternative.</li><li>If this is a document, consider converting it into a web page.</li></ul>Otherwise, please check <a href="https://helpx.adobe.com/acrobat/using/create-verify-pdf-accessibility.html">PDF for accessibility in Acrobat DC.</a> <hr> <strong {B}>Link text</strong> <strong {C}>%(TEXT)</strong>',
    QA_DOCUMENT: 'Unable to check document for accessibility. Linked documents are considered web content and must be made accessible as well. Please manually review this document. <ul><li>Make your <a href="https://support.google.com/docs/answer/6199477?hl=en">Google Workspace document or presentation more accessible.</a></li><li>Make your <a href="https://support.microsoft.com/en-us/office/create-accessible-office-documents-868ecfcd-4f00-4224-b881-a65537a7c155">Office documents more accessible.</a></li></ul> <hr> <strong {B}>Link text</strong> <strong {C}>%(TEXT)</strong>',
    QA_BLOCKQUOTE: "Should this blockquote be a heading? Blockquotes should be used for quotes only. If this is intended to be a heading, change this blockquote to a semantic heading (e.g. Heading 2 or Heading 3). <hr> <strong {B}>Blockquote</strong> <strong {C}>%(TEXT)</strong>",
    QA_FAKE_HEADING: "Is this a heading? A line of bold or large text might look like a heading, but someone using a screen reader cannot tell that it is important or jump to its content. Bold or large text should never replace semantic headings (Heading 2 to Heading 6). <hr> <strong {B}>Text</strong> <strong {C}>%(TEXT)</strong>",
    QA_FAKE_LIST: 'Are you trying to create a list? Possible list item found: <strong {C}>%(PREFIX)</strong> <hr> <strong {B}>Text</strong> <strong {C}>%(TEXT)</strong> <hr> Make sure to use semantic lists by using the bullet or number formatting buttons instead. When using a semantic list, assistive technologies are able to convey information such as the total number of items and the relative position of each item in the list. Learn more about <a href="https://www.w3.org/WAI/tutorials/page-structure/content/#lists">semantic lists.</a>',
    QA_UPPERCASE: "Found all caps. Some screen readers may interpret all caps text as an acronym and will read each letter individually. Additionally, some people find all caps more difficult to read and it may give the appearance of SHOUTING. <hr> <strong {B}>Text</strong> <strong {C}>%(TEXT)</strong>",
    QA_UNDERLINE: "Underlined text can be confused with links. Consider using a different style such as <code>&lt;strong&gt;</code><strong>strong importance</strong><code>&lt;/strong&gt;</code> or <code>&lt;em&gt;</code><em>emphasis</em><code>&lt;/em&gt;</code>. <hr> <strong {B}>Text</strong> <strong {C}>%(TEXT)</strong>",
    QA_SUBSCRIPT: "The subscript and superscript formatting options should only be used to change the position of text for typographical conventions or standards. It should <strong>not</strong> solely be used for presentation or appearance purposes. Formatting entire sentences poses readability issues. Appropriate use cases would include displaying exponents, ordinal numbers such as 4<sup>th</sup> instead of fourth, and chemical formulas (e.g. H<sub>2</sub>O). <hr> <strong {B}>Text</strong> <strong {C}>%(TEXT)</strong>",
    QA_IN_PAGE_LINK: "Broken same-page link. This link tries to navigate to a section of the page that cannot be found. To fix this, make sure the link matches the <code>id</code> of the element you want to jump to. <hr> <strong {B}>ID</strong> <strong {C}>#%(ID)</strong>",
    QA_NESTED_COMPONENTS: "Avoid nesting interactive layout components, such as placing accordions within other accordions, or placing tabs inside accordions and vice versa. This can complicate navigation, increase cognitive overload, and lead to people overlooking content.",
    QA_JUSTIFY: "Avoid using justified text, which aligns to both the left and right margins. This can be difficult for some people to read due to the uneven spaces between words. Use left-aligned text for better readability. <hr> <strong {B}>Text</strong> <strong {C}>%(TEXT)</strong>",
    QA_SMALL_TEXT: "Small text is harder to read, particularly for those with low vision. To ensure better readability, avoid using font sizes smaller than the default. <hr> <strong {B}>Text</strong> <strong {C}>%(TEXT)</strong>",
    // Shared
    LINK_TEXT: "<strong {B}>Link text</strong> <strong {C}>%(TEXT)</strong>",
    ACC_NAME: "<strong {B}>Accessible Name</strong> <strong {C}>%(TEXT)</strong>",
    ACC_NAME_TIP: `<hr><strong>Tip!</strong> The "accessible name" is the final label that gets communicated to people who use assistive technology. This helps them understand the element's purpose.`,
    HIDDEN_FOCUSABLE: 'This element can receive keyboard focus, but is hidden from screen readers by an <code>aria-hidden="true"</code> attribute (on itself or a parent container). To fix, either remove the aria-hidden attribute or remove the element from the tab order. <div class="cp-none"><hr> <strong {B}>Element</strong> <pre><code>%(EL)</code></pre></div> <hr> Learn more about the <a href="https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-hidden">aria-hidden attribute.</a>',
    // Developer checks
    DUPLICATE_ID: "Found <strong>duplicate ID</strong>. Duplicate ID errors are known to cause problems for assistive technologies when they are trying to interact with content. Please remove or change the following ID. <hr> <strong {B}>ID</strong> <strong {C}>#%(id)</strong>",
    UNCONTAINED_LI: "All <code>&lt;li&gt;</code> list items must be placed inside <code>&lt;ul&gt;</code> unordered or <code>&lt;ol&gt;</code> ordered elements. This structure helps screen readers announce the list and its items accurately. <hr> <strong {B}>List item</strong> <strong {C}>%(TEXT)</strong>",
    TABINDEX_ATTR: "Element should not have a <code>tabindex</code> attribute greater than 0.",
    SVG_NO_ACCESSIBLE_NAME: `Some screen readers will announce this SVG as an unlabeled image because it lacks an accessible name and is not hidden. Add an accessible label (or <code>&lt;title&gt;</code>) if it conveys meaning, or hide it from screen readers if it's purely decorative (<code>aria-hidden="true"</code>). <hr> Learn more about <a href="https://a11y-101.com/development/svg">accessible SVGs.</a>`,
    SUMMARY_EMPTY: "Summary element within the <code>&lt;details&gt;</code> has no accessible name. Add descriptive text inside the <code>&lt;summary&gt;</code> element.",
    // Meta checks
    META_TITLE: 'Missing page title! Please provide a <a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/title">page title.</a>',
    META_TITLE_UNDESCRIPTIVE: 'The page title "<em>%(TEXT)</em>" may not be descriptive or convey the subject or purpose of the page. Page titles should be unique, concise, and clearly describe the page content. Learn more about <a href="https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html">meaningful page titles.</a>',
    META_SCALABLE: 'Remove the <code>user-scalable="no"</code> parameter in the <a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Viewport_meta_tag">viewport meta tag</a> in order to allow zooming.',
    META_MAX: 'Ensure the <code>maximum-scale</code> parameter in the <a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Viewport_meta_tag">viewport meta tag</a> is not less than 2.',
    META_LANG: 'Page language not declared! Please <a href="https://www.w3.org/International/questions/qa-html-language-declarations">declare language on the HTML tag.</a>',
    META_REFRESH: "Page should not automatically refresh using a meta tag.",
    META_LANG_SUGGEST: "The following language code <code>%(CODE)</code> is not valid. Did you mean <code>%(CODE)</code>?",
    META_LANG_VALID: 'The language code for this element is not valid. To fix, replace the lang attribute with a valid language code. <div class="cp-none"><hr> <strong {B}>Element</strong> <code>&lt;%(ELEMENT) lang="%(CODE)"&gt;</code></div> <hr> Learn more about <a href="https://www.w3.org/International/questions/qa-html-language-declarations">declaring language in HTML.</a>',
    // Buttons
    BTN_EMPTY: "Button is missing an accessible name that describes its purpose.",
    BTN_EMPTY_LABELLEDBY: "Button has an <code>aria-labelledby</code> value that is empty or does not match the <code>id</code> value of another element on the page.",
    BTN: "button",
    BTN_TIP: ' Learn how to make an <a href="https://www.sarasoueidan.com/blog/accessible-icon-buttons/">accessible button.</a>',
    BTN_ROLE_IN_NAME: 'Do not include the word "button" in the name of a button. Screen readers already convey the role of an element in addition to its name. <hr> <strong {B}>Accessible Name</strong> <strong {C}>%(TEXT)</strong>',
    LABEL_IN_NAME: "The visible text for this element appears to be different than the accessible name, which may cause confusion for assistive technologies users. Please review: <hr> <strong {B}>Text</strong> <strong {C}>%(TEXT)</strong> <hr> <strong {B}>Accessible Name</strong> <strong {C}>%(TEXT)</strong>",
    LINK_MAYBE_BUTTON: `This link has an invalid target. Although the accessible name or its attributes suggests that this might not be a link at all, and instead controls some scripted behaviour on the page. To fix, replace the link with an <a href="https://www.w3.org/WAI/ARIA/apg/patterns/button/">accessible button</a>, or correct the link's destination. <hr> <strong {B}>Accessible Name</strong> <strong {C}>%(TEXT)</strong> <hr> <strong>Tip!</strong> Assistive technologies treat buttons and links differently. Using the correct HTML element ensures users know which keyboard shortcuts to use and what action will trigger.`,
    // Tables
    TABLES_SINGLE_COLUMN: 'Is this a table? Single-column tables are often used for layout or lists rather than tabular data. This may be confusing for people using screen readers, who have to stop and listen to structural descriptions intended for data grids, for example <em>"table, 5 rows, 1 column"</em>. Remove the table and use a list instead.',
    TABLES_SINGLE_CELL: 'Is this a table? Single-cell tables are often used for visual borders or callout containers rather than tabular data. This may be confusing for people using screen readers, who have to stop and listen to structural descriptions intended for data grids: <em>"Table, 1 row, 1 column, Row 1 Column 1."</em> Remove the table and use other styling options to bring attention to this content.',
    TABLES_MISSING_HEADINGS: 'Missing table headers! Accessible tables need HTML markup that indicates header cells and data cells which defines their relationship. This information provides context to people who use assistive technology. Tables should be used for tabular data only. <hr> Learn more about <a href="https://www.w3.org/WAI/tutorials/tables/">accessible tables.</a>',
    TABLES_SEMANTIC_HEADING: 'Semantic headings such as Heading 2 or Heading 3 should only be used for sections of content; <strong>not</strong> in HTML tables. Indicate table headings using the <code>&lt;th&gt;</code> element instead. <hr> Learn more about <a href="https://www.w3.org/WAI/tutorials/tables/">accessible tables.</a>',
    TABLES_EMPTY_HEADING: 'Empty table header found! Table headers should <strong>never</strong> be empty. It is important to designate row and/or column headers to convey their relationship. This information provides context to people who use assistive technology. Please keep in mind that tables should be used for tabular data only. <hr> Learn more about <a href="https://www.w3.org/WAI/tutorials/tables/">accessible tables.</a>',
    TABLES_INVALID_HEADERS_REF: 'This table is attempting to label a specific data cell with a specific header cell, but the header ID cannot be found. Make sure each <code>headers</code> attribute matches the ID of a header cell in the same table. <hr> <strong {B}>Headers</strong> <code>%(VALUE)</code> <hr> <strong>Tip!</strong> <a href="https://www.w3.org/WAI/WCAG22/Techniques/html/H43">Using manual ID references</a> to associate data cells with header cells is complicated and fragile. When possible, break complex data into smaller tables with simple header rows and columns.',
    // Contrast
    CONTRAST_NORMAL: "Normal-sized text should have at least a %(RATIO) ratio.",
    CONTRAST_LARGE: "Large-sized text should have at least a %(RATIO) ratio.",
    CONTRAST_ERROR: "Text does not have enough contrast with the background, making it harder to read.",
    CONTRAST_WARNING: "The contrast of this text is unknown and needs to be manually reviewed. Ensure the text and the background have strong contrasting colors.",
    CONTRAST_ERROR_GRAPHIC: "Graphic does not have enough contrast with the background, making it harder to see.",
    CONTRAST_WARNING_GRAPHIC: "The contrast of this graphic is unknown and needs to be manually reviewed.",
    CONTRAST_TIP_GRAPHIC: "Graphics and user interface elements should have at least a 3:1 ratio.",
    CONTRAST_OPACITY: "Increase the opacity for better visibility.",
    CONTRAST_APCA: "This is not enough contrast for any size text. Consider using this color and text size combination?",
    CONTRAST_COLOR: "Consider using this color instead?",
    CONTRAST_SIZE: "Consider making the text size larger for this color combination?",
    CONTRAST_PLACEHOLDER: "Placeholder text within this input does not have enough contrast with the background, making it harder to read.",
    CONTRAST_PLACEHOLDER_UNSUPPORTED: "The contrast of this placeholder text is unknown and needs to be manually reviewed. Ensure the text and the background have strong contrasting colours.",
    CONTRAST_INPUT: "Text within this input does not have enough contrast with the background, making it harder to read.",
    CONTRAST: "Contrast",
    UNKNOWN: "Unknown",
    FG: "Foreground",
    BG: "Background",
    NO_SUGGESTION: "No accessible combination can be found by changing the text color. Try changing the background color.",
    // Language of parts
    PAGE_LANG_CONFIDENCE: 'More than half of the text on this page appears to be %(LIKELY_LANG), but the declared page language is %(PAGE_LANG). Consider updating the <a href="https://www.w3.org/International/questions/qa-html-language-declarations">declared page language</a> to match the content.',
    LANG_OF_PARTS: "The page language was declared as %(PAGE_LANG), but this content appears to be %(LIKELY_LANG). Ensure the content is tagged appropriately. <hr> <strong {B}>Text</strong> <strong {C}>%(TEXT)</strong>",
    LANG_MISMATCH: "This content appears to be %(DETECTED_LANG), however, it was tagged as %(WRONG_LANG). <hr> <strong {B}>Text</strong> <strong {C}>%(TEXT)</strong>",
    LANG_OF_PARTS_ALT: "This alt text appears to be %(LIKELY_LANG), but the page language was declared as %(PAGE_LANG). Ensure the alt text is in the same language as the rest of the page. <hr> {ALT} <strong {C}>%(ALT)</strong>",
    LANG_TIP: '<hr><strong>Tip!</strong> Screen readers pronounce words using language tags. Pronouncing a language with a mismatched language pack produces unintelligible speech. Learn more about <a href="https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html">language of parts.</a>',
    LANG_UNSUPPORTED: "Language-related accessibility checks were skipped because automatic language detection isn’t supported in this browser."
  };
  const Sa11yStrings = {
    strings: {
      ...ui,
      ...ruleset,
      ...tooltip
    },
    ruleset
  };
  const testNames = {
    ALT_FILE_EXT: "This alt text is a filename, not a description",
    ALT_MAYBE_BAD: "Is this a clear and concise description of the image?",
    ALT_MAYBE_BAD_WARNING: "Is this a clear and concise description of the image?",
    ALT_PLACEHOLDER: "This alt text may be a placeholder",
    ALT_UNPRONOUNCEABLE: "This alt text is unpronounceable",
    ARIA_INPUT_FIELD_NAME: "This custom input field is missing a label",
    BTN_EMPTY: "Button is missing an accessible label",
    BTN_UNPRONOUNCEABLE: "This button is unpronounceable",
    BTN_EMPTY_LABELLEDBY: "Button has an invalid ARIA label",
    BTN_ROLE_IN_NAME: 'Button name repeats the word "button"',
    CONTRAST_ERROR: "Text does not have enough contrast to be easily legible",
    CONTRAST_ERROR_GRAPHIC: "Graphic or icon does not have enough contrast",
    CONTRAST_INPUT: "Input does not provide enough contrast to be easily legible",
    CONTRAST_PLACEHOLDER: "Placeholder text does not have enough contrast to be easily legible",
    CONTRAST_PLACEHOLDER_UNSUPPORTED: "Does this placeholder text have enough contrast?",
    CONTRAST_WARNING: "Does this text have enough contrast?",
    CONTRAST_WARNING_GRAPHIC: "Does this graphic or icon have enough contrast?",
    DUPLICATE_ID: "Duplicate ID attribute",
    DUPLICATE_TITLE: "This link has a tooltip with the same text as the link",
    EMBED_AUDIO: "Does this audio have a transcript?",
    EMBED_DATA_VIZ: "Is this visualization accessible?",
    EMBED_GENERAL: "Is this an approved embed provider?",
    EMBED_MISSING_TITLE: 'Frame missing "title" attribute',
    EMBED_UNFOCUSABLE: 'Frame with tabindex="-1" will not be keyboard accessible.',
    EMBED_VIDEO: "Is this video accurately captioned?",
    EMBED_VIDEO_AUTOPLAY: "Is there a way for users to pause this video?",
    HEADING_EMPTY: "This heading has no text",
    HEADING_EMPTY_WITH_IMAGE: "This image is used as a heading, so it needs alt text",
    HEADING_FIRST: "The first heading on this page is a subheading",
    HEADING_LONG: "Can this heading be shorter?",
    HEADING_MISSING_ONE: "This page is missing a Heading 1",
    HEADING_SKIPPED_LEVEL: "This heading is tagged at the wrong level",
    HEADING_UNPRONOUNCEABLE: "This heading is unpronounceable",
    HIDDEN_FOCUSABLE: "This element cannot be described by screen readers",
    IMAGE_ALT_TOO_LONG: "Can this alt text be shorter?",
    IMAGE_DECORATIVE: "Is this image actually meaningless?",
    IMAGE_DECORATIVE_CAROUSEL: "Image in a carousel or gallery marked as decorative",
    IMAGE_FIGURE_DECORATIVE: "This captioned image has no alt text",
    IMAGE_FIGURE_DUPLICATE_ALT: "Alt text should not be the same as caption text",
    LABELS_ARIA_LABEL_INPUT: "Is there a visible label for this field?",
    LABELS_PLACEHOLDER: "Prefer visible labels to placeholders",
    LABELS_INPUT_RESET: "Is this reset button needed?",
    LABEL_IN_NAME: "Visible label does not match invisible label",
    LABELS_MISSING_IMAGE_INPUT: "This image input is missing alt text",
    LABELS_MISSING_LABEL: "This input has an empty label",
    LABELS_NO_FOR_ATTRIBUTE: "This input is not connected to a label",
    LANG_MISMATCH: "Language tag does not match the content",
    LANG_OF_PARTS: "This content appears to be in a different language",
    LANG_OF_PARTS_ALT: "This alt text appears to be in a different language",
    LINK_ALT_FILE_EXT: "Alt text used as a link should not be a URL",
    LINK_ALT_MAYBE_BAD: "This linked alt might not be clear and concise",
    LINK_ALT_MAYBE_BAD_WARNING: "This linked alt might not be clear and concise",
    LINK_ALT_UNPRONOUNCEABLE: "Linked images need pronounceable alt text",
    LINK_CLICK_HERE: 'This link contains "click here"',
    LINK_DOI: "Link article titles, not DOI numbers",
    LINK_EMPTY: "This link contains no words",
    LINK_EMPTY_LABELLEDBY: 'Link with invalid "aria-labelledby" attribute',
    LINK_EMPTY_NO_LABEL: "This link needs a label",
    LINK_UNPRONOUNCEABLE: "This link is unpronounceable",
    LINK_FILE_EXT: "Link points to a file without warning",
    LINK_IDENTICAL_NAME: "Links with the same name go to different URLs",
    LINK_IMAGE_ALT: "Does this alt text describe the link or the image?",
    LINK_IMAGE_ALT_AND_TEXT: "Does this alt text make sense as part of this link?",
    LINK_IMAGE_LONG_ALT: "Can this linked alt text be shorter?",
    LINK_IMAGE_NO_ALT_TEXT: "This linked image needs alt text",
    LINK_IMAGE_TEXT: "Does this linked image need a description?",
    LINK_LABEL: "Link label",
    LINK_MAYBE_BUTTON: "Is this link actually a button?",
    LINK_NEW_TAB: "Does this link open a new tab without warning?",
    // Link checker results (see rulesets/broken-links.js).
    HREF_BROKEN: "This link is broken",
    HREF_UNPUBLISHED: "Did you mean to link to an unpublished page?",
    HREF_MARKED_BROKEN: "This link was marked broken by an editor",
    HREF_ACCESS: "Did you mean to link to password-protected content?",
    HREF_UNVERIFIABLE: "This link needs a manual check",
    HREF_REDIRECT: "This link redirects to a different site",
    HREF_SERVER_ERROR: "The linked site may be down",
    // Link checker results on embedded content (brokenLinksEmbeds).
    SRC_BROKEN: "This embedded content is missing",
    SRC_UNPUBLISHED: "Did you mean to embed unpublished content?",
    SRC_MARKED_BROKEN: "This embed was marked broken by an editor",
    SRC_ACCESS: "Did you mean to embed password-protected content?",
    SRC_UNVERIFIABLE: "This embed needs a manual check",
    SRC_REDIRECT: "This embed redirects to a different site",
    SRC_SERVER_ERROR: "The embedded site may be down",
    // Link checker reasons, which refine the statuses above.
    HREF_BAD_HOST: "This link is broken",
    HREF_MALFORMED: "This link address has a typo",
    HREF_SCHEME_TYPO: "This link address starts with a typo",
    HREF_MISSING_HTTPS: 'This link is missing "https://"',
    HREF_MISSING_MAILTO: 'This email link is missing "mailto:"',
    HREF_EMAIL_INVALID: "This email link has no valid address",
    HREF_PHONE_INVALID: "This phone link has no number to dial",
    HREF_LOCAL_FILE: `This link points to a file on someone's computer`,
    HREF_PRIVATE: "This link needs a manual check",
    HREF_USERINFO: "This link contains a username or password",
    HREF_FTP: "FTP links no longer open in browsers",
    HREF_APP_LINK: "This link opens an app",
    HREF_REDIRECT_APP: "This link redirects to an app or email address",
    HREF_UNALIASED: "This link uses an unaliased system path",
    LINK_PLACEHOLDER_ALT: "This linked alt text may be a placeholder",
    LINK_STOPWORD: "This link only contains generic words",
    LINK_STOPWORD_ARIA: "The purpose of this link is visually hidden",
    LINK_SUS_ALT: `Does this image's alt describe the image or the link?`,
    LINK_SYMBOLS: "Are the symbols or emoji in this link meaningful?",
    LINK_URL: "Link text should not be a URL",
    META_LANG: "Meta tag for page language missing",
    META_LANG_SUGGEST: "Did you mean a different language code?",
    META_LANG_VALID: "Invalid language code",
    META_MAX: "Meta tag limits how much users can enlarge text",
    META_REFRESH: "Meta tag automatically refreshes page",
    META_SCALABLE: "Meta tag prevents users from enlarging text",
    META_TITLE: "Meta tag for page title missing",
    META_TITLE_UNDESCRIPTIVE: "Does the page title uniquely describe the content?",
    MISSING_ALT: "Invalid HTML: image has no alt attribute",
    MISSING_ALT_LINK: "Invalid HTML: linked image missing alt attribute",
    MISSING_ALT_LINK_HAS_TEXT: "Invalid HTML: image in link missing alt attribute",
    PAGE_LANG_CONFIDENCE: "Page language may not match the content",
    QA_BAD_LINK: "This link target may be invalid",
    QA_BLOCKQUOTE: "Should this quote be a heading?",
    QA_DOCUMENT: "Has this document been tagged for screen readers?",
    QA_FAKE_HEADING: "Should this bold text be a heading?",
    QA_FAKE_LIST: "Should this have list formatting?",
    QA_IN_PAGE_LINK: "Broken same-page link",
    QA_JUSTIFY: "Do not justify text",
    QA_NESTED_COMPONENTS: "Nested interactive layout components",
    QA_NO_SUBHEADINGS: "Does this long text need subheadings?",
    QA_PDF: "Is there an alternative for this PDF?",
    QA_SMALL_TEXT: "Text is too small",
    QA_STRONG_ITALICS: "Large blocks of emphasized text are harder to read",
    QA_SUBSCRIPT: "Do not use sub/superscript as visual formatting",
    QA_UNDERLINE: "Only links should be underlined",
    QA_UPPERCASE: "Is this uppercase text needed?",
    SUMMARY_EMPTY: "This details element is missing its summary",
    SUS_ALT: "Are there redundant words in this alt text?",
    SVG_NO_ACCESSIBLE_NAME: "This SVG has no accessible name",
    TABINDEX_ATTR: "Tabindex overrides interrupt the focus order",
    TABLES_EMPTY_HEADING: "This header cell needs text",
    TABLES_INVALID_HEADERS_REF: "This table has an invalid headers attribute",
    TABLES_MISSING_HEADINGS: "This table needs a header row and/or column",
    TABLES_SEMANTIC_HEADING: "Content headings should not be used inside tables",
    TABLES_SINGLE_CELL: "Use another element instead of a single cell table",
    TABLES_SINGLE_COLUMN: "Use another element instead of a single column table",
    UNCONTAINED_LI: "Invalid HTML list"
  };
  const why = {
    fix: `<strong class="badge">To fix</strong> `,
    buttons: `<div class="why"><p>Tip: the accessible name for a button should make it clear what it will do when clicked. If that changes, the current state should be clear:</p><ul><li>Buttons that update labels:<br>"Play/Pause," "Show details/Hide details"</li><li>Buttons that <a href="https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/button_role#associated_aria_roles_states_and_properties">update state</a>:<br>"Play/Play, pressed," "Details, collapsed/Details, expanded."</li></ul></div>`,
    headings: `<div class="why"><p>Tip: headings and subheadings organize content into a nested outline. Screen reader users rely on this outline to understand and explore pages:</p><ul><li>Heading level 1: page titles<ul><li>Heading level 2: major topics<ul><li>Heading level 3: subtopics</li></ul></li></ul></li></ul></div>`,
    images: `<div class="why"><p>Tip: describe what an image means, not just what it contains, when writing an alt. Depending on context, a photo of a child kicking a ball might mean:</p><ul><li>They played in the pouring rain.</li><li>The new team uniforms have cool dragon logos.</li><li>She kicked the game-winning goal from the left sideline!</li></ul></div>`,
    links: `<div class="why"><p>Tip: readers skim by links and use in-page search to find links by name, so effective links are meaningful, unique and concise:</p><ul><li>Ideal: "Learn about <a href="https://webaim.org/techniques/hypertext/link_text">meaningful links</a>"</li><li>Not unique: "Click <a href="https://webaim.org/techniques/hypertext/link_text">here</a> to learn about meaningful links."</li>
	<li>Not concise: "<a href="https://webaim.org/techniques/hypertext/link_text">Click here to learn more about meaningful links</a>"</li></ul></div>`,
    imageLinks: `<div class="why"><p>Tip: the purpose of alt text is to provide an alternative for what an image means, not what it contains. The meaning of a linked image is the link destination:</p><ul><li>"<em>A magnifying glass</em>" describes an image, not a link.</li><li>"<em>A magnifying glass search</em>" confusingly describes both.</li><li>"<em>Search</em>" describes the link destination accurately.</li></ul></div>`
  };
  const tips = {
    ALT_FILE_EXT: `<p><span hidden>%(alt)</span><strong>Alt text:</strong> <i>%(ALT_TEXT)</i></p><p>Screen readers will attempt to pronounce this url, often one letter at a time. This probably does not provide the same meaning as seeing the image.</p><p>${why.fix}Concisely describe what this image means, in this context.</p>${why.images}`,
    ALT_MAYBE_BAD: `<p><strong>Alt text:</strong> <i>%(alt)</i></p><p>${why.fix}Concisely describe what this image means, in this context.</p>${why.images}`,
    ALT_MAYBE_BAD_WARNING: `<p><strong>Alt text:</strong> <i>%(alt)</i></p><p>${why.fix}Concisely describe what this image means, in this context.</p>${why.images}`,
    ALT_PLACEHOLDER: `<p><strong>Alt text:</strong> <i>%(alt)</i></p><p>${why.fix}Concisely describe what this image means, in this context.</p>${why.images}`,
    ALT_UNPRONOUNCEABLE: `<p><strong>Alt text:</strong> <i>%(alt)</i></p><p>This alt text only contains unpronounceable symbols and/or spaces. Screen readers will announce that an image is present and then pause awkwardly or say something unintelligible.</p><p>${why.fix}Concisely describe what this image means, in this context.</p>${why.images}`,
    ARIA_INPUT_FIELD_NAME: `<p><strong>Element:</strong> <code>%(EL)</code></p><p>${why.fix}Provide any valid label; for custom input elements that often means inner text, or a title, aria-label or aria-labelledby attribute.</p>`,
    BTN_EMPTY: `<p>${why.fix}Use any valid method to tell screen readers what this button does, e.g. text, alt text on an icon, or a title attribute.</p>`,
    BTN_EMPTY_LABELLEDBY: `<p>This button has an <code>aria-labelledby</code> value that is empty or does not match the <code>ID</code> value of another element on the page.</p><p>${why.fix}Reconnect the ID to an element on the page, or remove this attribute and describe the button in another way.</p>`,
    BTN_TIP: `${why.buttons}`,
    BTN_ROLE_IN_NAME: `<p><strong>Label for screen readers:</strong> <i>%(TEXT)</i></p><p>Screen readers use the word "button" to announce they are describing a button, so this word is repetitive.</p><p>${why.fix}The button's label should match its action. If the visible label is an icon instead of text, label the button with the icon's meaning, e.g. "Play," "Search" or "Menu."</p>`,
    BTN_UNPRONOUNCEABLE: `<p><strong>Button text:</strong> <i>%(TEXT)</i></p><p>${why.fix}Add text, a title or an aria-label describing what it does.</p><div class="why"><p>Tip: screen readers cannot describe buttons that only contain spaces or symbols. They either fall silent ("Button, [...awkward pause where the button label should be...]"), or read the name of the symbol.</p></div>`,
    CONTRAST_WARNING: "A background image or gradient means this checker is not sure what color is behind this text. Use the color picker below to check manually.",
    DUPLICATE_ID: `<p>IDs are being used on this page for labels or link targets, which means they must be unique.</p><p>${why.fix}Change this ID: <code>#%(ID)</code></p><div class="why"><p>In most content management systems, this comes from a field called "name" or "id" in the element properties. In HTML, it is an attribute: <code>&lt;a id="MY-ID"&gt;</code></p><p><strong>Affected elements:</strong></p><div class="ed11y-related"></div></div>`,
    DUPLICATE_TITLE: `<p>${why.fix}Delete the link's text or <code>title</code> attribute.</p><div class="why"><p>Tip: <code>title</code> tooltips only appear when hovering with a mouse. They cannot be seen when navigating on a phone or with a keyboard, so many users will never see them. They should never contain unique or important information.</p></div>`,
    EMBED_AUDIO: `<p>This checker cannot tell whether an audio player has a transcript, or tell if the transcript is accurate.</p><p>${why.fix}Check to make sure that a <a href="https://www.w3.org/WAI/media/av/transcribing/">transcript or text alternative</a> is available, and make sure speakers and meaningful sound effects are accurately identified.</p>`,
    EMBED_DATA_VIZ: `<p>Embedded visualization widgets are often difficult or impossible for assistive devices to operate, can be difficult to understand for readers with low vision or colorblindness, and may require extensive horizontal scrolling on phones.</p>	<p>${why.fix}Unless this particular embed has high visual contrast, can be operated by a keyboard <strong><em>and</em></strong> described by a screen reader, add an equivalent, alternate format such as a text description, data table or downloadable spreadsheet.</p>`,
    EMBED_GENERAL: `<p>Automated checkers cannot test content inside embeds. Make sure someone has checked that all images inside this embed have alt text, videos have captions, text has sufficient contrast, and links and buttons are <a href="https://webaim.org/techniques/keyboard/">keyboard accessible</a>.</p><p>${why.fix}Mark OK after a manual review.</p>`,
    EMBED_MISSING_TITLE: `<p>Embeds need an accessible name that describes their contents for screen readers.</p><p>${why.fix}Provide a unique <code>title</code> or <code>aria-label</code> attribute.</p>`,
    EMBED_UNFOCUSABLE: `<p>This attribute tells keyboards and assistive devices to skip over the element. Remove this attribute unless the iframe has no links, buttons, form elements, or scrollable content.</p>`,
    EMBED_VIDEO: `<p>This checker cannot "see" whether videos have captions, or tell if someone has proofread them, so a manual check is needed.</p><p>${why.fix}Check to make sure that <a href="https://www.w3.org/WAI/media/av/captions/">accurate captions ("CC") or subtitles</a> are available, and make sure speakers and meaningful sound effects are accurately identified.</p>`,
    EMBED_VIDEO_AUTOPLAY: `<p>People prone to motion sickness and cognitive overload <a href="https://www.w3.org/WAI/WCAG21/Understanding/pause-stop-hide.html">need a way to pause videos</a>.</p><p>${why.fix}Add the <code>controls</code> attribute, provide a visible pause button, or remove the <code>autoplay</code> attribute.</p>`,
    HEADING_EMPTY: `<p>Empty headings create confusing gaps in the page outline.</p><p>${why.fix}Add text to this heading, or delete this empty line.</p>${why.headings}`,
    HEADING_UNPRONOUNCEABLE: `<p>Empty headings create confusing gaps in the page outline.</p><p>${why.fix}Add human-readable text to this heading, or convert it to a paragraph.</p>${why.headings}`,
    HEADING_EMPTY_WITH_IMAGE: `<p>Empty headings create confusing gaps in the page outline.</p><p>${why.fix}If this is not a heading, change its format from <code>Heading %(level)</code> to <code>Paragraph</code>. Otherwise, put the meaning of the image in its alt.</p>${why.headings}`,
    HEADING_FIRST: `${why.fix}Make sure the page title is marked as a Heading 1 or Heading 2. ${why.headings}`,
    HEADING_LONG: `<p>${why.fix}Unless this heading is a fixed reference like the title of a published article, shorten it to help people skim:<span hidden>%(drop)%(drop)</span></p><p><i>%(TEXT)</i></p>${why.headings}`,
    HEADING_MISSING_ONE: `<p>${why.fix}Tag the page title as a level 1 heading, to mark the beginning of the document outline.</p>${why.headings}`,
    HEADING_SKIPPED_LEVEL: `<p>This heading skipped from <code>level %(prevLevel)</code> to <code>level %(level)</code>. From a screen reader, this sounds like content is missing.</p><p>${why.fix}Adjust levels to form an accurate outline, without gaps.</p>${why.headings}`,
    HIDDEN_FOCUSABLE: `<p>This interactive element has an <code>aria-hidden=&quot;true&quot;</code> attribute, but is still keyboard focusable.</p><p>${why.fix}If you are <strong>intending</strong> to hide this element from screen readers, you must also add <code>tabindex=&quot;-1&quot;</code>. Otherwise, remove the <code>aria-hidden=&quot;true&quot;</code> attribute.</p><p><strong>Element:</strong> <code>%(ELEMENT)</code></p>`,
    IMAGE_ALT_TOO_LONG: `<p>This alt text is %(altLength) characters long: <i class="ed11y-small">%(ALT_TEXT)</i></p><p>${why.fix}Summarize, or move some of the description into a caption.</p><div class="why"><p>Tip: complicated images that convey more information than fit in a sentence usually need a <strong>visible</strong> caption or alternative that describes or interprets key details. It is OK to refer screen reader users to such text:</p><ul><li>"Poster for the dance on Friday; details follow in caption."</li> <li>"Chart showing issues are down 10% this year; details follow in table."</li></ul></div>`,
    IMAGE_DECORATIVE: `<p>This image has been hidden from screen readers using a blank alt. Only meaningless images like redundant icons and background textures should be hidden like this.</p><p>${why.fix}If this image adds value to the page, provide alt text.</p>${why.images}`,
    IMAGE_DECORATIVE_CAROUSEL: "Image is marked as <strong>decorative</strong>, but all images in a carousel or gallery should include descriptive alt text to ensure an equivalent experience for everyone.",
    IMAGE_FIGURE_DECORATIVE: `<p>This image will be ignored by assistive technology. Will its caption make sense without the image?</p><p>${why.fix}If the caption does not describe the image's visual meaning, provide alt text for whatever the caption does not describe.</p><div class="why"><p>Tip: images, alts and captions work together:</p><ul><li>Visible captions provide context and interpretation for an image.</li><li>Invisible alts describe an image for people who cannot see it, so they know what the caption is describing.</li></ul></div>`,
    IMAGE_FIGURE_DUPLICATE_ALT: `<p><strong>Duplicate text: </strong><i>%(ALT_TEXT)</i></p><p>${why.fix}Describe any missing visual meaning in the alt.</p><div class="why"><p>Tip: images, alts and captions work together:</p><ul><li>Visible captions provide context and interpretation for an image.</li><li>Invisible alts describe an image for people who cannot see it, so they know what the caption is discussing.</li></ul></div>`,
    LABELS_ARIA_LABEL_INPUT: '<p><strong>Invisible field label:</strong> <i>%(TEXT)</i></p><p>Check to make sure there is a visible field label, that it remains when there is text in this field, and it matches the invisible field name.</p><div class="why"><p>Labeling fields with only a title or placeholder means the label visually disappears as soon as someone starts writing. This makes it difficult for people to review input when there are several fields. It also makes it easy to forget to update the invisible field label.</p></div>',
    LABELS_INPUT_RESET: `<p>Reset buttons are easy to activate by mistake, causing data loss without an opportunity to cancel or undo.</p><p>${why.fix}Unless this is resetting a single field, consider removing it or providing a method to cancel before executing the action.</p>`,
    LABELS_MISSING_IMAGE_INPUT: "Image button is missing alt text. Please add alt text to provide an accessible name. For example: <em>Search</em> or <em>Submit</em>.",
    LABELS_MISSING_LABEL: `<p>${why.fix}Add an <code>id</code> to this input, and add a matching <code>for</code> attribute to the label.</p>`,
    LABELS_NO_FOR_ATTRIBUTE: "<p>There is no label associated with this input. Add a <code>for</code> attribute to the label that matches the <code>id</code> of this input.</p><p><strong>ID:</strong> <code>#%(ID)</code></p>",
    LABELS_PLACEHOLDER: `<p>Placeholder text can be mistaken for previously entered content if it has good contrast, or be illegible if it does not. It then disappears on input, which may remove information users needed to check for errors.</p><p>${why.fix}Make sure key information like the field label, help text and format instructions remain visible when there is content in this field, and consider dropping the placeholder altogether.</p>`,
    LABEL_IN_NAME: `<p><strong>Visible text:</strong> <i>%(VISIBLE)</i></p><p><strong>Label for screen readers:</strong> <i>%(LABEL)</i></p><p>The visible text for this element appears to be different from the accessible name. This may cause confusion for screen reader users, and may break voice control.</p><p>${why.fix}Make sure the invisible label starts with the text of the visible label, and does not contain any meaningful information that is missing from the visible label.</p>`,
    LINK_ALT_FILE_EXT: `<p>This alt text is probably a filename instead of a meaningful label for a link:<br><span hidden>%(ALT)</span><i>%(alt)</i></p><p>${why.fix}Use the title of the link destination as alt text for linked images.</p><div class="why"> <p>The purpose of alt text is to provide an alternative for what an image means, not what it contains. The meaning of a linked image is the link destination:</p><ul><li>"Page with writing" describes the image, not a link.</li><li>"IMG_1234.jpg" is just a filename.</li><li>"Event registration form (.doc)" is a link destination.</li></ul></div>`,
    LINK_ALT_MAYBE_BAD: `<p><strong>Alt text:</strong> <i>%(alt)</i></p><p>${why.fix}Use the title of the link destination as alt text for linked images.</p>${why.imageLinks}`,
    LINK_ALT_MAYBE_BAD_WARNING: `<p><strong>Alt text:</strong> <i>%(alt)</i></p><p>${why.fix}Use the title of the link destination as alt text for linked images.</p>${why.imageLinks}`,
    LINK_ALT_UNPRONOUNCEABLE: `<p>The alt text within this linked image only contains unpronounceable symbols and/or spaces: <i>%(ALT_TEXT)</i></p><p>Screen readers will announce there is a link, and then be unable to describe it.</p><p>${why.fix}Use the title of the link destination as alt text for linked images.</p>${why.imageLinks}`,
    LINK_CLICK_HERE: `<p><strong>Link text:</strong> <i>%(TEXT)</i></p><p>${why.fix}Remove redundant words that distract from the link's purpose.</p>${why.links}`,
    LINK_DOI: `<p><strong>Link text:</strong> <i>%(TEXT)</i></p><p>${why.fix}Link the article title and provide the DOI number as plain text, rather than linking the DOI number and leaving the article title as plain text.</p><div class="why"><p>The <a href="https://apastyle.apa.org/style-grammar-guidelines/paper-format/accessibility/urls#:~:text=descriptive%20links">APA Style guide</a> recommends using descriptive links on websites because users skim by links and use in-page search for links by name. Users are much more likely to notice articles of interest when the title is linked.</p><p>This also allows screen readers to describe each link meaningfully, rather than speaking a meaningless sequence of numbers.</p></div>`,
    LINK_EMPTY: `<p>${why.fix}Add text describing its destination, or delete it if it is just a typo or linked space character.</p><div class="why"><p>Tip: screen readers cannot describe links that only contain spaces or symbols. They either fall silent ("Link, [...awkward pause where the link title should be...]"), or read the URL: "Link, H-T-T-P-S forward-slash forward-slash example dot com."</p><p>Note that linked space characters can be hard to delete in some content editors; it is sometimes necessary to delete "across the gap" by removing and retyping the words on both sides of a linked space.</p></div>`,
    LINK_EMPTY_LABELLEDBY: `<p>This link has an <code>aria-labelledby</code> attribute that does not match the <code>ID</code> of any element on the page.</p><p>${why.fix}Provide a valid <code>ID</code>, or remove this attribute and describe the link in another way.</p>`,
    LINK_EMPTY_NO_LABEL: `<p>${why.fix}Add text describing its destination, or delete it if it is just a typo like a linked space character.</p><div class="why"><p>Tip: screen readers cannot describe empty links. They either fall silent ("Link, [...awkward pause where the link title should be...]"), or read the URL: "Link, H-T-T-P-S forward-slash forward-slash example dot com."</p><p>Note that linked space characters can be hard to delete in some content editors; it is sometimes necessary to delete "across the gap" by removing and retyping the words on both sides of a linked space.</p></div>`,
    LINK_UNPRONOUNCEABLE: `<p><strong>Link text:</strong> <i>%(TEXT)</i></p><p>${why.fix}Add text or a title describing its destination, or delete it if it is just a typo or linked space character.</p><div class="why"><p>Tip: screen readers cannot describe links that only contain spaces or symbols. They either fall silent ("Link, [...awkward pause where the link title should be...]"), or read the name of the symbol.</p></div>`,
    LINK_FILE_EXT: `<p><strong>Link text:</strong> <i>%(TEXT)</i></p><p>This link points to a PDF or downloadable file (e.g. MP3, Zip, Word Doc) without warning.</p><p>${why.fix}Use text or an icon to <a href="https://itmaybejj.github.io/linkpurpose/">indicate the file type</a> within the link text.</p><p class="why">For large files, consider including the file size. For example: "Executive Report (PDF, 3MB)"</p>`,
    LINK_IDENTICAL_NAME: `<p><strong>Shared link text:</strong> <i>%(TEXT)</i></p><p>${why.fix}Use the destination's title or heading.</p><div class="why"><p><strong>URLs:</strong></p><div class="ed11y-related"></div></div>`,
    LINK_IMAGE_ALT: `<p><strong>Alt text:</strong> <i>%(ALT_TEXT)</i></p><p>${why.fix}Use the title of the link destination as alt text for linked images.</p>${why.imageLinks}`,
    LINK_IMAGE_ALT_AND_TEXT: `<p><strong>Alt text:</strong> <i>%(ALT_TEXT)</i></p><p><strong>Link text including alt text:</strong> <i>%(TEXT)</i></p><p>${why.fix}Modify or remove the alt text if it is adding irrelevant or redundant information.</p>${why.imageLinks}`,
    LINK_IMAGE_LONG_ALT: `<p>This alt text is %(altLength) characters long: <i class="ed11y-small">%(ALT_TEXT)</i></p><p>${why.fix}Use the title of the link destination as alt text for linked images.</p><div class="why"><p>Screen reader users often hear a list of links on the page out of context. Since the alt text of a linked image becomes the link's title in this list, it should <a href="https://webaim.org/techniques/hypertext/link_text#alt_link">describe the link's destination</a>, not the image's contents.</p></div>`,
    LINK_IMAGE_NO_ALT_TEXT: `<p>When a link is wrapped around an image, the image's alt text <a href="https://webaim.org/techniques/hypertext/link_text#alt_link">provides the link's title for screen readers</a>.</p><p>${why.fix}Use the title of the link destination as alt text for linked images.</p>${why.imageLinks}`,
    LINK_IMAGE_TEXT: "Image is marked as decorative, although the link is using the surrounding text as a descriptive label.",
    LINK_MAYBE_BUTTON: `<p><strong>Link:</strong> <i>%(TEXT)</i></p><p>This link has an invalid target, and has a name that suggests it might be working as a button or toggle instead of a link.</p><p>${why.fix}Use a <a href="https://www.w3.org/WAI/ARIA/apg/patterns/button/">&lt;button&gt;</a> instead, or correct the link's target.</p><div class="why"><p>Tip: Assistive technologies treat buttons and links differently. Using the correct HTML element ensures users know which keyboard shortcuts to use and what action will trigger.</p></div>`,
    // Link checker results. The ruleset appends the link target after these.
    HREF_BROKEN: "<p>The target page did not exist when last checked. Please confirm it is gone, then fix or remove this link:</p>",
    HREF_UNPUBLISHED: "<p>Please publish the linked page or update this link:</p>",
    HREF_MARKED_BROKEN: "<p>Please update this link if it is still broken:</p>",
    HREF_ACCESS: "<p>This link points to content that anonymous visitors cannot see. Confirm that this is intentional:</p>",
    HREF_UNVERIFIABLE: "<p>The link might be fine, but the server blocked the link checker. Please open the link and confirm it works:</p>",
    HREF_REDIRECT: "<p>Please confirm the redirect is valid, and consider updating the link to the new address.</p><p><strong>Redirects to:</strong> %(redirectsTo)</p>",
    HREF_SERVER_ERROR: "<p>The linked site returned an error or did not respond. Open the link and confirm it works:</p>",
    // Link checker results on embedded content. The ruleset appends the source after these.
    SRC_BROKEN: "<p>The embedded URL did not exist when last checked, so visitors may see an empty frame or broken player. Please confirm it is gone, then fix or remove this embed:</p>",
    SRC_UNPUBLISHED: "<p>Please publish the embedded content or update the embed URL:</p>",
    SRC_MARKED_BROKEN: "<p>Please update this embed URL if it is still broken:</p>",
    SRC_ACCESS: "<p>This embed loads content that anonymous visitors cannot see. Confirm that this is intentional:</p>",
    SRC_UNVERIFIABLE: "<p>The embed might be fine, but the server blocked the link checker. Please confirm it works as intended:</p>",
    SRC_REDIRECT: "<p>The content in this embed has been redirected to a different URL. Please update the embed code if this is still the content you want displayed.</p><p><strong>Redirects to:</strong> %(redirectsTo)</p>",
    SRC_SERVER_ERROR: `<p>The embedded content's site returned an error or did not respond. Please confirm it works:</p>`,
    HREF_BAD_HOST: "<p>The site name in this link is not valid. Look for a typo:</p>",
    HREF_MALFORMED: "<p>The address may contain a space or a character that is not allowed in links:</p>",
    HREF_SCHEME_TYPO: '<p>The start of this link (such as "https://" or "mailto:") is misspelled or incomplete, so browsers cannot open it:</p>',
    HREF_MISSING_HTTPS: '<p>Without "https://" at the start, browsers treat this address as a page on this site, and no such page exists. Add "https://" to the start of this link:</p>',
    HREF_MISSING_MAILTO: '<p>Add "mailto:" to the start of a link to an email address:</p>',
    HREF_EMAIL_INVALID: '<p>The link starts with "mailto:", so clicking it will open an email program, but it is not followed by a valid email address. If this should open a web page, replace "mailto:" with "https://":</p>',
    HREF_PHONE_INVALID: '<p>Phones can only dial digits, so this link will not place a call. After "tel:" in the link address, use only the number, such as tel:+1-555-010-0199. The visible link text can still spell a word:</p>',
    HREF_LOCAL_FILE: "<p>The link points to a file on the computer where the page was written; the link will not work for other people. Upload the file to the site and link to it there:</p>",
    HREF_PRIVATE: `<p>This link points to a private address, such as an intranet or a personal computer. Confirm that this is intentional, or link to a public address:</p>`,
    HREF_USERINFO: `<p>Anyone who can view this page can read the username or password written into this link's address. Remove it from the link and, if it is a real password, change it. This link was not checked:</p>`,
    HREF_FTP: '<p>Web browsers cannot open "ftp:" links. Check whether the file is also available at an "https://" address, or provide users with instructions for downloading file transfer software:</p>',
    HREF_APP_LINK: "<p>This link opens another program, such as a calendar, meeting or music app, instead of a web page. Confirm it opens the right app, and that visitors without that app have another way to reach this content:</p>",
    HREF_REDIRECT_APP: "<p>This link forwards visitors to an app or an email address instead of a web page. Confirm that this is intentional, or update the link.</p><p><strong>Redirects to:</strong> %(redirectsTo)</p>",
    HREF_UNALIASED: `<p><strong>Link:</strong> <code>%(LINK)</code></p><p>Use the canonical alias instead, so search engines only index the meaningful URL.</p><p>${why.fix}Click through to see where this redirects to, and then use that URL.</p>`,
    LINK_NEW_TAB: `<p><strong>Link text:</strong> <i>%(TEXT)</i></p><p>${why.fix}Set this link to open in the same tab, or <a href="https://itmaybejj.github.io/linkpurpose/">warn users</a> first.</p><div class="why"><p>Readers can always <em>choose</em> to open a link in a new tab. When a link forces open a new tab, it is often confusing or annoying, especially for assistive device users who wonder why their browser's "back" button stopped working.</p><p>Note: forms are the exception. When the user is filling out a form, opening a link in the same window could cause them to lose their work, so links within forms usually open in new tabs.</p></div>`,
    LINK_PLACEHOLDER_ALT: `<p><strong>Alt text:</strong> <i>%(alt)</i></p><p>${why.fix}Use the title of the link destination as alt text for linked images.</p>${why.imageLinks}`,
    LINK_STOPWORD: `<p>Link text: <i>%(ERROR)</i></p><p>${why.fix}Use link text that describes its destination.</p>${why.links}`,
    LINK_STOPWORD_ARIA: `<p>A different name was provided using ARIA:</p><p><strong>Visible text:</strong> <i>%(VISIBLE)</i></p><p><strong>Hidden text:</strong> <i>%(HIDDEN)</i></p><p>${why.fix}Write meaningful links for everyone, not just screen reader users, and make sure each element's <a href="https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html">visual label matches its name</a>, so that voice control users can tell their browser which link to click.</p>${why.links}`,
    LINK_SUS_ALT: `<p>Unless "<i>%(alt)</i>" describes the link's destination, this alt probably describes the image.</p><p><strong>Alt text:</strong> <i>%(ALT_TEXT)</i></p><p>${why.fix}Use the title of the link destination as alt text for linked images.</p>${why.imageLinks}`,
    LINK_SYMBOLS: `<p>Symbol found: <i>%(ERROR)</i></p><p>${why.fix}Avoid using symbols as calls to action within link text unless they are hidden from assistive technologies. Screen readers may read the symbols out loud, which can be confusing.</p>`,
    LINK_URL: `<p><strong>Link text:</strong> <i>%(TEXT)</i></p><p>${why.fix}Change this link to the title of its destination or purpose.</p><div class="why"><p>Tip: readers skim for links by name. This is especially true of screen reader users, who navigate and search using a list of on-page links.</p><p>Linked URLs cannot be skimmed or found by in-page searches, so people are less likely to find them and less likely to click them.</p></div>`,
    META_LANG: `<p>${why.fix}Add a <a href="https://www.w3.org/International/questions/qa-html-language-declarations">language attribute on the page HTML tag</a>.</p><div class="why"><p>Tip: screen readers pronounce words using language tags. Pronouncing a language with the wrong language pack produces unintelligible speech. If your language is not tagged, the screen reader will either use the browser's default language or try to guess, with unpredictable results.</p></div>`,
    META_LANG_VALID: `<p><strong>Element:</strong> <code>&lt;%(ELEMENT) lang="%(CODE)"&gt;</code></p><p>${why.fix}Replace the lang attribute with a valid language code.</p><div class="why"><p>Tip: pages and elements have <a href="https://www.w3.org/International/questions/qa-html-language-declarations">language attributes</a> so that screen readers and translation tools read the text correctly.</p></div>`,
    META_REFRESH: `<p>Pages should not automatically refresh using a meta tag. This interrupts the user without warning or the ability to prevent refresh, makes them lose their place while reading, and can reset form progress.</p><p>${why.fix}To refresh content on the same page, use AJAX to refresh sections in place without a reload, or use JavaScript to trigger the reload, so the user can be warned first and have the option to delay the event.</p>`,
    META_TITLE: `<p>${why.fix}Add a <code>&lt;title&gt;</code> tag to the page's <code>head</code> element.</p><div class="why"><p>Tip: many parts of the browsing experience depend on a <a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/title">short and unique title tag</a>:</p><ul><li>Search engines use it to title results.</li><li>Browsers use it to title tabs.</li><li>Screen readers speak it when switching tabs.</li></ul><p>Without a page title, people see/hear a raw URL instead.</p></div>`,
    META_TITLE_UNDESCRIPTIVE: `<p>The page title "<i>%(TEXT)</i>" may not be descriptive or uniquely convey the subject or purpose of this page.</p><p>${why.fix}Page titles are used by screen readers to title windows and search engines to title results. Write a page title that is unique, concise, and clearly describes the page content.</p>`,
    MISSING_ALT: `<p>When screen readers encounter an image with no alt attribute at all, they attempt to pronounce the url of the image file instead, often one letter at a time.</p>	<p>${why.fix}Concisely describe what this image means, in this context.</p>${why.images}`,
    MISSING_ALT_LINK: `<p>When screen readers encounter an image with no alt attribute at all, they attempt to pronounce the url of the image file instead, often one letter at a time. This is especially a problem for linked images.</p><p>${why.fix}Add alt text that matches the link's destination.</p>${why.imageLinks} `,
    MISSING_ALT_LINK_HAS_TEXT: `<p>This image is part of a link with text. If the visible text is sufficient to describe the link, add an empty alt (alt="") to tell screen readers to ignore this image. Otherwise, add an alt that helps describe the link's destination or purpose.</p>${why.imageLinks}`,
    QA_BAD_LINK: `<p>Link appears to point to a development environment:<br>{L} <code>%(LINK)</code></p><p>${why.fix}Change this to point to a relative path (/folder) or the public URL.</p>`,
    QA_BLOCKQUOTE: `<p><strong>Suspiciously short quotation:</strong> <i>%(TEXT)</i></p><p>${why.fix}If this is a heading and not a quotation, tag it as a heading so it appears in the page outline.</p>${why.headings}`,
    QA_DOCUMENT: `<p><strong>Link:</strong> <i>%(TEXT)</i></p><p>Linked documents are considered web content and must be made accessible as well. Check that this document has tagged its headings, table headers and image alt text.</p><div class="why"><ul><li>Make your <a href="https://support.google.com/docs/answer/6199477?hl=en">Google Workspace document or presentation more accessible.</a></li><li>Make your <a href="https://support.microsoft.com/en-us/office/create-accessible-office-documents-868ecfcd-4f00-4224-b881-a65537a7c155">Office documents more accessible.</a></li></ul></div>`,
    QA_FAKE_HEADING: `<p><strong>Bold text:</strong> <i>%(TEXT)</i></p><p>${why.fix}If this text is bold to mark a topic change, tag it as a heading so that screen reader users can use it to navigate the page.</p><div class="why"> <p>Tip: bold and italic styles provide visual emphasis, but do not automatically add text to the document's table of contents for assistive technologies.</p></div>`,
    QA_FAKE_LIST: `<p>${why.fix}If this <i>%(TEXT)</i> is part of a list, replace it with list formatting.</p><div class="why"><p>Tip: list formatting is structural, both visually and navigationally:</p> <ol><li>Lists align their indents for easy reading.</li> <li>Lists are machine-readable. Screen readers orient their users by regularly announcing their position in the list ("item 3 of 7").</li></ol> <p>&nbsp;&nbsp;&nbsp;3. But a sentence with a number in front of it like this does not indent its second line on overflow, and is not included in the count of items for screen reader users.</p></div> `,
    QA_IN_PAGE_LINK: `<p><strong>URL:</strong> <i>#%(ID)</i></p><p><strong>Link:</strong> <code>%(TEXT)</code></p><p>The link target does not match any elements on this page.</p><div class="why"><p>Note for developers: if this is not a normal link, and the link target is a placeholder for a JavaScript event, make sure to test that it works when clicked with a keyboard before adding this to the checker ignore list.</p></div>`,
    QA_JUSTIFY: `<p>Justified text inserts extra spaces to align paragraphs to both the left and right margins. The irregular gaps from line to line make the text more difficult to read for many people.</p><p>${why.fix}Use left-aligned text.</p>`,
    QA_NESTED_COMPONENTS: "Avoid nesting interactive layout components, such as placing accordions within other accordions, or placing tabs inside accordions and vice versa. This can complicate navigation, increase cognitive overload, and lead to people overlooking content.",
    QA_NO_SUBHEADINGS: `<p>This text runs for %(WORDS) words without a heading. Long blocks of text are hard to skim, for visitors and for search engines.</p><p>${why.fix}Add a subheading at least every %(MAX) words, where the topic changes.</p>${why.headings}`,
    QA_PDF: `<p><strong>Link:</strong> <i>%(TEXT)</i></p><p>${why.fix}Do one of the following:</p><ul><li>Link to a Web page instead,</li><li><em>Also</em> link to a Web page or editable document, so this PDF is only the "printable" option, or</li><li>At a minimum make sure this PDF is readable with screen readers by <a href='https://webaim.org/techniques/acrobat/' target='_blank'>manually checking that it has been tagged</a> with headings, column reading order, table headers, and alt text.</li>	</ul>	<div class="why"><p>Tip: mobile and assistive device users almost universally prefer Web pages to PDFs. PDFs do not reflow for mobile devices, and are often missing tags that must be present to navigate their text with screen readers.</p></div>`,
    QA_SMALL_TEXT: `<p><strong>Text:</strong> <i>%(TEXT)</i></p><p>${why.fix}Stay above 80% of the default font size. Small text is hard to read, particularly for those with low vision.</p>`,
    QA_STRONG_ITALICS: `<p><strong>Text:</strong> <i>%(TEXT)</i></p><p>${why.fix}Reserve bold and italic for key words and phrases.</p><div class="why"><p>Note: if this is a quotation, the blockquote tag can be used to set it apart.</p></div>`,
    QA_SUBSCRIPT: `<p><strong>Text:</strong> <i>%(TEXT)</i></p><p>Subscript and superscript formatting makes text too small to be easily read for many people. It should only be used for individual words or phrases, such as ordinal numbers (4<sup>th</sup>), chemical formulas (H<sub>2</sub>O) and references to footnotes.</p>`,
    QA_UNDERLINE: `<p>Underlined text on the Web is used for links, not emphasis. Users will think they can click this: <i><u>%(TEXT)</u></i></p><p>${why.fix} Use <strong>bold</strong> or <em>italic</em> for emphasis, and headings for structure.</p><div class="why"><p>Note: screen readers do not announce visual-only formatting like underlines. Only headings add text to the page outline.</p></div>`,
    QA_UPPERCASE: `<p><strong>Text:</strong> <i>%(TEXT)</i></p><p>${why.fix}Only capitalize a few words for emphasis. LARGE BLOCKS OF UPPERCASE TEXT ARE MORE DIFFICULT TO READ, AND MANY READERS INTERPRET THEM AS SHOUTING.</p><div class="why"><p>Note: screen readers do not announce visual-only formatting like uppercase text. Use a heading style instead if this emphasized text introduces a topic change or critically important content.</p></div>`,
    SUMMARY_EMPTY: `<p>Details elements create a clickable accordion, displaying the <code>&lt;summary&gt;</code> text as a button that reveals more details. Without summary text, people using screen readers cannot hear what the button does.</p>`,
    SUS_ALT: `<p>This image's alt text includes the word "<i>%(alt)</i>." Screen readers announce they are describing an image when reading alt text, so phrases like "image of" and "photo of" are usually redundant.</p><p><strong>Alt text:</strong> <i>%(ALT_TEXT)</i></p><p>${why.fix}Concisely describe what this image means, in this context.</p><div class="why"><p>Tip: these phrases are worth keeping if the format itself is meaningful:<br>"A photo of a cat, framed and hanging on the wall."</p></div>`,
    SVG_NO_ACCESSIBLE_NAME: `<p>Some screen readers will announce this SVG as an unlabeled image because it lacks an accessible name and is not hidden. Add an accessible label (or <code>&lt;title&gt;</code>) if it conveys meaning, or hide it from screen readers if it's purely decorative (<code>aria-hidden="true"</code>).</p>`,
    TABINDEX_ATTR: `<p>Tabindex values greater than 0 move focusable elements out of their visual order, making it difficult for assistive device users to locate and operate them.</p><p>${why.fix}Change the order of elements in the HTML instead, so that focus order and reading order match.</p><div class="why"><p>Tip: the visual order of words on the page and the order keyboards tab through elements are usually the same.</p><p>Assigning a positive tabindex to an element moves it to the beginning of the tab order, <strong>but not the visual or reading order</strong>.</p></div>`,
    TABLES_EMPTY_HEADING: `<p>${why.fix}Make sure each header cell contains text.</p><div class="why"><p>Tip: screen readers use headers to orient users as they explore a table. The relevant header repeats as the cursor enters each column or row.</p></div>`,
    TABLES_INVALID_HEADERS_REF: `<p>This table is attempting to label a specific data cell with a specific header cell, but the header ID cannot be found: <code>%(VALUE)</code>.</p><p>${why.fix}Make sure each <code>headers</code> attribute matches the ID of a header cell in the same table.</p><div class="why">Tip: <a href="https://www.w3.org/WAI/WCAG22/Techniques/html/H43">using manual ID references</a> to associate data cells with header cells is complicated and fragile. When possible, break complex data into smaller tables with simple header rows and columns.</div>`,
    TABLES_MISSING_HEADINGS: `<p>${why.fix}Edit the table's properties and specify whether headers have been placed in the first row, column or both.</p><div class="why"> <p>Tip: screen readers use headers to orient users as they explore a table. The relevant header repeats as the cursor enters each column or row.</p><p>If this table has no headers because it is only being used for visual layout, remove the table formatting and use visual-only column formatting instead.</p></div> `,
    TABLES_SEMANTIC_HEADING: `<p>${why.fix}Remove this heading (h2, h3) formatting. Provide header rows and columns instead. If you need multiple header rows, break this into more than one table.</p><div class="why"> <p>Tip: Table headers are directional: one row or column. Content headings label all subsequent text, even in unrelated columns:</p><table><tr><th>1</th><th>2</th><th>3</th><td rowspan="2">A <strong>table header</strong> in cell 2 labels cell B. <br><br> A <strong>content heading</strong> in cell 2 labels cells 3, A, B and C, as well as this text and this tooltip's footer.</td></tr> <tr><td>A</td><td>B</td><td>C</td></tr></table> </div>`,
    TABLES_SINGLE_COLUMN: `<p>Single-column tables are often used for visual design rather than tabular data. This is confusing for people using screen readers, who have to stop and listen to structural descriptions intended for data grids, for example <em>"table, 5 rows, 1 column"</em>.</p><p>${why.fix}Remove the table formatting and use a list or other visual-only layout element.</p>`,
    TABLES_SINGLE_CELL: `<p>Single-cell tables are often copy and paste mistakes, or added for visual borders. This is confusing for people using screen readers, who have to stop and listen to structural descriptions intended for data grids: <em>"Table, 1 row, 1 column, Row 1 Column 1."</em></p><p>${why.fix}Remove the table formatting and use other styling options to bring attention to this content.</p>`
  };
  const interfaceStrings = {
    ALERT_CLOSE: "Close",
    ALT: "Alt Text: ",
    CONSOLE_ERROR: 'There is an issue with the accessibility checker on this page. Please <a class="g-link">report it on GitHub</a>. Debug information:',
    DECORATIVE: "Marked decorative",
    DISMISS: "Ignore",
    DISMISS_ALL: "On this page: ignore",
    edit_page: "Edit page",
    edit_layout: "Edit layout",
    edit_media: "Edit media",
    edit_term: "Edit term",
    edit_user: "Edit user",
    IMAGES: "Alt text",
    LINKS: "Links",
    MAIN_TOGGLE_LABEL: "Toggle accessibility tools",
    MISSING: "(missing!)",
    NOT_VISIBLE: "Note: this content may not be visible. Look for it inside the outlined container.",
    NO_IMAGES: "No images found.",
    OUTLINE: "Headings",
    PANEL_DISMISS_BUTTON: `Show %(dismissCount) hidden alerts`,
    PANEL_HEADING: "Show visualizers",
    SKIP_TO_ISSUE: "Show alert",
    buttonNext: "Next",
    buttonPrev: "Previous",
    WARNING: "Manual check",
    WARNINGS: "manual checks",
    // Not in use?
    buttonFirstContent: "Show first alert",
    buttonHideHiddenAlert: "Hide hidden alert",
    buttonHideHiddenAlerts: `Hide %(count) hidden alerts`,
    buttonShowHiddenAlert: "Show hidden alert",
    buttonToolsActive: "Hide visualizers",
    dismissActions: `Similar`,
    dismissBrokenButton: "Mark broken",
    dismissBrokenTitle: "Reports this broken link to all editors",
    dismissHideTitle: "Only hides alert for you",
    dismissOkAllButton: "On this page: mark OK",
    dismissOkButtonContent: "Mark OK",
    dismissOkTitle: "Hides alert for all editors",
    dismissOnSite: "On all pages: mark OK",
    dismissalsHeader: "Not going to fix this?",
    errorOutlinePrefixHeadingEmpty: "(empty heading)",
    errorOutlinePrefixHeadingIsLong: "(flagged for length)",
    errorOutlinePrefixSkippedLevel: "(flagged for skipped level)",
    issueContent: "Content issue",
    issueDeveloper: "Developer issue",
    issueTemplate: "Template issue",
    issueSEO: "SEO issue",
    linkBrokenBadge: "Broken link",
    linkManualBadge: "Check this link",
    linkHiddenBadge: "Hidden link alert",
    linkJumpTitle: "Jump to alert",
    relatedNext: "Highlight next",
    linkStatusBroken: "Broken",
    linkStatusUnpublished: "Unpublished",
    linkStatusMarkedBroken: "Marked broken",
    linkStatusAccess: "Restricted",
    linkStatusUnverifiable: "Unverified",
    linkStatusRedirect: "Redirected",
    linkStatusServerError: "Not responding",
    linkReasonBadHost: "Bad site name",
    linkReasonMalformed: "Malformed",
    linkReasonSchemeTypo: "Typo",
    linkReasonMissingHttps: "Missing https://",
    linkReasonMissingMailto: "Missing mailto:",
    linkReasonEmailInvalid: "Bad email",
    linkReasonPhoneInvalid: "Bad phone number",
    linkReasonLocalFile: "Local file",
    linkReasonPrivate: "Private network",
    linkReasonUserinfo: "Username or password",
    linkReasonFtp: "FTP",
    linkReasonAppLink: "Opens an app",
    linkReasonRedirectApp: "Redirects to app",
    linkDismissedOk: "Marked OK",
    linkDismissedHide: "Ignored",
    linksCheckThis: "URL to check:",
    linkRedirectOriginal: "Original:",
    main_toggle_hide: "Hide accessibility tools",
    main_toggle_hide_alerts: "Hide accessibility alerts",
    main_toggle_show: "Show accessibility tools",
    main_toggle_show_alerts: "Show accessibility alerts",
    main_toggle_1: "One accessibility alert",
    main_toggle_2: "Two accessibility alerts",
    main_toggle_plural: ` accessibility alerts`,
    MISSING_ROOT: `Editoria11y did not find any elements that matched the check area configuration: <code>%(root)</code>`,
    panelCheckAltText: "Check that each image describes what it means in context, and that there are no images of text.",
    panelCheckOutline: "This shows the heading outline. Check that it matches how the content is organized visually.",
    panelCheckLinks: "These links need a manual check. The target pages may be missing, redirected or blocking crawlers.",
    PANEL_HEADING_MISSING_ONE: "Missing Heading 1.",
    PANEL_NO_HEADINGS: "No headings found.",
    PANEL_NO_LINKS: "No flagged links found on this page.",
    reportsLink: "Open site reports",
    toggleDisabled: "No content available for Editoria11y to check.",
    transferFocus: "Edit this content",
    unDismissHideButton: "Restore this ignored alert",
    unDismissNotePermissions: "This check has been hidden by an administrator",
    unDismissOKButton: "Restore this alert marked as OK"
  };
  const englishOverrides = {
    // This is for ruleset-only overrides.
    SUS_ALT_STOPWORDS: [
      "image",
      "graphic",
      "picture",
      "photo",
      "thumbnail",
      "icon",
      "placeholder",
      "spacer",
      "tbd",
      "todo",
      "copyright",
      "courtesy of",
      "alt text"
    ],
    // todo Ed11y test used to catch these at the end as well as the beginning.
    extraPlaceholderStopWords: "placeholder, alt text, tbd, todo, to do",
    // updated
    // please add, please insert, add alt text
    // @todo: photo by, photograph by, courtesy of as separate test.
    // Strings used in tests ==============================
    // @todo after merge: discuss:
    // badEndingForAlt: ['photo', 'image', 'photograph', 'picture'],
    // @todo after merge Compare Sa11y test.
    //linksUrls: ['http:/', 'https:/', '.asp', '.htm', '.php', '.edu/', '.com/'],
    // @todo after merge Compare Sa11y test performance
    //linksMeaningless: /(learn|to|more|now|this|page|link|site|website|check|out|view|our|read|download|form|here|click|"|'|\?|\.|-|,|:|>|<|\s)+/g,
    //linkStringsNewWindows: /window|\stab|download/g,
    NEW_WINDOW_PHRASES: [
      "external",
      "download",
      "new tab",
      "new window",
      "pop-up",
      "pop up",
      "opens new tab",
      "opens new window"
    ]
  };
  const lang = {
    strings: Object.assign(Sa11yStrings.strings, interfaceStrings, tips, englishOverrides),
    testNames,
    ruleset: Object.assign({}, Sa11yStrings.ruleset, englishOverrides)
  };
  const CSS_REFERENCES = /\/\*[\s\S]*?\*\/|"(?:[^"\\\n]|\\[\s\S])*"|'(?:[^'\\\n]|\\[\s\S])*'|\burl\(\s*(?:"((?:[^"\\\n]|\\[\s\S])*)"|'((?:[^'\\\n]|\\[\s\S])*)'|([^\s"'()]*))\s*\)|(@import\b)|(\bimage-set\()/gi;
  const ABSOLUTE_REFERENCE = /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i;
  class UnshareableCssError extends Error {
  }
  class SharedStyles {
    /**
     * @param {string[]} urls Stylesheet URLs, already cache-busted.
     */
    constructor(urls) {
      this.urls = urls;
      this.linkBundle = SharedStyles.buildLinkBundle(urls);
      this.sheets = [];
      this.pendingRoots = /* @__PURE__ */ new Set();
      this.mode = SharedStyles.supported() ? "adopt" : "link";
      if (this.mode === "adopt") {
        this.sheets = urls.map(() => new CSSStyleSheet());
        this.ready = this.load();
      } else {
        this.ready = Promise.resolve();
      }
    }
    static supported() {
      return typeof CSSStyleSheet !== "undefined" && "replace" in CSSStyleSheet.prototype && "adoptedStyleSheets" in Document.prototype && "adoptedStyleSheets" in ShadowRoot.prototype;
    }
    static absolute(url2) {
      return new URL(url2, document.baseURI).href;
    }
    /**
     * Rewrites relative url()s in a stylesheet to absolute URLs.
     *
     * @param {string} css Stylesheet text.
     * @param {string} sheetUrl Absolute URL the text was fetched from.
     * @returns {string}
     * @throws {UnshareableCssError} If the CSS needs <link> loading to work.
     */
    static absolutizeUrls(css, sheetUrl) {
      return css.replace(CSS_REFERENCES, (token, double, single, bare, atImport, imageSet) => {
        if (atImport) {
          throw new UnshareableCssError(`@import in ${sheetUrl}`);
        }
        if (imageSet) {
          throw new UnshareableCssError(`image-set() in ${sheetUrl}`);
        }
        const ref = double ?? single ?? bare;
        if (ref === void 0 || ref === "" || ABSOLUTE_REFERENCE.test(ref)) {
          return token;
        }
        if (ref.includes("\\")) {
          throw new UnshareableCssError(`escaped url() in ${sheetUrl}`);
        }
        return `url("${new URL(ref, sheetUrl).href}")`;
      });
    }
    static buildLinkBundle(urls) {
      const bundle = document.createElement("div");
      bundle.classList.add("ed11y-style");
      bundle.setAttribute("hidden", "");
      urls.forEach((url2) => {
        const link = document.createElement("link");
        link.setAttribute("rel", "stylesheet");
        link.setAttribute("media", "all");
        link.setAttribute("href", url2);
        bundle.append(link);
      });
      return bundle;
    }
    async load() {
      try {
        const texts = await Promise.all(
          this.urls.map(async (url2) => {
            const response = await fetch(url2, { headers: { Accept: "text/css,*/*;q=0.1" } });
            if (!response.ok) {
              throw new Error(`${response.status} ${response.statusText} for ${url2}`);
            }
            const type = response.headers.get("Content-Type");
            if (type && type.split(";")[0].trim().toLowerCase() !== "text/css") {
              throw new UnshareableCssError(`${url2} was served as ${type}, not text/css`);
            }
            return response.text();
          })
        );
        const rewritten = texts.map(
          (text, i) => SharedStyles.absolutizeUrls(text, SharedStyles.absolute(this.urls[i]))
        );
        await Promise.all(rewritten.map((text, i) => this.sheets[i].replace(text)));
      } catch (error) {
        console.warn("Editoria11y: could not share stylesheets; falling back to <link>.", error);
        this.mode = "link";
        this.pendingRoots.forEach((root) => {
          root.adoptedStyleSheets = root.adoptedStyleSheets.filter((s) => !this.sheets.includes(s));
          this.appendLinks(SharedStyles.linkTarget(root));
        });
        this.sheets = [];
      } finally {
        this.pendingRoots.clear();
        this.pendingRoots = null;
      }
    }
    /**
     * Resolves what to style: a Document or ShadowRoot as given, otherwise the
     * root node an element is connected to. Detached elements return null.
     *
     * @param {Node} target
     * @returns {Document|ShadowRoot|null}
     */
    static resolveRoot(target) {
      if (target instanceof Document || target instanceof ShadowRoot) {
        return target;
      }
      const root = target?.getRootNode?.();
      return root instanceof Document || root instanceof ShadowRoot ? root : null;
    }
    /** A document cannot take a second child element, so its links go in <head>. */
    static linkTarget(root) {
      return root instanceof Document ? root.head || root.body : root;
    }
    appendLinks(target) {
      for (const child of target.children) {
        if (child.classList.contains("ed11y-style")) {
          return;
        }
      }
      target.appendChild(this.linkBundle.cloneNode(true));
    }
    /**
     * Styles a document, a shadow root, or the root an element is connected to.
     * Safe to call repeatedly on the same target.
     *
     * @param {Document|ShadowRoot|Element} target
     */
    attach(target) {
      if (!target) {
        return;
      }
      const root = SharedStyles.resolveRoot(target);
      if (this.mode === "link" || !root) {
        this.appendLinks(root ? SharedStyles.linkTarget(root) : target);
        return;
      }
      const missing = this.sheets.filter((sheet) => !root.adoptedStyleSheets.includes(sheet));
      if (missing.length) {
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, ...missing];
      }
      this.pendingRoots?.add(root);
    }
  }
  const validateSelectorOptions = (userOptions) => {
    const selectorKeys = [
      "checkRoot",
      "ignoreAllIfAbsent",
      "ignoreAllIfPresent",
      "preventCheckingIfPresent",
      "preventCheckingIfAbsent",
      "linkIgnoreSpan",
      "shadowComponents",
      "containerIgnore",
      "embeddedContent",
      "panelNoCover",
      "doNotRun",
      "ignoreElements",
      "editableContent",
      "hiddenHandlers"
    ];
    for (const key of selectorKeys) {
      const val = userOptions[key];
      if (val && typeof val === "string") {
        try {
          document.querySelector(val);
        } catch {
          console.error(`Editoria11y: invalid CSS selector in option "${key}": "${val}"`);
          delete userOptions[key];
        }
      }
    }
  };
  const preProcessOptions = async (userOptions) => {
    validateSelectorOptions(userOptions);
    smush(State.option, defaults, ["checks"]);
    smush(State.option, userOptions, ["checks"]);
    Object.assign(State.option.checks, defaults.checks, userOptions.checks);
    if (!userOptions.lang) {
      State.option.lang = lang;
    }
    Lang.addI18n(State.option.lang.strings);
    let cssUrls = userOptions.cssUrls;
    if (!cssUrls) {
      const cssLink = document.querySelector(
        'link[href*="editoria11y.css"], link[href*="editoria11y.min.css"]'
      );
      if (cssLink) {
        cssUrls = [cssLink.getAttribute("href")];
      } else {
        cssUrls = [
          `https://cdn.jsdelivr.net/gh/itmaybejj/editoria11y@${UI.version}/dist/editoria11y.min.css`
        ];
        console.warn("Editoria11y CSS file parameter is missing; attempting to load from CDN.");
      }
    }
    const sharedStyles = new SharedStyles(
      (cssUrls ?? []).map((sheet) => sheet.indexOf("?") < 0 ? `${sheet}?ver=${UI.version}` : sheet)
    );
    UI.attachCSS = (target) => sharedStyles.attach(target);
    Lang.testNames = State.option.lang.testNames;
    const titles = Object.entries(Lang.testNames);
    for (let i = 0; i < titles.length; i++) {
      Lang.langStrings[titles[i][0]] = `<div class="title" tabindex="-1">${Lang.testNames[`${titles[i][0]}`]}</div>${Lang.langStrings[titles[i][0]]}`;
    }
    if (State.option.customRules) {
      prepareCustomRuleset();
    }
    prepareBrokenLinks();
    UI.english = Lang.langStrings.LANG_CODE.startsWith("en");
    if (UI.english) {
      State.option.extraPlaceholderStopWords = userOptions.extraPlaceholderStopWords ? `${userOptions.extraPlaceholderStopWords}, ${Lang.langStrings.extraPlaceholderStopWords}` : Lang.langStrings.extraPlaceholderStopWords;
    }
    if (State.option.fixedRoots) {
      State.option.checkRoot = State.option.fixedRoots;
    } else if (!State.option.checkRoot) {
      State.option.checkRoot = document.querySelector("main") !== null ? "main" : "body";
    }
    if (userOptions.splitConfiguration) {
      UI.splitConfiguration.active = true;
      UI.splitConfiguration.showDev = userOptions.splitConfiguration.showDev;
      UI.splitConfiguration.devOptions = userOptions.splitConfiguration.devOptions;
      UI.splitConfiguration.contentOptions = {};
      Object.keys(UI.splitConfiguration.devOptions).forEach((key) => {
        UI.splitConfiguration.contentOptions[key] = userOptions[key];
      });
      UI.splitConfiguration.devChecks = new Set(userOptions.splitConfiguration.devChecks);
      Object.assign(State.option, UI.splitConfiguration.devOptions);
    }
    State.option.headless = userOptions.alertMode === "headless";
    if (userOptions.panelAttachTo) {
      UI.panelAttachTo = userOptions.panelAttachTo;
    }
    UI.theme.push = State.option[State.option.theme];
    UI.theme.baseFontSize = State.option.baseFontSize;
    UI.theme.buttonZIndex = State.option.buttonZIndex;
    UI.theme.baseFontFamily = State.option.baseFontFamily;
    UI.inlineAlerts = !document.querySelector("[contenteditable]") && State.option.inlineAlerts;
    UI.showDismissed = State.option.showDismissed;
  };
  const postProcessOptions = (userOptions) => {
    rebuildExclusions();
    Constants.Panel.readabilityInfo = document.createElement("div");
    Constants.Panel.readabilityDetails = document.createElement("div");
    Object.assign(UI.theme, State.option[State.option.theme]);
    UI.theme.baseFontSize = State.option.baseFontSize;
    UI.theme.buttonZIndex = State.option.buttonZIndex;
    UI.theme.baseFontFamily = State.option.baseFontFamily;
    if (!State.option.linkStringsNewWindows) {
      State.option.linkStringsNewWindows = Lang._("linkStringsNewWindows");
    }
    if (userOptions.documentLinks) {
      Constants.Global.documentSources = userOptions.documentLinks;
    }
    const localResultCount = store.getItem("editoria11yResultCount");
    UI.seen = localResultCount && localResultCount !== "undefined" ? JSON.parse(localResultCount) : {};
    if (State.option.syncedDismissals === false) {
      UI.dismissedAlerts = store.getItem("ed11ydismissed");
      UI.dismissedAlerts = UI.dismissedAlerts ? JSON.parse(UI.dismissedAlerts) : {};
    } else {
      UI.dismissedAlerts = {};
      UI.dismissedAlerts[State.option.currentPage] = State.option.syncedDismissals;
    }
  };
  async function initialize(userOptions) {
    if (UI.once) {
      console.error("double init");
      return;
    }
    UI.once = true;
    await preProcessOptions(userOptions).then();
    Constants.initializeGlobal();
    Constants.initializeReadability();
    postProcessOptions(userOptions);
    customElements.define("ed11y-element-alt", Ed11yElementAlt);
    customElements.define("ed11y-element-result", Ed11yElementResult);
    customElements.define("ed11y-element-heading-label", Ed11yElementHeadingLabel);
    customElements.define("ed11y-element-panel", Ed11yElementPanel);
    customElements.define("ed11y-element-tip", Ed11yElementTip);
    documentLoadingCheck(() => {
      if (checkRunPrevent()) {
        UI.disabled = true;
        return false;
      }
      State.option.alertAttachTo = resolveAlertAttachTo(State.option.alertAttachTo);
      UI.running = true;
      document.addEventListener("ed11yResume", onCustomTestResume);
      checkAll();
      attachIntegrationListeners(document);
      if (Array.isArray(State.option.fixedRoots)) {
        State.option.fixedRoots.forEach((root) => {
          const foreignDoc = root?.ownerDocument;
          if (foreignDoc && foreignDoc !== document) {
            attachIntegrationListeners(foreignDoc);
          }
        });
      }
      window.addEventListener(
        "resize",
        () => {
          windowResize();
        },
        {
          passive: true
        }
      );
      const mightExpand = document.querySelectorAll("[aria-expanded], [aria-controls]");
      mightExpand?.forEach((expandable) => {
        expandable.addEventListener(
          "click",
          () => {
            window.setTimeout(() => {
              windowResize();
            }, 333);
          },
          {
            passive: true
          }
        );
      });
    });
  }
  class Ed11y {
    constructor(userOptions) {
      if (CSS.supports("selector(:has(body))")) {
        customElements.define("sa11y-console-error", ConsoleErrors);
        initialize(userOptions).catch((error) => {
          console.error("Editoria11y init failed:", error);
          const consoleErrors = new ConsoleErrors(error);
          document?.querySelector("*").appendChild(consoleErrors);
          if (consoleErrors?.shadowRoot) {
            UI.attachCSS(consoleErrors.shadowRoot);
          }
          throw error;
        });
      }
    }
  }
  const elements = Elements.Found;
  exports2.Ed11y = Ed11y;
  exports2.Lang = Lang;
  exports2.State = State;
  exports2.UI = UI;
  exports2.UrlNormalizer = UrlNormalizer;
  exports2.computeAccessibleName = computeAccessibleName;
  exports2.createDismissalKey = createDismissalKey;
  exports2.elements = elements;
  exports2.findElements = findElements;
  exports2.getElements = getElements;
  exports2.realign = realign;
  exports2.refresh = refresh;
  exports2.reset = reset;
  exports2.sanitizeHTML = sanitizeHTML;
  exports2.setAlertAttachTo = setAlertAttachTo;
  exports2.setFixedRoots = setFixedRoots;
  exports2.sprite = sprite;
  exports2.version = version;
  Object.defineProperty(exports2, Symbol.toStringTag, { value: "Module" });
}));
//# sourceMappingURL=ed11y.umd.js.map
