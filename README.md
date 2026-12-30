# Teletalk Jobs Filler (Chrome Extension, Manifest V3)

**Teletalk Jobs Filler** বাংলাদেশ সরকারি চাকরির (Alljobs / Teletalk) আবেদন ফরম (`*.teletalk.com.bd/*`) দ্রুত পূরণ করার একটি অফলাইন Chrome Extension।

কোনো ব্যক্তিগত তথ্য কোডে রাখা নেই। সব প্রোফাইল আপনার ব্রাউজারের `chrome.storage.local`-এ সেভ থাকে এবং প্রয়োজনে পাসওয়ার্ড-প্রটেক্টেড (AES-256-GCM) বা প্লেইন JSON হিসেবে ব্যাকআপ ও রিস্টোর করা যায়।

## মূল সুবিধাসমূহ (Features)

- **Two Profile Types (Normal & BPSC):** নতুন প্রোফাইল তৈরির সময় দুটি ফর্ম টাইপ বেছে নেওয়া যায়: **Normal** (সাধারণ / ১১-২০ গ্রেড ও Alljobs Teletalk ফর্ম) এবং **BPSC** (বাংলাদেশ সরকারি কর্ম কমিশন Non-Cadre Form-5A)। প্রোফাইল লিস্টে নামের পাশে `[Normal]` ও `[BPSC]` ট্যাগ দেখায়।
- **Multi-Profile Support:** একই কম্পিউটারে নিজের, পরিবারের সদস্য বা বন্ধুদের আলাদা প্রোফাইল (`My Profile`, `BPSC Profile` ইত্যাদি) সংরক্ষণ ও সুইচ করা যায়।
- **Cascading Dropdown Handling:** District দেওয়ার পর `Upazila/P.S.`, Examination দেওয়ার পর `Group/Subject`, কিংবা `National ID -> Yes` ও `Result -> GPA` সিলেক্ট করার পর যেসব ফিল্ড লোড হয়, সেগুলোর জন্য অপেক্ষা করে স্বয়ংক্রিয়ভাবে মান বসায়।
- **Standard, Legacy PHP & BPSC Form-5A Support:** নতুন Alljobs/DGBPO টেমপ্লেট, পুরাতন PHP টেমপ্লেট এবং `bpsc.teletalk.com.bd` Form-5A (Freedom Fighter Status, Ethnic Minority, Physically Handicapped, Reg No, Additional Bangla Address, Exam Centre সহ) সব ধরনের ফর্ম সাপোর্ট করে।
- **Portal-Matched Form Layout:** Normal প্রোফাইলে স্ট্যান্ডার্ড Teletalk ফর্ম এবং BPSC প্রোফাইলে BPSC Form-5A স্টাইলের ফর্ম (পাশাপাশি SSC/HSC, Graduation, Masters, বাংলা তথ্য ও Exam Centre) স্বয়ংক্রিয়ভাবে দেখায়।
- **Job & Other Experiences (Normal):** একাধিক **Job Experiences** (`+ ADD MORE` অটো ক্লিক, `CurrentlyWorking` এবং ৩০০ অক্ষরের `Job Description`) এবং **Other Qualifications / Experiences** (*Proficiency in Operating a Computer*) সমর্থন করে।
- **Review Highlights:** পূরণ হওয়া ফিল্ড **সবুজ** এবং বাকি থাকা বাধ্যতামূলক ফিল্ড **হলুদ** রঙে হাইলাইট হয়। `Verification Code / Validation Code (Captcha)` ও ঘোষণাপত্রের চেকবক্স আলাদা রাখা হয় যেন সেগুলো ভুল করে ওয়ার্নিংয়ে না পড়ে।
- **Local Privacy & Encrypted Backup:** সব তথ্য লোকাল ব্রাউজারেই থাকে। **Export Backup (JSON)** করার সময় পাসওয়ার্ড দিলে ফাইলটি **AES-256-GCM** এনক্রিপ্টেড হয়। নন-Teletalk সাইট বা অসুরক্ষিত HTTP পেজ থাকলে পপআপে সতর্কতা দেখায়।

---

## বাংলায় ব্যবহার নির্দেশিকা

### ধাপ ১: Chrome-এ এক্সটেনশন লোড করা
1. `Teletalk Jobs Filler` ফোল্ডারটি কম্পিউটারের একটি স্থায়ী জায়গায় (যেমন `Documents` বা `D:` ড্রাইভ) রাখুন। ইনস্টলের পর ফোল্ডারটি মুছে ফেলবেন না।
2. Chrome, Edge বা Brave ব্রাউজারের অ্যাড্রেস বারে `chrome://extensions/` লিখে `Enter` চাপুন।
3. ডানদিকে উপরে **Developer mode** চালু করুন।
4. বামদিকে **Load unpacked** ক্লিক করে `Teletalk Jobs Filler` ফোল্ডারটি সিলেক্ট করুন।
5. ব্রাউজারের টুলবারের Extensions মেনু থেকে **Teletalk Jobs Filler** পিন করে নিন।
6. আপডেটের পর `chrome://extensions/` থেকে এক্সটেনশন কার্ডের **Reload** বাটনে ক্লিক করলে আগের সব প্রোফাইল অক্ষুণ্ণ রেখে নতুন সংস্করণ চালু হবে।

