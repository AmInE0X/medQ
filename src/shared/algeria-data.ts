export type AlgeriaRegion = 'West' | 'East' | 'Center' | 'South' | 'Highlands';

export interface WilayaOption {
  code: string;
  name: string;
  arName: string;
  region: AlgeriaRegion;
}

export const ALGERIA_REGIONS: { value: AlgeriaRegion; labelEn: string; labelAr: string }[] = [
  { value: 'Center', labelEn: 'Center', labelAr: 'الوسط' },
  { value: 'West', labelEn: 'West', labelAr: 'الغرب' },
  { value: 'East', labelEn: 'East', labelAr: 'الشرق' },
  { value: 'Highlands', labelEn: 'Highlands', labelAr: 'الهضاب العليا' },
  { value: 'South', labelEn: 'South', labelAr: 'الجنوب' },
];

export const ALGERIA_WILAYAS: WilayaOption[] = [
  { code: '01', name: 'Adrar', arName: 'أدرار', region: 'South' },
  { code: '02', name: 'Chlef', arName: 'الشلف', region: 'Center' },
  { code: '03', name: 'Laghouat', arName: 'الأغواط', region: 'Highlands' },
  { code: '04', name: 'Oum El Bouaghi', arName: 'أم البواقي', region: 'Highlands' },
  { code: '05', name: 'Batna', arName: 'باتنة', region: 'Highlands' },
  { code: '06', name: 'Béjaïa', arName: 'بجاية', region: 'Center' },
  { code: '07', name: 'Biskra', arName: 'بسكرة', region: 'South' },
  { code: '08', name: 'Béchar', arName: 'بشار', region: 'South' },
  { code: '09', name: 'Blida', arName: 'البليدة', region: 'Center' },
  { code: '10', name: 'Bouira', arName: 'البويرة', region: 'Center' },
  { code: '11', name: 'Tamanrasset', arName: 'تمنراست', region: 'South' },
  { code: '12', name: 'Tébessa', arName: 'تبسة', region: 'East' },
  { code: '13', name: 'Tlemcen', arName: 'تلمسان', region: 'West' },
  { code: '14', name: 'Tiaret', arName: 'تيارت', region: 'Highlands' },
  { code: '15', name: 'Tizi Ouzou', arName: 'تيزي وزو', region: 'Center' },
  { code: '16', name: 'Algiers', arName: 'الجزائر', region: 'Center' },
  { code: '17', name: 'Djelfa', arName: 'الجلفة', region: 'Highlands' },
  { code: '18', name: 'Jijel', arName: 'جيجل', region: 'East' },
  { code: '19', name: 'Sétif', arName: 'سطيف', region: 'Highlands' },
  { code: '20', name: 'Saïda', arName: 'سعيدة', region: 'Highlands' },
  { code: '21', name: 'Skikda', arName: 'سكيكدة', region: 'East' },
  { code: '22', name: 'Sidi Bel Abbès', arName: 'سيدي بلعباس', region: 'West' },
  { code: '23', name: 'Annaba', arName: 'عنابة', region: 'East' },
  { code: '24', name: 'Guelma', arName: 'قالمة', region: 'East' },
  { code: '25', name: 'Constantine', arName: 'قسنطينة', region: 'East' },
  { code: '26', name: 'Médéa', arName: 'المدية', region: 'Center' },
  { code: '27', name: 'Mostaganem', arName: 'مستغانم', region: 'West' },
  { code: '28', name: "M'Sila", arName: 'المسيلة', region: 'Highlands' },
  { code: '29', name: 'Mascara', arName: 'معسكر', region: 'West' },
  { code: '30', name: 'Ouargla', arName: 'ورقلة', region: 'South' },
  { code: '31', name: 'Oran', arName: 'وهران', region: 'West' },
  { code: '32', name: 'El Bayadh', arName: 'البيض', region: 'Highlands' },
  { code: '33', name: 'Illizi', arName: 'إليزي', region: 'South' },
  { code: '34', name: 'Bordj Bou Arréridj', arName: 'برج بوعريريج', region: 'Highlands' },
  { code: '35', name: 'Boumerdès', arName: 'بومرداس', region: 'Center' },
  { code: '36', name: 'El Tarf', arName: 'الطارف', region: 'East' },
  { code: '37', name: 'Tindouf', arName: 'تندوف', region: 'South' },
  { code: '38', name: 'Tissemsilt', arName: 'تيسمسيلت', region: 'Highlands' },
  { code: '39', name: 'El Oued', arName: 'الوادي', region: 'South' },
  { code: '40', name: 'Khenchela', arName: 'خنشلة', region: 'Highlands' },
  { code: '41', name: 'Souk Ahras', arName: 'سوق أهراس', region: 'East' },
  { code: '42', name: 'Tipaza', arName: 'تيبازة', region: 'Center' },
  { code: '43', name: 'Mila', arName: 'ميلة', region: 'East' },
  { code: '44', name: 'Aïn Defla', arName: 'عين الدفلى', region: 'Center' },
  { code: '45', name: 'Naâma', arName: 'النعامة', region: 'Highlands' },
  { code: '46', name: 'Aïn Témouchent', arName: 'عين تموشنت', region: 'West' },
  { code: '47', name: 'Ghardaïa', arName: 'غرداية', region: 'South' },
  { code: '48', name: 'Relizane', arName: 'غليزان', region: 'West' },
  { code: '49', name: 'Timimoun', arName: 'تيميمون', region: 'South' },
  { code: '50', name: 'Bordj Badji Mokhtar', arName: 'برج باجي مختار', region: 'South' },
  { code: '51', name: 'Ouled Djellal', arName: 'أولاد جلال', region: 'South' },
  { code: '52', name: 'Béni Abbès', arName: 'بني عباس', region: 'South' },
  { code: '53', name: 'In Salah', arName: 'عين صالح', region: 'South' },
  { code: '54', name: 'In Guezzam', arName: 'عين قزام', region: 'South' },
  { code: '55', name: 'Touggourt', arName: 'تقرت', region: 'South' },
  { code: '56', name: 'Djanet', arName: 'جانت', region: 'South' },
  { code: '57', name: "El M'Ghair", arName: 'المغير', region: 'South' },
  { code: '58', name: 'El Meniaa', arName: 'المنيعة', region: 'South' },
  { code: '59', name: 'Aflou', arName: 'أفلو', region: 'Highlands' },
  { code: '60', name: 'Barika', arName: 'بريكة', region: 'Highlands' },
  { code: '61', name: 'El Kantara', arName: 'القنطرة', region: 'South' },
  { code: '62', name: 'Bir El Ater', arName: 'بئر العاتر', region: 'East' },
  { code: '63', name: 'El Aricha', arName: 'العريشة', region: 'Highlands' },
  { code: '64', name: 'Ksar Chellala', arName: 'قصر الشلالة', region: 'Highlands' },
  { code: '65', name: 'Aïn Ouessara', arName: 'عين وسارة', region: 'Highlands' },
  { code: '66', name: 'Messaad', arName: 'مسعد', region: 'Highlands' },
  { code: '67', name: 'Ksar El Boukhari', arName: 'قصر البخاري', region: 'Highlands' },
  { code: '68', name: 'Bou Saâda', arName: 'بوسعادة', region: 'Highlands' },
  { code: '69', name: 'El Abiodh Sidi Cheikh', arName: 'الأبيض سيدي الشيخ', region: 'Highlands' },
];

