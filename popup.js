(function () {
  'use strict';

  const els = {
    siteBadge: document.getElementById('siteBadge'),
    profileSwitcher: document.getElementById('profileSwitcher'),
    profileTypeBadge: document.getElementById('profileTypeBadge'),
    fieldCountBadge: document.getElementById('fieldCountBadge'),
    profileSummary: document.getElementById('profileSummary'),
    statusBanner: document.getElementById('statusBanner'),
    actionPrompt: document.getElementById('actionPrompt'),
    promptTitle: document.getElementById('promptTitle'),
    promptDesc: document.getElementById('promptDesc'),
    promptInput: document.getElementById('promptInput'),
    btnPromptPrimary: document.getElementById('btnPromptPrimary'),
    btnPromptSecondary: document.getElementById('btnPromptSecondary'),
    btnPromptCancel: document.getElementById('btnPromptCancel'),
    btnAutofill: document.getElementById('btnAutofill'),
    btnOpenOptions: document.getElementById('btnOpenOptions'),
    btnExport: document.getElementById('btnExport'),
    btnImport: document.getElementById('btnImport'),
    importDrawer: document.getElementById('importDrawer'),
    dropZone: document.getElementById('dropZone'),
    btnBrowseInTab: document.getElementById('btnBrowseInTab'),
    btnCloseImport: document.getElementById('btnCloseImport')
  };

  let currentState = null;
  let currentTabIsBpsc = false;
  let promptResolve = null;
  let lastFocusedBeforePrompt = null;

  function showStatus(message, type = 'info') {
    els.statusBanner.textContent = message;
    els.statusBanner.className = `status-banner ${type}`;
  }

  function hideStatus() {
    els.statusBanner.className = 'status-banner hidden';
    els.statusBanner.textContent = '';
  }

  function closeActionPrompt(choice = 'cancel') {
    const password = els.promptInput ? els.promptInput.value : '';
    if (els.promptInput) {
      els.promptInput.value = '';
      els.promptInput.classList.add('hidden');
    }
    if (els.actionPrompt) {
      els.actionPrompt.classList.add('hidden');
    }
    const prevFocus = lastFocusedBeforePrompt;
    lastFocusedBeforePrompt = null;
    if (prevFocus && prevFocus.isConnected && typeof prevFocus.focus === 'function') {
      prevFocus.focus();
    }
    if (promptResolve) {
      const resolveFn = promptResolve;
      promptResolve = null;
      resolveFn({ choice, password });
    }
  }

  function openActionPrompt({
    title,
    desc,
    showPassword = false,
    passwordPlaceholder = 'Password',
    primaryLabel = 'Confirm',
    secondaryLabel = '',
    cancelLabel = 'Cancel'
  }) {
    if (promptResolve) {
      closeActionPrompt('cancel');
    }
    return new Promise((resolve) => {
      lastFocusedBeforePrompt = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      promptResolve = resolve;
      els.promptTitle.textContent = title || '';
      els.promptDesc.textContent = desc || '';
      els.btnPromptPrimary.textContent = primaryLabel;

      if (secondaryLabel) {
        els.btnPromptSecondary.textContent = secondaryLabel;
        els.btnPromptSecondary.classList.remove('hidden');
      } else {
        els.btnPromptSecondary.classList.add('hidden');
      }

      els.btnPromptCancel.textContent = cancelLabel || 'Cancel';
      els.promptInput.value = '';
      els.promptInput.placeholder = passwordPlaceholder;
      els.promptInput.classList.toggle('hidden', !showPassword);

      els.actionPrompt.classList.remove('hidden');
      if (showPassword) {
        els.promptInput.focus();
      } else {
        els.btnPromptCancel.focus();
      }
    });
  }

  function parseTabUrl(url) {
    if (!url) return null;
    try {
      return new URL(url);
    } catch (_err) {
      return null;
    }
  }

  function isTeletalkUrl(url) {
    const parsed = parseTabUrl(url);
    if (!parsed) return false;
    return parsed.hostname === 'teletalk.com.bd' || parsed.hostname.endsWith('.teletalk.com.bd');
  }

  function isBpscUrl(url) {
    const parsed = parseTabUrl(url);
    if (!parsed) return false;
    return parsed.hostname === 'bpsc.teletalk.com.bd';
  }

  function isRestrictedUrl(url) {
    if (!url) return true;
    const lower = url.toLowerCase();
    return (
      lower.startsWith('chrome://') ||
      lower.startsWith('chrome-extension://') ||
      lower.startsWith('edge://') ||
      lower.startsWith('brave://') ||
      lower.startsWith('opera://') ||
      lower.startsWith('vivaldi://') ||
      lower.startsWith('devtools://') ||
      lower.startsWith('about:') ||
      lower.startsWith('view-source:') ||
      lower.includes('chromewebstore.google.com') ||
      lower.includes('chrome.google.com/webstore') ||
      lower.includes('microsoftedge.microsoft.com/addons')
    );
  }

  async function detectActiveTab() {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const tab = tabs && tabs[0];
      if (!tab || !tab.url) {
        els.siteBadge.textContent = 'No Tab';
        els.siteBadge.className = 'site-badge badge-neutral';
        return null;
      }

      const parsed = parseTabUrl(tab.url);
      currentTabIsBpsc = isBpscUrl(tab.url);
      if (isTeletalkUrl(tab.url)) {
        if (parsed && parsed.protocol === 'http:') {
          els.siteBadge.textContent = 'HTTP (Unsecured)';
          els.siteBadge.className = 'site-badge badge-http';
          els.siteBadge.title = 'Unencrypted HTTP connection';
        } else if (currentTabIsBpsc) {
          els.siteBadge.textContent = 'BPSC';
          els.siteBadge.className = 'site-badge badge-teletalk';
          els.siteBadge.title = 'Official BPSC Teletalk portal';
        } else {
          els.siteBadge.textContent = 'Teletalk';
          els.siteBadge.className = 'site-badge badge-teletalk';
          els.siteBadge.title = 'Official Teletalk domain';
        }
      } else if (isRestrictedUrl(tab.url)) {
        els.siteBadge.textContent = 'Browser Page';
        els.siteBadge.className = 'site-badge badge-warn';
      } else {
        els.siteBadge.textContent = 'External Site';
        els.siteBadge.className = 'site-badge badge-neutral';
      }
      return tab;
    } catch (_err) {
      currentTabIsBpsc = false;
      els.siteBadge.textContent = 'Ready';
      els.siteBadge.className = 'site-badge badge-neutral';
      return null;
    }
  }

  function renderProfileList(state, { showHint = true } = {}) {
    currentState = state;
    els.profileSwitcher.replaceChildren();

    for (const profile of state.profiles) {
      const opt = document.createElement('option');
      opt.value = profile.id;
      opt.textContent = window.TJFStorage.formatProfileOptionLabel(profile);
      if (profile.id === state.activeProfileId) {
        opt.selected = true;
      }
      els.profileSwitcher.appendChild(opt);
    }

    const active = state.profiles.find((p) => p.id === state.activeProfileId) || state.profiles[0];
    const activeType = window.TJFStorage.normalizeProfileType(active.profileType);
    const isBpscProfile = activeType === window.TJFStorage.PROFILE_TYPES.BPSC;

    if (els.profileTypeBadge) {
      els.profileTypeBadge.textContent = window.TJFStorage.getProfileTypeLabel(activeType);
      els.profileTypeBadge.className = isBpscProfile ? 'type-pill type-bpsc' : 'type-pill type-standard';
    }

    const count = window.TJFStorage.countFilledFields(active.data, activeType);
    els.fieldCountBadge.textContent = `${count} field${count === 1 ? '' : 's'}`;

    els.profileSummary.replaceChildren();
    if (!window.TJFStorage.hasMeaningfulData(active.data, activeType)) {
      const span = document.createElement('span');
      span.className = 'summary-muted';
      span.textContent = 'Profile is empty. Open Manage Profiles to add details.';
      els.profileSummary.appendChild(span);
    } else {
      const nameEl = document.createElement('div');
      nameEl.className = 'summary-name';
      nameEl.textContent = active.data.name || 'Unnamed applicant';

      const metaParts = [];
      if (active.data.mobile) metaParts.push(active.data.mobile);
      if (active.data.present_district) metaParts.push(active.data.present_district);
      if (isBpscProfile) {
        if (active.data.exam_centre) metaParts.push(`Centre: ${active.data.exam_centre}`);
        if (active.data.gra_exam) metaParts.push(active.data.gra_exam);
      } else {
        if (active.data.ssc_year) metaParts.push(`SSC ${active.data.ssc_year}`);
        if (active.data.exp_applicable) metaParts.push('Job Exp');
        if (active.data.other_computer_proficiency === 'Yes') metaParts.push('Computer: Yes');
      }

      const metaEl = document.createElement('div');
      metaEl.className = 'summary-meta';
      metaEl.textContent = metaParts.length > 0 ? metaParts.join(' / ') : 'Open Manage Profiles to review details';

      els.profileSummary.appendChild(nameEl);
      els.profileSummary.appendChild(metaEl);
    }

    if (showHint && currentTabIsBpsc && !isBpscProfile) {
      showStatus('This tab is BPSC. Switch to a [BPSC] profile for BPSC-specific fields.', 'info');
    }
  }

  async function sendAutofillMessage(tabId, profile) {
    return chrome.tabs.sendMessage(tabId, {
      action: 'TJF_AUTOFILL',
      profile: profile.data,
      profileName: profile.profileName,
      profileType: profile.profileType
    });
  }

  async function injectAndRunFiller(tabId, profile) {
    const expectedVersion =
      chrome.runtime && typeof chrome.runtime.getManifest === 'function'
        ? chrome.runtime.getManifest().version
        : '1.3.1';

    let response = null;
    let invokedViaExecuteScript = false;

    try {
      const verCheck = await chrome.scripting.executeScript({
        target: { tabId },
        func: (ver) => Boolean(window.__TJF_ENGINE__ && window.__TJF_ENGINE__.version === ver),
        args: [expectedVersion]
      });
      const isCurrentLoaded = Boolean(verCheck && verCheck[0] && verCheck[0].result);
      if (!isCurrentLoaded) {
        await chrome.scripting.executeScript({
          target: { tabId },
          files: ['filler.js']
        });
      }

      const execResults = await chrome.scripting.executeScript({
        target: { tabId },
        func: (profileData, profileName, profileType) => {
          if (window.__TJF_ENGINE__ && typeof window.__TJF_ENGINE__.autofillForm === 'function') {
            return window.__TJF_ENGINE__.autofillForm(profileData, profileName, profileType);
          }
          return null;
        },
        args: [profile.data, profile.profileName, profile.profileType]
      });
      response = execResults && execResults[0] ? execResults[0].result : null;
      if (response !== null && response !== undefined) {
        invokedViaExecuteScript = true;
      }
    } catch (execErr) {
      if (invokedViaExecuteScript) {
        throw execErr;
      }
    }

    if (!invokedViaExecuteScript) {
      response = await sendAutofillMessage(tabId, profile);
    }
    return response;
  }

  function renderAutofillResult(response, profileName, isHttp) {
    const httpNote = isHttp ? ' (unsecured HTTP page)' : '';

    if (response && response.ok) {
      const filled = response.filledCount || 0;
      const warnings = response.warningCount || 0;
      if (filled === 0) {
        showStatus('No matching application fields found on this page.', 'warn');
        return;
      }
      if (response.missingJobProfileData) {
        showStatus(
          `Filled ${filled} fields. Job Experiences is enabled on the form, but "${profileName}" has no saved job history.${httpNote}`,
          'warn'
        );
        return;
      }
      const reviewNote = warnings > 0
        ? ` ${warnings} field(s) need review.`
        : ' Review entries and enter the verification code.';
      showStatus(`Filled ${filled} fields (${profileName}).${reviewNote}${httpNote}`, 'success');
      return;
    }

    if (response && response.busy) {
      showStatus('Autofill is already running on this tab.', 'info');
      return;
    }

    showStatus((response && response.error) || 'Could not autofill this page.', 'warn');
  }

  async function handleAutofill() {
    hideStatus();
    if (window.TJFStorage && typeof window.TJFStorage.getState === 'function') {
      currentState = await window.TJFStorage.getState();
      renderProfileList(currentState, { showHint: false });
    }
    if (!currentState) return;

    const active = currentState.profiles.find((p) => p.id === currentState.activeProfileId) || currentState.profiles[0];
    if (!window.TJFStorage.hasMeaningfulData(active.data, active.profileType)) {
      showStatus('This profile has no saved data. Open Manage Profiles to enter your details.', 'warn');
      return;
    }

    const tab = await detectActiveTab();
    if (!tab || !tab.id) {
      showStatus('Could not detect the active tab.', 'error');
      return;
    }

    if (isRestrictedUrl(tab.url)) {
      showStatus('Open a Teletalk application page (*.teletalk.com.bd) before autofilling.', 'warn');
      return;
    }

    const parsedTab = parseTabUrl(tab.url);
    const onTeletalk = isTeletalkUrl(tab.url);
    if (!onTeletalk) {
      const hostLabel =
        (parsedTab && parsedTab.hostname) ||
        (tab.url.startsWith('file://') ? 'local HTML file' : 'external page');
      const confirmRes = await openActionPrompt({
        title: 'External Site Warning',
        desc: `${hostLabel} is not an official *.teletalk.com.bd portal. Autofilling will enter personal details (NID, DOB, mobile, address) into this page.`,
        primaryLabel: 'Fill Anyway',
        cancelLabel: 'Cancel'
      });
      if (confirmRes.choice !== 'primary') {
        showStatus('Autofill cancelled.', 'info');
        return;
      }
    }

    const labelEl = els.btnAutofill.querySelector('.btn-label');
    els.btnAutofill.disabled = true;
    if (labelEl) labelEl.textContent = 'Filling Form...';

    try {
      const response = await injectAndRunFiller(tab.id, active);
      const isHttp = Boolean(onTeletalk && parsedTab && parsedTab.protocol === 'http:');
      renderAutofillResult(response, active.profileName, isHttp);
    } catch (err) {
      const msg = err && err.message ? err.message : '';
      if (tab.url && tab.url.startsWith('file://')) {
        showStatus('Enable "Allow access to file URLs" in extension settings to test local HTML files.', 'warn');
      } else {
        showStatus(`Could not connect to page (${msg || 'reload the tab and try again'}).`, 'error');
      }
    } finally {
      els.btnAutofill.disabled = false;
      if (labelEl) labelEl.textContent = 'Fill Current Form';
    }
  }

  function openOptions(extraQuery = '') {
    chrome.tabs.create({ url: chrome.runtime.getURL('options.html' + extraQuery) });
  }

  async function handleExport() {
    hideStatus();
    try {
      const promptRes = await openActionPrompt({
        title: 'Export Backup',
        desc: 'Set a password for AES-256 encryption, or export as plain JSON.',
        showPassword: true,
        passwordPlaceholder: 'Optional encryption password',
        primaryLabel: 'Encrypted JSON',
        secondaryLabel: 'Plain JSON',
        cancelLabel: 'Cancel'
      });

      if (promptRes.choice === 'cancel') return;
      if (promptRes.choice === 'primary' && !promptRes.password) {
        showStatus('Enter a password to encrypt, or choose Plain JSON.', 'warn');
        return;
      }

      const passphrase = promptRes.choice === 'primary' ? promptRes.password : '';
      const jsonText = await window.TJFStorage.exportBackupJson(passphrase);
      const filename = window.TJFStorage.buildBackupFilename(Boolean(passphrase));
      window.TJFStorage.downloadJsonFile(jsonText, filename);

      showStatus(passphrase ? 'Encrypted backup exported.' : 'Backup exported.', 'success');
    } catch (err) {
      showStatus(`Export failed: ${err.message}`, 'error');
    }
  }

  async function processImportedFile(file) {
    if (!file) return;
    hideStatus();
    if (file.size > window.TJFStorage.MAX_BACKUP_BYTES) {
      showStatus('Backup file exceeds the 2 MB limit.', 'error');
      return;
    }

    try {
      const text = await file.text();
      const isEncrypted = window.TJFStorage.isEncryptedBackupJson(text);
      const latestState = await window.TJFStorage.getState();
      const hasExisting = latestState.profiles.some((p) => window.TJFStorage.hasMeaningfulData(p.data, p.profileType));

      let mode = 'replace';
      let passphrase = '';

      if (isEncrypted || hasExisting) {
        const promptRes = await openActionPrompt({
          title: isEncrypted ? 'Encrypted Backup' : 'Restore Backup',
          desc: hasExisting
            ? 'Existing profiles found. Merge to keep them or Replace All to overwrite.'
            : 'Enter the password used when exporting this backup.',
          showPassword: isEncrypted,
          passwordPlaceholder: 'Decryption password',
          primaryLabel: hasExisting ? 'Merge' : 'Import',
          secondaryLabel: hasExisting ? 'Replace All' : '',
          cancelLabel: 'Cancel'
        });

        if (promptRes.choice === 'cancel') return;
        mode = hasExisting && promptRes.choice === 'primary' ? 'append' : 'replace';
        passphrase = promptRes.password;
      }

      const result = await window.TJFStorage.importBackupJson(text, mode, passphrase);
      renderProfileList(result.state, { showHint: false });
      els.importDrawer.classList.add('hidden');
      const skippedNote = result.skippedCount > 0 ? ` (${result.skippedCount} skipped at profile limit)` : '';
      showStatus(
        mode === 'append'
          ? `Merged ${result.importedCount} profile(s)${skippedNote}.`
          : `Restored ${result.importedCount} profile(s).`,
        result.skippedCount > 0 ? 'warn' : 'success'
      );
    } catch (err) {
      showStatus(err.message || 'Failed to import backup file.', 'error');
    }
  }

  function wireEvents() {
    els.btnPromptPrimary.addEventListener('click', () => closeActionPrompt('primary'));
    els.btnPromptSecondary.addEventListener('click', () => closeActionPrompt('secondary'));
    els.btnPromptCancel.addEventListener('click', () => closeActionPrompt('cancel'));
    els.promptInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        closeActionPrompt('primary');
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && els.actionPrompt && !els.actionPrompt.classList.contains('hidden')) {
        e.preventDefault();
        closeActionPrompt('cancel');
      }
    });

    els.profileSwitcher.addEventListener('change', async () => {
      hideStatus();
      try {
        await window.TJFStorage.setActiveProfile(els.profileSwitcher.value);
        renderProfileList(await window.TJFStorage.getState());
      } catch (err) {
        showStatus(`Could not switch profile: ${err.message}`, 'error');
      }
    });

    els.btnAutofill.addEventListener('click', handleAutofill);
    els.btnOpenOptions.addEventListener('click', () => openOptions(''));
    els.btnExport.addEventListener('click', handleExport);
    els.btnImport.addEventListener('click', () => els.importDrawer.classList.toggle('hidden'));
    els.btnCloseImport.addEventListener('click', () => els.importDrawer.classList.add('hidden'));
    els.btnBrowseInTab.addEventListener('click', () => openOptions('?action=import'));

    els.dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      els.dropZone.classList.add('drag-over');
    });
    els.dropZone.addEventListener('dragleave', () => els.dropZone.classList.remove('drag-over'));
    els.dropZone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openOptions('?action=import');
      }
    });
    els.dropZone.addEventListener('drop', async (e) => {
      e.preventDefault();
      els.dropZone.classList.remove('drag-over');
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) await processImportedFile(file);
    });

    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener(async (changes, areaName) => {
        if (areaName !== 'local' || !changes[window.TJFStorage.STORAGE_KEY]) return;
        try {
          renderProfileList(await window.TJFStorage.getState(), { showHint: false });
        } catch (_err) {
          // Ignore transient sync read error
        }
      });
    }
  }

  async function init() {
    wireEvents();
    await detectActiveTab();
    try {
      renderProfileList(await window.TJFStorage.getState());
    } catch (err) {
      showStatus(`Failed to load profiles: ${err.message}`, 'error');
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
