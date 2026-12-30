(function () {
  'use strict';

  if (typeof window !== 'undefined') {
    window.__TELETALK_JOBS_FILLER_ACTIVE__ = true;
  }

  const STYLE_ID = 'tjf-injected-styles';
  const TOAST_HOST_ID = 'tjf-autofill-toast-host';
  const TOAST_ID = 'tjf-autofill-toast';
  const DEFAULT_WAIT_TIMEOUT_MS = 3000;
  const EARLY_SETTLE_WAIT_MS = 600;
  const MUTATION_DEBOUNCE_MS = 30;

  const MONTH_NAMES = [
    ['january', 'jan', '01', '1'],
    ['february', 'feb', '02', '2'],
    ['march', 'mar', '03', '3'],
    ['april', 'apr', '04', '4'],
    ['may', '05', '5'],
    ['june', 'jun', '06', '6'],
    ['july', 'jul', '07', '7'],
    ['august', 'aug', '08', '8'],
    ['september', 'sep', 'sept', '09', '9'],
    ['october', 'oct', '10'],
    ['november', 'nov', '11'],
    ['december', 'dec', '12']
  ];

  /**
   * Bidirectional alias groups for Bangladesh districts, upazilas, boards,
   * exams, result types, quotas, universities, and durations.
   */
  const ALIAS_GROUPS = [
    // Districts & Boards (Old vs New spellings)
    ['chattogram', 'chittagong', 'ctg'],
    ['cumilla', 'comilla'],
    ['barishal', 'barisal'],
    ['jashore', 'jessore'],
    ['bogura', 'bogra'],
    ['brahmanbaria', 'b.baria', 'b baria'],
    ['chapai nawabganj', 'chapainawabganj', 'nawabganj'],
    ["cox's bazar", 'coxs bazar', 'coxsbazar'],
    ['jhalakathi', 'jhalokati', 'jhalokathi'],
    ['khagrachhari', 'khagrachari'],
    ['lakshmipur', 'laxmipur'],
    ['moulvibazar', 'maulvibazar', 'moulovi bazar'],
    ['netrokona', 'netrakona'],
    ['madrasah', 'madrasa'],
    ['bangladesh technical education board (bteb)', 'technical', 'bteb', 'bangladesh technical education board'],
    ['cambridge international - igce', 'cambridge international', 'igce', 'igcse'],
    ['edexcel international', 'edexcel'],

    // Upazila known spelling variations in Teletalk databases
    ['agailihara', 'agailjhara'],
    ['gaibanda sadar', 'gaibandha sadar'],
    ['gobidaganj', 'gobindaganj'],
    ['shajhanpur', 'shajahanpur'],
    ['dhonbari', 'dhanbari'],
    ['chhagalnayian', 'chhagalnaiya'],
    ['daganbhuyian', 'daganbhuiyan'],
    ['chowghacha', 'chougachha', 'chaugachha'],
    ['komol nogor', 'kamalnagar'],
    ['siddirganj', 'siddhirganj'],
    ['shantiganj/ dakshin sunamganj', 'dakshin sunamganj', 'shantiganj'],
    ['bhalukha', 'bhaluka'],
    ['hossenpur', 'hossainpur'],
    ['tungi para', 'tungipara'],
    ['sher e bangla nagar', 'sher-e-bangla nagar'],
    ['barishal sadar (kotwali)', 'barishal sadar', 'barisal sadar'],
    ['noakhali sadar (sudharam)', 'noakhali sadar', 'sudharam'],
    ['boalia (sadar)', 'rajshahi sadar', 'boalia'],
    ['palong(sadar)', 'shariatpur sadar', 'palong'],
    ['nesarabad (swarupkati)', 'swarupkati', 'nesarabad'],
    ['kawkhali (betbunia)', 'kawkhali'],

    // Basic Info options
    ['islam', 'muslim'],
    ['hinduism', 'hindu'],
    ['buddhism', 'buddhist'],
    ['christianity', 'christian'],
    ['single', 'unmarried'],
    ['other', 'others'],
    ['not applicable', 'non quota', 'non-quota', 'none', 'n/a', 'non freedom fighter'],
    ['child of freedom fighter', 'children of freedom fighter', 'freedom fighter', 'ff'],
    ['child of war heroine (birangana)', 'children of birangana (war heroine)', 'birangana'],
    ['child of martyred freedom fighter', 'children of martyred freedom fighter', 'martyred freedom fighter'],
    ['physically challenged', 'physically handicapped', 'disabled'],
    ['govt. employee', 'govt. service', 'government service', 'govt employee'],
    ['semi govt. employee', 'semi-govt. service', 'semi govt employee'],

    // Education Results, Exams, Durations
    ['gpa(out of 5)', 'gpa (out of 5)', 'gpa out of 5', 'cgpa(out of 5)', 'cgpa (out of 5)', 'cgpa out of 5', 'gpa/cgpa in scale 5', 'gpa / cgpa in scale 5'],
    ['gpa(out of 4)', 'gpa (out of 4)', 'gpa out of 4', 'cgpa(out of 4)', 'cgpa (out of 4)', 'cgpa out of 4', 'gpa/cgpa in scale 4', 'gpa / cgpa in scale 4'],
    ['1st division', 'first division', '1st class', 'first class'],
    ['2nd division', 'second division', '2nd class', 'second class'],
    ['3rd division', 'third division', '3rd class', 'third class'],
    ['passed (mbbs/bds)', 'passed mbbs/bds'],
    ['honors', 'honours'],
    ['pass course', 'degree (pass)', 'degree pass'],
    ['b.sc engineering', 'b.sc (engineering/architecture)', 'b.sc in engineering'],
    ['b.sc in agricultural science', 'b.sc (agricultural science)'],
    ['m.b.b.s./b.d.s', 'm.b.b.s/b.d.s', 'mbbs/bds', 'mbbs'],
    ['m.sc', 'm.sc/m.s', 'm.s'],
    ['s.s.c/dakhil vocational', 'ssc vocational', 'dakhil vocational'],
    ['h.s.c vocational', 'hsc vocational'],
    ['diploma in commerce/bm', 'diploma in commerce', 'hsc(bm)'],
    ['diploma in engineering/diploma', 'diploma in engineering'],
    ['o level/cambridge', 'o level', 'o-level'],
    ['a level/sr. cambridge', 'a level', 'a-level'],
    ['01 year', '1 year', '1yr'],
    ['1.5 years', '1.5 year'],
    ['02 years', '2 years', '2yrs'],
    ['2.5 years', '2.5 year'],
    ['03 years', '3 years', '3yrs'],
    ['04 years', '4 years', '4yrs'],
    ['05 years', '5 years', '5yrs'],
    ['3+ years', '03+', '3+', 'more than 3 years'],

    // Universities
    ['dhaka university', 'university of dhaka', 'du'],
    ['rajshahi university', 'university of rajshahi', 'ru'],
    ['chittagong university', 'university of chittagong', 'cu'],
    ['barisal university', 'university of barisal', 'bu'],
    ['rangpur university', 'begum rokeya university, rangpur', 'begum rokeya university'],
    ['islamic university, kushtia', 'islamic university, bangladesh', 'islamic university'],
    ['jessore science & technology university', 'jessore university of science & technology', 'just'],
    ['bangladesh university of engineering & technology', 'buet'],
    ['dhaka university of engineering & technology', 'duet'],
    ['chittagong university of engineering & technology', 'cuet'],
    ['khulna university of engineering and technology', 'kuet'],
    ['rajshahi university of engineering & technology', 'ruet'],
    ['shahjalal university of science & technology', 'sust'],
    ['the university of asia pacific', 'university of asia pacific', 'uap'],
    ['southern university bangladesh', 'southern university of bangladesh, chittagong'],

    // Employment Types (Job Experiences)
    ['regular basis under revenue budget', 'regular basis', 'revenue budget'],
    ['ad-hoc basis under revenue budget', 'adhoc basis under revenue budget', 'ad-hoc basis', 'adhoc'],
    ['temporary basis under revenue budget', 'temporary basis'],
    ['work charged basis under revenue budget', 'work charged'],
    ['autonomous/semi autonomous organization', 'autonomous / semi autonomous organization', 'autonomous organization', 'semi autonomous organization', 'autonomous'],
    ['private organization', 'private service', 'private company', 'private'],
    ['business/self employed', 'business / self employed', 'self employed', 'self-employed', 'business'],

    // Known Teletalk portal database spelling variants / typos
    ['agronomy', 'agronnomy'],
    ['crop botany', 'corp botany'],
    ['parasitology', 'paratrology'],
    ['surgery & obstetrics', 'surgery & obstate'],
    ['microbiology & hygiene', 'microbiology & hygenic'],
    ['farm machinery', 'firm machinery']
  ];

  const ALIAS_LOOKUP = (() => {
    const map = new Map();
    for (const group of ALIAS_GROUPS) {
      const normalizedGroup = group.map((item) => normalizeText(item));
      for (const item of normalizedGroup) {
        if (!map.has(item)) {
          map.set(item, new Set());
        }
        const bucket = map.get(item);
        for (const peer of normalizedGroup) {
          bucket.add(peer);
        }
      }
    }
    return map;
  })();

  function normalizeText(str) {
    return String(str || '')
      .replace(/\u00a0/g, ' ')
      .replace(/[`'’‘]/g, "'")
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function compactText(str) {
    return normalizeText(str).replace(/[^a-z0-9\u0980-\u09ff]/g, '');
  }

  const sectionContainerCache = new Map();
  const containerDomCache = new Map();

  function getContainerDom(container) {
    if (!container) return { labels: [], cells: [] };
    if (containerDomCache.has(container)) {
      if (container === document || container.isConnected) {
        return containerDomCache.get(container);
      }
      containerDomCache.delete(container);
    }
    const entry = {
      labels: Array.from(container.querySelectorAll('label')),
      cells: Array.from(container.querySelectorAll('td, th'))
    };
    containerDomCache.set(container, entry);
    return entry;
  }

  function parseIsoDateParts(isoDate) {
    const clean = String(isoDate || '').trim();
    const match = clean.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;
    const yyyy = match[1];
    const mm = match[2];
    const dd = match[3];
    const yearNum = parseInt(yyyy, 10);
    const monthNum = parseInt(mm, 10);
    const dayNum = parseInt(dd, 10);
    if (monthNum < 1 || monthNum > 12 || dayNum < 1 || dayNum > 31) {
      return null;
    }
    const check = new Date(Date.UTC(yearNum, monthNum - 1, dayNum));
    if (
      check.getUTCFullYear() !== yearNum ||
      check.getUTCMonth() !== monthNum - 1 ||
      check.getUTCDate() !== dayNum
    ) {
      return null;
    }
    return { iso: clean, yyyy, mm, dd, yearNum, monthNum, dayNum };
  }

  function formatLocalDateIso(date = new Date()) {
    const d = date instanceof Date ? date : new Date(date);
    const yyyy = String(d.getFullYear());
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function findLabelForId(id) {
    if (!id) return null;
    const esc = typeof CSS !== 'undefined' && typeof CSS.escape === 'function' ? CSS.escape(id) : id;
    try {
      const direct = document.querySelector(`label[for="${esc}"]`);
      if (direct) return direct;
    } catch (_err) {
      // Fallback for simplified DOM test harnesses
    }
    return Array.from(document.querySelectorAll('label')).find((l) => l.htmlFor === id) || null;
  }

  function isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    if (el.type === 'hidden') return false;
    if (typeof el.checkVisibility === 'function') {
      if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) {
        return false;
      }
      let ancestor = el;
      while (ancestor && ancestor !== document.body && ancestor.nodeType === 1) {
        if ((ancestor.classList && ancestor.classList.contains('hide')) || ancestor.hidden) {
          return false;
        }
        ancestor = ancestor.parentElement;
      }
      return true;
    }
    let curr = el;
    while (curr && curr !== document.body && curr.nodeType === 1) {
      const style = window.getComputedStyle(curr);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
        return false;
      }
      if (curr.classList && curr.classList.contains('hide')) {
        return false;
      }
      if (curr.hidden) {
        return false;
      }
      curr = curr.parentElement;
    }
    return true;
  }

  function isElementInteractive(el) {
    return Boolean(el && el.isConnected && !el.disabled && isElementVisible(el));
  }

  function isCaptchaField(el) {
    if (!el || el.nodeType !== 1) return false;
    const idLower = String(el.id || '').toLowerCase();
    const nameLower = String(el.name || '').toLowerCase();
    if (idLower === 'validation' || nameLower === 'validation') {
      return true;
    }
    const meta = `${idLower} ${nameLower} ${typeof el.className === 'string' ? el.className : ''} ${el.placeholder || ''}`.toLowerCase();
    if (/\bcaptcha\b|captcha_|_captcha|verif(?:ication)?_?code|validation_?code|security_?code|\btxt_code\b/i.test(meta)) {
      return true;
    }

    const fs = typeof el.closest === 'function' ? el.closest('fieldset') : null;
    const legend = fs ? fs.querySelector('legend') : null;
    if (legend && /^\s*(?:verification|validation)\s*code\s*$|\bcaptcha\b|security\s*code|যাচাইকরণ\s*কোড/i.test(legend.textContent || '')) {
      return true;
    }

    const row = typeof el.closest === 'function' ? el.closest('tr') : null;
    if (row && !el.closest('fieldset')) {
      const cells = row.querySelectorAll('td, th');
      for (const cell of cells) {
        const txt = String(cell.textContent || '').trim();
        if (txt.length > 0 && txt.length < 40 && /^\s*(?:validation|verification)\s*code\b/i.test(txt)) {
          return true;
        }
      }
    }

    if (el.id) {
      const lbl = findLabelForId(el.id);
      if (lbl && /enter\s+the\s+(?:verification|validation)\s+code|\bcaptcha\b|security\s*code/i.test(lbl.textContent || '')) {
        return true;
      }
    }

    return false;
  }

  function matchesKind(el, kind) {
    if (!el || el.nodeType !== 1) return false;
    if (isCaptchaField(el)) return false;
    const tag = el.tagName;
    if (kind === 'select') return tag === 'SELECT';
    if (kind === 'checkbox') return tag === 'INPUT' && el.type === 'checkbox';
    if (kind === 'date') return tag === 'INPUT' && el.type !== 'checkbox' && el.type !== 'radio' && el.type !== 'hidden' && el.type !== 'submit';
    if (kind === 'selectOrRadio') return tag === 'SELECT' || (tag === 'INPUT' && el.type === 'radio');
    if (kind === 'text') {
      if (tag === 'TEXTAREA') return true;
      if (tag === 'INPUT') {
        const t = (el.type || 'text').toLowerCase();
        return !['checkbox', 'radio', 'hidden', 'submit', 'button', 'reset', 'file', 'image'].includes(t);
      }
      return false;
    }
    return true;
  }

  function findSectionContainer(sectionKey) {
    if (!sectionKey || sectionKey === 'basic') {
      return document;
    }
    if (sectionContainerCache.has(sectionKey)) {
      const cached = sectionContainerCache.get(sectionKey);
      if (cached === document || cached.isConnected) {
        return cached;
      }
    }

    const sectionIdHints = {
      ssc: ['#sscSection', '#ssc_section', '#ssc_fieldset'],
      hsc: ['#hscSection', '#hsc_section', '#hsc_fieldset'],
      graduation: ['#graSection', '#gra_section', '#graduationSection', '#grad_section'],
      masters: ['#masSection', '#mas_section', '#mastersSection'],
      job_experience: ['#expSection', '#jobExpSection', '#experienceSection', '#exp_section'],
      other_experience: ['#otherExpSection', '#other_exp_section', '#otherQualificationSection']
    };

    if (sectionIdHints[sectionKey]) {
      for (const sel of sectionIdHints[sectionKey]) {
        const found = document.querySelector(sel);
        if (found) {
          sectionContainerCache.set(sectionKey, found);
          return found;
        }
      }
    }

    const headingRegexes = {
      present_address: /present\s*address|বর্তমান\s*ঠিকানা|mailing\s*address/i,
      permanent_address: /permanent\s*address|স্থায়ী\s*ঠিকানা|স্থায়ী\s*ঠিকানা/i,
      ssc: /s\.?s\.?c\s*\/\s*equivalent|s\.?s\.?c\.?\s*level|secondary\s*school|মাধ্যমিক/i,
      hsc: /h\.?s\.?c\s*\/\s*equivalent|h\.?s\.?c\.?\s*level|higher\s*secondary|উচ্চ\s*মাধ্যমিক/i,
      graduation: /graduation|bachelor|honours|honors|স্নাতক/i,
      masters: /masters|master's|post\s*grad|স্নাতকোত্তর/i,
      job_experience: /job\s*experiences?|professional\s*experiences?|employment\s*history|চাকরির\s*অভিজ্ঞতা/i,
      other_experience: /other\s*qualifications?\s*(?:\/|\s*or\s*|\s*and\s*)?\s*experiences?|other\s*experiences?|অন্যান্য\s*যোগ্যতা/i
    };

    const rx = headingRegexes[sectionKey];
    if (!rx) return document;

    const fieldsets = Array.from(document.querySelectorAll('fieldset'));
    for (const fs of fieldsets) {
      const legend = fs.querySelector('legend');
      if (legend && rx.test(legend.textContent || '')) {
        sectionContainerCache.set(sectionKey, fs);
        return fs;
      }
    }

    const headingNodes = Array.from(document.querySelectorAll('legend, h1, h2, h3, h4, h5, h6, th, td, div.panel-heading, div.card-header'));
    for (const node of headingNodes) {
      const txt = normalizeText(node.textContent || '');
      if (txt.length > 0 && txt.length < 90 && rx.test(txt)) {
        const container = node.closest('fieldset, section, .card, .panel, table');
        if (container) {
          sectionContainerCache.set(sectionKey, container);
          return container;
        }
      }
    }

    sectionContainerCache.set(sectionKey, document);
    return document;
  }

  function findControlNearLabel(labelEl, kind) {
    if (labelEl.htmlFor) {
      const target = document.getElementById(labelEl.htmlFor);
      if (target && matchesKind(target, kind)) return target;
    }

    const nested = Array.from(labelEl.querySelectorAll('input, select, textarea')).find((el) => matchesKind(el, kind));
    if (nested) return nested;

    const group = labelEl.closest('.form-group, .row, .form-row, .col, td, th, tr');
    if (group) {
      const controls = Array.from(group.querySelectorAll('input, select, textarea')).filter((el) => matchesKind(el, kind));
      if (controls.length === 1) return controls[0];
      // If multiple controls (e.g. select + gpa input), pick first matching kind after label
      if (controls.length > 1) return controls[0];
    }

    let sibling = labelEl.nextElementSibling;
    while (sibling) {
      if (matchesKind(sibling, kind)) return sibling;
      const inside = Array.from(sibling.querySelectorAll('input, select, textarea')).find((el) => matchesKind(el, kind));
      if (inside) return inside;
      sibling = sibling.nextElementSibling;
    }

    return null;
  }

  function findFieldElement(descriptor) {
    const { selectors = [], labelPatterns = [], kind = 'text', section = 'basic' } = descriptor;

    // Layer 1: Direct selector matching filtered by expected control kind
    for (const sel of selectors) {
      let candidates;
      try {
        candidates = Array.from(document.querySelectorAll(sel));
      } catch (_err) {
        continue;
      }
      for (const el of candidates) {
        if (matchesKind(el, kind)) {
          return el;
        }
      }
    }

    // Layer 2: Section-scoped label & table-cell heuristic
    if (labelPatterns.length === 0) return null;
    const container = findSectionContainer(section);
    const { labels, cells } = getContainerDom(container);

    // 2A. Inspect <label> elements
    for (const label of labels) {
      const text = normalizeText(label.textContent || '').replace(/\*+$/, '').trim();
      if (!text) continue;
      if (labelPatterns.some((rx) => rx.test(text))) {
        const control = findControlNearLabel(label, kind);
        if (control) return control;
      }
    }

    // 2B. Inspect legacy <td> / <th> cells
    for (const cell of cells) {
      if (cell.querySelector('input, select, textarea') && (cell.textContent || '').trim().length > 80) {
        continue;
      }
      const cellText = normalizeText(cell.textContent || '').replace(/[:*]+$/, '').trim();
      if (!cellText || cellText.length > 80) continue;
      if (labelPatterns.some((rx) => rx.test(cellText))) {
        // Check inside same cell first
        const sameCell = Array.from(cell.querySelectorAll('input, select, textarea')).find((el) => matchesKind(el, kind));
        if (sameCell) return sameCell;

        // Walk sibling <td> cells in the same <tr>
        let nextCell = cell.nextElementSibling;
        let hops = 0;
        while (nextCell && hops < 3) {
          const found = Array.from(nextCell.querySelectorAll('input, select, textarea')).find((el) => matchesKind(el, kind));
          if (found) return found;
          nextCell = nextCell.nextElementSibling;
          hops++;
        }
      }
    }

    return null;
  }

  function setNativeValue(el, value) {
    const tag = el.tagName;
    let proto = HTMLElement.prototype;
    if (tag === 'INPUT') proto = HTMLInputElement.prototype;
    else if (tag === 'TEXTAREA') proto = HTMLTextAreaElement.prototype;
    else if (tag === 'SELECT') proto = HTMLSelectElement.prototype;

    const desc = Object.getOwnPropertyDescriptor(proto, 'value');
    if (desc && typeof desc.set === 'function') {
      desc.set.call(el, value);
    } else {
      el.value = value;
    }
  }

  function shouldSkipFocusDispatch(el) {
    if (!el) return true;
    const typeAttr = String(el.getAttribute ? el.getAttribute('type') || '' : el.type || '').toLowerCase();
    const onFocusAttr = String(el.getAttribute ? el.getAttribute('onfocus') || '' : '');
    return el.type === 'date' || typeAttr === 'date' || /showPicker/i.test(onFocusAttr);
  }

  function dispatchFieldEvents(el, includeKeyup = true) {
    if (!shouldSkipFocusDispatch(el)) {
      try {
        el.dispatchEvent(new FocusEvent('focus', { bubbles: false }));
      } catch (_e) {
        el.dispatchEvent(new Event('focus', { bubbles: false }));
      }
    }

    try {
      el.dispatchEvent(new InputEvent('input', { bubbles: true, cancelable: true }));
    } catch (_e) {
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }

    if (includeKeyup) {
      try {
        el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'Unidentified' }));
      } catch (_e) {
        // Ignore in restricted environments
      }
    }

    el.dispatchEvent(new Event('change', { bubbles: true }));

    try {
      el.dispatchEvent(new FocusEvent('blur', { bubbles: false }));
    } catch (_e) {
      el.dispatchEvent(new Event('blur', { bubbles: false }));
    }
  }

  function buildTargetCandidates(targetValue) {
    const norm = normalizeText(targetValue);
    const candidates = new Set([norm]);
    const aliases = ALIAS_LOOKUP.get(norm);
    if (aliases) {
      for (const a of aliases) candidates.add(a);
    }
    return Array.from(candidates);
  }

  function isAlphaNumChar(ch) {
    return (ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9');
  }

  function hasWordBoundaryMatch(haystack, needle) {
    if (!haystack || !needle || needle.length < 4) return false;
    let start = 0;
    while (true) {
      const idx = haystack.indexOf(needle, start);
      if (idx === -1) return false;
      const beforeOk = idx === 0 || !isAlphaNumChar(haystack[idx - 1]);
      const afterIdx = idx + needle.length;
      const afterOk = afterIdx === haystack.length || !isAlphaNumChar(haystack[afterIdx]);
      if (beforeOk && afterOk) return true;
      start = idx + 1;
    }
  }

  function getBigrams(str) {
    const grams = new Map();
    for (let i = 0; i < str.length - 1; i++) {
      const bg = str.slice(i, i + 2);
      grams.set(bg, (grams.get(bg) || 0) + 1);
    }
    return grams;
  }

  function diceCoefficient(a, b) {
    if (!a || !b || a.length < 2 || b.length < 2) return 0;
    if (a === b) return 1;
    const gramsA = getBigrams(a);
    let matches = 0;
    for (let i = 0; i < b.length - 1; i++) {
      const bg = b.slice(i, i + 2);
      const cnt = gramsA.get(bg) || 0;
      if (cnt > 0) {
        matches++;
        gramsA.set(bg, cnt - 1);
      }
    }
    return (2 * matches) / (a.length - 1 + (b.length - 1));
  }

  function isPlaceholderOption(opt) {
    if (!opt || opt.disabled) return true;
    const val = String(opt.value || '').trim();
    const txt = normalizeText(opt.textContent || '');
    const isSelectPrompt =
      txt === '' ||
      txt === 'select' ||
      txt === 'select one' ||
      txt.startsWith('select ') ||
      txt.startsWith('--');
    if (val === '' && isSelectPrompt) {
      return true;
    }
    if (val === '0' && isSelectPrompt) {
      return true;
    }
    return false;
  }

  function findMatchingOption(selectEl, targetValue) {
    if (!selectEl || !targetValue) return null;
    const options = Array.from(selectEl.options || []).filter((opt) => !isPlaceholderOption(opt));

    if (options.length === 0) return null;

    const candidates = buildTargetCandidates(targetValue);
    const compactCandidates = candidates.map((c) => compactText(c)).filter(Boolean);
    const optRecords = options.map((opt) => {
      const normText = normalizeText(opt.textContent);
      const normVal = normalizeText(opt.value);
      return {
        opt,
        normText,
        normVal,
        compText: compactText(normText),
        compVal: compactText(normVal)
      };
    });

    // Tier 1: Exact value or normalized case-insensitive exact label
    for (const cand of candidates) {
      for (const rec of optRecords) {
        if (rec.normVal === cand || rec.normText === cand) {
          return rec.opt;
        }
      }
    }

    // Tier 2: Compact alphanumeric/Bangla comparison (handles S.S.C vs SSC, NarailSadar vs Narail Sadar, GPA(out of 5) vs GPA (out of 5))
    for (const comp of compactCandidates) {
      for (const rec of optRecords) {
        if (rec.compText === comp || rec.compVal === comp) {
          return rec.opt;
        }
      }
    }

    // Tier 3: Strip parentheticals & BPSC [code] tags (e.g. "Barishal Sadar (Kotwali)", "Economics [118]", "Others [999]")
    for (const cand of candidates) {
      const candBase = cand.replace(/\s*(?:\([^)]*\)|\[[^\]]*\])\s*/g, ' ').replace(/\s+/g, ' ').trim();
      const candBaseComp = compactText(candBase);
      for (const rec of optRecords) {
        const optBase = rec.normText.replace(/\s*(?:\([^)]*\)|\[[^\]]*\])\s*/g, ' ').replace(/\s+/g, ' ').trim();
        if (candBase && optBase && (optBase === candBase || compactText(optBase) === candBaseComp)) {
          return rec.opt;
        }
      }
    }

    // Tier 4: Allocation-free word-boundary match (min 4 chars; prevents "male" matching "female")
    for (const cand of candidates) {
      if (cand.length < 4) continue;
      for (const rec of optRecords) {
        if (hasWordBoundaryMatch(rec.normText, cand) || hasWordBoundaryMatch(cand, rec.normText)) {
          return rec.opt;
        }
      }
    }

    // Tier 5: High-confidence Bigram Dice similarity for unlisted minor Teletalk DB typos
    let bestOpt = null;
    let bestScore = 0;
    let secondScore = 0;
    for (const rec of optRecords) {
      if (rec.compText.length < 6) continue;
      let optBest = 0;
      for (const comp of compactCandidates) {
        if (comp.length < 6) continue;
        const score = diceCoefficient(comp, rec.compText);
        if (score > optBest) optBest = score;
      }
      if (optBest > bestScore) {
        secondScore = bestScore;
        bestScore = optBest;
        bestOpt = rec.opt;
      } else if (optBest > secondScore) {
        secondScore = optBest;
      }
    }
    if (bestOpt && bestScore >= 0.86 && (bestScore - secondScore) >= 0.05) {
      return bestOpt;
    }

    return null;
  }

  function getValidOptionCount(selectEl) {
    if (!selectEl) return 0;
    return Array.from(selectEl.options || []).filter((o) => !isPlaceholderOption(o)).length;
  }

  function waitForSelectOptions(finderFn, targetValue, timeoutMs = DEFAULT_WAIT_TIMEOUT_MS) {
    return new Promise((resolve) => {
      const checkReady = () => {
        containerDomCache.clear();
        const sel = finderFn();
        if (!sel || sel.disabled) return null;
        if (targetValue) {
          const matched = findMatchingOption(sel, targetValue);
          if (matched) return sel;
        } else if (getValidOptionCount(sel) > 0) {
          return sel;
        }
        return null;
      };

      const initial = checkReady();
      if (initial) {
        resolve(initial);
        return;
      }

      let done = false;
      let observer = null;
      let debounceId = null;
      let quietSettleId = null;
      let pollId = null;
      let timeoutId = null;

      const finish = (result) => {
        if (done) return;
        done = true;
        if (observer) observer.disconnect();
        if (debounceId) clearTimeout(debounceId);
        if (quietSettleId) clearTimeout(quietSettleId);
        if (pollId) clearInterval(pollId);
        if (timeoutId) clearTimeout(timeoutId);
        resolve(result);
      };

      const scheduleQuietSettle = () => {
        if (quietSettleId) clearTimeout(quietSettleId);
        const currentSel = finderFn();
        if (currentSel && !currentSel.disabled && getValidOptionCount(currentSel) > 0) {
          quietSettleId = setTimeout(() => {
            finish(checkReady() || finderFn());
          }, EARLY_SETTLE_WAIT_MS);
        }
      };

      const evaluate = () => {
        const found = checkReady();
        if (found) {
          finish(found);
          return;
        }
        scheduleQuietSettle();
      };

      const initialTarget = finderFn();
      if (typeof MutationObserver !== 'undefined' && document.body) {
        const observeNode = initialTarget && initialTarget.nodeType === 1 ? initialTarget : document.body;
        const observeOpts = observeNode === document.body
          ? { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'class', 'style'] }
          : { childList: true, subtree: false, attributes: true, attributeFilter: ['disabled'] };

        observer = new MutationObserver(() => {
          if (quietSettleId) {
            clearTimeout(quietSettleId);
            quietSettleId = null;
          }
          if (debounceId) clearTimeout(debounceId);
          debounceId = setTimeout(evaluate, MUTATION_DEBOUNCE_MS);
        });
        try {
          observer.observe(observeNode, observeOpts);
        } catch (_err) {
          observer = null;
        }
      }

      scheduleQuietSettle();
      const pollMs = observer ? 250 : 80;
      pollId = setInterval(() => {
        const found = checkReady();
        if (found) finish(found);
      }, pollMs);

      timeoutId = setTimeout(() => {
        finish(finderFn());
      }, timeoutMs);
    });
  }

  function waitForVisibleAndEnabled(finderFn, timeoutMs = DEFAULT_WAIT_TIMEOUT_MS) {
    return new Promise((resolve) => {
      const checkReady = () => {
        containerDomCache.clear();
        const el = finderFn();
        if (el && isElementInteractive(el)) return el;
        return null;
      };

      const initial = checkReady();
      if (initial) {
        resolve(initial);
        return;
      }

      let done = false;
      let observer = null;
      let debounceId = null;
      let pollId = null;
      let timeoutId = null;

      const finish = (result) => {
        if (done) return;
        done = true;
        if (observer) observer.disconnect();
        if (debounceId) clearTimeout(debounceId);
        if (pollId) clearInterval(pollId);
        if (timeoutId) clearTimeout(timeoutId);
        resolve(result);
      };

      const initialTarget = finderFn();
      if (typeof MutationObserver !== 'undefined' && document.body) {
        const observeNode =
          (initialTarget && typeof initialTarget.closest === 'function' && initialTarget.closest('fieldset, form')) ||
          (initialTarget && initialTarget.parentElement) ||
          document.body;
        observer = new MutationObserver(() => {
          if (debounceId) clearTimeout(debounceId);
          debounceId = setTimeout(() => {
            const found = checkReady();
            if (found) finish(found);
          }, MUTATION_DEBOUNCE_MS);
        });
        try {
          observer.observe(observeNode, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['disabled', 'class', 'style', 'hidden']
          });
        } catch (_err) {
          observer = null;
        }
      }

      const pollMs = observer ? 250 : 80;
      pollId = setInterval(() => {
        const found = checkReady();
        if (found) finish(found);
      }, pollMs);

      timeoutId = setTimeout(() => {
        finish(finderFn());
      }, timeoutMs);
    });
  }

  function injectStyles() {
    let style = document.getElementById(STYLE_ID);
    if (!style) {
      style = document.createElement('style');
      style.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(style);
    }
    style.textContent = `
      .tjf-field-filled {
        border: 2px solid #22c55e !important;
        box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.2) !important;
        background-color: #f0fdf4 !important;
        transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
      }
      .tjf-field-warning {
        border: 2px solid #f59e0b !important;
        box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.24) !important;
        background-color: #fefce8 !important;
        transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
      }
    `;
  }

  let toastAutoHideTimer = null;
  let toastRefs = null;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function createSvgEl(tag, attrs = {}) {
    const el = typeof document.createElementNS === 'function'
      ? document.createElementNS(SVG_NS, tag)
      : document.createElement(tag);
    for (const [key, val] of Object.entries(attrs)) {
      if (typeof el.setAttribute === 'function') {
        el.setAttribute(key, String(val));
      }
    }
    return el;
  }

  function createToastIcon(variant) {
    const svg = createSvgEl('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true'
    });
    if (variant === 'success') {
      svg.appendChild(createSvgEl('path', { d: 'M20 6L9 17l-5-5' }));
    } else if (variant === 'warn') {
      svg.appendChild(createSvgEl('path', { d: 'M12 9v4' }));
      svg.appendChild(createSvgEl('path', { d: 'M12 17h.01' }));
      svg.appendChild(createSvgEl('path', { d: 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z' }));
    } else {
      svg.appendChild(createSvgEl('circle', { cx: '12', cy: '12', r: '10' }));
      svg.appendChild(createSvgEl('path', { d: 'M12 16v-4' }));
      svg.appendChild(createSvgEl('path', { d: 'M12 8h.01' }));
    }
    return svg;
  }

  function ensureToastUi() {
    if (toastRefs && toastRefs.host && toastRefs.host.isConnected) {
      return toastRefs;
    }

    const oldLightToast = document.getElementById(TOAST_ID);
    if (oldLightToast) oldLightToast.remove();
    const existingHost = document.getElementById(TOAST_HOST_ID);
    if (existingHost) existingHost.remove();

    const host = document.createElement('div');
    host.id = TOAST_HOST_ID;
    const shadowRoot = typeof host.attachShadow === 'function' ? host.attachShadow({ mode: 'closed' }) : host;

    const toastStyle = document.createElement('style');
    toastStyle.textContent = `
      #${TOAST_ID} {
        position: fixed;
        right: 20px;
        bottom: 20px;
        z-index: 2147483647;
        max-width: 380px;
        min-width: 270px;
        background: #ffffff;
        color: #1f2937;
        border: 1px solid #d1d5db;
        border-left: 3px solid #2563eb;
        border-radius: 6px;
        padding: 11px 12px;
        font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
        font-size: 13px;
        line-height: 1.4;
        box-shadow: 0 6px 20px rgba(15, 23, 42, 0.14);
        display: flex;
        align-items: flex-start;
        gap: 10px;
      }
      #${TOAST_ID}.tjf-toast-success {
        border-left-color: #16a34a;
      }
      #${TOAST_ID}.tjf-toast-warn {
        border-left-color: #d97706;
      }
      #${TOAST_ID} .tjf-toast-icon {
        flex-shrink: 0;
        width: 16px;
        height: 16px;
        margin-top: 1px;
        color: #2563eb;
      }
      #${TOAST_ID}.tjf-toast-success .tjf-toast-icon {
        color: #16a34a;
      }
      #${TOAST_ID}.tjf-toast-warn .tjf-toast-icon {
        color: #d97706;
      }
      #${TOAST_ID} .tjf-toast-body {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      #${TOAST_ID} .tjf-toast-title {
        font-weight: 600;
        font-size: 13px;
        color: #111827;
      }
      #${TOAST_ID} .tjf-toast-sub {
        font-size: 12px;
        color: #4b5563;
      }
      #${TOAST_ID} .tjf-toast-close {
        flex-shrink: 0;
        background: transparent;
        border: none;
        color: #6b7280;
        cursor: pointer;
        padding: 2px;
        border-radius: 4px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      #${TOAST_ID} .tjf-toast-close:hover {
        color: #111827;
        background: #f3f4f6;
      }
    `;

    const box = document.createElement('div');
    box.id = TOAST_ID;
    const iconWrap = document.createElement('span');
    iconWrap.className = 'tjf-toast-icon';

    const body = document.createElement('div');
    body.className = 'tjf-toast-body';
    const titleEl = document.createElement('div');
    titleEl.className = 'tjf-toast-title';
    const subEl = document.createElement('div');
    subEl.className = 'tjf-toast-sub';
    body.appendChild(titleEl);
    body.appendChild(subEl);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'tjf-toast-close';
    closeBtn.title = 'Dismiss';
    if (typeof closeBtn.setAttribute === 'function') {
      closeBtn.setAttribute('aria-label', 'Dismiss');
    }
    const closeSvg = createSvgEl('svg', {
      width: '14',
      height: '14',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true'
    });
    closeSvg.appendChild(createSvgEl('path', { d: 'M18 6L6 18' }));
    closeSvg.appendChild(createSvgEl('path', { d: 'M6 6l12 12' }));
    closeBtn.appendChild(closeSvg);
    closeBtn.addEventListener('click', () => {
      if (toastAutoHideTimer) {
        clearTimeout(toastAutoHideTimer);
        toastAutoHideTimer = null;
      }
      host.remove();
      toastRefs = null;
    });

    box.appendChild(iconWrap);
    box.appendChild(body);
    box.appendChild(closeBtn);
    shadowRoot.appendChild(toastStyle);
    shadowRoot.appendChild(box);
    (document.body || document.documentElement).appendChild(host);

    toastRefs = { host, box, iconWrap, titleEl, subEl };
    return toastRefs;
  }

  function showToast(title, subtitle = '', variant = 'info', autoHideMs = 0) {
    injectStyles();
    const ui = ensureToastUi();
    ui.box.className =
      variant === 'warn' ? 'tjf-toast-warn' : variant === 'success' ? 'tjf-toast-success' : '';
    ui.iconWrap.replaceChildren(createToastIcon(variant));
    ui.titleEl.textContent = title;
    ui.subEl.textContent = subtitle;
    ui.subEl.style.display = subtitle ? 'block' : 'none';

    if (toastAutoHideTimer) {
      clearTimeout(toastAutoHideTimer);
      toastAutoHideTimer = null;
    }
    if (autoHideMs > 0) {
      toastAutoHideTimer = setTimeout(() => {
        if (toastRefs && toastRefs.host) {
          toastRefs.host.remove();
        }
        toastRefs = null;
        toastAutoHideTimer = null;
      }, autoHideMs);
    }
  }

  function clearPreviousHighlights() {
    document.querySelectorAll('.tjf-field-filled, .tjf-field-warning').forEach((el) => {
      el.classList.remove('tjf-field-filled', 'tjf-field-warning');
    });
  }

  function attachClearOnEdit(el) {
    if (!el || el.dataset.tjfBound) return;
    el.dataset.tjfBound = '1';
    const clearFn = () => {
      el.classList.remove('tjf-field-filled', 'tjf-field-warning');
    };
    el.addEventListener('input', clearFn, { once: false });
    el.addEventListener('change', clearFn, { once: false });
  }

  function markFilled(el, stats) {
    if (!el) return;
    el.classList.remove('tjf-field-warning');
    el.classList.add('tjf-field-filled');
    if (stats && stats.mismatchedElements) {
      stats.mismatchedElements.delete(el);
    }
    attachClearOnEdit(el);
  }

  function markWarning(el) {
    if (!el) return;
    el.classList.remove('tjf-field-filled');
    el.classList.add('tjf-field-warning');
    attachClearOnEdit(el);
  }

  function toggleCheckbox(checkbox, targetChecked) {
    if (!checkbox || checkbox.disabled) return false;
    const desired = Boolean(targetChecked);
    if (checkbox.checked !== desired) {
      // Teletalk uses inline onclick="ifApplicable(this)" / onclick="onOffSameAsBtn(this)"
      checkbox.click();
      if (checkbox.checked !== desired) {
        checkbox.checked = desired;
        dispatchFieldEvents(checkbox, false);
      }
      containerDomCache.clear();
    }
    return true;
  }

  function fillTextField(el, value, stats) {
    if (!el || value === undefined || value === null) return false;
    const strVal = String(value).trim();
    if (!strVal) return false;
    // Leave pre-verified locked fields intact if already populated
    if ((el.disabled || el.readOnly) && String(el.value || '').trim() !== '') {
      markFilled(el, stats);
      stats.filledCount++;
      return true;
    }
    if (!isElementInteractive(el)) return false;

    const maxLen = el.maxLength && el.maxLength > 0 ? el.maxLength : 0;
    const finalVal = maxLen > 0 ? strVal.slice(0, maxLen) : strVal;

    setNativeValue(el, finalVal);
    dispatchFieldEvents(el, true);
    markFilled(el, stats);
    stats.filledCount++;
    return true;
  }

  function selectOptionSmart(selectEl, targetValue, stats) {
    if (!selectEl || !targetValue) return false;
    const opts = Array.from(selectEl.options || []);
    const selectedOpt =
      selectEl.selectedIndex >= 0 && opts[selectEl.selectedIndex]
        ? opts[selectEl.selectedIndex]
        : opts.find((o) => o.selected) || null;
    if ((selectEl.disabled || selectEl.readOnly) && selectedOpt && !isPlaceholderOption(selectedOpt)) {
      markFilled(selectEl, stats);
      stats.filledCount++;
      return true;
    }
    if (!isElementInteractive(selectEl)) return false;

    const matched = findMatchingOption(selectEl, targetValue);
    if (!matched) {
      markWarning(selectEl);
      stats.mismatchedElements.add(selectEl);
      return false;
    }

    const optIdx = opts.indexOf(matched);
    setNativeValue(selectEl, matched.value);
    for (const opt of opts) {
      opt.selected = opt === matched;
    }
    if (optIdx >= 0) {
      selectEl.selectedIndex = optIdx;
    }
    dispatchFieldEvents(selectEl, false);
    containerDomCache.clear();
    markFilled(selectEl, stats);
    stats.filledCount++;
    return true;
  }

  function fillSelectOrRadio(descriptor, targetValue, stats) {
    if (!targetValue) return false;
    const el = findFieldElement(descriptor);
    if (!el) return false;

    if (el.tagName === 'SELECT') {
      return selectOptionSmart(el, targetValue, stats);
    }

    if (el.type === 'radio' && el.name) {
      const escName =
        typeof CSS !== 'undefined' && typeof CSS.escape === 'function' ? CSS.escape(el.name) : el.name;
      const radios = Array.from(document.querySelectorAll(`input[type="radio"][name="${escName}"]`));
      const targetNorm = normalizeText(targetValue);
      const candidates = buildTargetCandidates(targetValue);
      for (const radio of radios) {
        if (!isElementInteractive(radio)) continue;
        const lbl =
          (radio.id ? findLabelForId(radio.id) : null) ||
          (typeof radio.closest === 'function' ? radio.closest('label') : null);
        const lblText = normalizeText(lbl ? lbl.textContent : '');
        const valText = normalizeText(radio.value);
        if (candidates.includes(valText) || candidates.includes(lblText) || (targetNorm && valText === targetNorm)) {
          radio.click();
          if (!radio.checked) {
            radio.checked = true;
            dispatchFieldEvents(radio, false);
          }
          containerDomCache.clear();
          markFilled(radio, stats);
          stats.filledCount++;
          return true;
        }
      }
    }
    return false;
  }

  function formatDobForTextInput(isoDate, inputEl) {
    const parsed = parseIsoDateParts(isoDate);
    if (!parsed) return '';
    const { yyyy, mm, dd } = parsed;
    const dataFmt =
      inputEl && typeof inputEl.getAttribute === 'function' ? inputEl.getAttribute('data-format') || '' : '';
    const hint = (
      ((inputEl && inputEl.placeholder) || '') + ' ' +
      dataFmt + ' ' +
      ((inputEl && inputEl.title) || '')
    ).toLowerCase();

    const yyyyFirst = hint.match(/yyyy([-/.])mm\1dd/);
    if (yyyyFirst) {
      const sep = yyyyFirst[1];
      return `${yyyy}${sep}${mm}${sep}${dd}`;
    }
    const ddFirst = hint.match(/dd([-/.])mm\1yyyy/);
    if (ddFirst) {
      const sep = ddFirst[1];
      return `${dd}${sep}${mm}${sep}${yyyy}`;
    }
    const mmFirst = hint.match(/mm([-/.])dd\1yyyy/);
    const sep = mmFirst ? mmFirst[1] : '/';
    return `${mm}${sep}${dd}${sep}${yyyy}`;
  }

  function fillDob(dobValue, stats) {
    const parsed = parseIsoDateParts(dobValue);
    if (!parsed) return;
    const { iso, yyyy, mm, dd, monthNum, dayNum } = parsed;

    const mainDob = findFieldElement(FIELD_MAP.dob);
    if (mainDob) {
      if ((mainDob.disabled || mainDob.readOnly) && String(mainDob.value || '').trim() !== '') {
        markFilled(mainDob, stats);
        stats.filledCount++;
        return;
      }
      if (isElementInteractive(mainDob)) {
        const valToSet = mainDob.type === 'date' ? iso : formatDobForTextInput(iso, mainDob);
        setNativeValue(mainDob, valToSet);
        dispatchFieldEvents(mainDob, true);
        markFilled(mainDob, stats);
        stats.filledCount++;
        return;
      }
    }

    // Fallback: Legacy 3-dropdown Date of Birth (Day / Month / Year)
    const dayEl = findFieldElement(FIELD_MAP.dob_day);
    const monthEl = findFieldElement(FIELD_MAP.dob_month);
    const yearEl = findFieldElement(FIELD_MAP.dob_year);

    if (dayEl) {
      const dayChoice = findMatchingOption(dayEl, dd) ? dd : String(dayNum);
      selectOptionSmart(dayEl, dayChoice, stats);
    }
    if (monthEl) {
      const monthAliases = MONTH_NAMES[monthNum - 1] || [mm];
      let matched = false;
      for (const alias of monthAliases) {
        if (findMatchingOption(monthEl, alias)) {
          matched = selectOptionSmart(monthEl, alias, stats);
          break;
        }
      }
      if (!matched) {
        markWarning(monthEl);
        stats.mismatchedElements.add(monthEl);
      }
    }
    if (yearEl) {
      selectOptionSmart(yearEl, yyyy, stats);
    }
  }

  /**
   * Field descriptors covering Modern Alljobs/DGBPO IDs + Legacy PHP Ministry names + Bangla/English label fallbacks.
   */
  const FIELD_MAP = {
    name: {
      kind: 'text',
      section: 'basic',
      selectors: ['#name', '[name="name"]', '#applicant_name', '[name="applicant_name"]', '#app_name', '[name="app_name"]'],
      labelPatterns: [/applicant'?s\s*name/i, /^name\s*of\s*(?:the\s*)?applicant/i]
    },
    name_bn: {
      kind: 'text',
      section: 'basic',
      selectors: ['#name_bn', '[name="name_bn"]', '#bn_name', '[name="bn_name"]', '#bname', '[name="bname"]', '#applicant_name_bn', '[name="applicant_name_bn"]'],
      labelPatterns: [/আবেদনকারীর\s*নাম/, /প্রার্থীর\s*নাম/, /name.*bangla/i]
    },
    father: {
      kind: 'text',
      section: 'basic',
      selectors: ['#father', '[name="father"]', '#fathername', '[name="fathername"]', '#fname', '[name="fname"]', '#father_name', '[name="father_name"]'],
      labelPatterns: [/^father'?s\s*name$/i, /father'?s\s*name\s*(?:\(english\))?/i]
    },
    father_bn: {
      kind: 'text',
      section: 'basic',
      selectors: ['#father_bn', '[name="father_bn"]', '#bn_father', '[name="bn_father"]', '#bfname', '[name="bfname"]', '#father_name_bn', '[name="father_name_bn"]'],
      labelPatterns: [/পিতার\s*নাম/, /father.*bangla/i]
    },
    mother: {
      kind: 'text',
      section: 'basic',
      selectors: ['#mother', '[name="mother"]', '#mothername', '[name="mothername"]', '#mname', '[name="mname"]', '#mother_name', '[name="mother_name"]'],
      labelPatterns: [/^mother'?s\s*name$/i, /mother'?s\s*name\s*(?:\(english\))?/i]
    },
    mother_bn: {
      kind: 'text',
      section: 'basic',
      selectors: ['#mother_bn', '[name="mother_bn"]', '#bn_mother', '[name="bn_mother"]', '#bmname', '[name="bmname"]', '#mother_name_bn', '[name="mother_name_bn"]'],
      labelPatterns: [/মাতার\s*নাম/, /mother.*bangla/i]
    },
    bn_address: {
      kind: 'text',
      section: 'basic',
      selectors: ['#bn_address', '[name="bn_address"]'],
      labelPatterns: [/যোগাযোগের\s*ঠিকানা/]
    },
    dob: {
      kind: 'date',
      section: 'basic',
      selectors: ['#dob', '[name="dob"]', '#birth_date', '[name="birth_date"]', '#date_of_birth', '[name="date_of_birth"]'],
      labelPatterns: [/date\s*of\s*birth/i, /জন্ম\s*তারিখ/]
    },
    dob_day: {
      kind: 'select',
      section: 'basic',
      selectors: ['#b_day', '[name="b_day"]', '#dob_day', '[name="dob_day"]', '#day', '[name="day"]'],
      labelPatterns: [/^day$/i]
    },
    dob_month: {
      kind: 'select',
      section: 'basic',
      selectors: ['#b_month', '[name="b_month"]', '#dob_month', '[name="dob_month"]', '#month', '[name="month"]'],
      labelPatterns: [/^month$/i]
    },
    dob_year: {
      kind: 'select',
      section: 'basic',
      selectors: ['#b_year', '[name="b_year"]', '#dob_year', '[name="dob_year"]', '#year', '[name="year"]'],
      labelPatterns: [/^year$/i]
    },
    nationality: {
      kind: 'selectOrRadio',
      section: 'basic',
      selectors: ['#nationality', '[name="nationality"]'],
      labelPatterns: [/nationality/i, /জাতীয়তা|জাতীয়তা/]
    },
    religion: {
      kind: 'selectOrRadio',
      section: 'basic',
      selectors: ['#religion', '[name="religion"]'],
      labelPatterns: [/religion/i, /ধর্ম/]
    },
    gender: {
      kind: 'selectOrRadio',
      section: 'basic',
      selectors: ['#gender', '[name="gender"]', '#sex', '[name="sex"]'],
      labelPatterns: [/^gender$/i, /^sex$/i, /লিঙ্গ/]
    },
    ff_status: {
      kind: 'selectOrRadio',
      section: 'basic',
      selectors: ['#ffq', '[name="ffq"]'],
      labelPatterns: [/freedom\s*fighter\s*status/i]
    },
    ethnic_minority: {
      kind: 'selectOrRadio',
      section: 'basic',
      selectors: ['input[type="radio"][name="trq"]', '[name="trq"]', '#tribal1'],
      labelPatterns: [/ethnic\s*minority/i]
    },
    physically_handicapped: {
      kind: 'selectOrRadio',
      section: 'basic',
      selectors: ['input[type="radio"][name="phc"]', '[name="phc"]', '#phc1'],
      labelPatterns: [/physically\s*handicapped/i]
    },
    nid_has: {
      kind: 'selectOrRadio',
      section: 'basic',
      selectors: ['#nid', 'input[type="radio"][name="nid"]', '[name="nid"]', '#nid_status', '[name="nid_status"]', '#has_nid', '[name="has_nid"]'],
      labelPatterns: [/^national\s*id$/i, /^nid$/i, /জাতীয়\s*পরিচয়পত্র|জাতীয়\s*পরিচয়পত্র/]
    },
    nid_no: {
      kind: 'text',
      section: 'basic',
      selectors: ['#nid_no', '[name="nid_no"]', '#nid_number', '[name="nid_number"]', '#national_id', '[name="national_id"]', '#nid', '[name="nid"]'],
      labelPatterns: [/national\s*id\s*(?:number|no)/i, /nid\s*(?:number|no)/i]
    },
    breg_has: {
      kind: 'selectOrRadio',
      section: 'basic',
      selectors: ['#breg', '[name="breg"]', '#breg_status', '[name="breg_status"]', '#birth_reg', '[name="birth_reg"]'],
      labelPatterns: [/^birth\s*registration$/i, /জন্ম\s*নিবন্ধন/]
    },
    breg_no: {
      kind: 'text',
      section: 'basic',
      selectors: ['#breg_no', '[name="breg_no"]', '#breg_number', '[name="breg_number"]', '#birth_reg_no', '[name="birth_reg_no"]', '#breg', '[name="breg"]'],
      labelPatterns: [/birth\s*registration\s*(?:number|no)/i]
    },
    passport_has: {
      kind: 'selectOrRadio',
      section: 'basic',
      selectors: ['#passport', '[name="passport"]', '#passport_status', '[name="passport_status"]'],
      labelPatterns: [/^passport\s*id$/i, /^passport$/i, /পাসপোর্ট/]
    },
    passport_no: {
      kind: 'text',
      section: 'basic',
      selectors: ['#passport_no', '[name="passport_no"]', '#passport_number', '[name="passport_number"]', '#passport', '[name="passport"]'],
      labelPatterns: [/passport\s*(?:number|no)/i]
    },
    marital_status: {
      kind: 'selectOrRadio',
      section: 'basic',
      selectors: ['#marital_status', '[name="marital_status"]', '#mstatus', '[name="mstatus"]', '#marital', '[name="marital"]'],
      labelPatterns: [/marital\s*status/i, /বৈবাহিক\s*অবস্থা/]
    },
    spouse_name: {
      kind: 'text',
      section: 'basic',
      selectors: ['#spouse_name', '[name="spouse_name"]', '[name="s_name"]', '#s_name', '#sname', '[name="sname"]', '#spouse', '[name="spouse"]'],
      labelPatterns: [/spouse\s*name/i, /স্বামী\/স্ত্রী/]
    },
    mobile: {
      kind: 'text',
      section: 'basic',
      selectors: ['#mobile', '[name="mobile"]', '#mobileno', '[name="mobileno"]', '#mobile_no', '[name="mobile_no"]', '#phone', '[name="phone"]'],
      labelPatterns: [/^mobile\s*(?:number|no)?$/i, /মোবাইল/]
    },
    confirm_mobile: {
      kind: 'text',
      section: 'basic',
      selectors: ['#confirm_mobile', '[name="confirm_mobile"]', '#confirmmobile', '[name="confirmmobile"]', '#c_mobile', '[name="c_mobile"]', '#confirm_mobileno', '[name="confirm_mobileno"]', '#retype_mobile', '[name="retype_mobile"]'],
      labelPatterns: [/confirm\s*mobile/i, /re-?type\s*mobile/i]
    },
    email: {
      kind: 'text',
      section: 'basic',
      selectors: ['#email', '[name="email"]', '#email_address', '[name="email_address"]'],
      labelPatterns: [/^e-?mail/i, /ই-মেইল|ইমেইল/]
    },
    quota: {
      kind: 'selectOrRadio',
      section: 'basic',
      selectors: ['#quota', '[name="quota"]'],
      labelPatterns: [/^quota$/i, /কোটা/]
    },
    quota_details: {
      kind: 'text',
      section: 'basic',
      selectors: ['#quota_details', '[name="quota_details"]', '#ff_details', '[name="ff_details"]'],
      labelPatterns: [/freedom\s*fighter\s*details/i, /quota\s*details/i]
    },
    dep_status: {
      kind: 'selectOrRadio',
      section: 'basic',
      selectors: ['#dep_status', '[name="dep_status"]', '#dept_status', '[name="dept_status"]', '#departmental_status', '[name="departmental_status"]'],
      labelPatterns: [/departmental\s*status/i, /বিভাগীয়\s*অবস্থা|বিভাগীয়\s*অবস্থা/]
    },

    // Present Address
    present_careof: {
      kind: 'text',
      section: 'present_address',
      selectors: ['#present_careof', '[name="present_careof"]', '#present_care', '[name="present_care"]', '#care_of_present', '[name="care_of_present"]'],
      labelPatterns: [/care\s*of/i]
    },
    present_village: {
      kind: 'text',
      section: 'present_address',
      selectors: ['#present_village', '[name="present_village"]', '#present_vill', '[name="present_vill"]', '#present_address', '[name="present_address"]'],
      labelPatterns: [/village|road|house|flat/i]
    },
    present_district: {
      kind: 'select',
      section: 'present_address',
      selectors: ['#present_district', '[name="present_district"]', '#present_dist', '[name="present_dist"]', '#menu_one', '[name="menu_one"]'],
      labelPatterns: [/^district$/i, /জেলা/]
    },
    present_upazila: {
      kind: 'select',
      section: 'present_address',
      selectors: ['#present_upazila', '[name="present_upazila"]', '#present_thana', '[name="present_thana"]', '#present_ps', '[name="present_ps"]', '#menu_one_list', '[name="menu_one_list"]'],
      labelPatterns: [/upazila|thana|p\.?s\.?/i, /উপজেলা|থানা/]
    },
    present_upazila_other: {
      kind: 'text',
      section: 'present_address',
      selectors: ['#ops1', '[name="ops1"]'],
      labelPatterns: []
    },
    present_post: {
      kind: 'text',
      section: 'present_address',
      selectors: ['#present_post', '[name="present_post"]', '#present_po', '[name="present_po"]', '#present_post_office', '[name="present_post_office"]'],
      labelPatterns: [/post\s*office/i, /ডাকঘর/]
    },
    present_postcode: {
      kind: 'text',
      section: 'present_address',
      selectors: ['#present_postcode', '[name="present_postcode"]', '#present_pcode', '[name="present_pcode"]', '#present_pc', '[name="present_pc"]', '#present_post_code', '[name="present_post_code"]'],
      labelPatterns: [/post\s*code/i, /পোস্ট\s*কোড/]
    },

    same_as_present: {
      kind: 'checkbox',
      section: 'permanent_address',
      selectors: ['#same_as_present', '[name="same_as_present"]', '#copy', '[name="copy"]', '#same_address', '[name="same_address"]', '#copy_address', '[name="copy_address"]'],
      labelPatterns: [/same\s*as\s*present/i]
    },

    // Permanent Address
    permanent_careof: {
      kind: 'text',
      section: 'permanent_address',
      selectors: ['#permanent_careof', '[name="permanent_careof"]', '#permanent_care', '[name="permanent_care"]', '#care_of_permanent', '[name="care_of_permanent"]'],
      labelPatterns: [/care\s*of/i]
    },
    permanent_village: {
      kind: 'text',
      section: 'permanent_address',
      selectors: ['#permanent_village', '[name="permanent_village"]', '#permanent_vill', '[name="permanent_vill"]', '#permanent_address', '[name="permanent_address"]'],
      labelPatterns: [/village|road|house|flat/i]
    },
    permanent_district: {
      kind: 'select',
      section: 'permanent_address',
      selectors: ['#permanent_district', '[name="permanent_district"]', '#permanent_dist', '[name="permanent_dist"]', '#menu_two', '[name="menu_two"]'],
      labelPatterns: [/^district$/i, /home\s*district/i, /জেলা/]
    },
    permanent_upazila: {
      kind: 'select',
      section: 'permanent_address',
      selectors: ['#permanent_upazila', '[name="permanent_upazila"]', '#permanent_thana', '[name="permanent_thana"]', '#permanent_ps', '[name="permanent_ps"]', '#menu_two_list', '[name="menu_two_list"]'],
      labelPatterns: [/upazila|thana|p\.?s\.?/i, /উপজেলা|থানা/]
    },
    permanent_upazila_other: {
      kind: 'text',
      section: 'permanent_address',
      selectors: ['#ops2', '[name="ops2"]'],
      labelPatterns: []
    },
    permanent_post: {
      kind: 'text',
      section: 'permanent_address',
      selectors: ['#permanent_post', '[name="permanent_post"]', '#permanent_po', '[name="permanent_po"]', '#permanent_post_office', '[name="permanent_post_office"]'],
      labelPatterns: [/post\s*office/i, /ডাকঘর/]
    },
    permanent_postcode: {
      kind: 'text',
      section: 'permanent_address',
      selectors: ['#permanent_postcode', '[name="permanent_postcode"]', '#permanent_pcode', '[name="permanent_pcode"]', '#permanent_pc', '[name="permanent_pc"]', '#permanent_post_code', '[name="permanent_post_code"]'],
      labelPatterns: [/post\s*code/i, /পোস্ট\s*কোড/]
    },

    // SSC / Equivalent
    ssc_exam: {
      kind: 'select',
      section: 'ssc',
      selectors: ['#ssc_exam', '[name="ssc_exam"]', '#exam1', '[name="exam1"]'],
      labelPatterns: [/examination/i]
    },
    ssc_board: {
      kind: 'select',
      section: 'ssc',
      selectors: ['#ssc_board', '[name="ssc_board"]', '#institute1', '[name="institute1"]', '#board1', '[name="board1"]'],
      labelPatterns: [/^board$/i]
    },
    ssc_board_other: {
      kind: 'text',
      section: 'ssc',
      selectors: ['#ssc_board_other', '[name="ssc_board_other"]', '#other_institute1', '[name="other_institute1"]'],
      labelPatterns: []
    },
    ssc_roll: {
      kind: 'text',
      section: 'ssc',
      selectors: ['#ssc_roll', '[name="ssc_roll"]', '#roll1', '[name="roll1"]'],
      labelPatterns: [/roll\s*no/i]
    },
    ssc_reg: {
      kind: 'text',
      section: 'ssc',
      selectors: ['#ssc_reg', '[name="ssc_reg"]', '#reg1', '[name="reg1"]', '#ssc_reg_no', '[name="ssc_reg_no"]'],
      labelPatterns: [/reg(?:istration)?\s*no/i]
    },
    ssc_result_type: {
      kind: 'select',
      section: 'ssc',
      selectors: ['#ssc_result_type', '[name="ssc_result_type"]', '#result1', '[name="result1"]', '#ssc_result', '[name="ssc_result"]'],
      labelPatterns: [/^result$/i, /result\s*type/i]
    },
    ssc_result: {
      kind: 'text',
      section: 'ssc',
      selectors: ['#ssc_result', '[name="ssc_result"]', '#result_gpa1', '[name="result_gpa1"]', '#ssc_gpa', '[name="ssc_gpa"]', '#ssc_point', '[name="ssc_point"]'],
      labelPatterns: [/gpa|point/i]
    },
    ssc_group: {
      kind: 'select',
      section: 'ssc',
      selectors: ['#ssc_group', '[name="ssc_group"]', '#subject1', '[name="subject1"]'],
      labelPatterns: [/group\s*\/\s*subject/i, /^group$/i]
    },
    ssc_group_other: {
      kind: 'text',
      section: 'ssc',
      selectors: ['#ssc_group_other', '[name="ssc_group_other"]', '#other_subject1', '[name="other_subject1"]'],
      labelPatterns: []
    },
    ssc_year: {
      kind: 'select',
      section: 'ssc',
      selectors: ['#ssc_year', '[name="ssc_year"]', '#year1', '[name="year1"]'],
      labelPatterns: [/passing\s*year/i]
    },

    // HSC / Equivalent
    hsc_exam: {
      kind: 'select',
      section: 'hsc',
      selectors: ['#hsc_exam', '[name="hsc_exam"]', '#exam2', '[name="exam2"]'],
      labelPatterns: [/examination/i]
    },
    hsc_board: {
      kind: 'select',
      section: 'hsc',
      selectors: ['#hsc_board', '[name="hsc_board"]', '#institute2', '[name="institute2"]', '#board2', '[name="board2"]'],
      labelPatterns: [/^board$/i]
    },
    hsc_board_other: {
      kind: 'text',
      section: 'hsc',
      selectors: ['#hsc_board_other', '[name="hsc_board_other"]', '#other_institute2', '[name="other_institute2"]'],
      labelPatterns: []
    },
    hsc_roll: {
      kind: 'text',
      section: 'hsc',
      selectors: ['#hsc_roll', '[name="hsc_roll"]', '#roll2', '[name="roll2"]'],
      labelPatterns: [/roll\s*no/i]
    },
    hsc_reg: {
      kind: 'text',
      section: 'hsc',
      selectors: ['#hsc_reg', '[name="hsc_reg"]', '#reg2', '[name="reg2"]', '#hsc_reg_no', '[name="hsc_reg_no"]'],
      labelPatterns: [/reg(?:istration)?\s*no/i]
    },
    hsc_result_type: {
      kind: 'select',
      section: 'hsc',
      selectors: ['#hsc_result_type', '[name="hsc_result_type"]', '#result2', '[name="result2"]', '#hsc_result', '[name="hsc_result"]'],
      labelPatterns: [/^result$/i, /result\s*type/i]
    },
    hsc_result: {
      kind: 'text',
      section: 'hsc',
      selectors: ['#hsc_result', '[name="hsc_result"]', '#result_gpa2', '[name="result_gpa2"]', '#hsc_gpa', '[name="hsc_gpa"]', '#hsc_point', '[name="hsc_point"]'],
      labelPatterns: [/gpa|point/i]
    },
    hsc_group: {
      kind: 'select',
      section: 'hsc',
      selectors: ['#hsc_group', '[name="hsc_group"]', '#subject2', '[name="subject2"]'],
      labelPatterns: [/group\s*\/\s*subject/i, /^group$/i]
    },
    hsc_group_other: {
      kind: 'text',
      section: 'hsc',
      selectors: ['#hsc_group_other', '[name="hsc_group_other"]', '#other_subject2', '[name="other_subject2"]'],
      labelPatterns: []
    },
    hsc_year: {
      kind: 'select',
      section: 'hsc',
      selectors: ['#hsc_year', '[name="hsc_year"]', '#year2', '[name="year2"]'],
      labelPatterns: [/passing\s*year/i]
    },

    // Graduation / Equivalent
    gra_applicable: {
      kind: 'checkbox',
      section: 'graduation',
      selectors: ['#if_applicable_gra', '[name="if_applicable_gra"]', '#if_applicable_3', '[name="if_applicable_3"]', '#gra_applicable', '[name="gra_applicable"]'],
      labelPatterns: [/if\s*applicable/i]
    },
    gra_exam: {
      kind: 'select',
      section: 'graduation',
      selectors: ['#gra_exam', '[name="gra_exam"]', '#exam3', '[name="exam3"]'],
      labelPatterns: [/examination/i]
    },
    gra_exam_other: {
      kind: 'text',
      section: 'graduation',
      selectors: ['#other_exam3', '[name="other_exam3"]', '#gra_exam_other', '[name="gra_exam_other"]'],
      labelPatterns: []
    },
    gra_subject: {
      kind: 'select',
      section: 'graduation',
      selectors: ['#gra_subject', '[name="gra_subject"]', '#subject3', '[name="subject3"]'],
      labelPatterns: [/subject\s*\/\s*degree/i, /^subject$/i]
    },
    gra_subject_other: {
      kind: 'text',
      section: 'graduation',
      selectors: ['#gra_subject_other', '[name="gra_subject_other"]', '#other_subject3', '[name="other_subject3"]'],
      labelPatterns: []
    },
    gra_institute: {
      kind: 'select',
      section: 'graduation',
      selectors: ['#gra_institute', '[name="gra_institute"]', '#institute3', '[name="institute3"]', '#gra_university', '[name="gra_university"]'],
      labelPatterns: [/university|inst/i]
    },
    gra_institute_other: {
      kind: 'text',
      section: 'graduation',
      selectors: ['#gra_institute_other', '[name="gra_institute_other"]', '#other_institute3', '[name="other_institute3"]'],
      labelPatterns: []
    },
    gra_result_type: {
      kind: 'select',
      section: 'graduation',
      selectors: ['#gra_result_type', '[name="gra_result_type"]', '#result3', '[name="result3"]', '#gra_result', '[name="gra_result"]'],
      labelPatterns: [/^result$/i, /result\s*type/i]
    },
    gra_result: {
      kind: 'text',
      section: 'graduation',
      selectors: ['#gra_result', '[name="gra_result"]', '#result_gpa3', '[name="result_gpa3"]', '#gra_gpa', '[name="gra_gpa"]'],
      labelPatterns: [/gpa|cgpa|point/i]
    },
    gra_year: {
      kind: 'select',
      section: 'graduation',
      selectors: ['#gra_year', '[name="gra_year"]', '#year3', '[name="year3"]'],
      labelPatterns: [/passing\s*year/i]
    },
    gra_duration: {
      kind: 'select',
      section: 'graduation',
      selectors: ['#gra_duration', '[name="gra_duration"]', '#duration3', '[name="duration3"]', '#course_duration3', '[name="course_duration3"]'],
      labelPatterns: [/course\s*duration/i]
    },

    // Masters / Equivalent
    mas_applicable: {
      kind: 'checkbox',
      section: 'masters',
      selectors: ['#if_applicable_mas', '[name="if_applicable_mas"]', '#masters', '[name="masters"]', '#if_applicable_4', '[name="if_applicable_4"]', '#mas_applicable', '[name="mas_applicable"]'],
      labelPatterns: [/if\s*applicable/i]
    },
    mas_exam: {
      kind: 'select',
      section: 'masters',
      selectors: ['#mas_exam', '[name="mas_exam"]', '#exam4', '[name="exam4"]'],
      labelPatterns: [/examination/i]
    },
    mas_exam_other: {
      kind: 'text',
      section: 'masters',
      selectors: ['#other_exam4', '[name="other_exam4"]', '#mas_exam_other', '[name="mas_exam_other"]'],
      labelPatterns: []
    },
    mas_subject: {
      kind: 'select',
      section: 'masters',
      selectors: ['#mas_subject', '[name="mas_subject"]', '#subject4', '[name="subject4"]'],
      labelPatterns: [/subject\s*\/\s*degree/i, /^subject$/i]
    },
    mas_subject_other: {
      kind: 'text',
      section: 'masters',
      selectors: ['#mas_subject_other', '[name="mas_subject_other"]', '#other_subject4', '[name="other_subject4"]'],
      labelPatterns: []
    },
    mas_institute: {
      kind: 'select',
      section: 'masters',
      selectors: ['#mas_institute', '[name="mas_institute"]', '#institute4', '[name="institute4"]', '#mas_university', '[name="mas_university"]'],
      labelPatterns: [/university|inst/i]
    },
    mas_institute_other: {
      kind: 'text',
      section: 'masters',
      selectors: ['#mas_institute_other', '[name="mas_institute_other"]', '#other_institute4', '[name="other_institute4"]'],
      labelPatterns: []
    },
    mas_result_type: {
      kind: 'select',
      section: 'masters',
      selectors: ['#mas_result_type', '[name="mas_result_type"]', '#result4', '[name="result4"]', '#mas_result', '[name="mas_result"]'],
      labelPatterns: [/^result$/i, /result\s*type/i]
    },
    mas_result: {
      kind: 'text',
      section: 'masters',
      selectors: ['#mas_result', '[name="mas_result"]', '#result_gpa4', '[name="result_gpa4"]', '#mas_gpa', '[name="mas_gpa"]'],
      labelPatterns: [/gpa|cgpa|point/i]
    },
    mas_year: {
      kind: 'select',
      section: 'masters',
      selectors: ['#mas_year', '[name="mas_year"]', '#year4', '[name="year4"]'],
      labelPatterns: [/passing\s*year/i]
    },
    mas_duration: {
      kind: 'select',
      section: 'masters',
      selectors: ['#mas_duration', '[name="mas_duration"]', '#duration4', '[name="duration4"]', '#course_duration4', '[name="course_duration4"]'],
      labelPatterns: [/course\s*duration/i]
    },
    exam_centre: {
      kind: 'select',
      section: 'basic',
      selectors: ['#exam_centre', '[name="exam_centre"]'],
      labelPatterns: [/exam\s*cent(?:re|er)/i]
    }
  };

  function isOtherChoice(val) {
    const n = normalizeText(val);
    return n === 'other' || n === 'others';
  }

  async function fillYesNoWithDetails(toggleDescriptor, detailDescriptor, hasFlag, detailVal, stats) {
    const hasToggle = findFieldElement(toggleDescriptor);
    if (hasToggle) {
      const normalizedFlag = normalizeText(hasFlag) === 'yes' || (!hasFlag && detailVal) ? 'Yes' : 'No';
      fillSelectOrRadio(toggleDescriptor, normalizedFlag, stats);
      if (normalizedFlag === 'Yes' && detailVal) {
        const detailEl = await waitForVisibleAndEnabled(() => findFieldElement(detailDescriptor));
        fillTextField(detailEl, detailVal, stats);
      }
      return;
    }

    // Legacy portal without Yes/No select: direct text field
    if (detailVal && (normalizeText(hasFlag) === 'yes' || !hasFlag)) {
      const directEl = findFieldElement(detailDescriptor);
      if (directEl) {
        fillTextField(directEl, detailVal, stats);
      }
    }
  }

  async function fillEduBlock(prefix, data, stats) {
    const examDesc = FIELD_MAP[`${prefix}_exam`];
    const boardDesc = FIELD_MAP[`${prefix}_board`];
    const boardOtherDesc = FIELD_MAP[`${prefix}_board_other`];
    const rollDesc = FIELD_MAP[`${prefix}_roll`];
    const regDesc = FIELD_MAP[`${prefix}_reg`];
    const resTypeDesc = FIELD_MAP[`${prefix}_result_type`];
    const resValDesc = FIELD_MAP[`${prefix}_result`];
    const groupDesc = FIELD_MAP[`${prefix}_group`];
    const groupOtherDesc = FIELD_MAP[`${prefix}_group_other`];
    const yearDesc = FIELD_MAP[`${prefix}_year`];

    // 1. Examination FIRST because selecting Exam triggers population of Group/Subject options
    if (data[`${prefix}_exam`]) {
      const initialExamEl = findFieldElement(examDesc);
      const examEl =
        initialExamEl && getValidOptionCount(initialExamEl) > 0
          ? initialExamEl
          : await waitForSelectOptions(() => findFieldElement(examDesc), data[`${prefix}_exam`]);
      selectOptionSmart(examEl, data[`${prefix}_exam`], stats);
    }

    // 2. Board (+ Other board if applicable)
    if (data[`${prefix}_board`]) {
      const boardEl = findFieldElement(boardDesc);
      const ok = selectOptionSmart(boardEl, data[`${prefix}_board`], stats);
      if (ok && isOtherChoice(data[`${prefix}_board`]) && data[`${prefix}_board_other`]) {
        const otherEl = await waitForVisibleAndEnabled(() => findFieldElement(boardOtherDesc));
        fillTextField(otherEl, data[`${prefix}_board_other`], stats);
      }
    }

    // 3. Roll No & Optional Reg No
    if (data[`${prefix}_roll`]) {
      fillTextField(findFieldElement(rollDesc), data[`${prefix}_roll`], stats);
    }
    if (data[`${prefix}_reg`]) {
      fillTextField(findFieldElement(regDesc), data[`${prefix}_reg`], stats);
    }

    // 4. Result Type -> Wait for GPA input if GPA/CGPA
    if (data[`${prefix}_result_type`]) {
      const resTypeEl = findFieldElement(resTypeDesc);
      const ok = selectOptionSmart(resTypeEl, data[`${prefix}_result_type`], stats);
      if (ok && /gpa/i.test(data[`${prefix}_result_type`]) && data[`${prefix}_result`]) {
        const gpaEl = await waitForVisibleAndEnabled(() => findFieldElement(resValDesc));
        fillTextField(gpaEl, data[`${prefix}_result`], stats);
      }
    }

    // 5. Group/Subject (wait for Exam onchange to populate options)
    if (data[`${prefix}_group`]) {
      const grpEl = await waitForSelectOptions(() => findFieldElement(groupDesc), data[`${prefix}_group`]);
      const ok = selectOptionSmart(grpEl, data[`${prefix}_group`], stats);
      if (ok && isOtherChoice(data[`${prefix}_group`]) && data[`${prefix}_group_other`]) {
        const otherGrpEl = await waitForVisibleAndEnabled(() => findFieldElement(groupOtherDesc));
        fillTextField(otherGrpEl, data[`${prefix}_group_other`], stats);
      }
    }

    // 6. Passing Year
    if (data[`${prefix}_year`]) {
      selectOptionSmart(findFieldElement(yearDesc), data[`${prefix}_year`], stats);
    }
  }

  async function ensureApplicableCheckboxEnabled(
    checkbox,
    scope,
    targetFinderFn,
    unlockSelector,
    stats,
    markCheckboxFilled = false
  ) {
    if (!checkbox) return;
    if (!checkbox.checked) {
      toggleCheckbox(checkbox, true);
      if (!checkbox.checked && checkbox.id) {
        const lbl = findLabelForId(checkbox.id);
        if (lbl) lbl.click();
      }
      if (!checkbox.checked && !checkbox.disabled) {
        checkbox.checked = true;
        dispatchFieldEvents(checkbox, false);
      }
    }

    if (markCheckboxFilled && checkbox.checked) {
      markFilled(checkbox, stats);
      stats.filledCount++;
    }

    const enabledTarget = await waitForVisibleAndEnabled(targetFinderFn, 1500);
    if (checkbox.checked && (!enabledTarget || enabledTarget.disabled)) {
      const root = scope && scope !== document ? scope : document;
      for (const ctrl of root.querySelectorAll(unlockSelector)) {
        if (ctrl === checkbox) continue;
        if (ctrl.classList && ctrl.classList.contains('job_end_date')) {
          const block = typeof ctrl.closest === 'function' ? ctrl.closest('.jobExpTemplate') : null;
          const cw = block && block.querySelector('.currently_working');
          if (cw && cw.checked) continue;
        }
        ctrl.disabled = false;
        ctrl.removeAttribute('disabled');
      }
    }
  }

  async function fillHigherEduBlock(prefix, applicableFlag, data, stats) {
    const checkDesc = FIELD_MAP[`${prefix}_applicable`];
    const examDesc = FIELD_MAP[`${prefix}_exam`];
    const examOtherDesc = FIELD_MAP[`${prefix}_exam_other`];
    const subjDesc = FIELD_MAP[`${prefix}_subject`];
    const subjOtherDesc = FIELD_MAP[`${prefix}_subject_other`];
    const instDesc = FIELD_MAP[`${prefix}_institute`];
    const instOtherDesc = FIELD_MAP[`${prefix}_institute_other`];
    const resTypeDesc = FIELD_MAP[`${prefix}_result_type`];
    const resValDesc = FIELD_MAP[`${prefix}_result`];
    const yearDesc = FIELD_MAP[`${prefix}_year`];
    const durDesc = FIELD_MAP[`${prefix}_duration`];

    const checkbox = findFieldElement(checkDesc);
    const hasSavedExamData = Boolean(
      data[`${prefix}_exam`] || data[`${prefix}_subject`] || data[`${prefix}_institute`]
    );
    if (!applicableFlag && (checkbox || !hasSavedExamData)) {
      return;
    }

    if (checkbox) {
      const sectionKey = prefix === 'gra' ? 'graduation' : 'masters';
      const eduScope = findSectionContainer(sectionKey);
      const bpscIdx = prefix === 'gra' ? '3' : '4';
      const unlockSel = eduScope && eduScope !== document
        ? 'input, select, textarea'
        : `#${prefix}_exam, #${prefix}_subject, #${prefix}_subject_other, #${prefix}_institute, #${prefix}_institute_other, #${prefix}_result_type, #${prefix}_result, #${prefix}_year, #${prefix}_duration, #exam${bpscIdx}, #other_exam${bpscIdx}, #subject${bpscIdx}, #other_subject${bpscIdx}, #institute${bpscIdx}, #other_institute${bpscIdx}, #result${bpscIdx}, #result_gpa${bpscIdx}, #year${bpscIdx}, #duration${bpscIdx}`;
      await ensureApplicableCheckboxEnabled(
        checkbox,
        eduScope,
        () => findFieldElement(examDesc),
        unlockSel,
        stats,
        false
      );
    }

    // 1. Examination FIRST because it populates Subject/Degree options
    if (data[`${prefix}_exam`]) {
      const initialExamEl = findFieldElement(examDesc);
      const examEl =
        initialExamEl && getValidOptionCount(initialExamEl) > 0
          ? initialExamEl
          : await waitForSelectOptions(() => findFieldElement(examDesc), data[`${prefix}_exam`]);
      const ok = selectOptionSmart(examEl, data[`${prefix}_exam`], stats);
      if (ok && isOtherChoice(data[`${prefix}_exam`]) && data[`${prefix}_exam_other`] && examOtherDesc) {
        const otherExamEl = await waitForVisibleAndEnabled(() => findFieldElement(examOtherDesc));
        fillTextField(otherExamEl, data[`${prefix}_exam_other`], stats);
      }
    }

    // 2. Subject / Degree
    if (data[`${prefix}_subject`]) {
      const subjEl = await waitForSelectOptions(() => findFieldElement(subjDesc), data[`${prefix}_subject`]);
      const ok = selectOptionSmart(subjEl, data[`${prefix}_subject`], stats);
      if (ok && isOtherChoice(data[`${prefix}_subject`]) && data[`${prefix}_subject_other`]) {
        const otherSubjEl = await waitForVisibleAndEnabled(() => findFieldElement(subjOtherDesc));
        fillTextField(otherSubjEl, data[`${prefix}_subject_other`], stats);
      }
    }

    // 3. University / Institute
    if (data[`${prefix}_institute`]) {
      const instEl = findFieldElement(instDesc);
      const ok = selectOptionSmart(instEl, data[`${prefix}_institute`], stats);
      if (ok && isOtherChoice(data[`${prefix}_institute`]) && data[`${prefix}_institute_other`]) {
        const otherInstEl = await waitForVisibleAndEnabled(() => findFieldElement(instOtherDesc));
        fillTextField(otherInstEl, data[`${prefix}_institute_other`], stats);
      }
    }

    // 4. Result Type + CGPA
    if (data[`${prefix}_result_type`]) {
      const resTypeEl = findFieldElement(resTypeDesc);
      const ok = selectOptionSmart(resTypeEl, data[`${prefix}_result_type`], stats);
      if (ok && /gpa/i.test(data[`${prefix}_result_type`]) && data[`${prefix}_result`]) {
        const cgpaEl = await waitForVisibleAndEnabled(() => findFieldElement(resValDesc));
        fillTextField(cgpaEl, data[`${prefix}_result`], stats);
      }
    }

    // 5. Passing Year & Course Duration
    if (data[`${prefix}_year`]) {
      selectOptionSmart(findFieldElement(yearDesc), data[`${prefix}_year`], stats);
    }
    if (data[`${prefix}_duration`]) {
      selectOptionSmart(findFieldElement(durDesc), data[`${prefix}_duration`], stats);
    }
  }

  function hasFilledJobItem(job) {
    if (!job || typeof job !== 'object') return false;
    if (job.currently_working === true) return true;
    const keys = [
      'employment_type',
      'designation',
      'organization',
      'office_address',
      'job_start_date',
      'job_end_date',
      'last_salary',
      'job_description'
    ];
    return keys.some((k) => String(job[k] || '').trim() !== '');
  }

  function fillDateControl(el, isoDate, stats) {
    const parsed = parseIsoDateParts(isoDate);
    if (!el || !parsed) return false;
    if ((el.disabled || el.readOnly) && String(el.value || '').trim() !== '') {
      markFilled(el, stats);
      stats.filledCount++;
      return true;
    }
    if (!isElementInteractive(el)) return false;

    const valToSet = el.type === 'date' ? parsed.iso : formatDobForTextInput(parsed.iso, el);
    setNativeValue(el, valToSet);
    dispatchFieldEvents(el, true);
    markFilled(el, stats);
    stats.filledCount++;
    return true;
  }

  function queryFirstInScope(scope, selectors) {
    for (const sel of selectors) {
      const found = scope.querySelector(sel);
      if (found) return found;
    }
    return null;
  }

  async function fillSingleJobBlock(job, getControl, stats) {
    const todayIso = formatLocalDateIso();

    if (job.employment_type) {
      selectOptionSmart(getControl('employment_type', '.employment_type'), job.employment_type, stats);
    }
    fillTextField(getControl('designation', '.designation'), job.designation, stats);
    fillTextField(getControl('organization', '.organization'), job.organization, stats);
    fillTextField(getControl('office_address', '.office_address'), job.office_address, stats);
    fillDateControl(getControl('job_start_date', '.job_start_date'), job.job_start_date, stats);

    const currCb = getControl('currently_working', '.currently_working');
    const endEl = getControl('job_end_date', '.job_end_date');
    if (job.currently_working) {
      if (currCb && !currCb.disabled) {
        toggleCheckbox(currCb, true);
        markFilled(currCb, stats);
        stats.filledCount++;
        await delay(100);
      }
      if (endEl && isElementInteractive(endEl) && !String(endEl.value || '').trim()) {
        fillDateControl(endEl, job.job_end_date || endEl.getAttribute('max') || todayIso, stats);
      }
    } else {
      if (currCb && currCb.checked && !currCb.disabled) {
        toggleCheckbox(currCb, false);
        await delay(80);
      }
      if (job.job_end_date) {
        fillDateControl(endEl, job.job_end_date, stats);
      }
    }

    if (job.last_salary) {
      fillTextField(getControl('last_salary', '.last_salary'), job.last_salary, stats);
    }
    if (job.job_description) {
      fillTextField(getControl('job_description', '.job_description'), job.job_description, stats);
    }
  }

  function findJobExpCheckbox(scope) {
    const expSection = document.getElementById('expSection');
    const directSelectors = ['#if_applicable_exp', '[name="if_applicable_exp"]', '.if_applicable_exp'];

    const direct =
      queryFirstInScope(scope, directSelectors) ||
      (expSection ? queryFirstInScope(expSection, directSelectors) : null) ||
      queryFirstInScope(document, directSelectors);
    if (direct) return direct;

    const scopedRoot = expSection || (scope && scope !== document ? scope : null);
    if (scopedRoot) {
      const candidate = Array.from(scopedRoot.querySelectorAll('input[type="checkbox"]')).find((cb) => {
        const meta = `${cb.id || ''} ${cb.name || ''} ${cb.getAttribute('onclick') || ''}`.toLowerCase();
        if (meta.includes('currently_working') || meta.includes('curr_work')) return false;
        return meta.includes('applicable') || /if\s*applicable/i.test((cb.parentElement && cb.parentElement.textContent) || '');
      });
      if (candidate) return candidate;

      for (const lbl of Array.from(scopedRoot.querySelectorAll('label'))) {
        if (!/if\s*applicable/i.test(lbl.textContent || '')) continue;
        if (lbl.htmlFor) {
          const target = document.getElementById(lbl.htmlFor);
          if (target && target.type === 'checkbox') return target;
        }
        const nested = lbl.querySelector('input[type="checkbox"]');
        if (nested) return nested;
      }
    }

    return null;
  }

  async function fillJobExperiences(data, stats) {
    const expContainer = findSectionContainer('job_experience');
    const expSectionById = document.getElementById('expSection');
    const scope = expContainer && expContainer !== document ? expContainer : expSectionById || document;

    const expCheckbox = findJobExpCheckbox(scope);
    const jobs = (Array.isArray(data.job_experiences) ? data.job_experiences : []).filter(hasFilledJobItem);

    if (!data.exp_applicable || jobs.length === 0) {
      if (expCheckbox && expCheckbox.checked) {
        stats.missingJobProfileData = true;
      }
      return;
    }

    const hasJobSection = Boolean(
      expCheckbox ||
      (expContainer && expContainer !== document) ||
      expSectionById ||
      scope.querySelector('.jobExpTemplate') ||
      scope.querySelector('[name="job[0][employment_type]"]') ||
      document.getElementById('employment_type') ||
      scope.querySelector('[name="employment_type"]')
    );
    if (!hasJobSection) return;

    if (expCheckbox) {
      const unlockSelector =
        scope !== document
          ? 'input, select, textarea, button'
          : '.jobExpTemplate input, .jobExpTemplate select, .jobExpTemplate textarea, .jobExpTemplate button, #addNewJob';
      await ensureApplicableCheckboxEnabled(
        expCheckbox,
        scope,
        () =>
          scope.querySelector('.employment_type') ||
          scope.querySelector('[name="job[0][employment_type]"]') ||
          document.getElementById('employment_type'),
        unlockSelector,
        stats,
        true
      );
    }

    const getBlocks = () => Array.from(scope.querySelectorAll('.jobExpTemplate'));

    if (getBlocks().length > 0) {
      while (getBlocks().length < jobs.length) {
        const addBtn =
          document.getElementById('addNewJob') ||
          scope.querySelector('#addNewJob') ||
          Array.from(scope.querySelectorAll('button, a')).find((b) => {
            const txt = b.textContent || '';
            const onClick = b.getAttribute('onclick') || '';
            return /add\s*more|add\s*new/i.test(txt) || /addNewExp/i.test(onClick);
          });
        if (!addBtn || addBtn.disabled) break;

        const prevCount = getBlocks().length;
        addBtn.click();
        await waitForVisibleAndEnabled(() => {
          const b = getBlocks()[prevCount];
          if (!b) return null;
          return b.querySelector('.employment_type') || b.querySelector('select') || b.querySelector('input');
        }, 1200);

        if (getBlocks().length <= prevCount) break;
      }

      const blocks = getBlocks();
      const count = Math.min(jobs.length, blocks.length);
      for (let i = 0; i < count; i++) {
        const block = blocks[i];
        const rawDataIdx = block.getAttribute ? block.getAttribute('data-index') : null;
        const dataIdx = rawDataIdx !== null && String(rawDataIdx).trim() !== '' ? String(rawDataIdx).trim() : String(i);
        await fillSingleJobBlock(
          jobs[i],
          (prop, cls) =>
            block.querySelector(`[name="job[${dataIdx}][${prop}]"]`) ||
            block.querySelector(`[name="job[${i}][${prop}]"]`) ||
            block.querySelector(cls),
          stats
        );
      }
      return;
    }

    // Legacy single-block fallback when .jobExpTemplate wrapper is absent
    await fillSingleJobBlock(
      jobs[0],
      (prop, cls) => queryFirstInScope(scope, [`#${prop}`, `[name="${prop}"]`, cls]),
      stats
    );
  }

  function findRowQuestionText(row, selectEl) {
    const insideLabel = row ? row.querySelector('label') : null;
    if (insideLabel && insideLabel.textContent) {
      return insideLabel.textContent;
    }
    if (selectEl && selectEl.id) {
      const forLabel = findLabelForId(selectEl.id);
      if (forLabel && forLabel.textContent) {
        return forLabel.textContent;
      }
    }
    return (row && row.textContent) || '';
  }

  async function fillOtherExperiences(data, stats) {
    if (normalizeText(data.other_computer_proficiency) !== 'yes') {
      return;
    }

    const COMPUTER_Q_REGEX = /\bcomputer\b|proficiency\s+in\s+operating\s+(?:a\s+)?computer|ms[\s.-]*office|typing\s+speed|কম্পিউটার/i;
    const otherContainer = findSectionContainer('other_experience');
    const otherSectionById = document.getElementById('otherExpSection');
    const searchRoot =
      otherContainer && otherContainer !== document ? otherContainer : otherSectionById || document;

    const candidateEntries = [];
    const seenSelects = new Set();

    const addCandidate = (selectEl, row) => {
      if (!selectEl || seenSelects.has(selectEl)) return;
      seenSelects.add(selectEl);
      candidateEntries.push({ selectEl, row: row || selectEl.closest('.other_exp, .form-group, .row, tr') || selectEl.parentElement });
    };

    for (const row of Array.from(searchRoot.querySelectorAll('.other_exp'))) {
      addCandidate(row.querySelector('.exp_value') || row.querySelector('select'), row);
    }

    if (candidateEntries.length === 0 && searchRoot !== document) {
      for (const row of Array.from(searchRoot.querySelectorAll('.form-group, .row, tr'))) {
        addCandidate(row.querySelector('select'), row);
      }
      for (const sel of Array.from(searchRoot.querySelectorAll('select'))) {
        addCandidate(sel, null);
      }
    }

    const directSel =
      document.querySelector('[id="other_exp[0][value]"]') ||
      document.querySelector('[name="other_exp[0][value]"]') ||
      document.querySelector('.other_exp select.exp_value');
    if (directSel) {
      addCandidate(directSel, null);
    }

    let filledAny = false;
    for (const { selectEl, row } of candidateEntries) {
      const qText = String(findRowQuestionText(row, selectEl) || '').trim();
      const isExplicitComputer = COMPUTER_Q_REGEX.test(qText);
      const isBlankOtherExp0 =
        qText === '' &&
        (selectEl.name === 'other_exp[0][value]' || selectEl.id === 'other_exp[0][value]');
      if (isExplicitComputer || isBlankOtherExp0) {
        if (selectOptionSmart(selectEl, 'Yes', stats)) {
          filledAny = true;
        }
      }
    }

    // Legacy label-based scan across document when Other Experiences uses custom row markup
    if (!filledAny) {
      for (const lbl of Array.from(document.querySelectorAll('label'))) {
        if (!COMPUTER_Q_REGEX.test(lbl.textContent || '')) continue;
        const sel = findControlNearLabel(lbl, 'select');
        if (sel && !seenSelects.has(sel)) {
          seenSelects.add(sel);
          if (selectOptionSmart(sel, 'Yes', stats)) {
            filledAny = true;
          }
        }
      }
    }

    // Single-Yes #otherExpSection fallback when label explicitly mentions computer or has blank text
    if (!filledAny) {
      const scopedOther = otherSectionById || (otherContainer && otherContainer !== document ? otherContainer : null);
      if (scopedOther) {
        const selectsInSection = Array.from(scopedOther.querySelectorAll('select'));
        if (selectsInSection.length === 1) {
          const singleSel = selectsInSection[0];
          const row = singleSel.closest('.other_exp, .form-group, .row, tr') || singleSel.parentElement;
          const qText = String(findRowQuestionText(row, singleSel) || '').trim();
          if (qText === '' || COMPUTER_Q_REGEX.test(qText)) {
            const nonPlaceholderOpts = Array.from(singleSel.options || []).filter((opt) => {
              const normVal = normalizeText(opt.value || '');
              const normTxt = normalizeText(opt.textContent || '');
              return (normVal !== '' || normTxt !== '') && normTxt !== 'select' && normTxt !== 'choose';
            });
            if (
              nonPlaceholderOpts.length === 1 &&
              normalizeText(nonPlaceholderOpts[0].textContent || nonPlaceholderOpts[0].value) === 'yes'
            ) {
              selectOptionSmart(singleSel, 'Yes', stats);
            }
          }
        }
      }
    }
  }

  function highlightMissingRequiredFields(stats) {
    const requiredControls = Array.from(document.querySelectorAll('input[required], select[required], textarea[required]'));
    for (const el of requiredControls) {
      if (!isElementInteractive(el)) continue;
      if (isCaptchaField(el)) continue;
      const idOrName = ((el.id || '') + ' ' + (el.name || '')).toLowerCase();
      // Never flag final declaration checkboxes ('agree' / BPSC 'info_yes') or buttons
      if (el.type === 'checkbox' && (idOrName.includes('agree') || idOrName.includes('info_yes'))) continue;
      if (['submit', 'button', 'reset', 'hidden'].includes((el.type || '').toLowerCase())) continue;

      let isEmpty = false;
      if (el.tagName === 'SELECT') {
        const opts = Array.from(el.options || []);
        const selectedOpt =
          el.selectedIndex >= 0 && opts[el.selectedIndex]
            ? opts[el.selectedIndex]
            : opts.find((o) => o.selected) || null;
        isEmpty = !selectedOpt || isPlaceholderOption(selectedOpt);
      } else {
        const val = el.type === 'checkbox' ? (el.checked ? '1' : '') : String(el.value || '').trim();
        isEmpty = !val;
      }
      if (isEmpty) {
        markWarning(el);
        stats.mismatchedElements.add(el);
      }
    }
  }

  async function fillBasicInfo(data, stats) {
    fillTextField(findFieldElement(FIELD_MAP.name), data.name, stats);
    fillTextField(findFieldElement(FIELD_MAP.name_bn), data.name_bn, stats);
    fillTextField(findFieldElement(FIELD_MAP.father), data.father, stats);
    fillTextField(findFieldElement(FIELD_MAP.father_bn), data.father_bn, stats);
    fillTextField(findFieldElement(FIELD_MAP.mother), data.mother, stats);
    fillTextField(findFieldElement(FIELD_MAP.mother_bn), data.mother_bn, stats);
    fillTextField(findFieldElement(FIELD_MAP.bn_address), data.bn_address, stats);

    fillDob(data.dob, stats);

    fillSelectOrRadio(FIELD_MAP.nationality, data.nationality || 'Bangladeshi', stats);
    fillSelectOrRadio(FIELD_MAP.religion, data.religion, stats);
    fillSelectOrRadio(FIELD_MAP.gender, data.gender, stats);
    fillSelectOrRadio(FIELD_MAP.ff_status, data.ff_status, stats);
    fillSelectOrRadio(FIELD_MAP.ethnic_minority, data.ethnic_minority, stats);
    fillSelectOrRadio(FIELD_MAP.physically_handicapped, data.physically_handicapped, stats);

    await fillYesNoWithDetails(FIELD_MAP.nid_has, FIELD_MAP.nid_no, data.nid_has, data.nid_no, stats);
    await fillYesNoWithDetails(FIELD_MAP.breg_has, FIELD_MAP.breg_no, data.breg_has, data.breg_no, stats);
    await fillYesNoWithDetails(FIELD_MAP.passport_has, FIELD_MAP.passport_no, data.passport_has, data.passport_no, stats);

    if (data.marital_status) {
      const maritalOk = fillSelectOrRadio(FIELD_MAP.marital_status, data.marital_status, stats);
      if (maritalOk && normalizeText(data.marital_status) === 'married' && data.spouse_name) {
        const spouseEl = await waitForVisibleAndEnabled(() => findFieldElement(FIELD_MAP.spouse_name));
        fillTextField(spouseEl, data.spouse_name, stats);
      }
    }

    fillTextField(findFieldElement(FIELD_MAP.mobile), data.mobile, stats);
    fillTextField(findFieldElement(FIELD_MAP.confirm_mobile), data.confirm_mobile || data.mobile, stats);
    fillTextField(findFieldElement(FIELD_MAP.email), data.email, stats);

    if (data.quota) {
      const quotaOk = fillSelectOrRadio(FIELD_MAP.quota, data.quota, stats);
      if (quotaOk && normalizeText(data.quota) !== 'not applicable' && data.quota_details) {
        const quotaDetEl = await waitForVisibleAndEnabled(() => findFieldElement(FIELD_MAP.quota_details), 1200);
        if (quotaDetEl && isElementInteractive(quotaDetEl)) {
          fillTextField(quotaDetEl, data.quota_details, stats);
        }
      }
    }

    if (data.dep_status) {
      fillSelectOrRadio(FIELD_MAP.dep_status, data.dep_status, stats);
    }

    if (data.exam_centre) {
      selectOptionSmart(findFieldElement(FIELD_MAP.exam_centre), data.exam_centre, stats);
    }
  }

  async function fillDistrictAndUpazila(distDesc, upazilaDesc, upazilaOtherDesc, districtVal, upazilaVal, upazilaOtherVal, stats) {
    if (!districtVal) return;
    const distOk = selectOptionSmart(findFieldElement(distDesc), districtVal, stats);
    if (distOk && upazilaVal) {
      const upazilaEl = await waitForSelectOptions(() => findFieldElement(upazilaDesc), upazilaVal);
      const upaOk = selectOptionSmart(upazilaEl, upazilaVal, stats);
      if (upaOk && isOtherChoice(upazilaVal) && upazilaOtherVal && upazilaOtherDesc) {
        const otherEl = await waitForVisibleAndEnabled(() => findFieldElement(upazilaOtherDesc));
        fillTextField(otherEl, upazilaOtherVal, stats);
      }
    }
  }

  async function fillAddressInfo(data, stats) {
    fillTextField(findFieldElement(FIELD_MAP.present_careof), data.present_careof, stats);
    fillTextField(findFieldElement(FIELD_MAP.present_village), data.present_village, stats);
    await fillDistrictAndUpazila(
      FIELD_MAP.present_district,
      FIELD_MAP.present_upazila,
      FIELD_MAP.present_upazila_other,
      data.present_district,
      data.present_upazila,
      data.present_upazila_other,
      stats
    );
    fillTextField(findFieldElement(FIELD_MAP.present_post), data.present_post, stats);
    fillTextField(findFieldElement(FIELD_MAP.present_postcode), data.present_postcode, stats);

    const sameCheckbox = findFieldElement(FIELD_MAP.same_as_present);
    if (data.same_as_present) {
      if (sameCheckbox) {
        toggleCheckbox(sameCheckbox, true);
        markFilled(sameCheckbox, stats);
        stats.filledCount++;
        await delay(250);
      }

      const permCareEl = findFieldElement(FIELD_MAP.permanent_careof);
      if (permCareEl && isElementInteractive(permCareEl) && !String(permCareEl.value || '').trim()) {
        fillTextField(permCareEl, data.present_careof, stats);
        fillTextField(findFieldElement(FIELD_MAP.permanent_village), data.present_village, stats);
        await fillDistrictAndUpazila(
          FIELD_MAP.permanent_district,
          FIELD_MAP.permanent_upazila,
          FIELD_MAP.permanent_upazila_other,
          data.present_district,
          data.present_upazila,
          data.present_upazila_other,
          stats
        );
        fillTextField(findFieldElement(FIELD_MAP.permanent_post), data.present_post, stats);
        fillTextField(findFieldElement(FIELD_MAP.permanent_postcode), data.present_postcode, stats);
      } else if (data.present_upazila) {
        const permUpazilaEl = findFieldElement(FIELD_MAP.permanent_upazila);
        if (permUpazilaEl && isElementInteractive(permUpazilaEl) && !String(permUpazilaEl.value || '').trim()) {
          const loadedUpazila = await waitForSelectOptions(
            () => findFieldElement(FIELD_MAP.permanent_upazila),
            data.present_upazila
          );
          if (loadedUpazila && isElementInteractive(loadedUpazila)) {
            const upaOk = selectOptionSmart(loadedUpazila, data.present_upazila, stats);
            if (upaOk && isOtherChoice(data.present_upazila) && data.present_upazila_other) {
              const otherPermEl = await waitForVisibleAndEnabled(() => findFieldElement(FIELD_MAP.permanent_upazila_other));
              fillTextField(otherPermEl, data.present_upazila_other, stats);
            }
          }
        }
      }
      return;
    }

    if (sameCheckbox && sameCheckbox.checked) {
      toggleCheckbox(sameCheckbox, false);
      await delay(150);
    }
    fillTextField(findFieldElement(FIELD_MAP.permanent_careof), data.permanent_careof, stats);
    fillTextField(findFieldElement(FIELD_MAP.permanent_village), data.permanent_village, stats);
    await fillDistrictAndUpazila(
      FIELD_MAP.permanent_district,
      FIELD_MAP.permanent_upazila,
      FIELD_MAP.permanent_upazila_other,
      data.permanent_district,
      data.permanent_upazila,
      data.permanent_upazila_other,
      stats
    );
    fillTextField(findFieldElement(FIELD_MAP.permanent_post), data.permanent_post, stats);
    fillTextField(findFieldElement(FIELD_MAP.permanent_postcode), data.permanent_postcode, stats);
  }

  function presentAutofillSummary(stats) {
    const warningCount = stats.mismatchedElements.size;
    const missingJobData = Boolean(stats.missingJobProfileData);

    if (stats.filledCount === 0) {
      showToast(
        'No Teletalk form fields found',
        'Open the application form page and try again.',
        'warn',
        8000
      );
    } else if (missingJobData) {
      showToast(
        `Filled ${stats.filledCount} field(s)`,
        '"If Applicable" is checked under Job Experiences, but this profile has no saved jobs. Add them in Options.',
        'warn',
        10500
      );
    } else if (warningCount > 0) {
      showToast(
        `Filled ${stats.filledCount} field(s)`,
        `${warningCount} field(s) marked in yellow need review before submitting.`,
        'warn',
        10000
      );
    } else {
      showToast(
        `Filled ${stats.filledCount} field(s)`,
        'Review all entries and type the Verification Code before submitting.',
        'success',
        9000
      );
    }

    return { warningCount, missingJobData };
  }

  async function autofillForm(profileData, profileName = '', profileType = 'standard') {
    if (typeof window !== 'undefined' && window.__TJF_AUTOFILL_RUNNING__) {
      return {
        ok: false,
        busy: true,
        error: 'Autofill is already running on this page.'
      };
    }
    if (typeof window !== 'undefined') {
      window.__TJF_AUTOFILL_RUNNING__ = true;
    }
    sectionContainerCache.clear();
    containerDomCache.clear();

    try {
      const data = profileData || {};
      const isBpscProfile = String(profileType || '').trim().toLowerCase() === 'bpsc';
      const stats = {
        filledCount: 0,
        mismatchedElements: new Set(),
        missingJobProfileData: false
      };

      clearPreviousHighlights();
      const label = profileName ? ` (${profileName})` : '';

      showToast(`Filling basic info${label}...`, 'Step 1 of 4: Personal details, DOB, IDs, contact');
      await fillBasicInfo(data, stats);

      showToast(`Filling addresses${label}...`, 'Step 2 of 4: Waiting for District and Upazila options');
      await fillAddressInfo(data, stats);

      showToast(`Filling education${label}...`, 'Step 3 of 4: SSC, HSC, Graduation, Masters');
      await fillEduBlock('ssc', data, stats);
      await fillEduBlock('hsc', data, stats);
      await fillHigherEduBlock('gra', isBpscProfile || Boolean(data.gra_applicable), data, stats);
      await fillHigherEduBlock('mas', Boolean(data.mas_applicable), data, stats);

      if (!isBpscProfile) {
        showToast(`Filling experience${label}...`, 'Step 4 of 4: Job history and other qualifications');
        await fillJobExperiences(data, stats);
        await fillOtherExperiences(data, stats);
      } else {
        showToast(`Finalizing BPSC fields${label}...`, 'Step 4 of 4: Reviewing Bangla fields and Exam Centre');
      }

      highlightMissingRequiredFields(stats);
      const { warningCount, missingJobData } = presentAutofillSummary(stats);

      return {
        ok: true,
        filledCount: stats.filledCount,
        warningCount,
        missingJobProfileData: missingJobData
      };
    } finally {
      if (typeof window !== 'undefined') {
        window.__TJF_AUTOFILL_RUNNING__ = false;
      }
      sectionContainerCache.clear();
    containerDomCache.clear();
    }
  }

  if (
    typeof chrome !== 'undefined' &&
    chrome.runtime &&
    chrome.runtime.onMessage &&
    !(typeof window !== 'undefined' && window.__TELETALK_JOBS_FILLER_LISTENER_BOUND__)
  ) {
    if (typeof window !== 'undefined') {
      window.__TELETALK_JOBS_FILLER_LISTENER_BOUND__ = true;
    }
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (sender && sender.id && chrome.runtime && chrome.runtime.id && sender.id !== chrome.runtime.id) {
        return false;
      }
      if (!message || message.action !== 'TJF_AUTOFILL') {
        return false;
      }
      const runAutofill =
        (typeof window !== 'undefined' && window.__TJF_ENGINE__ && window.__TJF_ENGINE__.autofillForm) ||
        autofillForm;
      runAutofill(message.profile, message.profileName, message.profileType)
        .then((res) => sendResponse(res))
        .catch((err) => {
          showToast('Autofill error', err.message || 'Please check the page and try again.', 'warn', 8000);
          sendResponse({ ok: false, error: err.message || 'Autofill error' });
        });
      return true;
    });
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      version: '1.3.1',
      autofillForm,
      findMatchingOption,
      selectOptionSmart,
      findFieldElement,
      formatDobForTextInput,
      FIELD_MAP,
      normalizeText,
      compactText
    };
  } else if (typeof window !== 'undefined') {
    window.__TJF_ENGINE__ = {
      version: '1.3.1',
      autofillForm,
      findMatchingOption,
      selectOptionSmart,
      findFieldElement
    };
  }
})();