export const BODY_PARTS = [
  { value: 'head_neck', labelEn: 'Head & Neck', labelAr: 'الرأس والرقبة' },
  { value: 'chest_heart', labelEn: 'Chest & Cardiovascular', labelAr: 'الصدر والقلب' },
  { value: 'respiratory', labelEn: 'Respiratory & Airways', labelAr: 'الجهاز التنفسي' },
  { value: 'abdomen_digestive', labelEn: 'Abdomen & Digestive', labelAr: 'البطن والجهاز الهضمي' },
  { value: 'back_spine', labelEn: 'Back & Spine', labelAr: 'الظهر والعمود الفقري' },
  { value: 'limbs_joints', labelEn: 'Limbs, Joints & Muscles', labelAr: 'الأطراف والمفاصل والعضلات' },
  { value: 'skin', labelEn: 'Skin & Subcutaneous', labelAr: 'الجلد' },
  { value: 'eyes_ent', labelEn: 'Eyes, Ears, Nose & Throat', labelAr: 'العيون والأنف والأذن والحنجرة' },
  { value: 'urinary_pelvic', labelEn: 'Urinary & Pelvic', labelAr: 'المسالك البولية والحوض' },
  { value: 'systemic_general', labelEn: 'Systemic / Whole Body', labelAr: 'عام / الجسم كله' },
  { value: 'neurological_psych', labelEn: 'Neurological & Behavioral', labelAr: 'العصبي والنفسي' },
] as const;

