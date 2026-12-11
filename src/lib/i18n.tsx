import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type AppLanguage = 'en' | 'ar';

const STORAGE_KEY = 'medquest-lang';

export const TRANSLATIONS = {
  en: {
    brand: 'MedQuest',
    switchToLangLabel: 'العربية',
    switchToLangAria: 'Switch interface language to Arabic',
    nav: {
      methodology: 'Methodology',
      governance: 'Governance',
      researchCorpus: 'Research Corpus',
      ethics: 'Ethics',
      dashboard: 'Dashboard',
      studio: 'Contribution Studio',
      myContributions: 'My Contributions',
      researchExplorer: 'Research Explorer',
      reviewCenter: 'Physician Review',
      admin: 'Admin & Export',
      profile: 'Profile & Verification',
    },
    auth: {
      signInWithGoogle: 'Sign in with Google',
      continueWithGoogle: 'Continue with Google',
      connecting: 'Connecting...',
      signingIn: 'Signing in...',
      signOut: 'Sign out',
      initializing: 'Initializing MedQuest workspace...',
    },
    theme: {
      light: 'Light',
      dark: 'Dark',
      toLight: 'Switch to light theme',
      toDark: 'Switch to dark theme',
    },
    landing: {
      kicker: 'Algerian Darija Clinical Corpus · 69 Wilayas · LLM Fine-Tuning',
      heroTitle:
        'Collecting verified Algerian Darija symptom expressions for medical AI.',
      heroDesc:
        'MedQuest links Algerian dialectal symptom phrases across all 69 wilayas to Modern Standard Arabic (MSA), clinical terminology, and standard medical codes through dual-physician verification.',
      reviewProtocol: 'Review Research Protocol',
      disclaimer:
        'Research & linguistic dataset only. Does not provide medical diagnosis or medical advice.',
      heroFallbackTitle: 'MedQuest Clinical Linguistics Desk',
      approvedEntries: 'Verified Corpus Entries',
      wilayasRepresented: 'Wilayas Represented (of 69)',
      verifiedReviewers: 'Verified Physicians',
      methodologyTitle:
        'From regional Darija phrasing to dual-verified fine-tuning data',
      methodologyDesc:
        'One symptom concept maps to many regional Algerian expressions. Duplicate phrases merge via wilaya endorsements, and two independent physicians verify every entry.',
      step1Title: '01. Dialect Capture & Duplicate Merging',
      step1Desc:
        'Contributors record raw Darija in Arabic script, auto-suggested normalized spelling, Arabizi variant, MSA equivalent, clinical term, severity, duration, and optional voice audio across all 69 Algerian wilayas.',
      originalLabel: 'Original Expression (RTL)',
      mappedLabel: 'MSA & Clinical Mapping',
      step2Title: '02. Dual-Physician Consensus',
      step2Desc:
        'Two independent verified doctors review each submission, attach ICD-10 / SNOMED / HPO codes, refine MSA & medical terms, and log every edit.',
      gov1Title: 'One-to-Many Symptom Graph & Privacy',
      gov1Desc:
        'Contributors accept an ethics & non-PII consent before their first submission. Never enter personal data or real patient cases.',
      gov2Title: 'LLM Chat JSONL & Wilaya Train/Test Split',
      gov2Desc:
        'Administrators export verified records as chat fine-tuning JSONL or CSV with held-out wilaya train/test splits.',
      footerBrand: 'MedQuest Research Initiative',
      footerNote: 'Non-diagnostic Algerian Darija clinical linguistics dataset',
    },
    status: {
      all: 'All',
      draft: 'Draft',
      drafts: 'Drafts',
      pending: 'Pending',
      verified: 'Verified',
      needs_edit: 'Needs Edit',
      rejected: 'Rejected',
    },
    dashboard: {
      workspace: 'Research Workspace',
      verifiedPhysician: 'Verified Physician',
      welcome: 'Welcome',
      newExpression: 'Add Expression',
      myTotal: 'My Total Contributions',
      verifiedCount: 'verified',
      pendingCount: 'pending',
      needsEditCount: 'Needs Edit',
      editableNote: 'Editable or deletable in My Contributions',
      verifiedCorpus: 'Verified Corpus Entries',
      acrossWilayas: 'Covered',
      wilayasUnit: 'of 69 wilayas',
      reviewQueue: 'Physician Review Queue',
      locked: 'Locked',
      eligibleReview: 'Awaiting independent review',
      requiresVerified: 'Requires verified physician status',
      cardStudioTitle: 'Contribution Studio',
      cardStudioDesc:
        'Pick a common symptom prompt or enter a new Darija expression with MSA, clinical term, wilaya, and optional audio.',
      cardExplorerTitle: 'Research Explorer',
      cardExplorerDesc:
        'Browse verified expressions, inspect per-expression wilaya distribution tables, and download CSV.',
      cardReviewTitle: 'Physician Review Dashboard',
      cardReviewDesc:
        'Filter by wilaya, status, and symptom; add ICD-10/SNOMED/HPO codes; and record independent 2-doctor verification.',
      cardVerifyTitle: 'Physician Verification',
      cardVerifyPending:
        'Your medical credentials are currently awaiting administrator verification.',
      cardVerifyPrompt:
        'Licensed physicians can submit institution and registration details for reviewer access.',
      underrepTitle: 'Regional Coverage & Under-represented Wilayas',
      underrepSub: 'Focus data collection on regions with fewer documented expressions:',
      protocolTitle: 'Privacy, Consent & Non-Diagnostic Disclaimer',
      protocolDesc:
        'Only enter general dialectal expressions — never enter personal data, patient names, phone numbers, or real identifiable patient cases. This dataset does not provide medical diagnosis or medical advice.',
    },
    studio: {
      editingPrefix: 'Editing Submission',
      newRecordKicker: 'RTL Mobile-First Dialect Entry',
      title: 'Contribution Studio',
      subtitle:
        'Document how symptoms are expressed in Algerian Darija across all 69 wilayas.',
      consentBannerTitle: 'Research Ethics & Non-PII Consent Required',
      consentBannerBody:
        'Before your first contribution, please confirm: I will only submit linguistic expressions, never personal data, phone numbers, or real patient cases. I understand this dataset does not provide medical diagnosis or medical advice.',
      consentAcceptBtn: 'I Agree & Continue',
      consentAcceptedNote: 'Ethics consent recorded on your researcher profile.',
      promptsTitle: 'Suggested Common Symptoms (Tap to pre-fill)',
      promptsSub:
        'Help map how people in your wilaya describe these common symptoms:',
      duplicateTitle: 'Similar Darija expression already exists',
      duplicateSub:
        'Instead of creating a duplicate, confirm you also use this expression in your wilaya:',
      alsoSayBtn: 'I also say this (with my wilaya)',
      alsoSayDone: 'Recorded! Your wilaya has been added to this expression.',
      cancelEdit: 'Cancel Edit',
      reviewerRequest: 'Physician Revision Request',
      noPiiError:
        'Please confirm this entry contains only dialect expressions and zero personal data or real patient cases.',
      savedReviewSuccess:
        'Expression submitted for two-physician verification.',
      savedDraftSuccess: 'Draft saved to My Contributions.',
      sec1Title: '01. Darija Expression & Linguistic Variants',
      darijaRawLabel: 'darija_raw (Arabic script required)',
      darijaRawPlaceholder: 'مثال: راسي راه يدور بيّا / كرشي راهي توجعني',
      darijaNormLabel: 'darija_normalized (Auto-suggested, editable)',
      darijaNormPlaceholder: 'راسي راه يدور بيا',
      latinLabel: 'latin_variant / Arabizi (Optional)',
      latinPlaceholder: 'e.g., rasi rah ydor biya',
      exampleLabel: 'example_sentence (Full natural patient sentence)',
      examplePlaceholder:
        'مثال: كي نوقف في الصباح راسي راه يدور بيّا ونحس روحي راح نطيح.',
      audioLabel: 'audio_recording (Optional pronunciation)',
      recordStart: 'Record Voice',
      recordStop: 'Stop Recording',
      recordClear: 'Remove Audio',
      uploadAudio: 'Upload Audio',
      sec2Title: '02. Symptom Mapping & Clinical Details',
      msaLabel: 'msa (Modern Standard Arabic equivalent)',
      msaPlaceholder: 'مثال: الدوار / صداع الرأس',
      medicalTermLabel: 'medical_term (French or English clinical term)',
      medicalTermPlaceholder: 'e.g., Vertigo / Headache / Pyrosis',
      bodyPartLabel: 'body_part',
      severityLabel: 'severity',
      durationLabel: 'duration',
      usageTypeLabel: 'usage_type',
      sec3Title: '03. Geographic Origin & Speaker Context (69 Wilayas)',
      wilayaLabel: 'wilaya (Official 69 Wilayas)',
      communeLabel: 'commune (Optional)',
      communePlaceholder: 'e.g., Bab El Oued, Bou Saâda',
      regionLabel: 'region',
      varietyLabel: 'Dialect Variety',
      ageLabel: 'speaker_age_range (Optional)',
      genderLabel: 'speaker_gender (Optional)',
      contextLabel: 'Usage Context Notes (Optional)',
      contextPlaceholder: 'Any regional nuances or clinical context...',
      piiConfirmLabel:
        'I confirm I am entering only linguistic expressions — never personal data or real patient cases — and understand this dataset provides no medical diagnosis or advice.',
      saveDraft: 'Save Draft',
      saving: 'Saving...',
      resubmit: 'Update & Resubmit',
      submitReview: 'Submit for Review',
    },
    mine: {
      title: 'My Contributions',
      subtitle:
        'Edit or delete your pending/draft entries, or revise records marked Needs Edit.',
      refresh: 'Refresh',
      addExpression: 'Add Expression',
      emptyTitle: 'No submissions in this category',
      emptyDesc:
        'Use Contribution Studio to add your first Algerian Darija symptom expression.',
      openStudio: 'Open Contribution Studio',
      mappedSymptom: 'Symptom:',
      msaPrefix: 'MSA:',
      edit: 'Edit',
      delete: 'Delete',
      confirmDelete: 'Confirm Delete',
      cancelDelete: 'Cancel',
      exampleSentence: 'Example Sentence',
      reviewerNote: 'Physician Note:',
      flaggedNotice: 'Auto-flagged for quality check',
    },
    review: {
      lockedTitle: 'Verified Physician Access Required',
      lockedDesc:
        'Only administrator-verified physicians may review expressions, attach ICD-10/SNOMED/HPO codes, and verify entries.',
      submitCreds: 'Submit Physician Credentials',
      title: 'Physician Review Dashboard',
      subtitle:
        'Two independent verified physicians are required to finalize each entry.',
      refreshQueue: 'Refresh',
      filterStatus: 'Status',
      filterWilaya: 'Wilaya',
      filterSymptom: 'Filter by symptom or Darija...',
      emptyTitle: 'No entries match current review filters',
      emptyDesc: 'Try changing the status, wilaya, or symptom filter.',
      ownSubmission: 'Own entry (self-review blocked)',
      alreadyReviewed: 'You reviewed this (awaiting 2nd physician)',
      flaggedBadge: 'Quality Flagged',
      agreementLabels: {
        awaiting_reviews: '0/2 Reviews · Awaiting Reviewers',
        awaiting_second: '1/2 Reviews · Awaiting 2nd Independent Physician',
        agreed_verified: '2/2 Full Agreement · Verified',
        agreed_rejected: '2/2 Full Agreement · Rejected',
        disagreement: 'Reviewer Split · Disagreement (Needs Edit)',
      },
      standardCodeLabel: 'Standard Code (ICD-10, SNOMED CT, or HPO)',
      standardCodePlaceholder: 'e.g., ICD-10: R42 or SNOMED: 399153001',
      correctMsaLabel: 'Correct / Confirm MSA Equivalent',
      correctTermLabel: 'Correct / Confirm Clinical Term',
      notesLabel: 'Clinical Review Notes (Logged in Audit Trail)',
      notesPlaceholder:
        'Document clinical verification rationale, code justification, or requested edits...',
      verifyBtn: 'Verify Entry',
      needsEditBtn: 'Needs Edit',
      rejectBtn: 'Reject',
      priorReviewsTitle: 'Independent Physician Reviews',
    },
    explorer: {
      kicker: 'One-to-Many Symptom Lexicon · Verified Entries Only',
      title: 'Research Explorer',
      subtitle:
        'Explore verified Algerian Darija symptom expressions and which wilayas use each phrase.',
      downloadCsv: 'Download CSV',
      exportingCsv: 'Exporting CSV...',
      searchPlaceholder: 'Search Darija, MSA, symptom, or ICD/SNOMED code...',
      allWilayas: 'All 69 Wilayas',
      allRegions: 'All Regions',
      allDomains: 'All Medical Domains',
      includeDemo: 'Include clearly labeled Demonstration Sample records',
      matchedRecords: 'verified expressions',
      matchedRecord: 'verified expression',
      geoDist: 'Wilaya Coverage Progress (69 Wilayas)',
      colDarija: 'Darija & Example Sentence',
      colMapping: 'MSA · Medical Term · Code',
      colWilayas: 'Wilayas Using Expression',
      colDetails: 'Clinical Metadata',
      demoTag: 'Demo Sample',
      emptyTitle: 'No verified expressions match your filters',
      emptyDesc:
        'Adjust filters or complete two-physician verification in the Reviewer Dashboard.',
    },
    admin: {
      title: 'Admin, Verification & LLM Dataset Export',
      subtitle:
        'Verify physicians, manage roles, audit edits, and export fine-tuning JSONL / CSV with wilaya train/test splits.',
      loadDemo: 'Load Sample Demo Corpus',
      clearDemo: 'Clear Demo Corpus',
      refresh: 'Refresh',
      usersTab: 'Users & Verification',
      exportTab: 'LLM Fine-Tuning Export',
      auditTab: 'Audit Log',
      exportTitle: 'Export Verified Entries for LLM Fine-Tuning',
      exportDesc:
        'Exports ONLY physician-verified entries (2/2 consensus). Split by wilaya ensures held-out test wilayas never appear in the training file.',
      splitLabel: 'Dataset Split (by Wilaya)',
      splitAll: 'All Verified Entries',
      splitTrain: 'Train Split (Excluding Test Wilayas)',
      splitTest: 'Test Split (Held-out Wilayas Only)',
      testWilayasLabel: 'Held-out Test Wilaya Codes (comma-separated, optional)',
      testWilayasPlaceholder: 'Leave empty for default 20% holdout (01,05,08,13,19,23,27,31,36,42,47,55,61,68)',
      exportJsonlBtn: 'Export JSONL (Chat Format)',
      exportCsvBtn: 'Export CSV',
      colUser: 'Researcher / Clinician',
      colRole: 'Role',
      colVerification: 'Physician Verification',
      colCreds: 'Credentials Submitted',
      colActions: 'Actions',
      verifiedPhysician: 'Verified Physician',
      pendingVerification: 'Pending Verification',
      declined: 'Declined',
      unverified: 'Unverified',
      noneSubmitted: 'None submitted',
      verifyDoctor: 'Verify Doctor',
      revoke: 'Revoke',
      decline: 'Decline',
      colTime: 'Timestamp',
      colActor: 'Actor',
      colAction: 'Action',
      colTarget: 'Target',
      colMeta: 'Metadata',
    },
    profile: {
      title: 'Profile & Verification',
      subtitle:
        'View your role, ethics consent status, and physician verification credentials.',
      roleLabel: 'Role:',
      verifiedPhysician: 'Verified Physician',
      verificationLabel: 'Verification:',
      adminNote: 'Administrator Note:',
      applyTitle: 'Apply for Verified Physician Reviewer Status',
      applySub:
        'Submitting credentials queues your profile for administrator approval.',
      specialtyLabel: 'Medical Specialty',
      specialtyPlaceholder: 'e.g., Internal Medicine, Family Medicine',
      institutionLabel: 'Hospital / University Institution',
      institutionPlaceholder: 'e.g., CHU Mustapha Pacha, Algiers',
      licenseLabel: 'Ordre des Médecins / Practice Registration Reference',
      licensePlaceholder: 'Registration ID or institutional verification reference',
      submitting: 'Submitting...',
      updateApp: 'Update Verification Application',
      submitApp: 'Submit Credentials for Review',
      submittedSuccess:
        'Credentials submitted. An administrator will verify your physician status.',
    },
    common: {
      retry: 'Retry Connection',
      profileSyncError: 'Unable to synchronize researcher profile',
    },
  },
  ar: {
    brand: 'MedQuest',
    switchToLangLabel: 'English',
    switchToLangAria: 'التبديل إلى اللغة الإنجليزية',
    nav: {
      methodology: 'المنهجية',
      governance: 'الحوكمة',
      researchCorpus: 'المدونة البحثية',
      ethics: 'الأخلاقيات',
      dashboard: 'لوحة التحكم',
      studio: 'إضافة تعبير',
      myContributions: 'مساهماتي',
      researchExplorer: 'مستكشف البحث',
      reviewCenter: 'مراجعة الأطباء',
      admin: 'الإدارة والتصدير',
      profile: 'الملف والتوثيق',
    },
    auth: {
      signInWithGoogle: 'دخول عبر Google',
      continueWithGoogle: 'المتابعة عبر Google',
      connecting: 'جارٍ الاتصال...',
      signingIn: 'جارٍ تسجيل الدخول...',
      signOut: 'تسجيل الخروج',
      initializing: 'جارٍ تهيئة مساحة عمل MedQuest...',
    },
    theme: {
      light: 'فاتح',
      dark: 'داكن',
      toLight: 'التبديل إلى المظهر الفاتح',
      toDark: 'التبديل إلى المظهر الداكن',
    },
    landing: {
      kicker: 'مدونة الأعراض بالدارجة الجزائرية · 69 ولاية · تدريب النماذج اللغوية',
      heroTitle:
        'جمع وتوثيق التعبيرات الطبية باللهجة الجزائرية لتدريب النماذج اللغوية.',
      heroDesc:
        'تربط منصة MedQuest تعبيرات الأعراض عبر 69 ولاية جزائرية بمرادفها في العربية الفصحى والمصطلح الطبي والرموز القياسية بمراجعة مستقلة من طبيبين.',
      reviewProtocol: 'البروتوكول البحثي',
      disclaimer:
        'مجموعة بيانات بحثية ولغوية فقط. لا تقدم تشخيصاً طبياً ولا استشارة علاجية.',
      heroFallbackTitle: 'منصة MedQuest للأبحاث اللغوية الطبية',
      approvedEntries: 'سجلات معتمدة',
      wilayasRepresented: 'الولايات الممثلة (من 69)',
      verifiedReviewers: 'أطباء مراجعون موثّقون',
      methodologyTitle:
        'من التعبير الشعبي إلى بيانات تدريب معتمدة طبياً',
      methodologyDesc:
        'يرتبط العرض الطبي الواحد بعدة تعبيرات جهوية. تُدمج التكرارات بتأكيد الولاية، ويراجع كل سجل طبيبان مستقلان.',
      step1Title: '01. توثيق التعبير بالدارجة واكتشاف التكرار',
      step1Desc:
        'يدخل المساهم التعبير بالخط العربي، مع تهجئة معيارية مقترحة تلقائياً، والكتابة اللاتينية، والمرادف الفصيح، والمصطلح الطبي، والشدة، والمدة، وتسجيل صوتي اختياري عبر 69 ولاية.',
      originalLabel: 'التعبير بالدارجة (RTL)',
      mappedLabel: 'المرادف الفصيح والمصطلح الطبي',
      step2Title: '02. مراجعة مستقلة من طبيبين',
      step2Desc:
        'يراجع طبيبان موثّقان كل سجل، ويضيفان رمز ICD-10 أو SNOMED أو HPO مع تصحيح الفصحى والمصطلح الطبي وتوثيق سجل التعديلات.',
      gov1Title: 'نموذج العرض الواحد ومتعدد التعبيرات والخصوصية',
      gov1Desc:
        'موافقة أخلاقية إلزامية قبل المساهمة الأولى: يُمنع إدخال أي بيانات شخصية أو حالات مرضى حقيقية.',
      gov2Title: 'تصدير JSONL لتدريب LLM وتقسيم الولايات',
      gov2Desc:
        'يصدّر المشرف السجلات المعتمدة بصيغة JSONL للمحادثة أو CSV مع فصل ولايات الاختبار عن التدريب.',
      footerBrand: 'مبادرة MedQuest البحثية',
      footerNote: 'مدونة بحثية غير تشخيصية للهجة الجزائرية',
    },
    status: {
      all: 'الكل',
      draft: 'مسودة',
      drafts: 'المسودات',
      pending: 'قيد المراجعة',
      verified: 'معتمد',
      needs_edit: 'يحتاج تعديلاً',
      rejected: 'مرفوض',
    },
    dashboard: {
      workspace: 'مساحة العمل البحثية',
      verifiedPhysician: 'طبيب موثّق',
      welcome: 'مرحباً،',
      newExpression: 'إضافة تعبير جديد',
      myTotal: 'إجمالي مساهماتي',
      verifiedCount: 'معتمد',
      pendingCount: 'قيد المراجعة',
      needsEditCount: 'يحتاج تعديلاً',
      editableNote: 'قابل للتعديل أو الحذف في مساهماتي',
      verifiedCorpus: 'السجلات المعتمدة',
      acrossWilayas: 'التغطية',
      wilayasUnit: 'من 69 ولاية',
      reviewQueue: 'قائمة مراجعة الأطباء',
      locked: 'مقفل',
      eligibleReview: 'بانتظار المراجعة المستقلة',
      requiresVerified: 'يتطلب توثيق صفة طبيب',
      cardStudioTitle: 'إضافة تعبير طبي',
      cardStudioDesc:
        'اختر من الأعراض الشائعة أو أضف تعبيراً جديداً بالدارجة مع الفصحى والمصطلح والولاية والصوت.',
      cardExplorerTitle: 'مستكشف البحث',
      cardExplorerDesc:
        'تصفح السجلات المعتمدة وشاهد جدول الولايات التي تستعمل كل تعبير وصدّر CSV.',
      cardReviewTitle: 'لوحة مراجعة الأطباء',
      cardReviewDesc:
        'تصفية حسب الولاية والحالة والعرض، وإضافة رموز ICD-10/SNOMED/HPO ومراجعة الطبيبين.',
      cardVerifyTitle: 'توثيق صفة الطبيب',
      cardVerifyPending:
        'وثائقك الطبية قيد المراجعة حالياً من قبل الإدارة.',
      cardVerifyPrompt:
        'يمكن للأطباء المرخّصين تقديم بيانات المؤسسة والاعتماد للحصول على صلاحية المراجعة.',
      underrepTitle: 'تغطية الولايات والمناطق الأقل تمثيلاً',
      underrepSub: 'الأولوية لجمع التعبيرات من المناطق الأقل تغطية:',
      protocolTitle: 'تنبيه الخصوصية والأخلاقيات وعدم التشخيص',
      protocolDesc:
        'أدخل التعبيرات اللغوية فقط — يُمنع إدخال أي بيانات شخصية أو أسماء أو أرقام هواتف أو حالات مرضى حقيقية. هذه المنصة لا تقدم تشخيصاً طبياً أو نصيحة علاجية.',
    },
    studio: {
      editingPrefix: 'تعديل المساهمة',
      newRecordKicker: 'نموذج إدخال عربي متوافق مع الجوال (RTL)',
      title: 'استوديو إضافة التعبيرات',
      subtitle:
        'سجّل كيف يُعبَّر عن الأعراض الصحية بالدارجة الجزائرية عبر الولايات الـ 69.',
      consentBannerTitle: 'الموافقة الأخلاقية وحماية الخصوصية (مرة واحدة)',
      consentBannerBody:
        'قبل مساهمتك الأولى، يُرجى التأكيد: سأدخل تعبيرات لغوية فقط ولن أدخل أي بيانات شخصية أو حالات مرضى حقيقية، وأدرك أن هذه المجموعة البحثية لا تقدم تشخيصاً طبياً أو نصيحة علاجية.',
      consentAcceptBtn: 'أوافق وأبدأ المساهمة',
      consentAcceptedNote: 'تم تسجيل موافقتك الأخلاقية.',
      promptsTitle: 'أعراض شائعة مقترحة (اضغط لملء البيانات تلقائياً)',
      promptsSub:
        'ساعدنا في توثيق طريقة التعبير عن هذه الأعراض في ولايتك:',
      duplicateTitle: 'يوجد تعبير مشابه مسجّل مسبقاً',
      duplicateSub:
        'بدلاً من إنشاء سجل مكرر، يمكنك تأكيد أنك تستعمل هذا التعبير في ولايتك:',
      alsoSayBtn: 'أنا أيضاً أقول هذا (بولايتي)',
      alsoSayDone: 'تم! أُضيفت ولايتك إلى هذا التعبير.',
      cancelEdit: 'إلغاء التعديل',
      reviewerRequest: 'ملاحظة الطبيب المراجع',
      noPiiError:
        'يرجى التأكيد على إدخال التعبيرات اللغوية فقط دون أي بيانات شخصية أو حالات مرضى.',
      savedReviewSuccess: 'تم إرسال التعبير للمراجعة المستقلة من طبيبين.',
      savedDraftSuccess: 'تم حفظ المسودة في مساهماتي.',
      sec1Title: '01. التعبير بالدارجة والمتغيرات اللغوية',
      darijaRawLabel: 'التعبير بالدارجة (darija_raw — خط عربي مطلوب)',
      darijaRawPlaceholder: 'مثال: راسي راه يدور بيّا / كرشي راهي توجعني',
      darijaNormLabel: 'التهجئة المعيارية (darija_normalized — مقترحة وتقبل التعديل)',
      darijaNormPlaceholder: 'راسي راه يدور بيا',
      latinLabel: 'الكتابة اللاتينية / عربيزي (latin_variant — اختياري)',
      latinPlaceholder: 'مثال: rasi rah ydor biya',
      exampleLabel: 'جملة طبيعية كاملة كما يقولها المريض (example_sentence)',
      examplePlaceholder:
        'مثال: كي نوقف في الصباح راسي راه يدور بيّا ونحس روحي راح نطيح.',
      audioLabel: 'تسجيل صوتي للنطق (audio_recording — اختياري)',
      recordStart: 'بدء التسجيل',
      recordStop: 'إيقاف التسجيل',
      recordClear: 'حذف الصوت',
      uploadAudio: 'رفع ملف صوتي',
      sec2Title: '02. ربط العرض الطبي والتفاصيل السريرية',
      msaLabel: 'المرادف بالعربية الفصحى (msa)',
      msaPlaceholder: 'مثال: الدوار / الصداع / حرقة المعدة',
      medicalTermLabel: 'المصطلح الطبي بالفرنسية أو الإنجليزية (medical_term)',
      medicalTermPlaceholder: 'مثال: Vertigo / Headache',
      bodyPartLabel: 'العضو / المنطقة الجسدية (body_part)',
      severityLabel: 'الشدة (severity)',
      durationLabel: 'المدة (duration)',
      usageTypeLabel: 'مصدر الاستخدام (usage_type)',
      sec3Title: '03. الأصل الجغرافي وسياق المتحدث (69 ولاية)',
      wilayaLabel: 'الولاية (القائمة الرسمية لـ 69 ولاية)',
      communeLabel: 'البلدية (commune — اختياري)',
      communePlaceholder: 'مثال: باب الوادي، بوسعادة',
      regionLabel: 'الإقليم (region)',
      varietyLabel: 'التنوع اللهجي',
      ageLabel: 'الفئة العمرية للمتحدث (اختياري)',
      genderLabel: 'جنس المتحدث (اختياري)',
      contextLabel: 'ملاحظات السياق (اختياري)',
      contextPlaceholder: 'أي تفاصيل لهجية أو سياقية إضافية...',
      piiConfirmLabel:
        'أؤكد أنني أدخل تعبيرات لغوية فقط — ولا أدخل أي بيانات شخصية أو حالات مرضى حقيقية — وأدرك أن المنصة لا تقدم تشخيصاً طبياً.',
      saveDraft: 'حفظ كمسودة',
      saving: 'جارٍ الحفظ...',
      resubmit: 'تحديث وإعادة الإرسال',
      submitReview: 'إرسال للمراجعة',
    },
    mine: {
      title: 'مساهماتي',
      subtitle:
        'يمكنك تعديل أو حذف مساهماتك المعلقة والمسودات، أو تعديل ما طُلب مراجعته.',
      refresh: 'تحديث',
      addExpression: 'إضافة تعبير',
      emptyTitle: 'لا توجد مساهمات في هذا التصنيف',
      emptyDesc:
        'انتقل إلى استوديو الإضافة لتوثيق أول تعبير طبي بالدارجة.',
      openStudio: 'فتح استوديو الإضافة',
      mappedSymptom: 'العرض الطبي:',
      msaPrefix: 'الفصحى:',
      edit: 'تعديل',
      delete: 'حذف',
      confirmDelete: 'تأكيد الحذف',
      cancelDelete: 'إلغاء',
      exampleSentence: 'الجملة المثالية',
      reviewerNote: 'ملاحظة الطبيب:',
      flaggedNotice: 'موسوم تلقائياً لفحص الجودة',
    },
    review: {
      lockedTitle: 'يتطلب صلاحية طبيب موثّق',
      lockedDesc:
        'يُسمح فقط للأطباء الموثّقين من الإدارة بمراجعة التعبيرات وإضافة رموز ICD-10/SNOMED/HPO واعتماد السجلات.',
      submitCreds: 'تقديم وثائق الطبيب',
      title: 'لوحة مراجعة الأطباء',
      subtitle:
        'يتطلب اعتماد كل سجل مراجعة مستقلة من طبيبين موثّقين.',
      refreshQueue: 'تحديث',
      filterStatus: 'الحالة',
      filterWilaya: 'الولاية',
      filterSymptom: 'بحث حسب العرض أو الدارجة...',
      emptyTitle: 'لا توجد سجلات مطابقة للتصفية',
      emptyDesc: 'غيّر خيارات الحالة أو الولاية أو البحث.',
      ownSubmission: 'مساهمتك الخاصة (المراجعة الذاتية ممنوعة)',
      alreadyReviewed: 'تمت مراجعتك (بانتظار الطبيب الثاني)',
      flaggedBadge: 'تنبيه جودة',
      agreementLabels: {
        awaiting_reviews: '0/2 مراجعات · بانتظار المراجعين',
        awaiting_second: '1/2 مراجعات · بانتظار طبيب مستقل ثانٍ',
        agreed_verified: '2/2 توافق تام · معتمد',
        agreed_rejected: '2/2 توافق تام · مرفوض',
        disagreement: 'اختلاف بين المراجعين · يحتاج تعديلاً',
      },
      standardCodeLabel: 'الرمز الطبي القياسي (ICD-10 أو SNOMED أو HPO)',
      standardCodePlaceholder: 'مثال: ICD-10: R42 أو SNOMED: 399153001',
      correctMsaLabel: 'تصحيح / تأكيد المرادف الفصيح (MSA)',
      correctTermLabel: 'تصحيح / تأكيد المصطلح الطبي',
      notesLabel: 'ملاحظات المراجعة الطبية (تُسجّل في سجل التدقيق)',
      notesPlaceholder:
        'اكتب المبرر السريري أو سبب التصحيح أو طلب التعديل...',
      verifyBtn: 'اعتماد السجل',
      needsEditBtn: 'يحتاج تعديلاً',
      rejectBtn: 'رفض',
      priorReviewsTitle: 'مراجعات الأطباء المستقلة',
    },
    explorer: {
      kicker: 'معجم الأعراض (واحد لمتعدد) · السجلات المعتمدة فقط',
      title: 'مستكشف البحث',
      subtitle:
        'استعرض التعبيرات المعتمدة والولايات التي تستعمل كل تعبير.',
      downloadCsv: 'تصدير CSV',
      exportingCsv: 'جارٍ تصدير CSV...',
      searchPlaceholder: 'ابحث في الدارجة أو الفصحى أو العرض أو الرمز...',
      allWilayas: 'كل الولايات (69)',
      allRegions: 'كل الأقاليم',
      allDomains: 'كل التخصصات',
      includeDemo: 'تضمين السجلات التجريبية الموسومة بوضوح',
      matchedRecords: 'تعبيراً معتمداً',
      matchedRecord: 'تعبير معتمد',
      geoDist: 'تقدم التغطية عبر الولايات (69 ولاية)',
      colDarija: 'التعبير بالدارجة والجملة',
      colMapping: 'الفصحى · المصطلح · الرمز',
      colWilayas: 'الولايات المستعملة للتعبير',
      colDetails: 'البيانات السريرية',
      demoTag: 'نموذج تجريبي',
      emptyTitle: 'لا توجد تعبيرات معتمدة مطابقة',
      emptyDesc:
        'عدّل الفلاتر أو أتمم مراجعة الطبيبين في لوحة المراجعة.',
    },
    admin: {
      title: 'الإدارة والتوثيق وتصدير بيانات التدريب',
      subtitle:
        'توثيق الأطباء، إدارة الأدوار، سجل التدقيق، وتصدير JSONL وCSV مع تقسيم Train/Test حسب الولاية.',
      loadDemo: 'تحميل بيانات تجريبية',
      clearDemo: 'حذف البيانات التجريبية',
      refresh: 'تحديث',
      usersTab: 'المستخدمون والتوثيق',
      exportTab: 'تصدير تدريب LLM',
      auditTab: 'سجل التدقيق',
      exportTitle: 'تصدير السجلات المعتمدة لتدريب النماذج اللغوية (LLM)',
      exportDesc:
        'يصدّر السجلات المعتمدة فقط (توافق 2/2). تقسيم الولايات يضمن عدم ظهور ولايات الاختبار في ملف التدريب.',
      splitLabel: 'تقسيم البيانات (حسب الولاية)',
      splitAll: 'كل السجلات المعتمدة',
      splitTrain: 'بيانات التدريب (Train — دون ولايات الاختبار)',
      splitTest: 'بيانات الاختبار (Test — ولايات الاختبار فقط)',
      testWilayasLabel: 'رموز ولايات الاختبار المعزولة (اختياري، مفصولة بفاصلة)',
      testWilayasPlaceholder: 'اتركه فارغاً للتقسيم الافتراضي (20% من الولايات)',
      exportJsonlBtn: 'تصدير JSONL (صيغة المحادثة)',
      exportCsvBtn: 'تصدير CSV',
      colUser: 'الباحث / الطبيب',
      colRole: 'الدور',
      colVerification: 'توثيق الطبيب',
      colCreds: 'الوثائق المقدمة',
      colActions: 'الإجراءات',
      verifiedPhysician: 'طبيب موثّق',
      pendingVerification: 'بانتظار التحقق',
      declined: 'مرفوض',
      unverified: 'غير موثّق',
      noneSubmitted: 'لا توجد وثائق',
      verifyDoctor: 'توثيق الطبيب',
      revoke: 'سحب التوثيق',
      decline: 'رفض',
      colTime: 'التاريخ والوقت',
      colActor: 'الفاعل',
      colAction: 'الإجراء',
      colTarget: 'الهدف',
      colMeta: 'التفاصيل',
    },
    profile: {
      title: 'الملف الشخصي والتوثيق',
      subtitle:
        'استعرض دور حسابك وحالة الموافقة وقدم وثائقك الطبية لطلب صلاحية المراجعة.',
      roleLabel: 'الدور:',
      verifiedPhysician: 'طبيب موثّق',
      verificationLabel: 'حالة التوثيق:',
      adminNote: 'ملاحظة الإدارة:',
      applyTitle: 'التقديم للحصول على صفة طبيب مراجع موثّق',
      applySub:
        'يرسل تقديم الوثائق ملفك لموافقة الإدارة.',
      specialtyLabel: 'التخصص الطبي',
      specialtyPlaceholder: 'مثال: الطب الباطني، طب الأسرة',
      institutionLabel: 'المستشفى / المؤسسة',
      institutionPlaceholder: 'مثال: المركز الاستشفائي الجامعي مصطفى باشا',
      licenseLabel: 'رقم التسجيل في عمادة الأطباء / المرجع المهني',
      licensePlaceholder: 'رقم التسجيل أو المرجع المؤسسي للتحقق',
      submitting: 'جارٍ الإرسال...',
      updateApp: 'تحديث طلب التوثيق',
      submitApp: 'إرسال الوثائق للمراجعة',
      submittedSuccess:
        'تم إرسال الوثائق. ستقوم الإدارة بالتحقق من صفتك الطبية.',
    },
    common: {
      retry: 'إعادة المحاولة',
      profileSyncError: 'تعذر مزامنة ملف الباحث',
    },
  },
} as const;

type Translations = typeof TRANSLATIONS.en;

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  toggleLang: () => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    if (typeof window === 'undefined') return 'en';
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'ar' ? 'ar' : 'en';
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const setLang = (next: AppLanguage) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'en' ? 'ar' : 'en'));

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t: TRANSLATIONS[lang] as Translations,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
