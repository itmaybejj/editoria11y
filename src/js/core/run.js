import {
  buildElementList,
  checkRunPrevent,
  firstVisibleParent,
  lagBounce,
  matchAdoptions,
  newIncrementalResults,
  panelLabel,
  pauseObservers,
  pluralKey,
  resetClass,
  resetResults,
  resumeObservers,
  showError,
  sweepOrphans,
  teardownAllMarks,
  visible,
} from '../utils/utils.js';
import checkHeaders from '../../sa11y-js/rulesets/headers.js';
import checkLinkText from '../../sa11y-js/rulesets/link-text.js';
import checkImages from '../../sa11y-js/rulesets/images.js';
import checkLabels from '../../sa11y-js/rulesets/labels.js';
import checkQA from '../../sa11y-js/rulesets/quality-assurance.js';
import checkContrast from '../../sa11y-js/contrast/checkContrast.js';
import checkDeveloper from '../../sa11y-js/rulesets/developer';
import Lang from '../../sa11y-js/utils/lang.js';
import Elements from '../../sa11y-js/utils/elements.js';
import {
  alertContainer,
  alertOrigin,
  alignAlts,
  alignButtons,
  alignPanel,
  checkEditableIntersects,
  closestScrollable,
  focusLoop,
  fixedRootOf,
  frameFor,
  resolveAlertAttachTo,
  scrollBoundsFor,
  toMainDocRect,
  updateFixedRootPositions,
} from '../utils/align.js';
import checkEmbeddedContent from '../../sa11y-js/rulesets/embedded-content';
import Constants from '../../sa11y-js/utils/constants';
import {
  countAlerts,
  filterAlerts,
  handleSyncOnlyResults,
  syncResults,
} from '../utils/process-results.js';
import {
  drawResult,
  showAltPanel,
  showHeadingsPanel,
  showLinksPanel,
  visualize,
} from './visualize';
import checkReadability from '../../sa11y-js/rulesets/readability.js';
import sprite from '../elements/sprite.js';
import { checkCustomRuleset } from '../rulesets/custom-ruleset.js';
import { applyLinkVerdict, checkBrokenLinks } from '../rulesets/broken-links.js';
import { isVisualizerOnly, isWarningStyled, shouldDraw } from '../utils/result-types.js';
import { alignRelated, hideRelated, relatedAnchor } from './related.js';
import { UI } from './ui.js';
import { State } from '../../sa11y-js/core/state.js';
import { store } from '../../sa11y-js/utils/utils.js';
import resetCaches from '../../sa11y-js/core/reset-caches.js';

export function showResults() {
  buildJumpList();
  if (UI.visualizing) {
    // Rows point at the buttons drawn just now.
    showLinksPanel();
  }
  // Announce that buttons have been placed.
  document.dispatchEvent(new CustomEvent('ed11yPanelOpened'));
  alignButtons();
  if (!UI.inlineAlerts) {
    checkEditableIntersects();
    intersectionObservers();
  }
}