export const SEVERITY_OPTIONS = [
  { value: 'mild', labelEn: 'Mild', labelAr: 'خفيف' },
  { value: 'moderate', labelEn: 'Moderate', labelAr: 'متوسط' },
  { value: 'severe', labelEn: 'Severe', labelAr: 'شديد' },
] as const;

export const DURATION_OPTIONS = [
  { value: 'unspecified', labelEn: 'Unspecified / General', labelAr: 'غير محدد / عام' },
  { value: 'acute_hours', labelEn: 'Acute (minutes to hours)', labelAr: 'حاد (دقائق إلى ساعات)' },
  { value: 'days', labelEn: 'Recent (several days)', labelAr: 'حديث (عدة أيام)' },
  { value: 'weeks', labelEn: 'Subacute (weeks)', labelAr: 'تحت الحاد (أسابيع)' },
  { value: 'chronic_months', labelEn: 'Chronic (months or longer)', labelAr: 'مزمن (أشهر أو أكثر)' },
  { value: 'intermittent', labelEn: 'Intermittent / Recurrent', labelAr: 'متقطع / متكرر' },
] as const;

export const USAGE_TYPES = [
  { value: 'self', labelEn: 'I say this myself', labelAr: 'أقولها بنفسي' },
  { value: 'heard', labelEn: 'I heard it from others', labelAr: 'سمعتها من غيري' },
] as const;

export const SPEAKER_AGE_RANGES = [
  { value: 'unspecified', labelEn: 'Unspecified', labelAr: 'غير محدد' },
  { value: 'under_18', labelEn: 'Under 18', labelAr: 'أقل من 18' },
  { value: '18_29', labelEn: '18 – 29', labelAr: '18 – 29' },
  { value: '30_44', labelEn: '30 – 44', labelAr: '30 – 44' },
  { value: '45_59', labelEn: '45 – 59', labelAr: '45 – 59' },
  { value: '60_plus', labelEn: '60+', labelAr: '60 سنة فأكثر' },
] as const;

export const SPEAKER_GENDERS = [
  { value: 'unspecified', labelEn: 'Unspecified', labelAr: 'غير محدد' },
  { value: 'female', labelEn: 'Female', labelAr: 'أنثى' },
  { value: 'male', labelEn: 'Male', labelAr: 'ذكر' },
] as const;

export interface SuggestedSymptomPrompt {
  slug: string;
  medicalTerm: string;
  msa: string;
  bodyPart: string;
  medicalDomain: string;
  defaultCode: string;
  promptHintAr: string;
  promptHintEn: string;
}

