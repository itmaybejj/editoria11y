import { alertOnInvisibleTip, dismissThis, jumpTo, transferFocus } from '../core/run.js';
import Lang from '../../sa11y-js/utils/lang.js';
import { getElements, hideInitialCount } from '../utils/utils.js';
import { focusLoop } from '../utils/align.js';

import {
  generateColorSuggestion,
  generateContrastTools,
  initializeContrastTools,
} from '../../sa11y-js/contrast/ui-tools.js';
import sprite from './sprite.js';
import { drawRelated } from '../core/related.js';
import { UI } from '../core/ui.js';
import { State } from '../../sa11y-js/core/state.js';
import {
  linkTypes,
  isLinkResult,
  isSeoResult,
  isManualLink,
  isQuestion,
} from '../utils/result-types.js';
import { linkMarksAllowed } from '../rulesets/broken-links.js';

export class Ed11yElementTip extends HTMLElement {
  connectedCallback() {
    if (!this.initialized && this.result) {
      this.renderOnce();
    }
  }
  renderOnce() {
    this.initialized = true;
    this.open = true;
    hideInitialCount();
    this.style.setProperty('opacity', '0');
    this.style.setProperty('outline', '0px solid transparent');
    const shadow = this.attachShadow({ mode: 'open' });
    this.issueIndex = Number.parseInt(this.result.toggle.dataset.ed11yJumpPosition, 10);

    this.dismissable = this.result.type !== 'error';
    this.dismissed = !!this.result.dismissalStatus;
    this.isLink = isLinkResult(this.result);
    let badge =
      this.dismissable && isQuestion(Lang.testNames[this.result.test])
        ? Lang._('WARNING')
        : Lang._('ERROR');
    if (this.isLink) {
      // A hidden link alert is neither broken nor a check until restored.
      badge = this.dismissed
        ? Lang._('linkHiddenBadge')
        : Lang._(linkTypes[this.result.type].badge);
    }

    this.wrapper = document.createElement('dialog');
    this.wrapper.dataset.ed11yDismiss = this.result.dismiss;
    this.wrapper.classList.add('ed11y-tip-wrapper', 'ed11y-wrapper');
    this.wrapper.style.setProperty('opacity', '0');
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

    this.wrapper.querySelector('.content').dataset.test = this.result.test;
    if (this.isLink) {
      // Link badges stand out from the footer in the colors of their severity.
      this.wrapper
        .querySelector('.error-badge')
        .classList.add('ed11y-link', linkTypes[this.result.type].className);
    }

    this.addEventListener('mouseover', this.handleHover, {
      passive: true,
    });

    UI.attachCSS(shadow);

    this.tip = this.wrapper.querySelector('.tip');

    const content = this.wrapper.querySelector('.message');
    // Lang.sprintf() hands over an element; external tests pushing results
    // through the customTests handshake may hand over an HTML string.
    if (typeof this.result.content === 'string') {
      const wrapped = document.createElement('div');
      wrapped.innerHTML = this.result.content;
      this.result.content = wrapped;
    }
    let contentTitle = this.result.content.querySelector('.title');
    if (contentTitle) {
      // Sent by Ed11y
      content.appendChild(this.result.content);
      // Strip Sa11y plaintext tips.
      const sallyTips = content.querySelectorAll('hr, hr ~ *');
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
      // Sent by Sa11y
      // This removes Sa11y's injected "Tip!" additions:
      const innerContent = document.createElement('div');
      contentTitle = document.createElement('div');
      contentTitle.classList.add('title');
      contentTitle.setAttribute('tabindex', '-1');
      contentTitle.style.setProperty('position', 'absolute');
      innerContent.append(contentTitle);
      innerContent.appendChild(this.result.content);
      content.append(innerContent);
      console.warn(`Editoria11y tip title not found for ${this.result.test}.`);
    }
    //const theTitle = this.wrapper.querySelector('.title');
    const invisibleAlert = document.createElement('div');
    invisibleAlert.classList.add('invisible-alert');
    contentTitle.append(invisibleAlert);
    UI.uniqueId++;
    contentTitle.setAttribute('id', `ed11y-title-${UI.uniqueId}`);
    this.wrapper.setAttribute('aria-labelledby', `ed11y-title-${UI.uniqueId}`);
    drawRelated(this.result, content);
    if (this.result.contrastDetails) {
      const contrastDiv = document.createElement('div');
      contrastDiv.classList.add('ed11y-contrast-tools');
      content.append(contrastDiv);
      // Append color pickers and suggested color.
      const tools = generateContrastTools(this.result.contrastDetails);
      contrastDiv.appendChild(tools);
      initializeContrastTools(contrastDiv, this.result.contrastDetails);

      // Append suggested color.
      const suggestion = generateColorSuggestion(this.result.contrastDetails);
      if (suggestion) contrastDiv.appendChild(suggestion);
    }

    if (!UI.inlineAlerts || State.option.editLinks) {
      const editBar = document.createElement('div');

      if (!UI.inlineAlerts) {
        editBar.classList.add('ed11y-tip-buttons');
        const focusTransfer = document.createElement('button');
        const transferIcon = document.createElement('span');
        transferIcon.classList.add('ed11y-transfer-icon');
        transferIcon.innerHTML = sprite.cursor;
        focusTransfer.textContent = Lang._('transferFocus');
        focusTransfer.prepend(transferIcon);
        focusTransfer.classList.add('ed11y-tip-button', 'ed11y-transfer-focus');
        editBar.append(focusTransfer);
        focusTransfer.addEventListener('click', () => {
          transferFocus();
        });
      } else {
        editBar.classList.add('ed11y-custom-edit-links');
        editBar.append(State.option.editLinks.cloneNode(true));
      }
      this.contentFooter = this.wrapper.querySelector('.content-footer');
      const why = this.wrapper.querySelector('.why');
      if (why) {
        why.insertAdjacentElement('beforebegin', this.contentFooter);
      }
      this.contentFooter.prepend(editBar);
    }

    const buttonBar = this.wrapper.querySelector('.ed11y-tip-dismissals');

    // Draw dismiss or restore buttons
    if (this.dismissable) {
      const dismissIcon = document.createElement('span');
      dismissIcon.classList.add('ed11y-dismiss-icon');
      dismissIcon.innerHTML = sprite.dismiss;

      // Link-check results choose their buttons by their own state.
      if (this.isLink) {
        this.drawLinkActions(buttonBar, dismissIcon);
      } else if (UI.showDismissed && this.dismissed) {
        // Dismissal Key is set in [5] if alert has been dismissed.
        // Check if user has permission to reset this alert. The result
        // carries the status copied from the dismissal record, or supplied
        // directly by an external test that tracks its own dismissals.
        const okd = this.result.dismissalStatus === 'ok';
        if ((okd && State.option.allowOK) || !okd) {
          // User can restore this alert.
          const unDismissButton = document.createElement('button');
          const unDismissIcon = document.createElement('span');
          unDismissIcon.classList.add('ed11y-dismiss-icon');
          unDismissIcon.innerHTML = sprite.unDismiss;
          unDismissButton.classList.add('dismiss');
          unDismissButton.textContent = okd
            ? Lang._('unDismissOKButton')
            : Lang._('unDismissHideButton');
          unDismissButton.dataset.ed11yAll = 'false';
          unDismissButton.prepend(unDismissIcon);
          buttonBar.prepend(unDismissButton);
          unDismissButton.addEventListener('click', (e) => {
            dismissThis('reset', e.target.closest('button'));
          });
        } else {
          const restoreNote = document.createElement('div');
          restoreNote.classList.add('dismissed-note');
          restoreNote.textContent = Lang._('unDismissNotePermissions');
          buttonBar.prepend(restoreNote);
        }
      } else {
        const pageActions = this.wrapper.querySelector('.ed11y-bulk-actions');
        const pageActionsSummary = pageActions.querySelector('summary');
        pageActionsSummary.textContent = Lang._('dismissActions');
        const othersLikeThis = State.results.filter((el) => el.test === this.result.test).length;
        const pageActionsContent = pageActions.querySelector('.ed11y-bulk-actions-content');
        // Other cases?
        const showPageActions =
          othersLikeThis > 3 && (State.option.allowHide || State.option.allowOK);
        if (showPageActions) {
          pageActions.classList.remove('ed11y-hidden');
        }

        if (State.option.allowOK) {
          const check = document.createElement('span');
          check.setAttribute('aria-hidden', 'true');
          check.textContent = '✓';

          const OkButton = document.createElement('button');
          OkButton.classList.add('dismiss', 'ok');
          if (State.option.syncedDismissals) {
            OkButton.setAttribute('title', Lang._('dismissOkTitle'));
          }
          const OkText = document.createElement('span');
          OkText.classList.add('text');
          OkText.textContent = Lang._('dismissOkButtonContent');
          OkButton.append(OkText);
          buttonBar.prepend(OkButton);

          if (showPageActions) {
            const OkAllButton = OkButton.cloneNode(true);
            const OkAllText = OkAllButton.querySelector('.text');
            OkAllText.textContent = Lang._('dismissOkAllButton');
            const icon = check.cloneNode(true);
            OkAllButton.prepend(icon);
            OkAllButton.dataset.ed11yAll = 'true';
            pageActionsContent.insertAdjacentElement('afterbegin', OkAllButton);
            OkAllButton.addEventListener('click', (e) => {
              dismissThis('ok', e.target.closest('button'));
            });
          }

          OkButton.prepend(check);
          OkButton.dataset.ed11yAll = 'false';

          OkButton.addEventListener('click', (e) => {
            dismissThis('ok', e.target.closest('button'));
          });
        }

        if (State.option.allowHide) {
          const ignoreButton = document.createElement('button');
          ignoreButton.classList.add('dismiss', 'ignore');
          if (State.option.syncedDismissals) {
            ignoreButton.setAttribute('title', `${Lang._('dismissHideTitle')}`);
          }
          const ignoreText = document.createElement('span');
          ignoreText.classList.add('text');
          ignoreText.textContent = Lang._('DISMISS');
          ignoreButton.append(ignoreText);
          ignoreButton.prepend(dismissIcon.cloneNode(true));
          ignoreButton.dataset.ed11yAll = 'false';
          buttonBar.prepend(ignoreButton);
          ignoreButton.addEventListener('click', (e) => {
            dismissThis('hide', e.target.closest('button'));
          });

          if (showPageActions) {
            const ignoreAllButton = document.createElement('button');
            ignoreAllButton.classList.add('dismiss');
            const ignoreAllText = document.createElement('span');
            ignoreAllText.classList.add('text');
            ignoreAllText.textContent = Lang._('DISMISS_ALL');
            ignoreAllButton.append(ignoreAllText);
            const icon = dismissIcon.cloneNode(true);
            ignoreAllButton.prepend(icon);
            ignoreAllButton.dataset.ed11yAll = 'true';
            pageActionsContent.appendChild(ignoreAllButton);
            ignoreAllButton.addEventListener('click', (e) => {
              dismissThis('hide', e.target.closest('button'));
            });
          }
        }
      }
    }

    const countNumber = this.wrapper.querySelector('.count-number');
    countNumber.textContent = `${this.issueIndex + 1} / ${UI.jumpList.length}`;
    const countText = this.wrapper.querySelector('.count-text');
    countText.textContent = Lang._('ALERT_TEXT');
    // Only dev mode mixes developer and template alerts in with content
    // alerts, so only then do they need a label.
    if (isSeoResult(this.result)) {
      let prefix = '';
      prefix = Lang._('issueSEO');
      if (prefix) {
        const countPrefix = document.createElement('span');
        countPrefix.textContent = prefix;
        countText.insertAdjacentElement('beforebegin', countPrefix);
        countPrefix.insertAdjacentElement('afterend', document.createElement('br'));
      }
    } else if (UI.splitConfiguration.active && UI.splitConfiguration.showDev) {
      let prefix = '';
      if (this.result.outsideContentRoots) {
        prefix = Lang._('issueTemplate');
      } else if (UI.splitConfiguration.devChecks.has(this.result.test)) {
        prefix = Lang._('issueDeveloper');
      }
      if (prefix) {
        const countPrefix = document.createElement('span');
        countPrefix.textContent = prefix;
        countText.insertAdjacentElement('beforebegin', countPrefix);
        countPrefix.insertAdjacentElement('afterend', document.createElement('br'));
      }
    }
    if (UI.jumpList.length > 1) {
      this.prev = this.wrapper.querySelector('.prev');
      this.prev.setAttribute('aria-label', Lang._('buttonPrev'));
      this.prev.addEventListener('click', (event) => {
        event.preventDefault();
        jumpTo(false);
      });

      this.next = this.wrapper.querySelector('.next');
      this.next.setAttribute('aria-label', Lang._('buttonNext'));
      this.next.addEventListener('click', (event) => {
        event.preventDefault();
        jumpTo();
      });
    }

    const closeButton = this.wrapper.querySelector('.close');
    closeButton.setAttribute('title', Lang._('ALERT_CLOSE'));

    const arrow = document.createElement('div');
    arrow.classList.add('arrow');
    closeButton.addEventListener('click', (event) => {
      event.preventDefault();
      if (this.open) {
        if (UI.toggledFrom) {
          UI.toggledFrom.focus();
        }
        // todo postpone: track if this tip was opened by the next button. If so, transfer focus back to it instead
        this.setAttribute('data-ed11y-action', 'shut');
        if (this.result?.toggle) {
          // Keep alertOnInvisibleTip() from reopening it.
          this.result.toggle.userClosed = true;
          this.result.toggle.setAttribute('data-ed11y-action', 'shut');
        }
      }
    });
    this._handleDocumentClick = (event) => {
      // Close tip when mouse is clicked outside it.
      if (this.open && !event.target.closest('.ed11y-element')) {
        const toggle = getElements('ed11y-element-result[data-ed11y-open="true"]', 'document', []);
        if (toggle[0] && event.isTrusted) {
          // A real click away is deliberate. Scripted clicks are not: a theme
          // revealing a hidden alert may click, and alertOnInvisibleTip()
          // reopens the tip that click closed.
          toggle[0].userClosed = true;
        }
        toggle[0]?.setAttribute('data-ed11y-action', 'shut');
        this.setAttribute('data-ed11y-action', 'shut');
      }
    };
    document.addEventListener('click', this._handleDocumentClick);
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
      const button = document.createElement('button');
      button.classList.add('dismiss', ...classes);
      if (title && State.option.syncedDismissals) {
        button.setAttribute('title', title);
      }
      const label = document.createElement('span');
      label.classList.add('text');
      label.textContent = text;
      button.append(label);
      button.prepend(icon);
      button.dataset.ed11yAll = 'false';
      return button;
    };
    const markBroken = () => {
      const brokenIcon = document.createElement('span');
      brokenIcon.classList.add('ed11y-dismiss-icon');
      brokenIcon.innerHTML = sprite.linkBroken;
      const brokenButton = makeButton(
        ['broken'],
        Lang._('dismissBrokenButton'),
        Lang._('dismissBrokenTitle'),
        brokenIcon,
      );
      brokenButton.addEventListener('click', (e) => {
        dismissThis('broken', e.target.closest('button'));
      });
      buttonBar.append(brokenButton);
    };

