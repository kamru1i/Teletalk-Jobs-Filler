(function () {
  'use strict';

  const TD = window.TeletalkData;
  const Storage = window.TJFStorage;

  const UPPERCASE_KEYS = new Set([
    'name', 'father', 'mother', 'spouse_name', 'passport_no',
    'present_careof', 'present_village', 'present_post',
    'permanent_careof', 'permanent_village', 'permanent_post'
  ]);

  const isOtherOption = (v) => v === 'Other' || v === 'Others';

  const CONDITIONAL_SELECTS = [
    { selectId: 'marital_status', wrapId: 'wrap_spouse_name', check: (v) => v === 'Married' },
    { selectId: 'nid_has', wrapId: 'wrap_nid_no', check: (v) => v === 'Yes' },
    { selectId: 'breg_has', wrapId: 'wrap_breg_no', check: (v) => v === 'Yes' },
    { selectId: 'passport_has', wrapId: 'wrap_passport_no', check: (v) => v === 'Yes' },
    { selectId: 'quota', wrapId: 'wrap_quota_details', check: (v) => Boolean(v && v !== 'Not Applicable') },
    { selectId: 'present_upazila', wrapId: 'wrap_present_upazila_other', check: isOtherOption, bpscOnly: true },
    { selectId: 'permanent_upazila', wrapId: 'wrap_permanent_upazila_other', check: isOtherOption, bpscOnly: true },
    { selectId: 'ssc_board', wrapId: 'wrap_ssc_board_other', check: isOtherOption, standardOnly: true },
    { selectId: 'ssc_group', wrapId: 'wrap_ssc_group_other', check: isOtherOption, standardOnly: true },
    { selectId: 'hsc_board', wrapId: 'wrap_hsc_board_other', check: isOtherOption, standardOnly: true },
    { selectId: 'hsc_group', wrapId: 'wrap_hsc_group_other', check: isOtherOption, standardOnly: true },
    { selectId: 'gra_exam', wrapId: 'wrap_gra_exam_other', check: isOtherOption, bpscOnly: true },
    { selectId: 'gra_subject', wrapId: 'wrap_gra_subject_other', check: isOtherOption },
    { selectId: 'gra_institute', wrapId: 'wrap_gra_institute_other', check: isOtherOption },
    { selectId: 'mas_exam', wrapId: 'wrap_mas_exam_other', check: isOtherOption, bpscOnly: true },
    { selectId: 'mas_subject', wrapId: 'wrap_mas_subject_other', check: isOtherOption },
    { selectId: 'mas_institute', wrapId: 'wrap_mas_institute_other', check: isOtherOption },
    { selectId: 'ssc_result_type', wrapId: 'wrap_ssc_result', check: isGpaResultType },
    { selectId: 'hsc_result_type', wrapId: 'wrap_hsc_result', check: isGpaResultType },
    { selectId: 'gra_result_type', wrapId: 'wrap_gra_result', check: isGpaResultType },
    { selectId: 'mas_result_type', wrapId: 'wrap_mas_result', check: isGpaResultType }
  ];

  const PERMANENT_FIELD_IDS = [
    'permanent_careof',
    'permanent_village',
    'permanent_district',
    'permanent_upazila',
    'permanent_upazila_other',
    'permanent_post',
    'permanent_postcode'
  ];

  const GRA_FIELD_IDS = [
    'gra_exam', 'gra_exam_other', 'gra_subject', 'gra_subject_other', 'gra_institute',
    'gra_institute_other', 'gra_result_type', 'gra_result', 'gra_year', 'gra_duration'
  ];

  const MAS_FIELD_IDS = [
    'mas_exam', 'mas_exam_other', 'mas_subject', 'mas_subject_other', 'mas_institute',
    'mas_institute_other', 'mas_result_type', 'mas_result', 'mas_year', 'mas_duration'
  ];

  const els = {
    profileForm: document.getElementById('profileForm'),
    formSheetLegend: document.getElementById('formSheetLegend'),
    profileSelect: document.getElementById('profileSelect'),
    profileTypeBadge: document.getElementById('profileTypeBadge'),
    profileStats: document.getElementById('profileStats'),
    unsavedBadge: document.getElementById('unsavedBadge'),
    toast: document.getElementById('toast'),
    btnSaveProfile: document.getElementById('btnSaveProfile'),
    btnBottomSave: document.getElementById('btnBottomSave'),
    btnNewProfile: document.getElementById('btnNewProfile'),
    btnRenameProfile: document.getElementById('btnRenameProfile'),
    btnDuplicateProfile: document.getElementById('btnDuplicateProfile'),
    btnDeleteProfile: document.getElementById('btnDeleteProfile'),
    btnExport: document.getElementById('btnExport'),
    btnImport: document.getElementById('btnImport'),
    fileImport: document.getElementById('fileImport'),
    importBanner: document.getElementById('importBanner'),
    btnBannerChooseFile: document.getElementById('btnBannerChooseFile'),
    btnBannerDismiss: document.getElementById('btnBannerDismiss'),
    modalBackdrop: document.getElementById('modalBackdrop'),
    modalTitle: document.getElementById('modalTitle'),
    modalDesc: document.getElementById('modalDesc'),
    modalTypePicker: document.getElementById('modalTypePicker'),
    modalInput: document.getElementById('modalInput'),
    btnModalCancel: document.getElementById('btnModalCancel'),
    btnModalSecondary: document.getElementById('btnModalSecondary'),
    btnModalConfirm: document.getElementById('btnModalConfirm'),
    rowName: document.getElementById('rowName'),
    rowNameBn: document.getElementById('rowNameBn'),
    rowFather: document.getElementById('rowFather'),
    rowFatherBn: document.getElementById('rowFatherBn'),
    rowMother: document.getElementById('rowMother'),
    rowMotherBn: document.getElementById('rowMotherBn'),
    rowMarital: document.getElementById('rowMarital'),
    rowMobile: document.getElementById('rowMobile'),
    rowConfirmMobile: document.getElementById('rowConfirmMobile'),
    bpscMobileRows: document.getElementById('bpscMobileRows'),
    bpscBanglaRows: document.getElementById('bpscBanglaRows'),
    rowBnAddress: document.getElementById('rowBnAddress'),
    dob: document.getElementById('dob'),
    dobPreview: document.getElementById('dobPreview'),
    mobile: document.getElementById('mobile'),
    confirm_mobile: document.getElementById('confirm_mobile'),
    mobileHint: document.getElementById('mobileHint'),
    same_as_present: document.getElementById('same_as_present'),
    permanentAddressBody: document.getElementById('permanentAddressBody'),
    gra_applicable: document.getElementById('gra_applicable'),
    graFieldsWrap: document.getElementById('graFieldsWrap'),
    mas_applicable: document.getElementById('mas_applicable'),
    masFieldsWrap: document.getElementById('masFieldsWrap'),
    exp_applicable: document.getElementById('exp_applicable'),
    expFieldsWrap: document.getElementById('expFieldsWrap'),
    jobExpList: document.getElementById('jobExpList'),
    btnAddJobExp: document.getElementById('btnAddJobExp'),
    tabButtons: Array.from(document.querySelectorAll('.tab-btn')),
    sectionPanels: Array.from(document.querySelectorAll('.section-panel'))
  };

  let currentState = null;
  let activeProfileType = Storage.PROFILE_TYPES.STANDARD;
  let currentTabKey = 'all';
  let isDirty = false;
  let toastTimer = null;
  let autoSaveTimer = null;
  let activeSaveEpoch = 0;
  let modalResolve = null;
  let modalAutoNameTracker = '';
  let lastFocusedBeforeModal = null;
  let lastAutoMobile = '';
  let isApplyingLocalWrite = false;

  function cancelPendingAutoSave() {
    activeSaveEpoch++;
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
      autoSaveTimer = null;
    }
  }

  function isGpaResultType(val) {
    return typeof val === 'string' && /gpa/i.test(val);
  }

  function showToast(message, type = 'success') {
    if (toastTimer) clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.className = `toast ${type}`;
    toastTimer = setTimeout(() => {
      els.toast.className = 'toast hidden';
    }, 3600);
  }

  function setDirty(flag) {
    isDirty = Boolean(flag);
    els.unsavedBadge.classList.toggle('hidden', !isDirty);
  }

  function populateSelectElement(sel, items, selectedValue = '', placeholder = 'Select') {
    if (!sel) return;
    const frag = document.createDocumentFragment();

    if (placeholder !== null) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = placeholder;
      frag.appendChild(opt);
    }

    const list = Array.isArray(items) ? items : [];
    for (const item of list) {
      const opt = document.createElement('option');
      if (item && typeof item === 'object') {
        opt.value = String(item.value ?? '');
        opt.textContent = String(item.label ?? item.value ?? '');
      } else {
        opt.value = item;
        opt.textContent = item;
      }
      frag.appendChild(opt);
    }

    sel.replaceChildren(frag);

    if (selectedValue) {
      const exists = Array.from(sel.options).some((o) => o.value === selectedValue);
      if (!exists) {
        const customOpt = document.createElement('option');
        customOpt.value = selectedValue;
        customOpt.textContent = selectedValue;
        customOpt.dataset.tjfCustom = '1';
        sel.appendChild(customOpt);
      }
      sel.value = selectedValue;
    } else {
      sel.value = '';
    }
  }

  function populateSelect(selectId, items, selectedValue = '', placeholder = 'Select') {
    populateSelectElement(document.getElementById(selectId), items, selectedValue, placeholder);
  }

  function applyProfileTypeDropdowns(profileType) {
    const isBpsc = Storage.normalizeProfileType(profileType) === Storage.PROFILE_TYPES.BPSC;

    populateSelect('marital_status', isBpsc ? TD.BPSC_MARITAL_STATUSES : TD.MARITAL_STATUSES);
    populateSelect('ssc_exam', isBpsc ? TD.BPSC_SSC_EXAMS : TD.SSC_EXAMS);
    populateSelect('ssc_board', isBpsc ? TD.BPSC_BOARDS : TD.SSC_BOARDS);
    populateSelect('ssc_result_type', isBpsc ? TD.BPSC_SSC_RESULT_TYPES : TD.SSC_RESULT_TYPES);
    populateSelect('ssc_group', isBpsc ? TD.BPSC_SSC_GROUPS : TD.SSC_GROUPS);

    populateSelect('hsc_exam', isBpsc ? TD.BPSC_HSC_EXAMS : TD.HSC_EXAMS);
    populateSelect('hsc_board', isBpsc ? TD.BPSC_BOARDS : TD.HSC_BOARDS);
    populateSelect('hsc_result_type', isBpsc ? TD.BPSC_HSC_RESULT_TYPES : TD.HSC_RESULT_TYPES);
    populateSelect('hsc_group', TD.HSC_GROUPS);

    populateSelect('gra_exam', isBpsc ? TD.BPSC_GRA_EXAMS : TD.GRA_EXAMS);
    populateSelect('gra_subject', isBpsc ? TD.BPSC_GRA_SUBJECTS : TD.GRA_SUBJECTS);
    populateSelect('gra_institute', isBpsc ? TD.BPSC_UNIVERSITIES : TD.UNIVERSITIES);
    populateSelect('gra_result_type', isBpsc ? TD.BPSC_GRA_RESULT_TYPES : TD.GRA_RESULT_TYPES);
    populateSelect('gra_duration', isBpsc ? TD.BPSC_GRA_DURATIONS : TD.GRA_DURATIONS);

    populateSelect('mas_exam', isBpsc ? TD.BPSC_MAS_EXAMS : TD.MAS_EXAMS);
    populateSelect('mas_subject', isBpsc ? TD.BPSC_MAS_SUBJECTS : TD.MAS_SUBJECTS);
    populateSelect('mas_institute', isBpsc ? TD.BPSC_UNIVERSITIES : TD.UNIVERSITIES);
    populateSelect('mas_result_type', isBpsc ? TD.BPSC_MAS_RESULT_TYPES : TD.MAS_RESULT_TYPES);
    populateSelect('mas_duration', isBpsc ? TD.BPSC_MAS_DURATIONS : TD.MAS_DURATIONS);
  }

  function applyProfileTypeLayout(profileType) {
    const type = Storage.normalizeProfileType(profileType);
    const isBpsc = type === Storage.PROFILE_TYPES.BPSC;
    activeProfileType = type;

    document.body.classList.toggle('mode-bpsc', isBpsc);
    if (els.profileForm) {
      els.profileForm.dataset.profileType = type;
    }
    if (els.formSheetLegend) {
      els.formSheetLegend.textContent = isBpsc
        ? 'Application Form for Non-Cadre Examination [BPSC Form - 5A]'
        : 'Application Form';
    }
    if (els.profileTypeBadge) {
      els.profileTypeBadge.textContent = Storage.getProfileTypeLabel(type);
      els.profileTypeBadge.className = isBpsc ? 'type-pill type-bpsc' : 'type-pill type-standard';
    }

    const lblNameBn = els.rowNameBn && els.rowNameBn.querySelector('label');
    const lblFatherBn = els.rowFatherBn && els.rowFatherBn.querySelector('label');
    const lblMotherBn = els.rowMotherBn && els.rowMotherBn.querySelector('label');

    if (isBpsc) {
      if (els.bpscBanglaRows && els.rowBnAddress) {
        els.bpscBanglaRows.insertBefore(els.rowNameBn, els.rowBnAddress);
        els.bpscBanglaRows.insertBefore(els.rowMotherBn, els.rowBnAddress);
        els.bpscBanglaRows.insertBefore(els.rowFatherBn, els.rowBnAddress);
      }
      if (els.bpscMobileRows) {
        els.bpscMobileRows.appendChild(els.rowMobile);
        els.bpscMobileRows.appendChild(els.rowConfirmMobile);
      }
      if (lblNameBn) lblNameBn.textContent = 'প্রার্থীর নাম';
      if (lblMotherBn) lblMotherBn.textContent = 'মাতার নাম';
      if (lblFatherBn) lblFatherBn.textContent = 'পিতার নাম';
    } else {
      if (els.rowName && els.rowNameBn) els.rowName.insertAdjacentElement('afterend', els.rowNameBn);
      if (els.rowFather && els.rowFatherBn) els.rowFather.insertAdjacentElement('afterend', els.rowFatherBn);
      if (els.rowMother && els.rowMotherBn) els.rowMother.insertAdjacentElement('afterend', els.rowMotherBn);
      if (els.rowMarital && els.rowMobile && els.rowConfirmMobile) {
        els.rowMarital.insertAdjacentElement('afterend', els.rowMobile);
        els.rowMobile.insertAdjacentElement('afterend', els.rowConfirmMobile);
      }
      if (lblNameBn) lblNameBn.textContent = 'আবেদনকারীর নাম (বাংলায়)';
      if (lblFatherBn) lblFatherBn.textContent = 'পিতার নাম (বাংলায়)';
      if (lblMotherBn) lblMotherBn.textContent = 'মাতার নাম (বাংলায়)';
    }

    applyProfileTypeDropdowns(type);

    if ((isBpsc && currentTabKey === 'experience') || (!isBpsc && currentTabKey === 'bpsc-extra')) {
      switchTab('all');
    }
  }

  function initializeStaticDropdowns() {
    populateSelect('religion', TD.RELIGIONS);
    populateSelect('gender', TD.GENDERS);
    populateSelect('ff_status', TD.BPSC_FF_STATUSES, 'Non Freedom Fighter');
    populateSelect('ethnic_minority', TD.YES_NO, 'No', null);
    populateSelect('physically_handicapped', TD.YES_NO, 'No', null);
    populateSelect('nid_has', TD.YES_NO, 'No', null);
    populateSelect('breg_has', TD.YES_NO, 'No', null);
    populateSelect('passport_has', TD.YES_NO, 'No', null);
    populateSelect('quota', TD.QUOTAS, 'Not Applicable');
    populateSelect('dep_status', TD.DEP_STATUSES, 'Not Applicable');
    populateSelect('exam_centre', TD.BPSC_EXAM_CENTRES);

    populateSelect('present_district', TD.DISTRICTS);
    populateSelect('permanent_district', TD.DISTRICTS);
    populateSelect('present_upazila', [], '', 'Select District First');
    populateSelect('permanent_upazila', [], '', 'Select District First');

    populateSelect('ssc_year', TD.PASSING_YEARS);
    populateSelect('hsc_year', TD.PASSING_YEARS);
    populateSelect('gra_year', TD.PASSING_YEARS);
    populateSelect('mas_year', TD.PASSING_YEARS);

    applyProfileTypeDropdowns(Storage.PROFILE_TYPES.STANDARD);

    populateSelect(
      'other_computer_proficiency',
      [
        { value: 'Skip', label: 'Select' },
        { value: 'Yes', label: 'Yes' }
      ],
      'Yes',
      null
    );
  }

  function syncSingleControlStyle(el) {
    if (!el || !el.classList || !el.classList.contains('form-control')) return;
    const rawVal = String(el.value || '').trim();
    const isPlaceholderChoice = el.id === 'other_computer_proficiency' && rawVal === 'Skip';
    const hasVal = !el.disabled && rawVal !== '' && !isPlaceholderChoice;
    el.classList.toggle('has-val', hasVal);
  }

  function syncFilledControlStyles() {
    if (!els.profileForm) return;
    for (const el of els.profileForm.querySelectorAll('.form-control')) {
      syncSingleControlStyle(el);
    }
  }

  function updateJobCardCounter(textarea, counterEl) {
    if (!textarea || !counterEl) return;
    const len = String(textarea.value || '').length;
    counterEl.textContent = String(Math.max(0, 300 - len));
    counterEl.classList.toggle('near-limit', len >= 270);
  }

  function buildJobFormGroup(labelText, controlEl, extraClass = '') {
    const row = document.createElement('div');
    row.className = extraClass ? `tt-form-row ${extraClass}` : 'tt-form-row';
    const label = document.createElement('label');
    label.className = 'tt-label';
    label.textContent = labelText;
    if (controlEl && controlEl.id) {
      label.htmlFor = controlEl.id;
    }
    const col = document.createElement('div');
    col.className = 'tt-control-col';
    col.appendChild(controlEl);
    row.appendChild(label);
    row.appendChild(col);
    return row;
  }

  function collectJobExperiences() {
    if (!els.jobExpList) return [{ ...Storage.DEFAULT_JOB_EXPERIENCE_ITEM }];
    const items = Array.from(els.jobExpList.querySelectorAll('.job-exp-item'));
    if (!items.length) return [{ ...Storage.DEFAULT_JOB_EXPERIENCE_ITEM }];

    return items.map((card) => {
      const rawItem = {};
      for (const fieldEl of card.querySelectorAll('[data-job-field]')) {
        const key = fieldEl.dataset.jobField;
        if (!key) continue;
        if (fieldEl.type === 'checkbox') {
          rawItem[key] = Boolean(fieldEl.checked);
        } else {
          rawItem[key] = String(fieldEl.value || '').trim();
        }
      }
      return Storage.normalizeJobExperienceItem(rawItem);
    });
  }

  function makeJobTextInput(index, fieldKey, value, { maxLength, placeholder }) {
    const input = document.createElement('input');
    input.type = 'text';
    input.id = `job_${index}_${fieldKey}`;
    input.className = 'form-control';
    input.maxLength = maxLength;
    input.placeholder = placeholder;
    input.dataset.jobField = fieldKey;
    input.value = value;
    return input;
  }

  function buildServiceDatesRow(index, norm) {
    const row = document.createElement('div');
    row.className = 'tt-form-row';

    const startInput = document.createElement('input');
    startInput.type = 'date';
    startInput.id = `job_${index}_job_start_date`;
    startInput.className = 'form-control tt-date-input';
    startInput.dataset.jobField = 'job_start_date';
    startInput.value = norm.job_start_date;

    const label = document.createElement('label');
    label.className = 'tt-label';
    label.textContent = 'Length of Service';
    label.htmlFor = startInput.id;

    const toSpan = document.createElement('span');
    toSpan.className = 'tt-date-to';
    toSpan.textContent = 'to';

    const endInput = document.createElement('input');
    endInput.type = 'date';
    endInput.id = `job_${index}_job_end_date`;
    endInput.className = 'form-control tt-date-input';
    endInput.dataset.jobField = 'job_end_date';
    endInput.value = norm.job_end_date;

    const cwCheck = document.createElement('input');
    cwCheck.type = 'checkbox';
    cwCheck.id = `job_${index}_currently_working`;
    cwCheck.dataset.jobField = 'currently_working';
    cwCheck.checked = norm.currently_working;
    cwCheck.addEventListener('change', refreshConditionalVisibility);

    const cwLabel = document.createElement('label');
    cwLabel.className = 'tt-curr-work';
    cwLabel.htmlFor = cwCheck.id;
    const cwText = document.createElement('span');
    cwText.textContent = 'CurrentlyWorking';
    cwLabel.appendChild(cwCheck);
    cwLabel.appendChild(cwText);

    const endWrap = document.createElement('div');
    endWrap.className = 'tt-end-wrap';
    endWrap.appendChild(endInput);
    endWrap.appendChild(cwLabel);

    const datesGrid = document.createElement('div');
    datesGrid.className = 'tt-service-dates';
    datesGrid.appendChild(startInput);
    datesGrid.appendChild(toSpan);
    datesGrid.appendChild(endWrap);

    const col = document.createElement('div');
    col.className = 'tt-control-col';
    col.appendChild(datesGrid);

    row.appendChild(label);
    row.appendChild(col);
    return row;
  }

  function buildJobDescriptionRow(index, norm) {
    const descRow = document.createElement('div');
    descRow.className = 'tt-desc-row';

    const descTextarea = document.createElement('textarea');
    descTextarea.id = `job_${index}_job_description`;
    descTextarea.className = 'form-control';
    descTextarea.rows = 3;
    descTextarea.maxLength = 300;
    descTextarea.placeholder = 'Summary of duties and responsibilities (max 300 characters)';
    descTextarea.dataset.jobField = 'job_description';
    descTextarea.value = norm.job_description;

    const descLabel = document.createElement('label');
    descLabel.className = 'tt-label';
    descLabel.textContent = 'Job Description';
    descLabel.htmlFor = descTextarea.id;
    descRow.appendChild(descLabel);

    const descField = document.createElement('div');
    descField.className = 'tt-control-col tt-desc-field';
    descField.appendChild(descTextarea);

    const counter = document.createElement('span');
    counter.className = 'char-counter';
    updateJobCardCounter(descTextarea, counter);
    descTextarea.addEventListener('input', () => updateJobCardCounter(descTextarea, counter));
    descField.appendChild(counter);

    descRow.appendChild(descField);
    return descRow;
  }

  function createJobExperienceCard(job, index, totalCount) {
    const norm = Storage.normalizeJobExperienceItem(job);
    const card = document.createElement('div');
    card.className = 'job-exp-item';
    card.dataset.jobIndex = String(index);

    const badge = document.createElement('span');
    badge.className = 'job-sl-badge';
    badge.textContent = String(index + 1);
    card.appendChild(badge);

    if (totalCount > 1) {
      const topbar = document.createElement('div');
      topbar.className = 'job-item-topbar';
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'tt-remove-job-btn';
      removeBtn.textContent = 'Remove';
      removeBtn.addEventListener('click', () => {
        const jobs = collectJobExperiences();
        jobs.splice(index, 1);
        renderJobExperiences(jobs);
        refreshConditionalVisibility();
        setDirty(true);
        scheduleAutoSave();
      });
      topbar.appendChild(removeBtn);
      card.appendChild(topbar);
    }

    const twoCol = document.createElement('div');
    twoCol.className = 'tt-two-col';

    const leftCol = document.createElement('div');
    leftCol.className = 'tt-compact-rows';

    const empSelect = document.createElement('select');
    empSelect.id = `job_${index}_employment_type`;
    empSelect.className = 'form-control';
    empSelect.dataset.jobField = 'employment_type';
    populateSelectElement(empSelect, TD.EMPLOYMENT_TYPES, norm.employment_type, 'Select');
    leftCol.appendChild(buildJobFormGroup('Employed on', empSelect));

    leftCol.appendChild(buildJobFormGroup(
      'Designation/Post',
      makeJobTextInput(index, 'designation', norm.designation, {
        maxLength: 50,
        placeholder: 'e.g. IT Officer / Assistant Manager'
      })
    ));
    leftCol.appendChild(buildServiceDatesRow(index, norm));

    const rightCol = document.createElement('div');
    rightCol.className = 'tt-compact-rows';
    rightCol.appendChild(buildJobFormGroup(
      'Organization',
      makeJobTextInput(index, 'organization', norm.organization, {
        maxLength: 100,
        placeholder: 'Company / Organization Name'
      })
    ));
    rightCol.appendChild(buildJobFormGroup(
      'Address',
      makeJobTextInput(index, 'office_address', norm.office_address, {
        maxLength: 100,
        placeholder: 'Street, Road, Area, District'
      })
    ));
    rightCol.appendChild(buildJobFormGroup(
      'Last Salary',
      makeJobTextInput(index, 'last_salary', norm.last_salary, {
        maxLength: 30,
        placeholder: 'Optional'
      })
    ));

    twoCol.appendChild(leftCol);
    twoCol.appendChild(rightCol);
    card.appendChild(twoCol);
    card.appendChild(buildJobDescriptionRow(index, norm));

    return card;
  }

  function renderJobExperiences(jobs) {
    if (!els.jobExpList) return;
    const list = Array.isArray(jobs) && jobs.length > 0
      ? jobs.map(Storage.normalizeJobExperienceItem)
      : [{ ...Storage.DEFAULT_JOB_EXPERIENCE_ITEM }];

    const frag = document.createDocumentFragment();
    list.forEach((job, idx) => {
      frag.appendChild(createJobExperienceCard(job, idx, list.length));
    });
    els.jobExpList.replaceChildren(frag);
  }

  function updateUpazilaDropdown(districtSelectId, upazilaSelectId, selectedUpazila = '') {
    const distEl = document.getElementById(districtSelectId);
    const distName = distEl ? distEl.value : '';
    const baseList = distName && TD.UPAZILAS_BY_DISTRICT[distName] ? TD.UPAZILAS_BY_DISTRICT[distName] : [];
    const list =
      activeProfileType === Storage.PROFILE_TYPES.BPSC && baseList.length > 0 && !baseList.includes('Others')
        ? [...baseList, 'Others']
        : baseList;
    const placeholder = distName ? 'Select Upazila/P.S.' : 'Select District First';
    populateSelect(upazilaSelectId, list, selectedUpazila, placeholder);
  }

  function updateDobPreview() {
    const val = els.dob.value;
    if (!val || !/^\d{4}-\d{2}-\d{2}$/.test(val)) {
      els.dobPreview.textContent = 'Format: MM/DD/YYYY, YYYY-MM-DD, or Day/Month/Year.';
      els.dobPreview.className = 'field-hint';
      return;
    }
    const [yyyy, mm, dd] = val.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthLabel = months[parseInt(mm, 10) - 1] || mm;
    els.dobPreview.textContent = `Preview: ${dd} ${monthLabel} ${yyyy} (${mm}/${dd}/${yyyy})`;
    els.dobPreview.className = 'field-hint hint-ok';
  }

  function updateMobileHint() {
    const m = els.mobile.value.trim();
    const cm = els.confirm_mobile.value.trim();
    if (!m && !cm) {
      els.mobileHint.textContent = 'Must match Mobile Number.';
      els.mobileHint.className = 'field-hint';
      return;
    }
    if (m && cm && m !== cm) {
      els.mobileHint.textContent = 'Mobile numbers do not match.';
      els.mobileHint.className = 'field-hint hint-warn';
      return;
    }
    if (m && !/^01\d{9}$/.test(m)) {
      els.mobileHint.textContent = 'Bangladesh mobile numbers are 11 digits starting with 01.';
      els.mobileHint.className = 'field-hint';
      return;
    }
    els.mobileHint.textContent = 'Numbers match.';
    els.mobileHint.className = 'field-hint hint-ok';
  }

  function refreshConditionalVisibility() {
    const isBpsc = activeProfileType === Storage.PROFILE_TYPES.BPSC;

    for (const rule of CONDITIONAL_SELECTS) {
      const sel = document.getElementById(rule.selectId);
      const wrap = document.getElementById(rule.wrapId);
      if (!sel || !wrap) continue;
      if ((rule.standardOnly && isBpsc) || (rule.bpscOnly && !isBpsc)) {
        wrap.classList.add('hidden');
        continue;
      }
      const shouldShow = rule.check(sel.value);
      wrap.classList.toggle('hidden', !shouldShow);
    }

    // Same as Present Address lock & sync
    const sameChecked = els.same_as_present.checked;
    els.permanentAddressBody.classList.toggle('section-disabled', sameChecked);
    const permCard = document.getElementById('cardPermanentAddress');
    if (permCard) permCard.classList.toggle('fieldset-disabled', sameChecked);
    for (const id of PERMANENT_FIELD_IDS) {
      const field = document.getElementById(id);
      if (field) field.disabled = sameChecked;
    }

    // Graduation If Applicable toggle (always active in BPSC Form-5A)
    const graOn = isBpsc ? true : els.gra_applicable.checked;
    els.graFieldsWrap.classList.toggle('section-disabled', !graOn);
    const graCard = document.getElementById('cardGraduation');
    if (graCard) graCard.classList.toggle('fieldset-disabled', !graOn);
    for (const id of GRA_FIELD_IDS) {
      const field = document.getElementById(id);
      if (field) field.disabled = !graOn;
    }

    // Masters If Applicable toggle
    const masOn = els.mas_applicable.checked;
    els.masFieldsWrap.classList.toggle('section-disabled', !masOn);
    const masCard = document.getElementById('cardMasters');
    if (masCard) masCard.classList.toggle('fieldset-disabled', !masOn);
    for (const id of MAS_FIELD_IDS) {
      const field = document.getElementById(id);
      if (field) field.disabled = !masOn;
    }

    // Job Experiences If Applicable toggle (Normal only)
    if (els.exp_applicable && els.expFieldsWrap) {
      const expOn = !isBpsc && els.exp_applicable.checked;
      const jobCardCount = els.jobExpList ? els.jobExpList.querySelectorAll('.job-exp-item').length : 0;
      els.expFieldsWrap.classList.toggle('section-disabled', !expOn);
      const expCard = document.getElementById('cardJobExperience');
      if (expCard) expCard.classList.toggle('fieldset-disabled', !expOn);
      if (els.btnAddJobExp) {
        els.btnAddJobExp.disabled = !expOn || jobCardCount >= Storage.MAX_JOBS_PER_PROFILE;
      }
      for (const ctrl of els.expFieldsWrap.querySelectorAll('input, select, textarea, button')) {
        ctrl.disabled = !expOn;
      }
      if (expOn && els.jobExpList) {
        for (const card of els.jobExpList.querySelectorAll('.job-exp-item')) {
          const cw = card.querySelector('[data-job-field="currently_working"]');
          const endInput = card.querySelector('[data-job-field="job_end_date"]');
          if (cw && endInput) {
            endInput.disabled = cw.checked;
          }
        }
      }
    }

    syncFilledControlStyles();
  }

  function syncPresentToPermanent() {
    if (!els.same_as_present.checked) return;

    const presentDist = document.getElementById('present_district').value;
    const presentUpazila = document.getElementById('present_upazila').value;

    document.getElementById('permanent_careof').value = document.getElementById('present_careof').value;
    document.getElementById('permanent_village').value = document.getElementById('present_village').value;
    document.getElementById('permanent_district').value = presentDist;
    updateUpazilaDropdown('permanent_district', 'permanent_upazila', presentUpazila);
    const presOtherUpa = document.getElementById('present_upazila_other');
    const permOtherUpa = document.getElementById('permanent_upazila_other');
    if (presOtherUpa && permOtherUpa) {
      permOtherUpa.value = presOtherUpa.value;
    }
    document.getElementById('permanent_post').value = document.getElementById('present_post').value;
    document.getElementById('permanent_postcode').value = document.getElementById('present_postcode').value;
  }

  function renderProfileSelect(state) {
    const frag = document.createDocumentFragment();
    for (const p of state.profiles) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = Storage.formatProfileOptionLabel(p);
      if (p.id === state.activeProfileId) opt.selected = true;
      frag.appendChild(opt);
    }
    els.profileSelect.replaceChildren(frag);

    const active = state.profiles.find((p) => p.id === state.activeProfileId) || state.profiles[0];
    updateProfileStatsText(active.data, active.profileType);
  }

  function updateProfileStatsText(data, profileType = activeProfileType) {
    if (!els.profileStats) return;
    const count = Storage.countFilledFields(data, profileType);
    els.profileStats.textContent = `${count} field${count === 1 ? '' : 's'} saved`;
  }

  function populateFormFromProfile(profile) {
    const type = Storage.normalizeProfileType(profile && profile.profileType);
    applyProfileTypeLayout(type);
    const data = Storage.normalizeProfileData(profile.data, type);

    // Purge any custom options injected for previously viewed profiles
    if (els.profileForm) {
      for (const customOpt of els.profileForm.querySelectorAll('select option[data-tjf-custom="1"]')) {
        customOpt.remove();
      }
    }

    // Populate Districts first so Upazilas exist before assigning value
    document.getElementById('present_district').value = data.present_district || '';
    updateUpazilaDropdown('present_district', 'present_upazila', data.present_upazila || '');

    document.getElementById('permanent_district').value = data.permanent_district || '';
    updateUpazilaDropdown('permanent_district', 'permanent_upazila', data.permanent_upazila || '');

    for (const key of Object.keys(Storage.DEFAULT_PROFILE_DATA)) {
      if (
        key === 'present_district' ||
        key === 'present_upazila' ||
        key === 'permanent_district' ||
        key === 'permanent_upazila' ||
        key === 'job_experiences'
      ) {
        continue;
      }
      const el = document.getElementById(key);
      if (!el) continue;
      if (el.type === 'checkbox') {
        el.checked = Boolean(data[key]);
      } else if (el.tagName === 'SELECT') {
        const val = data[key] || '';
        if (val && !Array.from(el.options).some((o) => o.value === val)) {
          const opt = document.createElement('option');
          opt.value = val;
          opt.textContent = val;
          opt.dataset.tjfCustom = '1';
          el.appendChild(opt);
        }
        el.value = val;
      } else {
        el.value = data[key] || '';
      }
    }

    renderJobExperiences(data.job_experiences);

    lastAutoMobile = data.mobile || '';
    if (els.same_as_present.checked) {
      syncPresentToPermanent();
    }
    refreshConditionalVisibility();
    updateDobPreview();
    updateMobileHint();
    setDirty(false);
  }

  function collectFormData(profileType = activeProfileType) {
    const type = Storage.normalizeProfileType(profileType);
    const raw = {};
    for (const key of Object.keys(Storage.DEFAULT_PROFILE_DATA)) {
      if (key === 'job_experiences') continue;
      const el = document.getElementById(key);
      if (!el) continue;
      if (el.type === 'checkbox') {
        raw[key] = Boolean(el.checked);
      } else {
        let val = String(el.value || '').trim();
        if (UPPERCASE_KEYS.has(key) && val) {
          val = val.toUpperCase();
        }
        raw[key] = val;
      }
    }

    if (type === Storage.PROFILE_TYPES.BPSC) {
      raw.gra_applicable = true;
    }

    raw.job_experiences = collectJobExperiences();

    if (raw.same_as_present) {
      raw.permanent_careof = raw.present_careof;
      raw.permanent_village = raw.present_village;
      raw.permanent_district = raw.present_district;
      raw.permanent_upazila = raw.present_upazila;
      raw.permanent_upazila_other = raw.present_upazila_other;
      raw.permanent_post = raw.present_post;
      raw.permanent_postcode = raw.present_postcode;
    }

    return Storage.normalizeProfileData(raw, type);
  }

  async function persistDraftSilently() {
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
      autoSaveTimer = null;
    }
    if (!currentState) return;
    const active = currentState.profiles.find((p) => p.id === currentState.activeProfileId) || currentState.profiles[0];
    if (!active) return;

    const epoch = activeSaveEpoch;
    const data = collectFormData(active.profileType);
    isApplyingLocalWrite = true;
    try {
      const res = await Storage.updateProfile(active.id, active.profileName, data, active.profileType);
      if (epoch !== activeSaveEpoch) return;
      currentState = res.state;
      updateProfileStatsText(res.profile.data, res.profile.profileType);
      setDirty(false);
    } catch (_err) {
      // Keep dirty badge visible if silent persistence fails
    } finally {
      isApplyingLocalWrite = false;
    }
  }

  async function flushDirtyDraft() {
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
      autoSaveTimer = null;
    }
    if (isDirty) {
      await persistDraftSilently();
    }
    cancelPendingAutoSave();
  }

  function scheduleAutoSave() {
    if (autoSaveTimer) clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => {
      autoSaveTimer = null;
      persistDraftSilently();
    }, 350);
  }

  async function saveCurrentProfile() {
    cancelPendingAutoSave();
    if (!currentState) return;
    const active = currentState.profiles.find((p) => p.id === currentState.activeProfileId) || currentState.profiles[0];
    if (!active) return;
    const data = collectFormData(active.profileType);

    isApplyingLocalWrite = true;
    try {
      const res = await Storage.updateProfile(active.id, active.profileName, data, active.profileType);
      currentState = res.state;
      populateFormFromProfile(res.profile);
      renderProfileSelect(currentState);
      setDirty(false);

      if (data.mobile && data.confirm_mobile && data.mobile !== data.confirm_mobile) {
        showToast('Saved. Note: mobile numbers do not match.', 'warn');
      } else {
        showToast(`Saved "${res.profile.profileName}".`, 'success');
      }
    } catch (err) {
      showToast(`Failed to save profile: ${err.message || 'Storage error'}`, 'error');
    } finally {
      isApplyingLocalWrite = false;
    }
  }

  function getSelectedModalProfileType() {
    if (!els.modalTypePicker) return Storage.PROFILE_TYPES.STANDARD;
    const checked = els.modalTypePicker.querySelector('input[name="modalProfileType"]:checked');
    return Storage.normalizeProfileType(checked ? checked.value : Storage.PROFILE_TYPES.STANDARD);
  }

  function setSelectedModalProfileType(type) {
    if (!els.modalTypePicker) return;
    const norm = Storage.normalizeProfileType(type);
    for (const opt of els.modalTypePicker.querySelectorAll('.type-option')) {
      const isMatch = opt.dataset.type === norm;
      opt.classList.toggle('active', isMatch);
      const radio = opt.querySelector('input[type="radio"]');
      if (radio) radio.checked = isMatch;
    }
  }

  function askModal({
    title,
    desc,
    defaultValue = '',
    confirmLabel = 'Confirm',
    confirmDanger = false,
    secondaryLabel = '',
    showInput = true,
    showTypePicker = false,
    defaultType = Storage.PROFILE_TYPES.STANDARD,
    inputType = 'text',
    placeholder = 'Profile name...'
  }) {
    if (modalResolve) {
      closeModal('cancel');
    }
    return new Promise((resolve) => {
      lastFocusedBeforeModal = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      modalResolve = resolve;
      els.modalTitle.textContent = title;
      els.modalDesc.textContent = desc;
      els.modalInput.type = inputType;
      els.modalInput.placeholder = placeholder;
      els.modalInput.value = defaultValue;
      els.modalInput.classList.toggle('hidden', !showInput);
      els.btnModalConfirm.textContent = confirmLabel;
      els.btnModalConfirm.className = confirmDanger ? 'btn btn-danger-solid' : 'btn btn-primary';

      if (els.modalTypePicker) {
        els.modalTypePicker.classList.toggle('hidden', !showTypePicker);
        setSelectedModalProfileType(defaultType);
      }
      modalAutoNameTracker = showTypePicker ? defaultValue : '';

      if (secondaryLabel) {
        els.btnModalSecondary.textContent = secondaryLabel;
        els.btnModalSecondary.classList.remove('hidden');
      } else {
        els.btnModalSecondary.classList.add('hidden');
      }

      els.modalBackdrop.classList.remove('hidden');
      if (showInput) {
        els.modalInput.focus();
        if (inputType !== 'password') {
          els.modalInput.select();
        }
      } else {
        els.btnModalCancel.focus();
      }
    });
  }

  function closeModal(action = 'cancel') {
    const val = els.modalInput.value;
    const selectedType = getSelectedModalProfileType();
    els.modalInput.value = '';
    els.modalInput.type = 'text';
    els.modalInput.classList.remove('hidden');
    if (els.modalTypePicker) {
      els.modalTypePicker.classList.add('hidden');
    }
    els.btnModalConfirm.className = 'btn btn-primary';
    modalAutoNameTracker = '';
    els.btnModalSecondary.classList.add('hidden');
    els.modalBackdrop.classList.add('hidden');
    const prevFocus = lastFocusedBeforeModal;
    lastFocusedBeforeModal = null;
    if (prevFocus && prevFocus.isConnected && typeof prevFocus.focus === 'function') {
      prevFocus.focus();
    }
    if (modalResolve) {
      const fn = modalResolve;
      modalResolve = null;
      fn(
        action === 'cancel'
          ? { action: 'cancel', value: '', profileType: selectedType }
          : { action, value: val, profileType: selectedType }
      );
    }
  }

  async function handleNewProfile() {
    await flushDirtyDraft();
    const nextNum = currentState.profiles.length + 1;
    const resModal = await askModal({
      title: 'New Profile',
      desc: 'Select the form type and enter a name for this profile.',
      defaultValue: `Profile ${nextNum}`,
      confirmLabel: 'Create',
      showTypePicker: true,
      defaultType: Storage.PROFILE_TYPES.STANDARD
    });
    const name = resModal.action === 'confirm' ? resModal.value.trim() : '';
    if (!name) return;
    const chosenType = Storage.normalizeProfileType(resModal.profileType);
    isApplyingLocalWrite = true;
    try {
      const res = await Storage.createProfile(name, null, chosenType);
      currentState = res.state;
      renderProfileSelect(currentState);
      populateFormFromProfile(res.profile);
      showToast(
        `Created "${res.profile.profileName}" (${Storage.getProfileTypeLabel(res.profile.profileType)}).`,
        'success'
      );
    } catch (err) {
      showToast(err.message || 'Could not create profile.', 'error');
    } finally {
      isApplyingLocalWrite = false;
    }
  }

  async function handleRenameProfile() {
    await flushDirtyDraft();
    const active = currentState.profiles.find((p) => p.id === currentState.activeProfileId) || currentState.profiles[0];
    const resModal = await askModal({
      title: 'Rename Profile',
      desc: `Enter a new name for "${active.profileName}".`,
      defaultValue: active.profileName,
      confirmLabel: 'Rename'
    });
    const nextName = resModal.action === 'confirm' ? resModal.value.trim() : '';
    if (!nextName || nextName === active.profileName) return;

    const currentData = collectFormData(active.profileType);
    isApplyingLocalWrite = true;
    try {
      const res = await Storage.updateProfile(active.id, nextName, currentData, active.profileType);
      currentState = res.state;
      renderProfileSelect(currentState);
      showToast(`Renamed to "${res.profile.profileName}".`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not rename profile.', 'error');
    } finally {
      isApplyingLocalWrite = false;
    }
  }

  async function handleDuplicateProfile() {
    await flushDirtyDraft();
    const active = currentState.profiles.find((p) => p.id === currentState.activeProfileId) || currentState.profiles[0];
    const typeLabel = Storage.getProfileTypeLabel(active.profileType);
    const resModal = await askModal({
      title: 'Duplicate Profile',
      desc: `Create a ${typeLabel} copy of "${active.profileName}".`,
      defaultValue: `${active.profileName} (Copy)`,
      confirmLabel: 'Duplicate'
    });
    const nextName = resModal.action === 'confirm' ? resModal.value.trim() : '';
    if (!nextName) return;

    isApplyingLocalWrite = true;
    try {
      const res = await Storage.createProfile(nextName, collectFormData(active.profileType), active.profileType);
      currentState = res.state;
      renderProfileSelect(currentState);
      populateFormFromProfile(res.profile);
      showToast(`Duplicated as "${res.profile.profileName}".`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not duplicate profile.', 'error');
    } finally {
      isApplyingLocalWrite = false;
    }
  }

  async function handleDeleteProfile() {
    cancelPendingAutoSave();
    const active = currentState.profiles.find((p) => p.id === currentState.activeProfileId) || currentState.profiles[0];
    const isLast = currentState.profiles.length <= 1;
    const modalRes = await askModal({
      title: isLast ? 'Clear Profile' : 'Delete Profile',
      desc: isLast
        ? `Clear all saved fields in "${active.profileName}"?`
        : `Delete profile "${active.profileName}"? This cannot be undone without a backup.`,
      confirmLabel: isLast ? 'Clear' : 'Delete',
      confirmDanger: true,
      showInput: false
    });
    if (modalRes.action !== 'confirm') return;

    isApplyingLocalWrite = true;
    try {
      const res = await Storage.deleteProfile(active.id);
      currentState = res.state;
      const nextActive = currentState.profiles.find((p) => p.id === currentState.activeProfileId) || currentState.profiles[0];
      renderProfileSelect(currentState);
      populateFormFromProfile(nextActive);
      showToast(res.resetOnly ? 'Profile cleared.' : `Deleted "${active.profileName}".`, 'warn');
    } catch (err) {
      showToast(err.message || 'Could not delete profile.', 'error');
    } finally {
      isApplyingLocalWrite = false;
    }
  }

  async function handleExport() {
    await flushDirtyDraft();

    const modalRes = await askModal({
      title: 'Export Backup',
      desc: 'Set a password for AES-256 encryption, or export as plain JSON.',
      defaultValue: '',
      confirmLabel: 'Encrypted JSON',
      secondaryLabel: 'Plain JSON',
      showInput: true,
      inputType: 'password',
      placeholder: 'Optional encryption password'
    });
    if (modalRes.action === 'cancel') return;

    if (modalRes.action === 'confirm' && !modalRes.value) {
      showToast('Enter a password to encrypt, or choose Plain JSON.', 'warn');
      return;
    }

    const passphrase = modalRes.action === 'confirm' ? modalRes.value : '';
    try {
      const json = await Storage.exportBackupJson(passphrase);
      Storage.downloadJsonFile(json, Storage.buildBackupFilename(Boolean(passphrase)));
      showToast(passphrase ? 'Encrypted backup exported.' : 'Backup exported.', 'success');
    } catch (err) {
      showToast(err.message || 'Export failed.', 'error');
    }
  }

  async function handleImportFile(file) {
    if (!file) return;
    cancelPendingAutoSave();
    if (file.size > Storage.MAX_BACKUP_BYTES) {
      showToast('Backup file exceeds the 2 MB limit.', 'error');
      els.fileImport.value = '';
      return;
    }

    try {
      const text = await file.text();
      const isEncrypted = Storage.isEncryptedBackupJson(text);
      const latestState = await Storage.getState();
      const hasExisting = latestState.profiles.some((p) => Storage.hasMeaningfulData(p.data, p.profileType));

      let mode = 'replace';
      let passphrase = '';

      if (isEncrypted || hasExisting) {
        const modalRes = await askModal({
          title: isEncrypted ? 'Encrypted Backup' : 'Restore Backup',
          desc: hasExisting
            ? 'Existing profiles found. Merge to keep them or Replace All to overwrite.'
            : 'Enter the password used when exporting this backup.',
          defaultValue: '',
          confirmLabel: hasExisting ? 'Merge' : 'Import',
          secondaryLabel: hasExisting ? 'Replace All' : '',
          showInput: isEncrypted,
          inputType: 'password',
          placeholder: 'Decryption password'
        });

        if (modalRes.action === 'cancel') return;
        mode = hasExisting && modalRes.action === 'confirm' ? 'append' : 'replace';
        passphrase = modalRes.value;
      }

      isApplyingLocalWrite = true;
      const res = await Storage.importBackupJson(text, mode, passphrase);
      currentState = res.state;
      const active = currentState.profiles.find((p) => p.id === currentState.activeProfileId) || currentState.profiles[0];
      renderProfileSelect(currentState);
      populateFormFromProfile(active);
      els.importBanner.classList.add('hidden');
      const skippedNote = res.skippedCount > 0 ? ` (${res.skippedCount} skipped due to ${Storage.MAX_PROFILES}-profile limit)` : '';
      showToast(
        mode === 'append'
          ? `Merged ${res.importedCount} profile(s)${skippedNote}.`
          : `Restored ${res.importedCount} profile(s).`,
        res.skippedCount > 0 ? 'warn' : 'success'
      );
    } catch (err) {
      showToast(err.message || 'Invalid backup JSON file.', 'error');
    } finally {
      isApplyingLocalWrite = false;
      els.fileImport.value = '';
    }
  }

  function switchTab(tabKey) {
    currentTabKey = tabKey;
    for (const btn of els.tabButtons) {
      btn.classList.toggle('active', btn.dataset.tab === tabKey);
    }
    for (const panel of els.sectionPanels) {
      const show = tabKey === 'all' || panel.dataset.section === tabKey;
      panel.classList.toggle('hidden', !show);
    }
  }

  function wireProfileEvents() {
    for (const btn of els.tabButtons) {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    }

    els.profileSelect.addEventListener('change', async () => {
      await flushDirtyDraft();
      isApplyingLocalWrite = true;
      try {
        const next = await Storage.setActiveProfile(els.profileSelect.value);
        currentState = await Storage.getState();
        renderProfileSelect(currentState);
        populateFormFromProfile(next);
        showToast(
          `Switched to "${next.profileName}" (${Storage.getProfileTypeLabel(next.profileType)}).`,
          'success'
        );
      } catch (err) {
        showToast(err.message || 'Could not switch profile.', 'error');
      } finally {
        isApplyingLocalWrite = false;
      }
    });

    els.btnSaveProfile.addEventListener('click', saveCurrentProfile);
    els.profileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      saveCurrentProfile();
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveCurrentProfile();
      }
    });

    window.addEventListener('beforeunload', (e) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    });

    els.btnNewProfile.addEventListener('click', handleNewProfile);
    els.btnRenameProfile.addEventListener('click', handleRenameProfile);
    els.btnDuplicateProfile.addEventListener('click', handleDuplicateProfile);
    els.btnDeleteProfile.addEventListener('click', handleDeleteProfile);

    els.btnExport.addEventListener('click', handleExport);
    els.btnImport.addEventListener('click', () => els.fileImport.click());
    els.btnBannerChooseFile.addEventListener('click', () => els.fileImport.click());
    els.btnBannerDismiss.addEventListener('click', () => els.importBanner.classList.add('hidden'));
    els.fileImport.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) handleImportFile(file);
    });
  }

  function wireModalEvents() {
    if (els.modalTypePicker) {
      els.modalTypePicker.addEventListener('change', (e) => {
        const radio = e.target;
        if (!radio || radio.name !== 'modalProfileType') return;
        const nextType = Storage.normalizeProfileType(radio.value);
        setSelectedModalProfileType(nextType);
        const curVal = els.modalInput.value.trim();
        if (!curVal || curVal === modalAutoNameTracker) {
          const nextNum = currentState ? currentState.profiles.length + 1 : 2;
          const nextAuto = nextType === Storage.PROFILE_TYPES.BPSC
            ? `BPSC Profile ${nextNum}`
            : `Profile ${nextNum}`;
          els.modalInput.value = nextAuto;
          modalAutoNameTracker = nextAuto;
        }
      });
    }
    els.btnModalCancel.addEventListener('click', () => closeModal('cancel'));
    els.btnModalSecondary.addEventListener('click', () => closeModal('secondary'));
    els.btnModalConfirm.addEventListener('click', () => closeModal('confirm'));
    els.modalInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        closeModal('confirm');
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && els.modalBackdrop && !els.modalBackdrop.classList.contains('hidden')) {
        e.preventDefault();
        closeModal('cancel');
      }
    });
    els.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === els.modalBackdrop) closeModal('cancel');
    });
  }

  function wireFormEvents() {
    els.dob.addEventListener('input', updateDobPreview);
    els.dob.addEventListener('change', updateDobPreview);

    els.mobile.addEventListener('input', () => {
      const currentVal = els.mobile.value.trim();
      if (!els.confirm_mobile.value.trim() || els.confirm_mobile.value.trim() === lastAutoMobile) {
        els.confirm_mobile.value = currentVal;
      }
      lastAutoMobile = currentVal;
      updateMobileHint();
    });
    els.confirm_mobile.addEventListener('input', updateMobileHint);

    document.getElementById('present_district').addEventListener('change', () => {
      updateUpazilaDropdown('present_district', 'present_upazila', '');
      syncPresentToPermanent();
      refreshConditionalVisibility();
    });

    document.getElementById('permanent_district').addEventListener('change', () => {
      updateUpazilaDropdown('permanent_district', 'permanent_upazila', '');
      refreshConditionalVisibility();
    });

    for (const id of ['present_careof', 'present_village', 'present_upazila', 'present_upazila_other', 'present_post', 'present_postcode']) {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', syncPresentToPermanent);
        el.addEventListener('change', syncPresentToPermanent);
      }
    }

    els.same_as_present.addEventListener('change', () => {
      if (els.same_as_present.checked) {
        syncPresentToPermanent();
      }
      refreshConditionalVisibility();
    });

    els.gra_applicable.addEventListener('change', refreshConditionalVisibility);
    els.mas_applicable.addEventListener('change', refreshConditionalVisibility);
    if (els.exp_applicable) {
      els.exp_applicable.addEventListener('change', refreshConditionalVisibility);
    }
    if (els.btnAddJobExp) {
      els.btnAddJobExp.addEventListener('click', () => {
        const jobs = collectJobExperiences();
        if (jobs.length >= Storage.MAX_JOBS_PER_PROFILE) {
          showToast(`Maximum ${Storage.MAX_JOBS_PER_PROFILE} job experience entries allowed.`, 'warn');
          return;
        }
        jobs.push({ ...Storage.DEFAULT_JOB_EXPERIENCE_ITEM });
        renderJobExperiences(jobs);
        refreshConditionalVisibility();
        setDirty(true);
        scheduleAutoSave();
      });
    }

    for (const rule of CONDITIONAL_SELECTS) {
      const sel = document.getElementById(rule.selectId);
      if (sel) {
        sel.addEventListener('change', refreshConditionalVisibility);
      }
    }

    els.profileForm.addEventListener('input', (e) => {
      syncSingleControlStyle(e.target);
      setDirty(true);
      scheduleAutoSave();
    });
    els.profileForm.addEventListener('change', (e) => {
      syncSingleControlStyle(e.target);
      setDirty(true);
      scheduleAutoSave();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && (isDirty || autoSaveTimer)) {
        persistDraftSilently();
      }
    });
    window.addEventListener('pagehide', () => {
      if (isDirty || autoSaveTimer) {
        persistDraftSilently();
      }
    });
  }

  function wireStorageSync() {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.onChanged) {
      return;
    }
    chrome.storage.onChanged.addListener(async (changes, areaName) => {
      if (areaName !== 'local' || !changes[Storage.STORAGE_KEY]) return;
      if (isApplyingLocalWrite || isDirty || modalResolve) return;
      try {
        currentState = await Storage.getState();
        const active = currentState.profiles.find((p) => p.id === currentState.activeProfileId) || currentState.profiles[0];
        renderProfileSelect(currentState);
        populateFormFromProfile(active);
      } catch (_err) {
        // Ignore transient sync read error
      }
    });
  }

  function wireEvents() {
    wireProfileEvents();
    wireModalEvents();
    wireFormEvents();
    wireStorageSync();
  }

  async function init() {
    initializeStaticDropdowns();
    wireEvents();

    const params = new URLSearchParams(window.location.search);
    if (params.get('action') === 'import') {
      els.importBanner.classList.remove('hidden');
    }

    currentState = await Storage.getState();
    const active = currentState.profiles.find((p) => p.id === currentState.activeProfileId) || currentState.profiles[0];
    renderProfileSelect(currentState);
    populateFormFromProfile(active);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