export const COMMON_SYMPTOM_PROMPTS: SuggestedSymptomPrompt[] = [
  {
    slug: 'headache',
    medicalTerm: 'Headache',
    msa: 'صداع',
    bodyPart: 'head_neck',
    medicalDomain: 'Neurology & Headache',
    defaultCode: 'ICD-10: R51',
    promptHintAr: 'كيف تصف ألم الرأس أو الشقيقة في منطقتك؟',
    promptHintEn: 'How do people describe headache or migraine in your region?',
  },
  {
    slug: 'dizziness',
    medicalTerm: 'Vertigo / Dizziness',
    msa: 'دوار',
    bodyPart: 'head_neck',
    medicalDomain: 'Neurology & Headache',
    defaultCode: 'ICD-10: R42',
    promptHintAr: 'كيف يعبّر المريض عن الدوخة أو فقدان التوازن؟',
    promptHintEn: 'How is spinning dizziness or lightheadedness phrased?',
  },
  {
    slug: 'cough',
    medicalTerm: 'Cough',
    msa: 'سعال',
    bodyPart: 'respiratory',
    medicalDomain: 'Respiratory & Pulmonology',
    defaultCode: 'ICD-10: R05',
    promptHintAr: 'كيف تصف الكحّة الجافة أو المصحوبة بالبلغم؟',
    promptHintEn: 'Dry or productive cough expressions in local dialect.',
  },
  {
    slug: 'abdominal-pain',
    medicalTerm: 'Abdominal pain',
    msa: 'ألم البطن',
    bodyPart: 'abdomen_digestive',
    medicalDomain: 'Gastroenterology & Hepatology',
    defaultCode: 'ICD-10: R10',
    promptHintAr: 'المغص، وجع المعدة، أو ألم الكرش في دارجتك.',
    promptHintEn: 'Stomach cramps, colic, or abdominal soreness phrases.',
  },
  {
    slug: 'palpitations',
    medicalTerm: 'Palpitations',
    msa: 'خفقان القلب',
    bodyPart: 'chest_heart',
    medicalDomain: 'Cardiology & Vascular',
    defaultCode: 'ICD-10: R00.2',
    promptHintAr: 'كيف يصف الناس تسارع أو خبطات القلب؟',
    promptHintEn: 'Racing, fluttering, or pounding heartbeat expressions.',
  },
  {
    slug: 'dyspnea',
    medicalTerm: 'Dyspnea (Shortness of breath)',
    msa: 'ضيق التنفس',
    bodyPart: 'respiratory',
    medicalDomain: 'Respiratory & Pulmonology',
    defaultCode: 'ICD-10: R06.0',
    promptHintAr: 'ضيق النفس أو النهجة عند المجهود أو الراحة.',
    promptHintEn: 'Air hunger, breathlessness, or wheezing phrases.',
  },
  {
    slug: 'heartburn',
    medicalTerm: 'Pyrosis (Heartburn)',
    msa: 'حرقة المعدة',
    bodyPart: 'abdomen_digestive',
    medicalDomain: 'Gastroenterology & Hepatology',
    defaultCode: 'ICD-10: R12',
    promptHintAr: 'الحرقة أو الحموضة أو الجاير في الصدر.',
    promptHintEn: 'Acid reflux, chest burning, or sour stomach expressions.',
  },
  {
    slug: 'fever',
    medicalTerm: 'Fever',
    msa: 'حمى',
    bodyPart: 'systemic_general',
    medicalDomain: 'Infectious & Febrile Syndromes',
    defaultCode: 'ICD-10: R50.9',
    promptHintAr: 'السخانة، القشعريرة، أو ارتفاع حرارة الجسم.',
    promptHintEn: 'High fever, chills, or body heat expressions.',
  },
  {
    slug: 'fatigue',
    medicalTerm: 'Fatigue / Malaise',
    msa: 'تعب وإعياء عام',
    bodyPart: 'systemic_general',
    medicalDomain: 'General & Constitutional',
    defaultCode: 'ICD-10: R53',
    promptHintAr: 'الفشلة، العياء، أو تكسير الجسم.',
    promptHintEn: 'Exhaustion, weakness, or body heaviness phrases.',
  },
  {
    slug: 'paresthesia',
    medicalTerm: 'Paresthesia (Numbness & Tingling)',
    msa: 'تنميل وخدر الأطراف',
    bodyPart: 'limbs_joints',
    medicalDomain: 'Neurology & Headache',
    defaultCode: 'ICD-10: R20.2',
    promptHintAr: 'تنميل اليدين أو الرجلين أو الإحساس بالوخز.',
    promptHintEn: 'Pins-and-needles, numbness, or tingling expressions.',
  },
];

export const MEDICAL_DOMAINS = [
  'General & Constitutional',
  'Cardiology & Vascular',
  'Respiratory & Pulmonology',
  'Gastroenterology & Hepatology',
  'Neurology & Headache',
  'Musculoskeletal & Rheumatology',
  'Dermatology',
  'ENT (Ear, Nose & Throat)',
  'Ophthalmology',
  'Endocrinology & Metabolic',
  'Nephrology & Urology',
  'Obstetrics & Gynecology',
  'Pediatrics',
  'Psychiatry & Behavioral',
  'Infectious & Febrile Syndromes',
] as const;