### ধাপ ২: প্রোফাইলে তথ্য সেভ করা
1. পিন করা **Teletalk Jobs Filler** আইকনে ক্লিক করে **Manage Profiles** খুলুন।
2. নতুন প্রোফাইল যোগ করতে উপরের বার থেকে **New** ক্লিক করে ফর্মের ধরন (**Normal** অথবা **BPSC**) এবং প্রোফাইলের নাম দিন।
3. নির্বাচিত ধরন অনুযায়ী ফর্ম পূরণ করুন:
   - **Normal Profile:** Basic Information, Address, Educational Qualifications (SSC, HSC, Graduation, Masters) এবং Job & Other Experiences।
   - **BPSC Profile (Form-5A):** Basic Information (Freedom Fighter Status, Ethnic Minority, Physically Handicapped, NID, Marital Status), Present/Permanent Address, Mobile, SSC/HSC (Reg No সহ), Graduation, Masters, Additional Information in Bangla (নাম, পিতা-মাতা ও যোগাযোগের ঠিকানা) এবং Exam Centre।
4. **Save Profile** ক্লিক করুন অথবা `Ctrl + S` চাপুন।

### ধাপ ৩: আবেদন ফরম অটো-ফিল করা
1. যেকোনো `*.teletalk.com.bd` (যেমন সাধারণ Alljobs বা `bpsc.teletalk.com.bd`) আবেদন ফর্মের পেজ খুলুন।
2. **Teletalk Jobs Filler** আইকনে ক্লিক করে সঠিক `[Normal]` বা `[BPSC]` প্রোফাইল সিলেক্ট করুন।
3. **Fill Current Form** বাটনে ক্লিক করে ১-৩ সেকেন্ড অপেক্ষা করুন।
4. সাবমিট করার আগে সব ঘর (বিশেষ করে হলুদ হাইলাইট করা ঘরগুলো) যাচাই করুন, ছবি/স্বাক্ষর (যদি থাকে) আপলোড করুন, **Verification / Validation Code (Captcha)** টাইপ করুন এবং ডিক্লারেশন টিক দিয়ে সাবমিট করুন।

### ধাপ ৪: ব্যাকআপ ও ট্রান্সফার
- **Export:** পপআপ বা অপশন পেজ থেকে **Export JSON** ক্লিক করুন। চাইলে পাসওয়ার্ড দিয়ে এনক্রিপ্ট করে সেভ করতে পারেন।
- **Import:** অন্য কম্পিউটারে **Import JSON** ক্লিক করে `.json` ফাইলটি দিন, এনক্রিপ্টেড হলে পাসওয়ার্ড লিখুন এবং `Merge` বা `Replace All` বেছে নিন।

---

## English User Guide

### Step 1: Load the Extension (Chrome / Edge / Brave)
1. Place the `Teletalk Jobs Filler` folder in a permanent location on your PC (do not delete it after loading).
2. Open `chrome://extensions/` in your browser.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** (top left) and select the `Teletalk Jobs Filler` folder.
5. Pin **Teletalk Jobs Filler** from the browser's Extensions toolbar menu.
6. After updating files, click **Reload** on the extension card in `chrome://extensions/`. Saved profiles remain intact.

### Step 2: Save Applicant Profiles
1. Open the extension popup and click **Manage Profiles**.
2. Click **New** in the top bar to create a profile and choose its form type:
   - **Normal:** Standard Teletalk / Alljobs form (Basic Info, Address, Education, Job & Other Experiences).
   - **BPSC:** Bangladesh Public Service Commission Form-5A (Freedom Fighter Status, Ethnic Minority, Physically Handicapped, Reg No, Additional Bangla Address, Exam Centre).
3. Saved profiles appear with `[Normal]` or `[BPSC]` tags in both the popup and dashboard.
4. Click **Save Profile** (or press `Ctrl + S`). Use **Rename**, **Duplicate**, and **Delete** to manage multiple applicants.

### Step 3: Autofill a Teletalk or BPSC Form
1. Open an application form on `*.teletalk.com.bd` (including `bpsc.teletalk.com.bd`).
2. Click the extension icon, choose the matching `[Normal]` or `[BPSC]` profile, and click **Fill Current Form**.
3. Wait 1 to 3 seconds while fields and cascading dropdowns (District -> Upazila, Exam -> Subject, NID/GPA inputs, multiple Job Experiences) populate:
   - **Green border:** Filled by the extension.
   - **Yellow border:** Required field still empty or option unmatched (Verification/Validation Code and declaration checkbox are excluded from warnings).
4. Review every field, enter the **Verification / Validation Code**, tick the declaration checkbox, and submit.

### Step 4: Backup and Restore
- Click **Export JSON** in the popup or dashboard. Enter an optional password to encrypt the file with **AES-256-GCM**, or leave blank for plain JSON.
- Click **Import JSON** on another device, select or drop the `.json` file, enter the password if encrypted, and choose **Merge** or **Replace All**.

---

## Project Structure

```text
Teletalk Jobs Filler/
├── manifest.json            # Manifest V3 config and CSP
├── teletalk-data.js         # 64 districts, upazilas, boards, universities, subjects
├── storage.js               # Local profile storage, write queue, AES-256-GCM JSON backup
├── popup.html / .css / .js  # Toolbar popup UI
├── options.html / .css / .js# Full-page profile editor
├── filler.js                # On-demand autofill engine and Shadow DOM status toast
├── icons/                   # PNG icons (16, 32, 48, 128), SVG source, and generator
└── README.md                # Bangla and English documentation
```

## Privacy and Disclaimer

- All profile data stays in local browser storage (`chrome.storage.local`). No external network requests are made.
- Always verify Date of Birth, District/Upazila, Roll Number, GPA/CGPA, and Quota before submitting a government job application.
