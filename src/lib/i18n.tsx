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
      reviewCenter: 'Doctor Review Center',
      admin: 'Admin Verification',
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
      kicker: 'Algerian Dialect Clinical Linguistics · ar-DZ Research Platform',
      heroTitle:
        'Documenting Algerian Darija symptom expressions for clinical research.',
      heroDesc:
        'MedQuest enables medical students, clinicians, and linguistic researchers to capture authentic regional expressions across all 58 Algerian wilayas, pair them with standardized medical concepts, and publish physician-verified datasets.',
      reviewProtocol: 'Review Research Protocol',
      disclaimer:
        'Research documentation instrument only. Does not perform medical diagnosis or store patient identifiers.',
      heroFallbackTitle: 'MedQuest Clinical Linguistics Desk',
      approvedEntries: 'Approved Corpus Entries',
      wilayasRepresented: 'Algerian Wilayas Represented',
      verifiedReviewers: 'Verified Clinical Reviewers',
      methodologyTitle:
        'Structured workflow from field phrase to verified research record',
      methodologyDesc:
        'Every dialect submission preserves the original phrasing verbatim while routing clinical normalization through credentialed physician review.',
      step1Title: '01. Verbatim Dialect & Geographic Capture',
      step1Desc:
        'Contributors record the exact Arabic/Darija expression alongside a natural sentence, regional language variety (such as ar-DZ-alg, ar-DZ-ora, ar-DZ-con, or kab-DZ), wilaya code, commune, usage context, and information source. Original phrasing is never auto-rewritten.',
      originalLabel: 'Original Expression (RTL)',
      mappedLabel: 'Standardized Symptom Mapping',
      step2Title: '02. Physician Verification Gate',
      step2Desc:
        'Only administrator-verified doctors can approve, reject, or request revisions. Self-review is blocked at the server and transaction level, with every decision written to an immutable audit log.',
      gov1Title: 'Role Separation & Auditability',
      gov1Desc:
        'New accounts default to the Student / Contributor role. Physician credentials are reviewed and approved explicitly by platform administrators before clinical review permissions are granted.',
      gov2Title: 'Zero Patient Identifiers & Safe Exports',
      gov2Desc:
        'Patient names, phone numbers, and identifiable clinical charts are strictly excluded. The Research Explorer and CSV/JSON exports expose only physician-approved records without contributor identities or internal review notes.',
      footerBrand: 'MedQuest Research Initiative',
      footerNote: 'Non-diagnostic clinical linguistics corpus',
    },
    status: {
      all: 'All',
      draft: 'Draft',
      drafts: 'Drafts',
      pending_review: 'Pending Review',
      approved: 'Approved',
      needs_revision: 'Needs Revision',
      rejected: 'Rejected',
    },
    dashboard: {
      workspace: 'Research Workspace',
      verifiedPhysician: 'Verified Physician',
      welcome: 'Welcome',
      newExpression: 'New Expression',
      myTotal: 'My Total Submissions',
      approvedCount: 'approved',
      pendingCount: 'pending',
      revisionsRequested: 'Revisions Requested',
      editableNote: 'Editable in My Contributions',
      approvedCorpus: 'Approved Research Corpus',
      acrossWilayas: 'Across',
      wilayasUnit: 'wilayas',
      reviewQueue: 'Clinical Review Queue',
      locked: 'Locked',
      eligibleReview: 'Eligible for peer review',
      requiresVerified: 'Requires verified physician status',
      cardStudioTitle: 'Contribution Studio',
      cardStudioDesc:
        'Record an Algerian Darija symptom phrase, example sentence, wilaya metadata, and medical domain mapping.',
      cardExplorerTitle: 'Research Explorer',
      cardExplorerDesc:
        'Search approved dialect expressions by wilaya or domain, view regional distribution, and export CSV or JSON.',
      cardReviewTitle: 'Doctor Review Center',
      cardReviewDesc:
        'Audit pending dialect submissions from contributors, refine standardized symptom concepts, and publish approved records.',
      cardVerifyTitle: 'Physician Verification',
      cardVerifyPending:
        'Your medical credentials are currently awaiting administrator verification.',
      cardVerifyPrompt:
        'Licensed physicians can submit institution and registration details for review access.',
      protocolTitle: 'Clinical Research & Data Privacy Protocol',
      protocolDesc:
        'MedQuest is strictly a linguistic and clinical terminology research database—not a diagnostic tool. Never enter patient names, telephone numbers, national IDs, or identifiable medical charts. Always preserve the contributor’s verbatim Algerian Darija phrasing separately from standardized symptom mappings.',
    },
    studio: {
      editingPrefix: 'Editing Submission',
      newRecordKicker: 'New Dialect Record',
      title: 'Contribution Studio',
      subtitle:
        'Capture verbatim Algerian Darija symptom expressions separately from clinical normalization.',
      darijaInputDir: 'Darija Input',
      rtlLabel: 'RTL (Arabic)',
      ltrLabel: 'Auto / LTR',
      cancelEdit: 'Cancel Edit',
      reviewerRequest: 'Reviewer Revision Request',
      noPiiError:
        'Please confirm that zero patient names, phone numbers, or identifiable records are included.',
      savedReviewSuccess:
        'Contribution submitted to the physician verification queue.',
      savedDraftSuccess: 'Draft saved to My Contributions.',
      sec1Title: '01. Original Algerian Dialect Expression',
      sec1Sub:
        'Preserve the exact spoken wording before any standardized clinical mapping.',
      expressionLabel: 'Original Expression (Darija / Tamazight)',
      expressionPlaceholder:
        'Example: راسي راه يدور بيّا / الجاير راه يحرق في صدري',
      translitLabel: 'Latin Transliteration (Optional)',
      translitPlaceholder: 'e.g., Rasi rah ydor biya',
      varietyLabel: 'Language / Regional Variety',
      sentenceLabel: 'Example in a Natural Sentence',
      sentencePlaceholder:
        'Example: كي نوقف في الصباح راسي راه يدور بيّا ونحس روحي راح نطيح.',
      sec2Title: '02. Standardized Medical Concept (Research Entry Only)',
      sec2Sub:
        'Research categorization only — this is not a clinical diagnosis and will be verified by a physician.',
      domainLabel: 'Medical Domain / System',
      symptomLabel: 'Standardized Medical Symptom / Description',
      symptomPlaceholder: 'e.g., Postural Vertigo / Epigastric Pyrosis',
      contextLabel: 'Usage Context & Nuances',
      contextPlaceholder:
        'Describe when speakers use this expression (e.g., postprandial chest burning, exertional dyspnea, age group or register).',
      sec3Title: '03. Geographic Metadata & Collection Provenance',
      wilayaLabel: 'Wilaya',
      communeLabel: 'Commune / Local Area (Optional)',
      communePlaceholder: 'e.g., Bab El Oued, El Khroub',
      sourceLabel: 'Information Source',
      consentLabel: 'Consent / Collection Basis',
      piiConfirmPrefix: 'I confirm this record contains',
      piiConfirmBold:
        'no patient names, phone numbers, addresses, or identifiable clinical records',
      piiConfirmSuffix:
        ', and represents a research terminology entry rather than a medical diagnosis.',
      saveDraft: 'Save Draft',
      saving: 'Saving...',
      resubmit: 'Update & Resubmit for Review',
      submitReview: 'Submit for Physician Review',
    },
    mine: {
      title: 'My Contributions',
      subtitle:
        'Track review decisions on your submissions. Drafts and revision-requested entries can be edited.',
      refresh: 'Refresh',
      addExpression: 'Add Expression',
      emptyTitle: 'No submissions in this category',
      emptyDesc:
        'Document your first Algerian Darija symptom expression to submit it for verified physician review.',
      openStudio: 'Open Contribution Studio',
      mappedSymptom: 'Mapped Symptom:',
      edit: 'Edit',
      exampleSentence: 'Example Sentence',
      usageContext: 'Usage Context',
      reviewerNote: 'Physician Reviewer Note:',
    },
    review: {
      lockedTitle: 'Verified Physician Access Required',
      lockedDesc:
        'To protect clinical terminology quality, only administrator-verified physicians may approve, reject, or request changes on dialect submissions.',
      submitCreds: 'Submit Physician Credentials',
      title: 'Doctor Review Center',
      subtitle:
        'Verify dialect authenticity, refine standardized symptom concepts, and record auditable clinical decisions.',
      refreshQueue: 'Refresh Queue',
      emptyTitle: 'Review queue is clear',
      emptyDesc:
        'There are currently no submissions awaiting physician verification.',
      ownSubmission: 'Own submission (peer review required)',
      demoSample: 'Demonstration Sample',
      recordPrefix: 'Record',
      transliteration: 'Transliteration:',
      sentenceLabel: 'Natural Sentence Example',
      contextLabel: 'Usage Context',
      sourceConsentLabel: 'Source & Consent Basis',
      selfReviewBlocked:
        'Self-review is strictly prohibited. Another verified physician must evaluate your submission.',
      mappingLabel: 'Standardized Symptom Concept (Editable Clinical Mapping)',
      mappingHint: 'Contributor’s original Darija phrasing remains untouched.',
      notesLabel: 'Clinical Review Rationale (Required for Audit Log)',
      notesPlaceholder:
        'Document clinical rationale, symptom correspondence, or revision instructions for the contributor...',
      approveBtn: 'Approve & Publish',
      revisionBtn: 'Request Changes',
      rejectBtn: 'Reject',
    },
    explorer: {
      kicker: 'Privacy-Safe Public Corpus · Physician-Approved Only',
      title: 'Research Explorer',
      subtitle:
        'Contributor identities and internal clinical review notes are excluded from all views and exports.',
      downloadCsv: 'Download CSV',
      exportingCsv: 'Exporting CSV...',
      downloadJson: 'Download JSON',
      exportingJson: 'Exporting JSON...',
      searchPlaceholder: 'Search Darija, symptom, or context...',
      allWilayas: 'All Wilayas (58)',
      allDomains: 'All Medical Domains',
      allVarieties: 'All Varieties',
      includeDemo: 'Include clearly labeled Demonstration Sample records',
      matchedRecords: 'approved records matched',
      matchedRecord: 'approved record matched',
      geoDist: 'Geographic Distribution by Wilaya',
      wilayasWithApproved: 'wilayas with approved records',
      emptyTitle: 'No approved records match your filters',
      emptyDesc:
        'Adjust search filters or approve pending submissions in the Doctor Review Center.',
      colId: 'ID',
      colDarija: 'Darija Expression & Example',
      colSymptom: 'Standardized Symptom & Domain',
      colWilaya: 'Wilaya & Variety',
      colContext: 'Context & Source',
      demoTag: 'Demo Sample',
      sourcePrefix: 'Source:',
    },
    admin: {
      title: 'Admin & Doctor Verification',
      subtitle:
        'Verify physician credentials, manage contributor roles, and inspect immutable audit logs.',
      loadDemo: 'Load Sample Demo Corpus',
      clearDemo: 'Clear Demo Corpus',
      refresh: 'Refresh',
      usersTab: 'Users & Verification',
      auditTab: 'Audit Log',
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
        'Review your account role and submit physician credentials for clinical review eligibility.',
      roleLabel: 'Role:',
      verifiedPhysician: 'Verified Physician',
      verificationLabel: 'Verification:',
      adminNote: 'Administrator Note:',
      applyTitle: 'Apply for Verified Physician Reviewer Status',
      applySub:
        'Submitting credentials queues your profile for administrator approval. Roles cannot be self-assigned.',
      specialtyLabel: 'Medical Specialty',
      specialtyPlaceholder: 'e.g., Internal Medicine, Family Medicine',
      institutionLabel: 'Hospital / University Institution',
      institutionPlaceholder: 'e.g., CHU Mustapha Pacha, Algiers',
      licenseLabel:
        'Ordre des Médecins / Practice Registration Reference',
      licensePlaceholder:
        'Registration ID or institutional verification reference',
      submitting: 'Submitting...',
      updateApp: 'Update Verification Application',
      submitApp: 'Submit Credentials for Review',
      submittedSuccess:
        'Credentials submitted. An administrator will verify your physician status before clinical review access is enabled.',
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
      studio: 'استوديو المساهمة',
      myContributions: 'مساهماتي',
      researchExplorer: 'مستكشف البحث',
      reviewCenter: 'مركز مراجعة الأطباء',
      admin: 'تحقق الإدارة',
      profile: 'الملف والتحقق',
    },
    auth: {
      signInWithGoogle: 'تسجيل الدخول عبر Google',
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
      kicker: 'اللسانيات السريرية للهجة الجزائرية · منصة بحثية ar-DZ',
      heroTitle:
        'توثيق التعبيرات الطبية باللهجة الجزائرية لأغراض البحث العلمي.',
      heroDesc:
        'تتيح منصة MedQuest لطلبة الطب والأطباء والباحثين جمع التعبيرات الإقليمية الأصيلة عبر ولايات الجزائر الـ 58، وربطها بالمفاهيم الطبية المعيارية، ونشر مجموعات بيانات معتمدة من أطباء موثّقين.',
      reviewProtocol: 'مراجعة البروتوكول البحثي',
      disclaimer:
        'أداة توثيق بحثية فقط. لا تقدم تشخيصاً طبياً ولا تخزّن بيانات تعريفية للمرضى.',
      heroFallbackTitle: 'مكتب اللسانيات السريرية MedQuest',
      approvedEntries: 'سجلات معتمدة في المدونة',
      wilayasRepresented: 'الولايات الجزائرية الممثلة',
      verifiedReviewers: 'الأطباء المراجعون الموثّقون',
      methodologyTitle:
        'مسار عمل منظم من التعبير الميداني إلى السجل البحثي المعتمد',
      methodologyDesc:
        'تحافظ كل مساهمة على النص الأصلي كما ورد بالدارجة، مع تمرير التطبيع الطبي عبر مراجعة أطباء موثّقين.',
      step1Title: '01. توثيق التعبير الأصلي والجغرافيا اللغوية',
      step1Desc:
        'يسجل المساهم التعبير الدقيق باللهجة الجزائرية مع جملة طبيعية، والتنوع اللغوي الإقليمي (مثل ar-DZ-alg أو ar-DZ-ora أو ar-DZ-con أو kab-DZ)، والولاية والبلدية وسياق الاستعمال ومصدر المعلومة دون تعديل آلي للنص الأصلي.',
      originalLabel: 'التعبير الأصلي باللهجة',
      mappedLabel: 'العرض الطبي المعياري',
      step2Title: '02. بوابة اعتماد الأطباء الموثّقين',
      step2Desc:
        'يُسمح فقط للأطباء المعتمدين من الإدارة بقبول السجل أو رفضه أو طلب تعديله، مع منع المراجعة الذاتية على الخادم وتوثيق كل قرار في سجل التدقيق.',
      gov1Title: 'فصل الصلاحيات وسجل التدقيق',
      gov1Desc:
        'تبدأ الحسابات الجديدة بدور طالب / مساهم افتراضياً. يتم التحقق من وثائق الطبيب ومنح الصلاحية حصراً عبر الإدارة قبل تفعيل المراجعة السريرية.',
      gov2Title: 'حماية الخصوصية والتصدير الآمن',
      gov2Desc:
        'يُمنع جمع أسماء المرضى أو أرقام هواتفهم أو سجلاتهم التعريفية. يعرض مستكشف البحث وملفات CSV وJSON السجلات المعتمدة فقط دون كشف هوية المساهم أو الملاحظات الداخلية.',
      footerBrand: 'مبادرة MedQuest البحثية',
      footerNote: 'مدونة لسانيات سريرية غير تشخيصية',
    },
    status: {
      all: 'الكل',
      draft: 'مسودة',
      drafts: 'المسودات',
      pending_review: 'قيد المراجعة',
      approved: 'معتمد',
      needs_revision: 'يحتاج مراجعة',
      rejected: 'مرفوض',
    },
    dashboard: {
      workspace: 'مساحة العمل البحثية',
      verifiedPhysician: 'طبيب موثّق',
      welcome: 'مرحباً،',
      newExpression: 'تعبير جديد',
      myTotal: 'إجمالي مساهماتي',
      approvedCount: 'معتمد',
      pendingCount: 'قيد المراجعة',
      revisionsRequested: 'طلبات تعديل',
      editableNote: 'قابلة للتعديل في مساهماتي',
      approvedCorpus: 'المدونة البحثية المعتمدة',
      acrossWilayas: 'عبر',
      wilayasUnit: 'ولاية',
      reviewQueue: 'قائمة انتظار المراجعة الطبية',
      locked: 'مقفل',
      eligibleReview: 'متاحة لمراجعة الأقران',
      requiresVerified: 'يتطلب توثيق صفة طبيب',
      cardStudioTitle: 'استوديو المساهمة',
      cardStudioDesc:
        'سجّل تعبيراً باللهجة الجزائرية مع جملة طبيعية وبيانات الولاية والمجال الطبي.',
      cardExplorerTitle: 'مستكشف البحث',
      cardExplorerDesc:
        'ابحث في التعبيرات المعتمدة حسب الولاية أو التخصص واستعرض التوزيع الجغرافي وصدّر CSV أو JSON.',
      cardReviewTitle: 'مركز مراجعة الأطباء',
      cardReviewDesc:
        'راجع المساهمات المعلقة، حسّن المفهوم الطبي المعياري، واعتمد السجلات للنشر البحثي.',
      cardVerifyTitle: 'توثيق صفة الطبيب',
      cardVerifyPending:
        'وثائقك الطبية قيد المراجعة حالياً من قبل الإدارة.',
      cardVerifyPrompt:
        'يمكن للأطباء المرخّصين إرسال بيانات المؤسسة والتسجيل المهني لطلب صلاحية المراجعة.',
      protocolTitle: 'بروتوكول البحث العلمي وخصوصية البيانات',
      protocolDesc:
        'منصة MedQuest هي قاعدة بيانات بحثية للمصطلحات اللغوية والسريرية وليست أداة تشخيص طبي. يُمنع إدخال أسماء المرضى أو أرقام هواتفهم أو عناوينهم، مع الحفاظ دائماً على التعبير الشعبي الأصلي منفصلاً عن التصنيف الطبي المعياري.',
    },
    studio: {
      editingPrefix: 'تعديل المساهمة',
      newRecordKicker: 'سجل لهجي جديد',
      title: 'استوديو المساهمة',
      subtitle:
        'توثيق التعبيرات الشعبية باللهجة الجزائرية كما هي، مع فصلها عن التطبيع الطبي المعياري.',
      darijaInputDir: 'اتجاه الإدخال',
      rtlLabel: 'يمين لليسار (عربي)',
      ltrLabel: 'تلقائي / يسار لليمين',
      cancelEdit: 'إلغاء التعديل',
      reviewerRequest: 'ملاحظة المراجع لطلب التعديل',
      noPiiError:
        'يرجى التأكيد على خلو المساهمة من أسماء المرضى أو أرقام الهواتف أو أي معلومات تعريفية.',
      savedReviewSuccess: 'تم إرسال المساهمة إلى قائمة انتظار مراجعة الأطباء.',
      savedDraftSuccess: 'تم حفظ المسودة في مساهماتي.',
      sec1Title: '01. التعبير الأصلي باللهجة الجزائرية',
      sec1Sub: 'حافظ على الصياغة المنطوقة الدقيقة قبل أي تصنيف طبي معياري.',
      expressionLabel: 'التعبير الأصلي (الدارجة / الأمازيغية)',
      expressionPlaceholder:
        'مثال: راسي راه يدور بيّا / الجاير راه يحرق في صدري',
      translitLabel: 'النقل الصوتي اللاتيني (اختياري)',
      translitPlaceholder: 'مثال: Rasi rah ydor biya',
      varietyLabel: 'اللغة / التنوع الإقليمي',
      sentenceLabel: 'مثال في جملة طبيعية',
      sentencePlaceholder:
        'مثال: كي نوقف في الصباح راسي راه يدور بيّا ونحس روحي راح نطيح.',
      sec2Title: '02. العرض الطبي المعياري (إدخال بحثي فقط)',
      sec2Sub:
        'تصنيف بحثي فقط — لا يُعد تشخيصاً طبياً وسيتم تدقيقه من قبل طبيب موثّق.',
      domainLabel: 'المجال الطبي / الجهاز',
      symptomLabel: 'العرض الطبي المعياري أو وصفه',
      symptomPlaceholder: 'مثال: الدوار الوضعي / حرقة المعدة',
      contextLabel: 'سياق الاستعمال والدلالات',
      contextPlaceholder:
        'صف متى يُستعمل هذا التعبير (مثل: بعد الأكل، عند المجهود، الفئة العمرية أو المنطقة).',
      sec3Title: '03. البيانات الجغرافية ومصدر المعلومة',
      wilayaLabel: 'الولاية',
      communeLabel: 'البلدية / المنطقة المحلية (اختياري)',
      communePlaceholder: 'مثال: باب الوادي، الخروب',
      sourceLabel: 'مصدر المعلومة',
      consentLabel: 'الموافقة / أساس جمع البيانات',
      piiConfirmPrefix: 'أؤكد أن هذا السجل لا يحتوي على',
      piiConfirmBold:
        'أسماء مرضى أو أرقام هواتف أو عناوين أو سجلات طبية قابلة للتعرف على أصحابها',
      piiConfirmSuffix: '، وأنه إدخال بحثي مصطلحي وليس تشخيصاً طبياً.',
      saveDraft: 'حفظ كمسودة',
      saving: 'جارٍ الحفظ...',
      resubmit: 'تحديث وإعادة الإرسال للمراجعة',
      submitReview: 'إرسال لمراجعة الطبيب',
    },
    mine: {
      title: 'مساهماتي',
      subtitle:
        'تابع قرارات المراجعة على مساهماتك. يمكن تعديل المسودات والسجلات التي طُلب تعديلها.',
      refresh: 'تحديث',
      addExpression: 'إضافة تعبير',
      emptyTitle: 'لا توجد مساهمات في هذا التصنيف',
      emptyDesc:
        'سجّل أول تعبير باللهجة الجزائرية لإرساله إلى مراجعة الأطباء الموثّقين.',
      openStudio: 'فتح استوديو المساهمة',
      mappedSymptom: 'العرض المعياري:',
      edit: 'تعديل',
      exampleSentence: 'الجملة المثالية',
      usageContext: 'سياق الاستعمال',
      reviewerNote: 'ملاحظة الطبيب المراجع:',
    },
    review: {
      lockedTitle: 'يتطلب صلاحية طبيب موثّق',
      lockedDesc:
        'لضمان جودة المصطلحات الطبية، يُسمح فقط للأطباء الموثّقين من الإدارة باعتماد السجلات أو رفضها أو طلب تعديلها.',
      submitCreds: 'تقديم وثائق الطبيب',
      title: 'مركز مراجعة الأطباء',
      subtitle:
        'مراجعة صحة التعبير اللهجي، وتدقيق العرض الطبي المعياري، وتسجيل قرارات قابلة للتدقيق.',
      refreshQueue: 'تحديث القائمة',
      emptyTitle: 'قائمة المراجعة فارغة',
      emptyDesc: 'لا توجد مساهمات تنتظر المراجعة الطبية حالياً.',
      ownSubmission: 'مساهمتك الخاصة (تتطلب مراجعة زميل)',
      demoSample: 'نموذج تجريبي',
      recordPrefix: 'سجل',
      transliteration: 'النقل الصوتي:',
      sentenceLabel: 'مثال في جملة طبيعية',
      contextLabel: 'سياق الاستعمال',
      sourceConsentLabel: 'المصدر وأساس الموافقة',
      selfReviewBlocked:
        'يُمنع منعاً باتاً مراجعة الطبيب لمساهمته الخاصة. يجب أن يراجعها طبيب موثّق آخر.',
      mappingLabel: 'العرض الطبي المعياري (تصنيف سريري قابل للتنقيح)',
      mappingHint: 'يبقى النص الأصلي للدارجة كما أدخله المساهم دون تغيير.',
      notesLabel: 'تعليل المراجعة الطبية (إلزامي لسجل التدقيق)',
      notesPlaceholder:
        'اكتب المبرر السريري أو التطابق العرضي أو تعليمات التعديل للمساهم...',
      approveBtn: 'اعتماد ونشر',
      revisionBtn: 'طلب تعديل',
      rejectBtn: 'رفض',
    },
    explorer: {
      kicker: 'مدونة بحثية تحفظ الخصوصية · السجلات المعتمدة فقط',
      title: 'مستكشف البحث',
      subtitle:
        'تُحجب هويات المساهمين وملاحظات المراجعة الداخلية عن جميع نتائج البحث والتصدير.',
      downloadCsv: 'تصدير CSV',
      exportingCsv: 'جارٍ تصدير CSV...',
      downloadJson: 'تصدير JSON',
      exportingJson: 'جارٍ تصدير JSON...',
      searchPlaceholder: 'ابحث في الدارجة أو العرض أو السياق...',
      allWilayas: 'كل الولايات (58)',
      allDomains: 'كل المجالات الطبية',
      allVarieties: 'كل التنوعات اللغوية',
      includeDemo: 'تضمين السجلات التجريبية الموسومة بوضوح',
      matchedRecords: 'سجلات معتمدة مطابقة',
      matchedRecord: 'سجل معتمد مطابق',
      geoDist: 'التوزيع الجغرافي حسب الولاية',
      wilayasWithApproved: 'ولاية بسجلات معتمدة',
      emptyTitle: 'لا توجد سجلات معتمدة مطابقة للتصفية',
      emptyDesc:
        'عدّل خيارات البحث أو اعتمد مساهمات معلقة من مركز مراجعة الأطباء.',
      colId: 'المعرف',
      colDarija: 'التعبير بالدارجة والمثال',
      colSymptom: 'العرض المعياري والمجال',
      colWilaya: 'الولاية والتنوع',
      colContext: 'السياق والمصدر',
      demoTag: 'نموذج تجريبي',
      sourcePrefix: 'المصدر:',
    },
    admin: {
      title: 'الإدارة وتوثيق الأطباء',
      subtitle:
        'التحقق من وثائق الأطباء، وإدارة أدوار المستخدمين، ومراقبة سجل التدقيق.',
      loadDemo: 'تحميل بيانات تجريبية',
      clearDemo: 'حذف البيانات التجريبية',
      refresh: 'تحديث',
      usersTab: 'المستخدمون والتوثيق',
      auditTab: 'سجل التدقيق',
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
        'استعرض دور حسابك وقدّم وثائقك الطبية للحصول على صلاحية المراجعة السريرية.',
      roleLabel: 'الدور:',
      verifiedPhysician: 'طبيب موثّق',
      verificationLabel: 'حالة التوثيق:',
      adminNote: 'ملاحظة الإدارة:',
      applyTitle: 'التقديم للحصول على صفة طبيب مراجع موثّق',
      applySub:
        'يرسل تقديم الوثائق ملفك للمراجعة الإدارية. لا يمكن ترقية الأدوار ذاتياً.',
      specialtyLabel: 'التخصص الطبي',
      specialtyPlaceholder: 'مثال: الطب الباطني، طب الأسرة',
      institutionLabel: 'المستشفى / المؤسسة الجامعية',
      institutionPlaceholder: 'مثال: المركز الاستشفائي الجامعي مصطفى باشا',
      licenseLabel: 'رقم التسجيل في عمادة الأطباء / المرجع المهني',
      licensePlaceholder: 'رقم التسجيل أو المرجع المؤسسي للتحقق',
      submitting: 'جارٍ الإرسال...',
      updateApp: 'تحديث طلب التوثيق',
      submitApp: 'إرسال الوثائق للمراجعة',
      submittedSuccess:
        'تم إرسال الوثائق. ستقوم الإدارة بالتحقق من صفتك الطبية قبل تفعيل صلاحية المراجعة.',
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