export const LANGUAGE_VARIETIES = [
  { code: 'ar-DZ', label: 'ar-DZ · Algerian Arabic (General)' },
  { code: 'ar-DZ-alg', label: 'ar-DZ-alg · Algiers / Central' },
  { code: 'ar-DZ-ora', label: 'ar-DZ-ora · Oran / Western' },
  { code: 'ar-DZ-con', label: 'ar-DZ-con · Constantine / Eastern' },
  { code: 'ar-DZ-sah', label: 'ar-DZ-sah · Saharan / Southern' },
  { code: 'kab-DZ', label: 'kab-DZ · Kabyle (Taqbaylit)' },
  { code: 'shy-DZ', label: 'shy-DZ · Chaoui (Tachawit)' },
  { code: 'tzm-DZ', label: 'tzm-DZ · Tamazight / Regional' },
] as const;

export const INFORMATION_SOURCES = [
  { value: 'professional_experience', label: 'Clinical / Professional Experience' },
  { value: 'student_observation', label: 'Medical Student Rotation Observation' },
  { value: 'consented_interview', label: 'Consented Field Interview' },
  { value: 'research_literature', label: 'Academic / Linguistic Reference' },
  { value: 'other', label: 'Other Documented Source' },
] as const;

export const CONSENT_BASES = [
  'Anonymized linguistic observation (no patient identifiers recorded)',
  'Verbal participant consent obtained for dialect documentation',
  'Written IRB / study consent documented offline',
  'Published academic corpus or reference lexicon',
] as const;

/**
 * Normalizes Arabic Darija text to a standardized searchable form:
 * - Removes Arabic diacritics (tashkeel) and tatweel
 * - Normalizes Alef variants (أ إ آ ٱ -> ا), Alef Maksura (ى -> ي), Teh Marbuta (ة -> ه)
 * - Strips punctuation & collapses whitespace
 */
export function normalizeDarijaText(raw: string): string {
  return raw
    .normalize('NFKC')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function containsArabicScript(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

/**
 * Automatic quality screening for Darija entries.
 * Returns human-readable flag codes when an entry appears low-quality or suspicious.
 */
export function evaluateEntryQuality(params: {
  darijaRaw: string;
  exampleSentence: string;
  msa: string;
  medicalTerm: string;
}): string[] {
  const flags: string[] = [];
  const raw = params.darijaRaw.trim();
  const sentence = params.exampleSentence.trim();

  if (/(.)\1{3,}/u.test(raw) || /(.)\1{4,}/u.test(sentence)) {
    flags.push('repeated_characters');
  }
  if (normalizeDarijaText(raw) === normalizeDarijaText(sentence)) {
    flags.push('sentence_duplicates_expression');
  }
  if (sentence.split(/\s+/).filter(Boolean).length < 3) {
    flags.push('very_short_sentence');
  }
  if (
    /(?:\b0[567]\d{8}\b|\b\d{9,}\b|@[\w.-]+\.\w+)/.test(
      `${raw} ${sentence} ${params.msa}`,
    )
  ) {
    flags.push('possible_pii_pattern');
  }
  const latinChars = (raw.match(/[a-zA-Z]/g) ?? []).length;
  if (latinChars > 2) {
    flags.push('mixed_latin_in_arabic_field');
  }
  return flags;
}

/**
 * Simple normalized token / Levenshtein similarity (0 to 1) for near-duplicate detection.
 */
export function computeArabicSimilarity(a: string, b: string): number {
  const s1 = normalizeDarijaText(a);
  const s2 = normalizeDarijaText(b);
  if (!s1 || !s2) return 0;
  if (s1 === s2) return 1;
  if (s1.includes(s2) || s2.includes(s1)) {
    return Math.min(s1.length, s2.length) / Math.max(s1.length, s2.length);
  }
  const tokens1 = new Set(s1.split(' '));
  const tokens2 = new Set(s2.split(' '));
  let intersection = 0;
  for (const tok of tokens1) {
    if (tokens2.has(tok)) intersection += 1;
  }
  const union = new Set([...tokens1, ...tokens2]).size;
  return union === 0 ? 0 : intersection / union;
}