const panelJumpTo = (event) => {
  // Handle jump
  event.preventDefault();
  pauseObservers();
  UI.toggledFrom = event.target.closest('button');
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

export function updatePanel() {
  pauseObservers();

  // Beware dynamically appearing editable content.
  if (UI.inlineAlerts && document.querySelector('[contenteditable]')) {
    UI.forceFullCheck = true;
    UI.inlineAlerts = false;
    // Inline-alert buttons are DOM siblings of their targets; editable-
    // alert buttons are absolutely positioned inside UI.panelAttachTo. The
    // layouts are incompatible, so drop all adopted mark state when the
    // mode flips.
    hideRelated();
    teardownAllMarks();
  }

  // Stash old values for incremental updates.
  if (UI.incremental) {
    // Check for a change in the result counts.
    if (UI.forceFullCheck || newIncrementalResults()) {
      UI.forceFullCheck = false;
      hideRelated();
      resetResults(true);
    } else {
      // Reconnect map
      State.results.push(...UI.oldResults);
      alignButtons();
      alignPanel();
      UI.running = false;
      resumeObservers();
      return;
    }
  } else {
    if (UI.totalCount > 0) {
      // Record what has been seen at this route.
      // We do not do this on incremental updates.
      // Todo question: should we not do this at all for contentEditable?
      UI.seen[encodeURI(State.option.currentPage)] = UI.totalCount;
      store.setItem('editoria11yResultCount', JSON.stringify(UI.seen));
    } else {
      delete UI.seen[encodeURI(State.option.currentPage)];
    }
  }

  if (!State.option.headless) {
    // Not headless; draw the run.

    if (!UI.bodyStyle) {
      paintReady();
    }

    if (UI.onLoad === true) {
      UI.onLoad = false;

      // Create the panel DOM on load.

      UI.panelElement = document.createElement('ed11y-element-panel');
      UI.panelElement.classList.add('ed11y-preload');
      document.body.appendChild(UI.panelElement);
      UI.panel = UI.panelElement.shadowRoot.getElementById('ed11y-panel');
      UI.attachCSS(UI.panelElement.shadowRoot);
      UI.panelToggle = UI.panel.querySelector('#ed11y-toggle');
      UI.panelToggleTitle = UI.panel.querySelector('#ed11y-toggle .ed11y-sr-only');
      UI.panelCount = UI.panel.querySelector('.toggle-count');
      UI.panelJumpNext = UI.panel.querySelector('.ed11y-jump.next');
      UI.panelJumpNext.addEventListener('click', panelJumpTo);
      UI.panelShowDismissed = UI.panel.querySelector('#ed11y-show-hidden');
      UI.message = UI.panel.querySelector('#ed11y-message');
      if (State.option.readabilityPlugin) {
        const detailsTab = document.createElement('details');
        detailsTab.id = 'ed11y-readability-tab';
        detailsTab.innerHTML = `
            <summary>${sprite.readability}<span class="summary-title"></span><span class="close-details">${sprite.close}</span>
            </summary>
            <div class="details">
							<div id="readability-content">
								<p id="readability-info"></p>
								<ul id="readability-details"></ul>
							</div>
						</div>`;
        UI.panel.querySelector('#ed11y-visualizers').appendChild(detailsTab);
        UI.panel.querySelector('#readability-info').appendChild(Constants.Panel.readabilityInfo);
        UI.panel
          .querySelector('#readability-details')
          .appendChild(Constants.Panel.readabilityDetails);
        UI.panel.querySelector('#ed11y-readability-tab .summary-title').textContent =
          Lang._('READABILITY');
        focusLoop(detailsTab);
      }
      if (State.option.brokenLinks?.length) {
        const linksTab = document.createElement('details');
        linksTab.id = 'ed11y-links-tab';
        linksTab.innerHTML = `
            <summary>${sprite.linkBroken}<span class="summary-title"></span><span class="close-details">${sprite.close}</span>
            </summary>
            <div class="details ed11y-small">
              <p class="details-title"></p>
              <ul id="ed11y-link-list"></ul>
            </div>`;
        linksTab.querySelector('.summary-title').textContent = Lang._('LINKS');
        linksTab.querySelector('.details-title').textContent = Lang._('panelCheckLinks');
        // Every flagged link is listed, so the list is only useful with the
        // hidden ones on the page.
        linksTab.addEventListener('toggle', () => {
          if (linksTab.open && !UI.showDismissed) {
            setShowDismissals(true);
          }
        });
        focusLoop(linksTab);
        UI.panel.querySelector('#ed11y-visualizers').appendChild(linksTab);
      }

      window.setTimeout(
        () => {
          UI.panelElement.classList.remove('ed11y-preload');
        },
        0,
        UI.panel,
      );
      UI.panel.querySelector('#ed11y-visualize .ed11y-sr-only').textContent =
        Lang._('PANEL_HEADING');
      UI.panel.querySelector('#ed11y-headings-tab .summary-title').textContent = Lang._('OUTLINE');
      UI.panel.querySelector('#ed11y-alts-tab .summary-title').textContent = Lang._('IMAGES');
      UI.panel.querySelector('#ed11y-headings-tab .details-title').textContent =
        Lang._('panelCheckOutline');
      UI.panel.querySelector('#ed11y-alts-tab .details-title').textContent =
        Lang._('panelCheckAltText');
      UI.panel.querySelector('.jump-next.ed11y-sr-only').textContent = Lang._('buttonFirstContent');
      UI.panel.setAttribute('aria-label', Lang._('CONTAINER_LABEL'));

      if (State.option.reportsURL) {
        const reportLink = document.createElement('a');
        reportLink.innerHTML =
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="currentColor" d="M0 96C0 61 29 32 64 32l384 0c35 0 64 29 64 64l0 320c0 35-29 64-64 64L64 480c-35 0-64-29-64-64L0 96zm64 0l0 64 64 0 0-64L64 96zm384 0L192 96l0 64 256 0 0-64zM64 224l0 64 64 0 0-64-64 0zm384 0l-256 0 0 64 256 0 0-64zM64 352l0 64 64 0 0-64-64 0zm384 0l-256 0 0 64 256 0 0-64z"/></svg><span class="ed11y-sr-only"></span>';
        reportLink.setAttribute('id', 'ed11y-reports-link');
        reportLink.setAttribute('href', State.option.reportsURL);
        reportLink.setAttribute('aria-label', Lang._('reportsLink'));
        reportLink.querySelector('.ed11y-sr-only').textContent = Lang._('reportsLink');
        UI.panelShowDismissed.insertAdjacentElement('beforebegin', reportLink);
      }

      // Escape key closes panels.
      const escapeWatch = (event) => {
        if (event.keyCode === 27) {
          if (
            event.target.closest('ed11y-element-panel') &&
            UI.panelToggle.getAttribute('aria-expanded') === 'true'
          ) {
            UI.panelToggle.focus();
            UI.panelToggle.click();
          } else if (event.target.hasAttribute('data-ed11y-open')) {
            if (UI.tipOpen) {
              if (UI.toggledFrom) {
                UI.toggledFrom.focus();
              }
              UI.openTip.button.shadowRoot.querySelector('button').click();
            }
          }
        }
      };
      document.addEventListener('keyup', (event) => {
        escapeWatch(event);
      });

      // Decide whether to open the panel on load.
      if (UI.ignoreAll || (!UI.inlineAlerts && UI.totalCount > 99)) {
        UI.showPanel = false;
      } else if (
        State.option.alertMode === 'active' ||
        !State.option.userPrefersShut ||
        UI.showDismissed
      ) {
        // Show always on load for active mode or by user preference.
        UI.showPanel = true;
      } else if (
        UI.totalCount > 0 &&
        !UI.ignoreAll &&
        (State.option.alertMode === 'assertive' ||
          (State.option.alertMode === 'polite' &&
            UI.seen[encodeURI(State.option.currentPage)] !== UI.totalCount))
      ) {
        // Show sometimes for assertive/polite if there are new items.
        UI.showPanel = true;
      }
      UI.panelInitial = State.option.alertMode !== 'polite' ? 1 : false;
    } else if (!UI.inlineAlerts) {
      UI.oldResultString = `${UI.errorCount} ${UI.warningCount}`;
      State.results.forEach((result) => {
        UI.oldResultString += result.test + result.element?.outerHTML;
      });
    }
    // Now we can open or close the panel.
    if (!UI.showPanel) {
      // Close panel.
      reset();
    } else {
      // Ignore issue count if this resulted from a user action.
      UI.showPanel = true;
      UI.panel.classList.remove('ed11y-shut');
      UI.panel.classList.add('ed11y-active');
      // Prepare show hidden alerts button.
      const preferredDismissHide =
        UI.dismissedCount > 1
          ? Lang.sprintf(pluralKey('buttonHideHiddenAlerts', UI.dismissedCount), UI.dismissedCount)
              .textContent
          : Lang._('buttonHideHiddenAlert');
      if (UI.dismissedCount === 0) {
        // Reset show hidden default option when irrelevant.
        UI.panelShowDismissed.setAttribute('hidden', '');
        UI.panelShowDismissed.setAttribute('data-ed11y-pressed', 'false');
        UI.showDismissed = false;
      } else if (UI.dismissedCount === 1) {
        UI.panelShowDismissed.querySelector('.ed11y-sr-only').textContent = UI.showDismissed
          ? preferredDismissHide
          : Lang._('buttonShowHiddenAlert');
        UI.panelShowDismissed.dataset.ed11yPressed = `${UI.showDismissed}`;
        if (!UI.english) {
          UI.panelShowDismissed.ariaPressed = UI.showDismissed;
        }
        UI.panelShowDismissed.removeAttribute('hidden');
      } else {
        UI.panelShowDismissed.querySelector('.ed11y-sr-only').textContent = UI.showDismissed
          ? preferredDismissHide
          : Lang.sprintf(pluralKey('PANEL_DISMISS_BUTTON', UI.dismissedCount), UI.dismissedCount)
              .textContent;
        UI.panelShowDismissed.dataset.ed11yPressed = `${UI.showDismissed}`;
        if (!UI.english) {
          UI.panelShowDismissed.ariaPressed = UI.showDismissed;
        }
        UI.panelShowDismissed.removeAttribute('hidden');
      }

      window.setTimeout(() => {
        if (!UI.ignoreAll) {
          requestAnimationFrame(() => showResults());
        }
      }, 0);
    }
    // Update buttons.
    panelLabel();
    if (UI.totalCount > 0 || (UI.showDismissed && UI.dismissedCount > 0)) {
      UI.panelJumpNext.removeAttribute('hidden');
      if (UI.errorCount > 0) {
        // Errors
        UI.panel.classList.remove('ed11y-warnings', 'ed11y-pass');
        UI.panel.classList.add('ed11y-errors');
        document.documentElement.style.setProperty('--ed11y-activeBackground', UI.theme.alert);
        document.documentElement.style.setProperty('--ed11y-activeColor', '#fff');
        document.documentElement.style.setProperty('--ed11y-activeBorder', '#fff7');
        document.documentElement.style.setProperty('--ed11y-activePanelBorder', '#def');
      } else if (UI.warningCount > 0) {
        // Warnings
        UI.panel.classList.remove('ed11y-errors', 'ed11y-pass');
        UI.panel.classList.add('ed11y-warnings');
        document.documentElement.style.setProperty('--ed11y-activeBackground', UI.theme.warning);
        document.documentElement.style.setProperty('--ed11y-activeColor', '#111');
        document.documentElement.style.setProperty('--ed11y-activeBorder', '#947605');
        document.documentElement.style.setProperty('--ed11y-activePanelBorder', '#947605');
      } else {
        // Issues present but dismissed.
        UI.panel.classList.remove('ed11y-errors', 'ed11y-warnings');
        UI.panel.classList.add('ed11y-pass');
        document.documentElement.style.setProperty('--ed11y-activeBackground', UI.theme.panelBar);
        document.documentElement.style.setProperty('--ed11y-activeColor', UI.theme.panelBarText);
        document.documentElement.style.setProperty(
          '--ed11y-activeBorder',
          `${UI.theme.panelBarText}44`,
        );
        document.documentElement.style.setProperty(
          '--ed11y-activePanelBorder',
          `${UI.theme.panelBarText}88`,
        );
      }
      if (UI.dismissedCount > 0 && UI.totalCount === 0) {
        UI.panelCount.textContent = UI.dismissedCount;
      } else {
        UI.panelCount.textContent = UI.totalCount > 99 ? '99+' : UI.totalCount;
      }
    } else {
      UI.panelJumpNext.setAttribute('hidden', '');
      document.documentElement.style.setProperty('--ed11y-activeBackground', UI.theme.panelBar);
      document.documentElement.style.setProperty('--ed11y-activeColor', UI.theme.panelBarText);
      document.documentElement.style.setProperty(
        '--ed11y-activeBorder',
        `${UI.theme.panelBarText}44`,
      );
      document.documentElement.style.setProperty(
        '--ed11y-activePanelBorder',
        `${UI.theme.panelBarText}88`,
      );

      UI.panelCount.style.display = 'display: none;';
      UI.panel.classList.remove('ed11y-warnings', 'ed11y-errors');
      UI.panel.classList.add('ed11y-pass');

      if (UI.dismissedCount > 0) {
        UI.panelCount.textContent = 'i';
        if (!UI.showPanel) {
          UI.panelToggleTitle.textContent =
            UI.dismissedCount > 1
              ? Lang.sprintf(
                  pluralKey('PANEL_DISMISS_BUTTON', UI.dismissedCount),
                  UI.dismissedCount,
                ).textContent
              : Lang._('buttonShowHiddenAlert');
        }
      }
    }
    UI.panelToggle.classList.remove('disabled');
    UI.panelToggle.removeAttribute('aria-disabled');
    alignPanel();
    UI.panel.classList.remove('ed11y-preload');
  }

  resumeObservers();
  UI.running = false;
}

export function buildJumpList() {
  UI.jumpList = [];
  pauseObservers();

  // Initial alignment to get approximate Y position order for jump list.
  for (let i = State.results.length - 1; i >= 0; i--) {
    if (!State.results[i].element || !State.results[i].element.isConnected) {
      // E.g. readability, or stale reference to removed DOM node.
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
      // Group these together.
      top = top * 0.000001;
    }
    State.results[i].sortPos = top;
  }

  // Sort from bottom to top so focus order after insert is top to bottom.
  State.results.sort((a, b) => b.sortPos - a.sortPos);
  // Attach MarkEntry back-references to results that didn't get one at push
  // time. Covers custom-ruleset.js direct pushes and event-based external
  // tests that push to Ed11y.State.results from ed11yRunCustomTests
  // listeners; idempotent if a back-reference is already set.
  matchAdoptions();
  State.results?.forEach((result, i) => {
    if (result.element && shouldDraw(result)) {
      drawResult(result, i);
    }
  });
  // After drawResult has adopted or created a mark for each live issue,
  // any MarkEntry still carrying a stale runGen is an orphan: its
  // (element, test) pair did not produce a drawn result in this run
  // (either the issue resolved, or it's now dismissed-and-hidden). Tear
  // it down. Running the sweep inside buildJumpList keeps all mark DOM
  // churn within one RAF via showResults, so the browser only paints the
  // net change. See docs/race-condition-plan.md.
  sweepOrphans();
  UI.jumpList.forEach((el, i) => {
    el.dataset.ed11yJumpPosition = `${i}`;
    let oldLabel = el.shadowRoot.querySelector('.toggle').getAttribute('aria-label');
    if (oldLabel?.includes(',')) {
      oldLabel = oldLabel.split(',').slice(1).join(',').trim();
    }
    const newLabel = `${Lang._('ALERT_TEXT')} ${i + 1}, ${oldLabel}`;
    el.shadowRoot.querySelector('.toggle').setAttribute('aria-label', newLabel);
  });
  const tipsPainted = new CustomEvent('ed11yResultsPainted');
  document.dispatchEvent(tipsPainted);
  resumeObservers();
}

// Tell integrations about a user action on a result. `result` is optional
// (legacy callers pass only the identifying strings); when present, its type
// and any opaque `data` an external test attached travel along, so a CMS can
// route link-check actions to a different endpoint than accessibility
// dismissals.
function dispatchDismissalUpdate(dismissalType, test, dismissalKey, result) {
  const dismissalDetail = {
    dismissPage: State.option.currentPage,
    dismissTest: test,
    dismissKey: dismissalKey,
    dismissAction: dismissalType,
    dismissType: result?.type ?? null,
    dismissData: result?.data ?? null,
  };
  document.dispatchEvent(new CustomEvent('ed11yDismissalUpdate', { detail: dismissalDetail }));
}

export function dismissOne(dismissalType, test, dismissalKey, result = null) {
  // Update dismissal record.
  if (UI.dismissKeys[dismissalKey]) {
    dismissalKey = UI.dismissKeys[dismissalKey];
  }
  // Link verdicts live on the checker's entry; see applyLinkVerdict().
  const isLinkVerdict = applyLinkVerdict(result, dismissalType);
  if (dismissalType === 'reset') {
    // Guarded: a result supplied with a dismissalStatus by an external test
    // may have no matching record here. Link results are cleaned too, in
    // case a record was stored for them before.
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
    //window.requestAnimationFrame(() => updatePanel());
  } else if (isLinkVerdict) {
    UI.panelShowDismissed.removeAttribute('hidden');
  } else {
    const dismissal = {};
    dismissal[dismissalKey] = dismissalType;
    if (typeof UI.dismissedAlerts[State.option.currentPage] === 'undefined') {
      const store = {};
      store[test] = dismissal;
      UI.dismissedAlerts[State.option.currentPage] = store;
    } else if (typeof UI.dismissedAlerts[State.option.currentPage][test] === 'undefined') {
      UI.dismissedAlerts[State.option.currentPage][test] = dismissal;
    } else {
      UI.dismissedAlerts[State.option.currentPage][test][dismissalKey] = dismissalType;
    }
    UI.panelShowDismissed.removeAttribute('hidden');
  }

  // Send record to storage or dispatch an event to an API.
  if (State.option.syncedDismissals === false) {
    store.setItem('ed11ydismissed', JSON.stringify(UI.dismissedAlerts));
  }
  dispatchDismissalUpdate(dismissalType, test, dismissalKey, result);
}

// An outline drawn over the page, for content that must not be changed.
export function createHighlight() {
  const el = document.createElement('ed11y-element-highlight');
  el.classList.add('ed11y-element');
  el.style.setProperty('position', 'absolute');
  el.style.setProperty('pointer-events', 'none');
  el.style.setProperty('z-index', 'calc(var(--ed11y-buttonZIndex, 9999) - 1)');
  el.style.setProperty('border-radius', '3px');
  alertContainer().appendChild(el);
  return el;
}

// Size and position a highlight element around `target`, accounting for
// scroll position and any fixed-root frame offset. Shared between show-time
// (editableHighlighter) and reposition-time (alignHighlights) so the two
// paths can't disagree on geometry.
export function positionHighlight(el, target) {
  let targetOffset = target.getBoundingClientRect();
  if (!visible(target)) {
    const visibleParent = firstVisibleParent(target);
    if (visibleParent) targetOffset = visibleParent.getBoundingClientRect();
  }
  const frame = frameFor(fixedRootOf(target));
  const scale = frame.scale || 1;
  const origin = alertOrigin();
  el.style.setProperty('width', `${targetOffset.width * scale + 6}px`);
  el.style.setProperty('height', `${targetOffset.height * scale + 6}px`);
  el.style.setProperty('top', `${targetOffset.top * scale + frame.top - origin.top - 3}px`);
  el.style.setProperty('left', `${targetOffset.left * scale + frame.left - origin.left - 3}px`);
}

export function editableHighlighter(resultID, show, firstVisible) {
  const result = State.results[resultID];
  if (!result) return;
  const entry = result.markEntry;
  // Phase 2 creates a MarkEntry for every drawn result. Dismissed-hidden
  // results skip drawResult and have no entry; they also have no button to
  // open a tip from, so we should not be called for them.
  if (!entry) return;

  if (!show) {
    entry.highlight?.style.setProperty('opacity', '0');
    return;
  }

  if (!firstVisible && !result.element) return;

  // Lazy-create the highlight on the mark entry. Owning it here (rather than
  // in a parallel UI.editableHighlight map keyed by result index) means it
  // lives and dies with the button — adoption across rechecks reuses it,
  // orphan sweep tears it down.
  let el = entry.highlight;
  if (!el?.isConnected) {
    el?.remove();
    el = createHighlight();
    entry.highlight = el;
  }

  entry.highlightTarget = firstVisible || result.element;

  const zIndex = result.dismissalStatus
    ? 'calc(var(--ed11y-buttonZIndex, 9999) - 2)'
    : 'calc(var(--ed11y-buttonZIndex, 9999) - 1)';
  el.style.setProperty('z-index', zIndex);
  let outline =
    '0 0 0 1px #fff, inset 0 0 0 2px var(--ed11y-alert, #b80519), 0 0 0 3px var(--ed11y-alert, #b80519), 0 0 1px 3px';
  if (isWarningStyled(result)) {
    outline =
      '0 0 0 1px #fff, inset 0 0 0 2px var(--ed11y-warning, #fad859), 0 0 0 3px var(--ed11y-warning, #fad859), 0 0 0 4px var(--ed11y-primary)';
  }
  el.style.setProperty('box-shadow', outline);

  // Position synchronously before revealing. Previously this set top/left to
  // 0 then called alignHighlights, which only repositions the open tip's
  // highlight — but toggleTip calls editableHighlighter before UI.openTip is
  // set, so the first alignHighlights was a no-op and the highlight flashed
  // at (0,0) until alignTip's RAF fired. See docs/race-condition-plan.md.
  updateFixedRootPositions();
  positionHighlight(el, entry.highlightTarget);
  el.style.setProperty('opacity', '1');
}

export function transferFocus() {
  if (!UI.tipOpen) {
    return;
  }
  const id = UI.openTip.tip.dataset.ed11yResult;
  const target = State.results[id].element;
  const editable = target.closest('[contenteditable]');
  if (!editable && !target.closest('textarea, input')) {
    if (target.closest('a, button')) {
      UI.toggledFrom = target.closest('a, button');
    } else if (target.getAttribute('tabindex') !== null) {
      UI.toggledFrom = target;
    } else {
      target.setAttribute('tabindex', '0');
      UI.toggledFrom = target;
    }
    UI.openTip.tip.shadowRoot.querySelector('.close').click();
  } else {
    UI.toggledFrom = false;
    if (target.getAttribute('contenteditable') === 'true') {
      UI.toggledFrom = target;
    } else if (target.closest('p[contenteditable="true"]')) {
      UI.toggledFrom = target.closest('p[contenteditable="true"]');
    } else {
      // Just got complicated -- need to move a caret
      UI.toggledFrom = false;
    }
    UI.openTip.tip.shadowRoot.querySelector('.close').click();
    if (!UI.toggledFrom && editable) {
      // Need to move focus manually
      // h/t https://stackoverflow.com/questions/6249095/how-to-set-the-caret-cursor-position-in-a-contenteditable-element-div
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

export function paintReady() {
  if (!State.option.cssUrls) {
    const cssLink = document.querySelector(
      'link[href*="editoria11y.css"], link[href*="editoria11y.min.css"]',
    );
    if (cssLink) {
      State.option.cssUrls = [cssLink.getAttribute('href')];
    } else {
      console.warn('Editoria11y CSS file parameter is missing; attempting to load from CDN.');
      State.option.cssUrls = [
        `https://cdn.jsdelivr.net/gh/itmaybejj/editoria11y@${UI.version}/dist/editoria11y.min.css`,
      ];
    }
  }

  for (const [key, value] of Object.entries(UI.theme)) {
    document.documentElement.style.setProperty(`--ed11y-${key}`, `${value}`);
  }
  UI.baseFont.style.setProperty('visibility', 'hidden');
  UI.baseFont.style.setProperty('pointer-events', 'none');
  UI.baseFont.style.setProperty('width', '1rem');
  UI.baseFont.ariaHidden = true;
  document.documentElement.appendChild(UI.baseFont);

  // May be redundant, but preloads unbundled files.
  if (document.querySelector('body')) {
    // May be redundant, but preloads unbundled files.
    UI.attachCSS(document);
  }

  UI.roots.forEach((root) => {
    // Shadow elements don't inherit styles, so they need their own copy.
    if (State.option.shadowComponents) {
      root.querySelectorAll(State.option.shadowComponents)?.forEach((shadowHost) => {
        if (shadowHost.shadowRoot) {
          UI.attachCSS(shadowHost.shadowRoot);
        }
      });
    }
  });
  UI.bodyStyle = 'drawing';
  window.setTimeout(() => {
    // Let first tips fade in.
    UI.bodyStyle = true;
  }, 1000);
}

export function alertOnInvisibleTip(button, target) {
  let delay = 100;
  if (State.option.hiddenHandlers.length > 0 && !!target.closest(State.option.hiddenHandlers)) {
    // Increase hesitation before scrolling, in case theme animates open an element.
    delay = 333;
    document.dispatchEvent(
      new CustomEvent('ed11yShowHidden', {
        detail: {
          result: button.getAttribute('data-ed11y-result'),
          viaJump: UI.viaJump === 'jump',
        },
      }),
    );
  }
  const details = target.closest('details');
  if (details && !details.open) {
    details.open = true;
    delay = 333;
  }

  // Scroll into view and throw an alert if the button or target is hidden.
  window.setTimeout(
    (button, target) => {
      UI.message.textContent = '';
      let firstVisible = false;
      let alertMessage;
      if (State.option.checkVisible && !visible(target)) {
        button.dataset.ed11yHiddenResult = 'true';
        firstVisible = firstVisibleParent(target);
        alertMessage = Lang._('NOT_VISIBLE');
      } else if (target.closest('[aria-hidden="true"]')) {
        firstVisible = target.closest('[aria-hidden="true"]');
        firstVisible = firstVisible.closest(':not([aria-hidden="true"])');
        alertMessage = Lang._('NOT_VISIBLE');
      }
      if (firstVisible) {
        // Throw warning that the element cannot be highlighted.
        const tipAlert = UI.openTip.tip?.shadowRoot.querySelector('.invisible-alert');
        tipAlert.textContent = alertMessage;
      }
      if (UI.viaJump === 'jump') {
        const scrollPin =
          window.innerHeight > 900 || (window.innerWidth > 800 && window.innerHeight > 600)
            ? 'center'
            : 'start';
        let scrollTarget = UI.inlineAlerts ? button : target;
        if (button.dataset.ed11yHiddenResult || !visible(scrollTarget)) {
          scrollTarget = firstVisibleParent(target);
        }
        if (scrollTarget && typeof scrollTarget.scrollIntoView === 'function') {
          scrollTarget.scrollIntoView({ block: scrollPin, behavior: 'instant' });
        } else {
          hardRefresh(true);
          return false;
        }
      }
      if (!UI.inlineAlerts) {
        editableHighlighter(button.dataset.ed11yResult, true, firstVisible);
      } else {
        if (firstVisible) {
          firstVisible.classList.add('ed11y-hidden-highlight');
        }
      }
      const activeTip = document.querySelector('ed11y-element-tip[data-ed11y-open="true"]');
      // Something shut the tip during the delay, e.g. a theme's reveal
      // handler clicking outside it. Reopen it, unless the user closed it.
      if (!activeTip && !button.userClosed) {
        button.setAttribute('data-ed11y-action', 'open');
      }
    },
    delay,
    button,
    target,
  );
}

export function jumpTo(next = true) {
  if (!UI.showPanel) {
    return false;
  }
  UI.viaJump = 'jump';
  resetClass(['ed11y-hidden-highlight']);
  if (UI.jumpList.length === 0) {
    buildJumpList();
  }
  // Determine target result, looping at either end.
  const count = UI.jumpList.length;
  if (count === 0) {
    return false;
  }
  const current = Number.isInteger(+UI.openJumpPosition) ? +UI.openJumpPosition : -1;
  const goNum = (((next ? current + 1 : current - 1) % count) + count) % count;
  UI.openJumpPosition = goNum;
  const goto = UI.jumpList[goNum];
  // Label the "next" button with the issue it will open (1-indexed).
  UI.nextText = `${Lang._('SKIP_TO_ISSUE')} ${((goNum + 1) % count) + 1}`;
  window.setTimeout(() => {
    UI.panelJumpNext.querySelector('.ed11y-sr-only').textContent = UI.nextText;
  }, 1000);

  const result = goto.getAttribute('data-ed11y-result');
  const gotoResult = State.results[result];
  const target = gotoResult.element;

  // First of two scrollTo calls, to trigger any scroll based events.
  const scrollPin =
    window.innerHeight > 900 || (window.innerWidth > 800 && window.innerHeight > 600)
      ? 'center'
      : 'start';
  let scrollTarget = UI.inlineAlerts ? goto : target;
  if (goto.dataset.ed11yHiddenResult || !visible(scrollTarget)) {
    scrollTarget = firstVisibleParent(target);
  }
  if (scrollTarget && typeof scrollTarget.scrollIntoView === 'function') {
    scrollTarget.scrollIntoView({ block: scrollPin, behavior: 'instant' });
  } else {
    hardRefresh(true);
    return false;
  }

  // Open the button
  goto.setAttribute('data-ed11y-action', 'open');
  UI.scrollPending = 2;
  updateTipLocations();
}

// At most one updateTipLocations is queued at a time, however many callers
// ask; align is rendering work, so it runs on the next animation frame.
let tipLocationsQueued = false;
function queueTipLocations() {
  if (tipLocationsQueued) return;
  tipLocationsQueued = true;
  requestAnimationFrame(() => {
    tipLocationsQueued = false;
    updateTipLocations();
  });
}

// One alignment pass on the next frame; calls within a frame share it. If a
// check run is in flight, updateTipLocations waits for it to finish.
export function incrementalAlign() {
  UI.scrollPending = Math.max(UI.scrollPending, 1);
  queueTipLocations();
}

// Public: reposition alerts, highlights and any open tip on the next frame.
// For integrations whose layout moves without a scroll or resize event the
// library can see — e.g. a transform-based zoom on a framePositioner, or a
// scrolling ancestor of it. Cheap to call often: repeat calls in a frame
// share one pass, and calls while the panel is closed do nothing.
export function realign() {
  incrementalAlign();
}

export function alignTip(button, toolTip, recheck = 0, reveal = false) {
  if (!toolTip) {
    return;
  }

  const arrow = toolTip.shadowRoot.querySelector('.arrow');
  const tip = arrow.nextElementSibling;
  const loopCount = recheck - 1;

  // Various hiddenHandlers may cause element to animate open.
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
        toolTip.style.setProperty('opacity', '1');
        // 140 seems to be the minimum to not flash.
      },
      140,
      toolTip,
      tip,
    );
  }

  let containWidth = window.innerWidth;
  if (
    UI.baseFont &&
    (containWidth < 20 * UI.baseFont.clientWidth ||
      window.innerHeight < 20 * UI.baseFont.clientWidth)
  ) {
    // No room for tip.
    tip.removeAttribute('style');
    tip.classList.add('overflow');
    return;
  } else {
    tip.classList.remove('overflow');
  }

  const mark = button.getRootNode().host;
  const resultNum = button.dataset.ed11yResult;
  const result = State.results[resultNum];

  // Find button on page
  const scrollTop = window.scrollY;
  const leftAdd = UI.inlineAlerts ? window.scrollX : 0;

  let buttonOffset = button.getBoundingClientRect();
  let buttonSize = buttonOffset.width;
  let buttonLeft = buttonOffset.left + leftAdd;
  let buttonTop = buttonOffset.top + scrollTop;

  // The tip may have stepped to another element of its group, which can be in
  // another frame or scrolling container.
  const anchor = relatedAnchor(toolTip);
  const { fixedRoot, scrollableParent } = anchor
    ? { fixedRoot: fixedRootOf(anchor), scrollableParent: closestScrollable(anchor) }
    : (result ?? {}); // A delayed call can arrive after the results are cleared.
  if (anchor) {
    updateFixedRootPositions();
    buttonOffset = toMainDocRect(anchor.getBoundingClientRect(), frameFor(fixedRoot));
    // Below a link, but only a little way into a container.
    buttonSize = Math.min(buttonOffset.bottom - buttonOffset.top, 38);
    buttonLeft = buttonOffset.left + leftAdd;
    buttonTop = buttonOffset.top + scrollTop;
  }

  let containTop = scrollTop;
  let containLeft = 0;
  let containBottom = window.innerHeight + scrollTop;
  let absoluteBottom = containBottom;

  if (!UI.inlineAlerts && scrollableParent) {
    // In main-document coordinates, like the button the tip hangs from.
    updateFixedRootPositions();
    const bounds = scrollBoundsFor({ fixedRoot, scrollableParent });
    if (bounds.width > 0) {
      //buttonTop = buttonTop + result.scrollableParent.scrollTop;
      containLeft = Math.max(0, bounds.left);
      containWidth = Math.min(containWidth, bounds.width - 30);
      containBottom = bounds.bottom + scrollTop;
      containTop = bounds.top + scrollTop;
      absoluteBottom =
        bounds.top + scrollableParent.scrollHeight * (frameFor(fixedRoot).scale || 1);
    }
  } else if (
    !anchor &&
    (mark.dataset.ed11yHiddenResult === 'true' ||
      !(visible(mark) || (buttonOffset.top === 0 && buttonOffset.left === 0)))
  ) {
    // Invisible button
    // todo postpone: could we use the not-inline drawing pattern for invisible targets?
    const theFirstVisibleParent = firstVisibleParent(mark.result.element);
    if (theFirstVisibleParent) {
      buttonOffset = theFirstVisibleParent.getBoundingClientRect();
      buttonLeft = buttonOffset.left;
      buttonTop = buttonOffset.top;
    } else {
      tip.style.setProperty('max-width', 'none');
    }
    // Estimate from font when it can't be measured.
    buttonSize = window.innerWidth > 800 ? 38 : 33;
  }
  // Set wrapper for CSS.
  //tip.closest('.ed11y-wrapper').style.setProperty('width', buttonSize + 'px');
  //tip.closest('.ed11y-wrapper').style.setProperty('height', buttonSize + 'px');
  document.documentElement.style.setProperty('--ed11y-buttonWidth', `${buttonSize}px`);
  tip.style.setProperty('max-width', `min(${containWidth > 280 ? containWidth : 280}px, 90vw)`);
  const containRight = Math.min(window.innerWidth, containLeft + containWidth);

  // Read layout dimensions before writing position to avoid forced reflow.
  const tipWidth = tip.offsetWidth;
  const tipHeight = tip.offsetHeight;
  const footer = tip.querySelector('.footer');
  const footerElements = tip.querySelectorAll('.footer > *');
  let footerWidth = 0;
  footerElements?.forEach((el) => {
    footerWidth += el.clientWidth;
  });

  toolTip.style.setProperty('top', `${buttonOffset.top + scrollTop}px`);
  toolTip.style.setProperty('left', `${buttonOffset.left + leftAdd}px`);
  if (footerWidth > tipWidth + 5) {
    footer.classList.add('overflow');
  } else {
    footer.classList.remove('overflow');
  }

  let direction = 'under';

  // Default to displaying under
  if (buttonTop === 0 && buttonLeft === 0) {
    direction = 'whompWhomp';
  } else if (buttonTop + tipHeight + scrollTop + buttonSize + 22 > containBottom) {
    // It won't fit under. Look elsewhere.
    if (
      // Beside an anchor would be on top of it.
      !anchor &&
      containRight > buttonSize + tipWidth + buttonLeft + 30 &&
      containTop + tipHeight + 30 < containBottom
    ) {
      direction = 'right';
    } else if (buttonTop - tipHeight - 15 > containTop) {
      direction = 'above';
    } else if (
      !anchor &&
      containLeft < buttonLeft - (buttonSize + tipWidth + 30) &&
      containTop + tipHeight + 30 < containBottom
    ) {
      direction = 'left';
    } else if (buttonTop + tipHeight + buttonSize > absoluteBottom && buttonTop - tipHeight > 0) {
      // It REALLY doesn't fit below.
      direction = 'above';
    }
    // Back to default.
  } // else: under.
  arrow.dataset.direction = direction;

  let nudgeX = 0;
  let nudgeY = 0;

  const align = (container, alignTo, size, direction) => {
    const over = container - (alignTo + size + buttonSize);
    if (over < 0) {
      if (direction === 'horizontal' && alignTo + over < 0) {
        // Prevent left edge overshoot.
        return Math.max(0 - alignTo, 4 - size);
      }
      return Math.max(over, buttonSize + 10 - size);
    }
    return 0;
  };

  switch (direction) {
    case 'under':
      nudgeX = align(containRight, buttonLeft, tipWidth, 'horizontal');
      arrow.style.setProperty('top', `${buttonSize}px`);
      arrow.style.setProperty('right', 'auto');
      arrow.style.setProperty('bottom', 'auto');
      arrow.style.setProperty('left', `${buttonSize / 2 - 10}px`);
      tip.style.setProperty('top', `${buttonSize + 10}px`);
      tip.style.setProperty('right', 'auto');
      tip.style.setProperty('bottom', 'auto');
      tip.style.setProperty('left', '-4px');
      break;
    case 'above':
      nudgeX = align(containRight, buttonLeft, tipWidth, 'horizontal');
      arrow.style.setProperty('top', 'auto');
      arrow.style.setProperty('right', 'auto');
      arrow.style.setProperty('bottom', '2px');
      arrow.style.setProperty('left', `${buttonSize / 2 - 10}px`);
      tip.style.setProperty('top', 'auto');
      tip.style.setProperty('right', 'auto');
      tip.style.setProperty('bottom', '12px');
      tip.style.setProperty('left', '-4px');
      break;
    case 'right':
      nudgeY = align(containBottom, buttonTop, tipHeight, 'vertical');
      arrow.style.setProperty('top', `${buttonSize / 2 - 10}px`);
      arrow.style.setProperty('right', 'auto');
      arrow.style.setProperty('bottom', 'auto');
      arrow.style.setProperty('left', `${buttonSize}px`);
      tip.style.setProperty('top', '-4px');
      tip.style.setProperty('right', 'auto');
      tip.style.setProperty('bottom', 'auto');
      tip.style.setProperty('left', `${buttonSize + 10}px`);
      break;
    case 'left':
      nudgeY = align(containBottom, buttonTop, tipHeight, 'vertical');
      arrow.style.setProperty('top', `${buttonSize / 2 - 10}px`);
      arrow.style.setProperty('right', '0');
      arrow.style.setProperty('bottom', 'auto');
      arrow.style.setProperty('left', 'auto');
      tip.style.setProperty('top', '-4px');
      tip.style.setProperty('right', '10px');
      tip.style.setProperty('bottom', 'auto');
      tip.style.setProperty('left', 'auto');
      break;
    case 'whompWhomp':
      nudgeY = align(containBottom, buttonTop, tipHeight, 'horizontal');
      arrow.style.setProperty('top', '0');
      arrow.style.setProperty('right', '0');
      arrow.style.setProperty('bottom', '0');
      arrow.style.setProperty('left', '0');
      tip.style.setProperty('top', `calc(50vh - ${tipWidth / 2}px)`);
      tip.style.setProperty('right', 'auto');
      tip.style.setProperty('bottom', 'auto');
      tip.style.setProperty('left', `calc(50vh - ${tipHeight / 2}px)`);
      break;
  }
  if (nudgeX || nudgeY) {
    tip.style.setProperty('transform', `translate(${nudgeX}px, ${nudgeY}px)`);
  } else {
    tip.style.setProperty('transform', 'none');
  }
  alignHighlights();
}

// Runs one pending alignment pass (UI.scrollPending counts them, at most 2:
// one now and one on the next frame for layout that is still settling).
export function updateTipLocations() {
  if (!UI.showPanel || !UI.jumpList?.length) {
    // Nothing on screen to move. Drop the request rather than retrying until
    // the panel opens, which aligns from scratch anyway.
    UI.scrollPending = 0;
    return;
  }
  UI.scrollPending = Math.min(UI.scrollPending, 2);
  if (!UI.scrollTicking && UI.scrollPending > 0 && !UI.running) {
    UI.scrollTicking = true;
    try {
      alignButtons();
      if (UI.tipOpen) {
        alignTip(UI.openTip.button.shadowRoot.querySelector('button'), UI.openTip.tip);
      }
    } finally {
      UI.scrollTicking = false;
    }
    UI.scrollPending--;
  }
  // A pass is still due, or a run is in flight; every run ends by clearing
  // UI.running, so this retries for no longer than the run lasts.
  if (UI.scrollPending > 0) {
    queueTipLocations();
  }
}

// Scroll/resize repositioning for the currently-open tip's highlight.
// Only the open tip's highlight is visible, so iterating the whole mark
// registry would be wasted work. Called from alignTip's tail on scroll,
// resize, and tip-move.
export function alignHighlights() {
  const button = UI.openTip.button;
  if (!button || typeof button !== 'object' || !button.result) return;
  const entry = button.result.markEntry;
  if (!entry?.highlight?.parentElement) return;
  updateFixedRootPositions();
  positionHighlight(entry.highlight, entry.highlightTarget || button.result.element);
  alignRelated();
}

export const slowIncremental = lagBounce(() => {
  UI.interaction = true;
  incrementalCheckDebounce();
}, 500);

export function windowResize() {
  if (UI.panel !== false && UI.panel.classList?.contains('ed11y-active') === true) {
    alignAlts();
    alignButtons();
  }
  if (UI.tipOpen) {
    alignTip(UI.openTip.button.shadowRoot.querySelector('button'), UI.openTip.tip);
  }
  alignPanel();
}

const scrollWatch = (container) => {
  // Idempotent: re-attaching on every showResults() would leak listeners.
  // Stamp at the document/element level; foreign docs (iframes) get their own stamp.
  const stampHost =
    typeof container.documentElement === 'object' ? container.documentElement : container;
  if (stampHost?.dataset?.ed11yScrollWatch === 'true') return;
  if (stampHost?.dataset) stampHost.dataset.ed11yScrollWatch = 'true';
  container.addEventListener(
    'scroll',
    () => {
      // Trigger on scrolling other containers, unless it will flicker a tip.
      if (!UI.inlineAlerts) {
        UI.scrollPending = Math.min(UI.scrollPending + 1, 2);
        queueTipLocations();
      } else if (UI.tipOpen) {
        alignTip(UI.openTip.button.shadowRoot.querySelector('button'), UI.openTip.tip);
      }
    },
    {
      passive: true,
    },
  );
};

// Attaches selectionchange + interaction (keydown/click) listeners to a document.
// Idempotent so it can be called from both initialize() and intersectionObservers()
// and re-called after fixedRoots swaps without leaking listeners.
export const attachIntegrationListeners = (doc) => {
  if (!doc || doc.documentElement?.dataset?.ed11yIntegrationListeners === 'true') return;
  doc.documentElement.dataset.ed11yIntegrationListeners = 'true';
  doc.addEventListener(
    'keydown',
    () => {
      UI.interaction = true;
    },
    { passive: true },
  );
  doc.addEventListener(
    'click',
    () => {
      UI.interaction = true;
    },
    { passive: true },
  );
  doc.addEventListener(
    'selectionchange',
    () => {
      if (!UI.running) {
        // Pass the document that fired so rangeChange reads its selection, not
        // the top window's — cross-document (iframe) cursors live in their own
        // document's selection.
        selectionChanged(doc);
      }
    },
    { passive: true },
  );
};

export function intersectionObservers() {
  Elements.Found.editable?.forEach((editable) => {
    scrollWatch(editable);
  });

  scrollWatch(document);
  attachIntegrationListeners(document);

  // Cross-document: when fixedRoots point into iframes, attach scroll + interaction
  // + selectionchange to those documents too so the library reacts to typing,
  // scrolling, and selection changes inside the embedded canvas.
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

export const selectionChanged = lagBounce((doc = document) => {
  if (rangeChange(null, doc)) {
    updateTipLocations();
    checkEditableIntersects();
  }
}, 100);

export function rangeChange(anchorNode, doc = document) {
  const selection =
    doc && typeof doc.getSelection === 'function' ? doc.getSelection() : window.getSelection();
  let anchor = anchorNode ? anchorNode : selection?.anchorNode;
  const expandable =
    anchor?.parentNode &&
    typeof anchor.parentNode === 'object' &&
    typeof anchor.parentNode.matches === 'function';
  if (
    !anchor ||
    (expandable &&
      (Array.prototype.includes.call(UI.roots, anchor.parentNode) ||
        anchor.parentNode.matches('div[contenteditable="true"]')))
  ) {
    UI.activeRange = false;
    UI.activeRangeFrame = false;
    return false;
  }
  if (expandable) {
    const textParent = anchor.parentNode.closest('p, td, th, li, h2, h3, h4, h5, h6');
    if (textParent) {
      anchor = textParent;
    }
  }
  // Build the range in the anchor's own document so a cross-document (iframe)
  // selection measures against that frame's viewport; checkEditableIntersects
  // then offsets it by the frame positioner to reach main-document coordinates.
  const range = (anchor.ownerDocument || document).createRange();
  if (typeof anchor === 'object') {
    range.setStartBefore(anchor);
    range.setEndAfter(anchor);
  }
  if (typeof range !== 'object' || typeof range.getBoundingClientRect !== 'function') {
    if (UI.activeRange) {
      UI.activeRange = false;
      UI.activeRangeFrame = false;
      return true;
    } else {
      return false;
    }
  } else {
    const sameRange =
      UI.activeRange &&
      range.startContainer === UI.activeRange.startContainer &&
      range.startOffset === UI.activeRange.startOffset;
    UI.activeRange = range;
    // Record which fixedRoot the cursor sits in so its frame offset can be
    // applied to the range — the cursor's frame may differ from a tip's frame.
    const anchorEl = anchor.nodeType === 1 ? anchor : anchor.parentElement;
    const activeRoot = anchorEl?.closest?.('[data-ed11y-root]');
    UI.activeRangeFrame = activeRoot ? activeRoot.dataset.ed11yRoot : false;
    return !sameRange;
  }
}

/*
Set up mutation observer for added nodes.
*/
export function startObserver(root) {
  // We don't want to nest or duplicate observers.
  if (typeof root.closest === 'function') {
    // It's a normal tag.
    if (root.closest('[data-editoria11y-observer]')) {
      // We're already being watched.
      return;
    } else {
      root.dataset.editoria11yObserver = 'true';
    }
  } else {
    // Match has DOM traversal issues.
    if (typeof root.host !== 'function' || root.host.dataset.editoria11yObserver !== undefined) {
      // Already watching or something is weird.
      return;
    } else {
      // Observe host instead.
      root.host.dataset.editoria11yObserver = 'true';
    }
  }

  // Options for the observer (which mutations to observe)
  const config = { childList: true, subtree: true, characterData: true };

  const logNode = (node) => {
    /*
     * Newly inserted tables and headings should not be flagged as empty
     * before the user has a chance to edit them. This is crude, but it
     * delays flagging.
     * */
    if (
      !node ||
      node.nodeType !== 1 ||
      !node.isConnected ||
      node.closest('script, link, head, .ed11y-wrapper, .ed11y-style, .ed11y-element')
    ) {
      return 0;
    }
    if (UI.inlineAlerts) {
      return 1;
    }
    if (!node.matches('[contenteditable] *')) {
      return 0;
    }
    if (UI.inlineAlerts) {
      return true;
    }
    const searchList = 'table, h1, h2, h3, h4, h5, h6, blockquote';
    if (
      !UI.inlineAlerts &&
      !node.matches(node.matches(searchList)) &&
      node.matches('[contenteditable] *')
    ) {
      if (node.matches('table *')) {
        node = node.closest('table');
      } else if (!node.matches(searchList)) {
        node = node.querySelector(searchList);
      }
    }
    if (node?.matches(searchList)) {
      UI.recentlyAddedNodes.set(node, Date.now());
      incrementalAlign(); // Immediately realign tips.
      return 0;
    }
    return 1;
  };

  const callback = (mutationList) => {
    let align = 0;
    for (const mutation of mutationList) {
      if (
        mutation.type === 'characterData' &&
        mutation.target.parentElement &&
        mutation.target.parentElement.matches('[contenteditable] *, [contenteditable]')
      ) {
        // Typing: realign now (RAF-coalesced), debounce a slow recheck.
        incrementalAlign();
        slowIncremental();
        return;
      } else if (mutation.type === 'childList') {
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
    // Drop the previous setTimeout(0) shells: incrementalAlign already
    // coalesces on RAF and incrementalCheckDebounce is already debounced,
    // so deferring them through a macrotask added noise without changing
    // behavior. See docs/race-condition-plan.md.
    incrementalAlign();
    incrementalCheckDebounce();
  };

  // Create an observer instance linked to the callback function
  const observer = new MutationObserver(callback);
  // Start observing the target node for configured mutations
  observer.observe(root, config);
  UI.watching.push({
    observer: observer,
    root: root,
    config: config,
  });
  if (!UI.globalListenersAttached) {
    UI.globalListenersAttached = true;
    document.addEventListener(
      'readystatechange',
      () => {
        window.setTimeout(() => {
          UI.scrollPending++;
          updateTipLocations();
        }, 100);
      },
      {
        passive: true,
      },
    );
    document.addEventListener(
      'paste',
      () => {
        UI.scrollPending++;
        updateTipLocations();
        window.setTimeout(() => {
          UI.forceFullCheck = true;
          incrementalCheckDebounce();
        }, 100);
      },
      {
        passive: true,
      },
    );
  }
  window.setTimeout(() => {
    UI.scrollPending++;
    updateTipLocations();
  }, 1000);
}

// Ends a check run that threw outside a ruleset. Every run sets UI.running and
// pauses observers, and only a run that finishes undoes them; without this a
// failure froze Editoria11y until reload: no rechecks, an inert panel toggle,
// and incrementalAlign retrying every frame.
function failRun(error) {
  showError(error);
  UI.running = false;
  UI.incrementalRetryPending = false;
  // Results and marks may be half-updated; rebuild them on the next run.
  UI.forceFullCheck = true;
  // Observers are first attached when a run finishes, so a failed first run
  // would otherwise leave no edit ever rechecked.
  try {
    watchForEdits();
  } catch (watchError) {
    console.error('Editoria11y:', watchError);
  }
  resumeObservers();
}

// Runs one ruleset and records its time in UI.runTimings. A ruleset that throws
// is reported and skipped; the run continues with the others. The names are
// passed explicitly because the minified build renames functions.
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
    case 'group1':
      safeRun(checkHeaders, 'checkHeaders');
      safeRun(checkImages, 'checkImages');
      safeRun(checkEmbeddedContent, 'checkEmbeddedContent');
      safeRun(checkCustomRuleset, 'checkCustomRuleset');
      safeRun(checkQA, 'checkQA');
      break;
    case 'group2':
      safeRun(checkLinkText, 'checkLinkText');
      break;
    case 'checkLabels':
      safeRun(checkLabels, 'checkLabels');
      break;
    case 'checkContrast':
      safeRun(checkContrast, 'checkContrast');
      break;
    case 'checkDeveloper':
      safeRun(checkDeveloper, 'checkDeveloper');
      break;
    case 'checkBrokenLinks':
      safeRun(checkBrokenLinks, 'checkBrokenLinks');
      break;
  }
  UI.testsRemaining--;
  if (queue.length > 0) {
    if (UI.browserSpeed < 100 || State.option.headless) {
      enqueueTests(queue);
    } else {
      window.setTimeout(
        (queue) => {
          // Off checkAll's stack, so its catch no longer covers us.
          try {
            enqueueTests(queue);
          } catch (error) {
            failRun(error);
          }
        },
        0,
        queue,
      );
    }
  } else if (UI.customTestsRemaining === 0) {
    continueCheck().then();
  }
};

function removeCustomTest() {
  console.error(
    'Editoria11y has disabled a custom test that is not returning results within 1000ms.',
  );
  State.option.customTests--;
  UI.customTestsRemaining = 0;
  if (UI.testsRemaining === 0) {
    continueCheck(true).then();
  }
  if (State.option.customTests === 0) {
    document.removeEventListener('ed11yResume', onCustomTestResume);
  }
}

// A custom test has pushed its results. Two kinds of answer are ignored:
// - one for another run, recognised by an echoed `detail.runId` that does not
//   match the run that dispatched ed11yRunCustomTests. Counting it would let
//   this run paint before its own tests finish. Answers without a runId
//   (integrations written before run IDs) cannot be told apart and still count.
// - one nobody is waiting for, e.g. from a test dropped by removeCustomTest
//   that finishes anyway. Counting it took customTestsRemaining below zero,
//   and every later run then waited for it to reach zero forever.
export function onCustomTestResume(event) {
  const runId = event?.detail?.runId;
  if (runId !== undefined && runId !== null && Number(runId) !== UI.runGen) {
    return;
  }
  if (UI.customTestsRemaining <= 0) {
    return;
  }
  UI.customTestsRemaining--;
  if (UI.testsRemaining === 0 && UI.customTestsRemaining === 0) {
    continueCheck(true).then();
  }
}

UI.testsRemaining = 0;
// Starts a check run. The run holds UI.running, which keeps other runs and
// alignment out, until it finishes, or until failRun clears it if a step
// throws. Callers that want to skip a click while a run is in flight check
// and set the flag themselves first.
export function checkAll() {
  try {
    return startRun();
  } catch (error) {
    failRun(error);
    return false;
  }
}

function startRun() {
  if (UI.tipOpen) {
    // Nothing ran, so nothing else will clear the caller's flag.
    UI.running = false;
    return false;
  }
  // Sa11y's caches only hold for one run: they store results for ancestors as well as for the
  // elements checked, so after the page changes a stale entry would also be used for new
  // elements below that ancestor.
  resetCaches();
  UI.runTimings = {};

  // Bump run generation. Used to detect aborted/overlapping runs and as
  // the liveness stamp for adopted mark entries (see MarkEntry.generation).
  UI.runGen = (UI.runGen + 1) | 0;
  UI.activeRunGen = UI.runGen;
  UI.disabled = false;

  if (checkRunPrevent()) {
    disable();
    // Redraw everything once checking is allowed again. Changes are still
    // watched for that; incrementalCheck stops there until it is.
    UI.forceFullCheck = true;
    resumeObservers();
    return false;
  }
  // Set here rather than trusting every caller: dismissals and hardRefresh
  // call reset(), which clears it, right before calling checkAll.
  UI.running = true;

  UI.customTestsRunning = false;

  if (UI.splitConfiguration.active) {
    Object.assign(State.option, UI.splitConfiguration.devOptions);
  }

  UI.roots = [];
  if (State.option.fixedRoots) {
    // fixedRoots is an array of raw root elements (framePositioners is the
    // parallel array of their frame wrappers). Downstream code stamps
    // data-ed11y-root, runs startObserver, and uses closest('[data-ed11y-root]')
    // directly on these elements.
    State.option.fixedRoots.forEach((root) => {
      UI.roots.push(root);
    });
  } else {
    UI.roots = [...document.querySelectorAll(`:is(${State.option.checkRoot})`)];
  }
  // Initialize root areas to check.
  if (UI.roots.length === 0 && State.option.headless === false) {
    if (UI.onLoad) {
      console.warn(Lang.sprintf('MISSING_ROOT', `"${State.option.checkRoot}"`).textContent);
    }
    disable();
    return;
  }

  if (UI.incremental) {
    // They get restored if unchanged.
    UI.oldResults = [...State.results];
  }
  // Reset counts
  State.results.length = 0;
  UI.splitConfiguration.devResults.length = 0;

  const buildStart = performance.now();
  buildElementList();
  UI.runTimings.buildElementList = performance.now() - buildStart;

  // Call rulesets.
  const queue = ['group1', 'group2'];

  if (State.option.formLabelsPlugin) {
    queue.push('checkLabels');
  }
  if (State.option.developerPlugin) {
    queue.push('checkDeveloper');
  }
  if (State.option.contrastPlugin) {
    queue.push('checkContrast');
  }
  if (State.option.brokenLinks?.length) {
    queue.push('checkBrokenLinks');
  }
  UI.testsRemaining = queue.length;

  if (State.option.customTests > 0) {
    // Pause
    UI.customTestsRemaining = State.option.customTests;
    // Tests may echo runId on ed11yResume so a late answer for an earlier run
    // is not counted toward this one; see onCustomTestResume.
    const customTests = new CustomEvent('ed11yRunCustomTests', {
      detail: { runId: UI.runGen },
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
      1000,
      customTestRace,
    );
  }

  enqueueTests(queue);
}

// Filters, counts and paints the results of a run once every ruleset is done.
// Called asynchronously (queued rulesets, custom tests), so it handles its own
// failures rather than rejecting into callers that do not wait for it.
export async function continueCheck() {
  const runGenAtDispatch = UI.runGen;
  try {
    await finishRun(runGenAtDispatch);
  } catch (error) {
    if (UI.runGen === runGenAtDispatch) {
      failRun(error);
    } else {
      // A newer run owns UI.running and the observers now; leave it to
      // finish, but do not lose the error.
      showError(error);
    }
  }
}

async function finishRun(runGenAtDispatch) {
  // If a newer checkAll has bumped UI.runGen while we were awaiting async
  // work, the results in State are about to be discarded anyway — bail
  // before painting.
  // Filter split configuration results.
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

  if (typeof UI.panelToggle.querySelector === 'function') {
    panelLabel();
  }
  if (UI.visualizing) {
    if (State.option.readabilityPlugin && (!UI.incremental || UI.visualizing)) {
      checkReadability(
        UI.splitConfiguration.active ? UI.splitConfiguration.devResults : State.results,
        State.option,
      );
    }
    showHeadingsPanel();
    showAltPanel();
  }

  updatePanel();
  window.setTimeout(watchForEdits, 0);
}

// Watches the checked content for edits, per the watchForChanges option.
// Safe to repeat: listeners and observers are only attached once per element.
function watchForEdits() {
  if (!State.option.watchForChanges) {
    return;
  }
  Elements.Found.editable?.forEach((editable) => {
    if (!editable.matches('.drag-observe')) {
      editable.classList.add('drag-observe');
      editable.addEventListener('drop', () => {
        // This event does not bubble.
        UI.forceFullCheck = true;
        incrementalCheckDebounce();
      });
    }
  });
  if (State.option.watchForChanges === 'checkRoots') {
    UI.roots?.forEach((root) => {
      startObserver(root);
    });
  } else {
    startObserver(document.body);
  }
  resumeObservers(); // on recheck.
}

export function incrementalCheck() {
  if (!UI.running) {
    UI.incrementalRetryPending = false;
    if (UI.tipOpen) {
      // checkAll mutates State.results, which would strand the open tip's
      // button/content in mid-swap. Remember there's pending work and let
      // toggleTip(false) re-arm the debounce when the tip closes. Without
      // this, edits made while a tip is open were silently lost.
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
        document.dispatchEvent(new CustomEvent('ed11yEndVisualization'));
      }
    }, 500);
    // Increase debounce if runs are slow.
    runTime = performance.now() - runTime;
    UI.browserSpeed = runTime > 100 ? 100 : (UI.browserSpeed + runTime) / 2;
    // Todo: optimize tip placement so we do not need as much debounce.
    UI.browserLag = UI.browserSpeed < 1 ? 0 : UI.browserSpeed * 40 + UI.totalCount;
  } else if (!UI.incrementalRetryPending) {
    // Ed11y was running; schedule one retry (not a chain).
    UI.incrementalRetryPending = true;
    window.setTimeout(() => {
      incrementalCheckDebounce();
    }, 250);
  }
}

export const incrementalCheckDebounce = lagBounce(() => {
  incrementalCheck();
}, 250);

export function refresh() {
  incrementalCheckDebounce();
}

// Replaces State.option.fixedRoots (and optionally editableContent), attaches
// integration listeners to any newly-introduced documents, and forces a fresh
// full check. Used by integrations that swap iframes at runtime (e.g. WordPress
// block editor toggling Visual ↔ Code, or moving between posts without a full
// page reload).
//
// Pass an empty array to clear fixedRoots — the library falls back to scanning
// State.option.checkRoot against the outer document.
// Public: moves alert buttons and highlights into a new container (an element
// or a selector), or back to panelAttachTo when given false. For
// integrations that re-render the element they passed as alertAttachTo.
export function setAlertAttachTo(container) {
  State.option.alertAttachTo = resolveAlertAttachTo(container);
  const target = alertContainer();
  for (const entry of UI.markRegistry) {
    // Inline buttons sit beside their targets; only editable-mode ones move.
    if (!UI.inlineAlerts && entry.button?.isConnected) {
      target.append(entry.button);
    }
    if (entry.highlight?.isConnected) {
      target.append(entry.highlight);
    }
  }
  realign();
}

export function setFixedRoots(newFixedRoots, newFramePositioners, newEditableContent) {
  State.option.fixedRoots =
    Array.isArray(newFixedRoots) && newFixedRoots.length > 0 ? newFixedRoots : false;
  State.option.framePositioners =
    Array.isArray(newFramePositioners) && newFramePositioners.length > 0
      ? newFramePositioners
      : false;
  if (typeof newEditableContent !== 'undefined') {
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

export function resetPanel() {
  // Reset main panel.
  UI.visualizing = true; // so visualize function removes visualizers.
  visualize();
  if (UI.totalCount === 0 && UI.dismissedCount > 0) {
    UI.panelCount.textContent = 'i';
    UI.panelToggleTitle.textContent =
      UI.dismissedCount === 1
        ? Lang._('buttonShowHiddenAlert')
        : Lang.sprintf(pluralKey('PANEL_DISMISS_BUTTON', UI.dismissedCount), UI.dismissedCount)
            .textContent;
  }

  if (typeof UI.panel === 'object') {
    UI.panel.classList.add('ed11y-shut');
    UI.panel.classList.remove('ed11y-active');
    UI.panelToggle.ariaExpanded = false;
    if (!UI.showDismissed && typeof UI.panelShowDismissed === 'function') {
      UI.panelShowDismissed.setAttribute('data-ed11y-pressed', 'false');
      UI.panelShowDismissed.querySelector('.ed11y-sr-only').textContent =
        UI.dismissedCount === 1
          ? Lang._('buttonShowHiddenAlert')
          : Lang.sprintf(pluralKey('PANEL_DISMISS_BUTTON', UI.dismissedCount), UI.dismissedCount)
              .textContent;
    }
  }
}

// Opening or closing the visualizers changes which visualizer-only checks
// are on the page (see result-types.js). Repaint only when such results
// exist, so pages without a link checker keep the cheap toggle.
export function repaintAfterVisualizerToggle() {
  if (!State.results.some((result) => isVisualizerOnly(result))) {
    return;
  }
  UI.forceFullCheck = true;
  UI.showPanel = true;
  hideRelated();
  resetResults();
  incrementalCheck();
}

// @todo is this abstraction still needed?
window.addEventListener('ed11yEndVisualization', () => {
  UI.visualizing = false;
  pauseObservers();
  visualize();
  resumeObservers();
  repaintAfterVisualizerToggle();
});

export function dismissThis(dismissalType, button) {
  // Find the active tip and draw its identifying information from the result list
  const tip = button.closest('.ed11y-wrapper');
  const test = tip.querySelector('[data-test]').dataset.test;
  const dismissKey = tip.dataset.ed11yDismiss;
  const tipResult = tip.getRootNode()?.host?.result ?? null;
  UI.runOrigin = 'dismissal';

  if (dismissalType === 'broken') {
    // Not a dismissal: nothing is recorded and the result stays visible,
    // repainted as marked broken. The integration that pushed the link
    // result is told, and stores the mark.
    applyLinkVerdict(tipResult, dismissalType);
    dispatchDismissalUpdate(dismissalType, test, dismissKey, tipResult);
  } else if (button.dataset.ed11yAll === 'true') {
    State.results.forEach((result) => {
      if (
        result.test === test &&
        (!result.dismissalStatus || result.dismissalStatus !== dismissalType)
      ) {
        dismissOne(dismissalType, test, result.dismiss, result);
      }
    });
  } else {
    dismissOne(dismissalType, test, dismissKey, tipResult);
  }

  // Remove tip and reset borders around element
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
    tip,
  );
}

// Shows or hides dismissed alerts and repaints.
export function setShowDismissals(show) {
  // todo postpone: if user has allowHide but not allowOK or vice versa, this temporarily clears both.
  UI.ignoreAll = false;
  UI.showDismissed = show;
  //reset();
  UI.forceFullCheck = true;
  UI.showPanel = true;
  hideRelated();
  resetResults();
  incrementalCheck();
  UI.panelShowDismissed.setAttribute('data-ed11y-pressed', `${UI.showDismissed}`);
}

export function toggleShowDismissals() {
  setShowDismissals(!UI.showDismissed);
  window.setTimeout(() => {
    UI.panelShowDismissed.focus();
  }, 0);
}

export function togglePanel() {
  UI.ignoreAll = false; // todo: should reset to option on close.

  if (!UI.doubleClickPrevent) {
    // Prevent clicks piling up while scan is running.
    if (UI.running !== true) {
      UI.running = true;
      // Re-scan each time the panel reopens.
      if (!UI.showPanel) {
        UI.onLoad = false;
        UI.incremental = false;
        UI.showPanel = true;
        if (UI.dismissedCount > 0 && UI.warningCount === 0 && UI.errorCount === 0) {
          UI.ignoreAll = false;
          UI.showDismissed = true;
          UI.panelShowDismissed.setAttribute('data-ed11y-pressed', `${UI.showDismissed}`);
        }
        checkAll();

        State.option.userPrefersShut = false;
        store.setItem('editoria11yShow', '1');
      } else {
        UI.showDismissed = false;
        UI.showPanel = false;
        reset();
        State.option.userPrefersShut = true;
        store.setItem('editoria11yShow', '0');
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

export function hardRefresh(reJump) {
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
        if (reJump) {
          jumpTo();
        }
        UI.loopStop = false;
      }
    },
    100,
    UI.loopStop,
    reJump,
  );
}

export function disable() {
  if (UI.showPanel && !UI.closedByDisable) {
    UI.closedByDisable = true;
  }
  UI.disabled = true;
  reset();
  document.documentElement.style.setProperty('--ed11y-activeBackground', UI.theme.panelBar);
  document.documentElement.style.setProperty('--ed11y-activeColor', UI.theme.panelBarText);
  document.documentElement.style.setProperty('--ed11y-activeBorder', `${UI.theme.panelBarText}44`);
  document.documentElement.style.setProperty('--ed11y-activePanelBorder', 'transparent');
  if (UI.panel !== false && typeof UI.panelToggle.querySelector === 'function') {
    UI.panel.classList.remove('ed11y-errors', 'ed11y-warnings');
    UI.panelCount.textContent = 'i';
    UI.panelJumpNext.setAttribute('hidden', '');
    UI.panelToggle.classList.add('disabled');
    UI.panelToggle.querySelector('.ed11y-sr-only').textContent = UI.english
      ? Lang._('toggleDisabled')
      : Lang._('CONTAINER_LABEL');
  }
}

export function reset() {
  // @todo should we also flush things like Elements.Found.altMark?
  pauseObservers();
  hideRelated();
  resetResults();
  resetPanel();
  // checkAll clears these too; this frees the memory while Editoria11y is idle.
  resetCaches();
  UI.incremental = false;
  UI.running = false;
  UI.showPanel = false;
}