    if (this.result.dismissalStatus === 'hide') {
      // The editor's own Ignore; anyone may take it back.
      const restoreIcon = document.createElement('span');
      restoreIcon.classList.add('ed11y-dismiss-icon');
      restoreIcon.innerHTML = sprite.unDismiss;
      const restoreButton = makeButton([], Lang._('unDismissHideButton'), null, restoreIcon);
      restoreButton.addEventListener('click', (e) => {
        dismissThis('reset', e.target.closest('button'));
      });
      buttonBar.append(restoreButton);
      return;
    }

    if (this.result.dismissalStatus === 'ok') {
      // Restore clears the site-wide mark so the checker decides again.
      if (allowMark) {
        const restoreIcon = document.createElement('span');
        restoreIcon.classList.add('ed11y-dismiss-icon');
        restoreIcon.innerHTML = sprite.unDismiss;
        const restoreButton = makeButton([], Lang._('unDismissOKButton'), null, restoreIcon);
        restoreButton.addEventListener('click', (e) => {
          dismissThis('reset', e.target.closest('button'));
        });
        buttonBar.append(restoreButton);
      } else {
        const note = document.createElement('div');
        note.classList.add('dismissed-note');
        note.textContent = Lang._('unDismissNotePermissions');
        buttonBar.prepend(note);
      }
      return;
    }

