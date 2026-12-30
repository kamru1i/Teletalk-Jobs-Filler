<div align="center">

<img src="icons/icon128.png" alt="Teletalk Jobs Filler Icon" width="72" height="72" />

# Teletalk Jobs Filler

**A zero-dependency Chrome Extension (Manifest V3) that automates Bangladesh government job application forms (`*.teletalk.com.bd`) across Standard Alljobs, legacy PHP, and BPSC Form-5A templates with local multi-profile management and AES-256-GCM encrypted backups.**

Showcases production Manifest V3 extension architecture, asynchronous cascading-DOM automation, Web Crypto security engineering, and accessible UI design without build tools or external runtime dependencies.

![Manifest V3](https://img.shields.io/badge/Chrome%20Extension-Manifest%20V3-0f766e?style=flat-square&logo=googlechrome&logoColor=white)
![Version](https://img.shields.io/badge/Version-1.3.1-1d4ed8?style=flat-square)
![Chrome](https://img.shields.io/badge/Chrome-116%2B-334155?style=flat-square)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B%20Zero%20Deps-ca8a04?style=flat-square&logo=javascript&logoColor=white)
![Encryption](https://img.shields.io/badge/Backup-AES--256--GCM%20%2F%20PBKDF2%20600k-15803d?style=flat-square)
![Audit](https://img.shields.io/badge/Dependencies-0%20%7C%200%20Vulnerabilities-059669?style=flat-square)
![Footprint](https://img.shields.io/badge/Runtime%20Footprint-331.2%20KB-475569?style=flat-square)

**[Quick Install](#local-development--installation) · [Architecture](#project-overview--system-architecture) · [Key Features](#key-features) · [Security & Performance](#performance--security-highlights) · [Bangla Guide](#bangla-user-guide)**

</div>

> **30-Second Reviewer Walkthrough (No Build Step or API Keys Required)**
> 1. Clone the repository and load the folder directly via `chrome://extensions/` (**Developer mode** -> **Load unpacked**).
> 2. Click the toolbar icon -> **Manage Profiles** (`options.html`) -> click **New** to test both **[Normal]** (Alljobs / 11-20 grade) and **[BPSC]** (Form-5A) dynamic form layouts, cascading District/Upazila selectors, and multi-entry Job Experiences.
> 3. Click **Export** in the dashboard or popup, enter a passphrase to generate an **AES-256-GCM** encrypted JSON backup, then verify decryption and `Merge` / `Replace All` restore via **Import** (or drag-and-drop in the popup).
> 4. Open any `*.teletalk.com.bd` application page (or a saved Teletalk/BPSC form HTML file), pick the matching profile in the popup, and click **Fill Current Form** to observe sequential AJAX dropdown resolution, green/yellow field validation highlights, and the isolated Closed Shadow DOM progress toast.

---

## Table of Contents

- [Project Overview & System Architecture](#project-overview--system-architecture)
- [Key Features](#key-features)
- [Extension Surfaces & Entry Points](#extension-surfaces--entry-points)
- [Performance & Security Highlights](#performance--security-highlights)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Local Development & Installation](#local-development--installation)
- [Distribution & Packaging](#distribution--packaging)
- [Bangla User Guide](#bangla-user-guide)
- [Author](#author)

---

## Project Overview & System Architecture

Bangladesh public-sector recruitment runs primarily on ministry subdomains under `*.teletalk.com.bd`. Applicants repeatedly fill 60-85 fields per circular across three inconsistent front-end templates (modern Alljobs/DGBPO forms, legacy PHP table forms, and `bpsc.teletalk.com.bd` Form-5A), each relying on AJAX cascading dropdowns (`District -> Upazila`, `Examination -> Group/Subject`), dynamic conditional inputs (`NID`, `Spouse Name`, `GPA`, `Others`), duplicate element IDs, and inconsistent district/subject spellings.

**Teletalk Jobs Filler** eliminates repetitive data entry while keeping all personally identifiable information strictly offline inside `chrome.storage.local`.

### System Architecture

```mermaid
flowchart LR
  subgraph UI["Extension Pages (Strict MV3 CSP)"]
    POP["Popup Dashboard<br/>(popup.html / popup.js)"]
    OPT["Options Dashboard<br/>(options.html / options.js)"]
    DATA["Static Bangladesh Dataset<br/>(teletalk-data.js)"]
    DATA --> OPT
  end

  subgraph CORE["Persistence & Backup Layer"]
    STOR["Storage & Crypto Module<br/>(storage.js)"]
    LOCAL[("chrome.storage.local<br/>(Up to 50 Profiles)")]
    FILE["Plain or Encrypted JSON<br/>(AES-256-GCM / PBKDF2 600k)"]
    STOR <--> LOCAL
    STOR <--> FILE
  end

  subgraph RUNTIME["On-Demand Injection & Page Automation"]
    INJ["chrome.scripting.executeScript<br/>(activeTab on *.teletalk.com.bd)"]
    ENG["Autofill Engine<br/>(filler.js - 89 Field Descriptors)"]
    PAGE["Target Portal DOM<br/>(Alljobs / Legacy PHP / BPSC Form-5A)"]
    TOAST["Closed Shadow DOM Toast<br/>(Progress & Review Highlights)"]
    INJ --> ENG
    ENG <-->|"MutationObserver + Native Events"| PAGE
    ENG --> TOAST
  end

  POP <--> STOR
  OPT <--> STOR
  LOCAL -.->|"chrome.storage.onChanged Sync"| POP
  LOCAL -.->|"chrome.storage.onChanged Sync"| OPT
  POP -->|"TJF_AUTOFILL Message"| INJ
```

---

## Key Features

| Area | Capabilities | Engineering Highlights |
| :--- | :--- | :--- |
| **Dual Profile Architecture** | Create, rename, duplicate, switch, and delete up to 50 applicant profiles tagged as `[Normal]` (Standard Alljobs / 11-20 grade) or `[BPSC]` (BPSC Non-Cadre Form-5A). | Shared normalized 89-key schema in `storage.js` with profile-type scoping (`STANDARD_ONLY_KEYS` / `BPSC_ONLY_KEYS`), baseline exclusion in completion counts, and dynamic section/dropdown switching in `options.js`. |
| **Smart Cascading Autofill** | Sequentially fills Basic Info, Addresses (`Same as Present`), SSC, HSC, Graduation, Masters, Job Experiences, Other Qualifications, Bangla fields, and Exam Centre. | Async sequential pipeline in `filler.js` using `MutationObserver` with quiet-settle timers (`600ms`) and polling fallback (`3000ms` timeout) to handle AJAX option loading and dynamically revealed inputs (`#nid_no`, `#spouse_name`, `#ops1`/`#ops2`, `#result_gpa*`). |
| **5-Tier Option Resolution** | Gracefully matches portal `<select>` options and `<input type="radio">` groups despite spelling drift (`Chattogram`/`Chittagong`, `Barishal`/`Barisal`, `GPA(out of 5)` vs `GPA/CGPA in scale 4`, BPSC `[code]` tags, duplicate option values). | Bidirectional alias table + 5-tier matcher: (1) exact normalized value/label, (2) compact alphanumeric/Bangla comparison, (3) stripped parenthetical & `[code]` tags, (4) word-boundary containment (blocks `"male"` matching `"female"`), and (5) Bigram Dice similarity (`>= 0.86` with `0.05` ambiguity margin). |
| **Multi-Template Compatibility** | Supports modern Alljobs/DGBPO forms, legacy PHP 3-dropdown DOB tables, and `bpsc.teletalk.com.bd` Form-5A (Freedom Fighter status, Ethnic Minority, Physically Handicapped, SSC/HSC Reg No, Bangla address, Exam Centre). | 89 multi-selector `FIELD_MAP` descriptors with Layer-2 section-scoped `<label>` and `<td>`/`<th>` heuristics, container DOM caching with mutation invalidation, and `selectedIndex`-aware option updates for duplicate-value dropdowns (`duration4`). |
| **Job & Other Experiences** | Saves up to 20 job history entries per Normal profile with `+ ADD MORE` auto-expansion, `CurrentlyWorking` toggle, 300-char description, and Computer Proficiency selection. | Reads dynamic `data-index` attributes across non-contiguous cloned `.jobExpTemplate` blocks, guards `date` inputs against `showPicker` focus exceptions, and restricts "Yes" responses to computer-proficiency questions only. |
| **Review Highlights & Safety Guards** | Marks filled controls in green and empty required controls in yellow; clears highlights on user edit. | Captcha / Verification / Validation Code fields and final declaration checkboxes (`agree`, `info_yes`) are explicitly excluded from autofill and warning counts; toast UI renders inside a **Closed Shadow DOM** host to prevent CSS/DOM collisions. |
| **Encrypted Local Backup & Sync** | One-click JSON export/import with optional passphrase encryption, drag-and-drop import in popup, and `Merge` vs `Replace All` modes. | Web Crypto **AES-256-GCM** with **PBKDF2-HMAC-SHA256 (600,000 iterations)**, random 16-byte salt & 12-byte IV, explicit cipher/KDF validation, backward-compatible decryption for legacy 250k backups, 2 MB size cap, and `chrome.storage.onChanged` cross-tab sync. |
| **Portal-Matched Dashboard UX** | Tabbed or all-sections editor styled after Teletalk portals with 350ms debounced autosave, `Ctrl+S` shortcut, custom accessible modals, and live site-status detection. | Flushes unsaved drafts before switching/exporting/renaming, restores keyboard focus after `Escape` modal dismissal, and warns in the popup when on non-Teletalk sites, unencrypted HTTP pages, or mismatched BPSC/Normal tabs. |

---

## Extension Surfaces & Entry Points

| Surface / File | Runtime Context | Permissions / Scope | Description |
| :--- | :--- | :--- | :--- |
| `popup.html` + `popup.js` | Extension Action Popup | `storage`, `activeTab`, `scripting` | Compact toolbar dashboard showing active site/protocol badge, BPSC profile-type hint, profile switcher, on-demand **Fill Current Form** trigger, inline encrypted export prompt, and drag-and-drop JSON import. |
| `options.html` + `options.js` | Full-Tab Options Page (`open_in_tab: true`) | `storage` | Full-page profile manager and data-entry form dynamically switching between Standard Teletalk and BPSC Form-5A layouts across Basic Info, Address, Education, Job/Other Experiences, and Bangla/Exam Centre sections. |
| `filler.js` | Active Tab Content Script (On-Demand) | `*://*.teletalk.com.bd/*` via `chrome.scripting` | Injected only when the user clicks **Fill Current Form**. Idempotent across hot re-injections (`__TJF_ENGINE__` version check, single `onMessage` listener, concurrency lock `__TJF_AUTOFILL_RUNNING__`). |
| `icons/generate-icons.js` | Node.js Local Utility | Local filesystem only (not shipped at runtime) | Zero-dependency PNG generator using signed distance fields and Node's built-in `zlib` to regenerate crisp 16, 32, 48, and 128px RGBA icons. |

---

## Performance & Security Highlights

- **Zero External Dependencies & 0 Vulnerabilities:** Built entirely with vanilla ES6+ JavaScript, CSS3, HTML5, and native browser APIs (`Web Crypto`, `MutationObserver`, `Shadow DOM`, `chrome.storage.local`, `chrome.scripting`). No `node_modules`, no bundler, and zero third-party supply-chain exposure.
- **Minimal Runtime Footprint:** The entire shipped extension (10 source/config files + 4 PNG icons) totals **331.2 KB** (`339,190` bytes) with **zero persistent background service worker** and **zero passive `content_scripts`** running on unrelated websites.
- **Strict Manifest V3 Content Security Policy:**
  ```text
  script-src 'self'; object-src 'self'; base-uri 'none'; form-action 'none';
  ```
  All UI rendering avoids `.innerHTML =` assignments completely (DOM nodes are constructed programmatically via `createElement`, `textContent`, `createElementNS`, and `replaceChildren`), eliminating extension-page XSS vectors.
- **OWASP-Aligned Client-Side Encryption:** Password-protected backups use `PBKDF2-HMAC-SHA256` with **600,000 iterations**, fresh cryptographic `salt` (128-bit) and `iv` (96-bit) per export, authenticated `AES-256-GCM` encryption, and strict envelope verification (`cipher`, `kdf`, iteration bounds, payload size <= 2 MB) on import.
- **Safe Messaging & Concurrency Control:** `filler.js` verifies `sender.id === chrome.runtime.id` before processing messages, rejects overlapping autofill runs via a re-entrancy lock, and caches Layer-2 container `<label>`/`<td>` queries with immediate invalidation on DOM mutations.
- **Serialized Storage Integrity:** All writes in `storage.js` flow through a Promise queue (`enqueueWrite`) with schema normalization and field length/array clamping (`500` chars per field, `300` chars for job descriptions, max `50` profiles, max `20` jobs/profile) so rapid autosaves never race or corrupt state.
- **Privacy by Design:** Zero telemetry, zero analytics, and zero outbound network requests. All applicant data remains exclusively on the user's device.

---

## Tech Stack

| Layer | Technologies & Standards |
| :--- | :--- |
| **Extension Platform** | Chrome Extensions Manifest V3 (`minimum_chrome_version: "116"`), `chrome.storage.local`, `chrome.storage.onChanged`, `chrome.scripting`, `chrome.tabs`, `chrome.runtime` |
| **Frontend & Styling** | Semantic HTML5, Vanilla ES6+ JavaScript, Modular CSS3 (Custom Properties, Grid/Flexbox, inline monochrome SVG icons, keyboard-accessible focus rings) |
| **DOM Automation Engine** | Native property-descriptor value setters (`HTMLInputElement`/`HTMLSelectElement`/`HTMLTextAreaElement`), `MutationObserver`, Closed Shadow DOM, `checkVisibility()`, Bigram Dice similarity |
| **Cryptography & Persistence** | Web Crypto API (`SubtleCrypto` AES-256-GCM, PBKDF2-HMAC-SHA256, `crypto.getRandomValues`, `crypto.randomUUID`), Blob/FileReader JSON I/O |
| **Domain Dataset & Tooling** | Static Bangladesh portal dataset (`64` districts, `569` upazilas/thanas, `243` universities, `208` BPSC / `200` Standard graduation subjects, `198` BPSC / `190` Standard masters subjects), Node.js `zlib` PNG icon generator |

---

## Project Structure

```text
Teletalk-Jobs-Filler/
├── manifest.json             # Manifest V3 configuration, strict CSP, permissions, action & options_ui
├── teletalk-data.js          # Static Bangladesh dataset (64 districts, 569 upazilas, boards, universities, subjects)
├── storage.js                # Local profile storage, Promise write queue, schema normalizer & AES-256-GCM backup
├── popup.html                # Toolbar popup markup (site status, profile switcher, import/export prompts)
├── popup.css                 # Flat utility popup styles, site/protocol badges, drag-and-drop zone
├── popup.js                  # Popup controller, active tab inspection, on-demand script injection & live sync
├── options.html              # Full-page profile dashboard supporting Normal & BPSC Form-5A layouts
├── options.css               # Teletalk/BPSC portal-styled responsive dashboard & modal styles
├── options.js                # Profile CRUD, dynamic Normal/BPSC switching, 350ms autosave & cross-tab sync
├── filler.js                 # On-demand autofill engine (89 field descriptors, AJAX waiter, Shadow DOM toast)
├── icons/
│   ├── icon16.png            # 16x16 toolbar icon
│   ├── icon32.png            # 32x32 toolbar icon
│   ├── icon48.png            # 48x48 extensions page icon
│   ├── icon128.png           # 128x128 store/banner icon
│   ├── icon.svg              # Vector source artwork
│   └── generate-icons.js     # Zero-dependency Node.js SDF RGBA PNG generator
└── README.md                 # Project documentation (English + Bangla guide)
```

---

## Local Development & Installation

### Prerequisites
- **Google Chrome 116+**, **Microsoft Edge**, or **Brave** (any Chromium browser with Manifest V3 support).
- **Node.js 18+** *(optional - only needed if you want to regenerate icons or run syntax checks; not required to install or use the extension).*

### Step 1: Clone the Repository
```bash
git clone https://github.com/kamru1i/Teletalk-Jobs-Filler.git
cd Teletalk-Jobs-Filler
```

### Step 2: Load Unpacked in Chrome
1. Open `chrome://extensions/` in your browser.
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select the cloned `Teletalk-Jobs-Filler` folder.
4. Pin **Teletalk Jobs Filler** from the browser toolbar's Extensions menu.

### Environment Variables & Build Step
- **No `.env` file, API keys, or build step are required.** Every runtime file executes directly in the browser.

### Useful Local Commands (Optional)
```bash
# Verify JavaScript syntax across all modules
node --check teletalk-data.js && node --check storage.js && node --check popup.js && node --check options.js && node --check filler.js

# Regenerate crisp RGBA PNG icons (16, 32, 48, 128px) from icons/generate-icons.js
node icons/generate-icons.js
```

---

## Distribution & Packaging

- **Updating an Unpacked Install:** Pull the latest changes from `main`, then click **Reload** on the **Teletalk Jobs Filler** card inside `chrome://extensions/`. Existing profiles in `chrome.storage.local` remain intact across reloads.
- **Creating a Chrome Web Store Package:** Zip only the runtime extension files (excluding `.git/`, `README.md`, `icons/icon.svg`, and `icons/generate-icons.js`):
  ```powershell
  # PowerShell (Windows)
  Compress-Archive -Path manifest.json,teletalk-data.js,storage.js,popup.*,options.*,filler.js,icons\icon*.png -DestinationPath teletalk-jobs-filler-v1.3.1.zip -Force
  ```
- *Note: No external cloud hosting or automated CI/CD deployment workflow is configured for this repository because the extension runs 100% locally in the user's browser.*

---

## Bangla User Guide

### ধাপ ১: Chrome-এ এক্সটেনশন লোড করা
1. `Teletalk-Jobs-Filler` ফোল্ডারটি কম্পিউটারের একটি স্থায়ী জায়গায় (যেমন `Documents` বা `D:` ড্রাইভ) রাখুন। লোড করার পর ফোল্ডারটি মুছে ফেলবেন না।
2. Chrome, Edge বা Brave ব্রাউজারের অ্যাড্রেস বারে `chrome://extensions/` লিখে `Enter` চাপুন।
3. ডানদিকে উপরে **Developer mode** চালু করুন।
4. বামদিকে **Load unpacked** ক্লিক করে `Teletalk-Jobs-Filler` ফোল্ডারটি সিলেক্ট করুন।
5. টুলবারের Extensions মেনু থেকে **Teletalk Jobs Filler** পিন করে নিন। আপডেটের পর এক্সটেনশন কার্ডে **Reload** ক্লিক করলে সেভ করা সব প্রোফাইল অক্ষুণ্ণ থাকবে।

### ধাপ ২: প্রোফাইলে তথ্য সেভ করা
1. পিন করা আইকনে ক্লিক করে **Manage Profiles** খুলুন।
2. উপরের বার থেকে **New** ক্লিক করে ফর্মের ধরন (**Normal** অথবা **BPSC**) ও প্রোফাইলের নাম দিন:
   - **Normal Profile:** সাধারণ / ১১-২০ গ্রেড ও Alljobs Teletalk ফর্ম (Basic Info, Address, Education, Job & Other Experiences)।
   - **BPSC Profile (Form-5A):** বাংলাদেশ সরকারি কর্ম কমিশনের Non-Cadre ফর্ম (Freedom Fighter Status, Ethnic Minority, Physically Handicapped, SSC/HSC Reg No, Additional Bangla Address এবং Exam Centre)।
3. তথ্য পূরণ করে **Save Profile** ক্লিক করুন অথবা `Ctrl + S` চাপুন।

### ধাপ ৩: আবেদন ফরম অটো-ফিল করা
1. যেকোনো `*.teletalk.com.bd` (সাধারণ Alljobs অথবা `bpsc.teletalk.com.bd`) আবেদন পেজ খুলুন।
2. এক্সটেনশন আইকনে ক্লিক করে সঠিক `[Normal]` বা `[BPSC]` প্রোফাইল সিলেক্ট করুন এবং **Fill Current Form** ক্লিক করুন।
3. ১-৩ সেকেন্ড অপেক্ষা করুন। পূরণ হওয়া ফিল্ড **সবুজ** এবং বাকি থাকা বাধ্যতামূলক ফিল্ড **হলুদ** রঙে হাইলাইট হবে।
4. সাবমিট করার আগে জন্মতারিখ, জেলা/উপজেলা, রোল, জিপিএ ও কোটা যাচাই করে নিন, **Verification / Validation Code (Captcha)** টাইপ করুন এবং ডিক্লারেশন টিক দিয়ে সাবমিট করুন।

### ধাপ ৪: ব্যাকআপ ও ট্রান্সফার
- **Export:** পপআপ বা ড্যাশবোর্ড থেকে **Export** ক্লিক করে চাইলে পাসওয়ার্ড দিয়ে **AES-256-GCM** এনক্রিপ্টেড JSON সেভ করুন।
- **Import:** অন্য কম্পিউটারে **Import** ক্লিক (বা পপআপে ফাইল ড্রপ) করে এনক্রিপ্টেড হলে পাসওয়ার্ড দিন এবং `Merge` বা `Replace All` বেছে নিন।

---

## Author

**Kamrul Islam**
- GitHub: [@kamru1i](https://github.com/kamru1i)
- Repository: [kamru1i/Teletalk-Jobs-Filler](https://github.com/kamru1i/Teletalk-Jobs-Filler)

---

*Disclaimer: This is an independent, offline productivity extension not affiliated with Teletalk Bangladesh Ltd. or Bangladesh Public Service Commission (BPSC). Always review every field before submitting an official government job application.*