    if (allowMark) {
      const check = document.createElement('span');
      check.setAttribute('aria-hidden', 'true');
      check.textContent = '✓';
      const okButton = makeButton(
        ['ok'],
        Lang._('dismissOkButtonContent'),
        Lang._('dismissOkTitle'),
        check,
      );
      okButton.addEventListener('click', (e) => {
        dismissThis('ok', e.target.closest('button'));
      });
      buttonBar.append(okButton);
    } else if (State.option.allowHide) {
      const ignoreButton = makeButton(
        ['ignore'],
        Lang._('DISMISS'),
        Lang._('dismissHideTitle'),
        dismissIcon.cloneNode(true),
      );
      ignoreButton.addEventListener('click', (e) => {
        dismissThis('hide', e.target.closest('button'));
      });
      buttonBar.append(ignoreButton);
    }

    // A link the checker already calls broken gains nothing from a second
    // verdict; a manual check is the one place the editor decides either way.
    if (allowMark && isManualLink(this.result)) {
      markBroken();
    }
  }

  disconnectedCallback() {
    if (this._handleDocumentClick) {
      document.removeEventListener('click', this._handleDocumentClick);
    }
    this.removeEventListener('mouseover', this.handleHover);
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
    this.setAttribute('data-ed11y-open', changeTo);
  }

  static get observedAttributes() {
    return ['data-ed11y-action'];
  }

  attributeChangedCallback(attr, _oldValue, newValue) {
    if (!this.initialized && this.result) {
      this.renderOnce();
    }
    if (this.initialized) {
      switch (attr) {
        case 'data-ed11y-action':
          if (newValue !== 'false') {
            const changeTo = newValue === 'open';
            this.open = changeTo;
            this.setAttribute('data-ed11y-action', 'false');
            this.toggleTip(changeTo);
          }
          break;
      }
    }
  }
}
