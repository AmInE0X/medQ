export interface WilayaOption {
  code: string;
  name: string;
  arName: string;
}

export const ALGERIA_WILAYAS: WilayaOption[] = [
  { code: '01', name: 'Adrar', arName: 'أدرار' },
  { code: '02', name: 'Chlef', arName: 'الشلف' },
  { code: '03', name: 'Laghouat', arName: 'الأغواط' },
  { code: '04', name: 'Oum El Bouaghi', arName: 'أم البواقي' },
  { code: '05', name: 'Batna', arName: 'باتنة' },
  { code: '06', name: 'Béjaïa', arName: 'بجاية' },
  { code: '07', name: 'Biskra', arName: 'بسكرة' },
  { code: '08', name: 'Béchar', arName: 'بشار' },
  { code: '09', name: 'Blida', arName: 'البليدة' },
  { code: '10', name: 'Bouira', arName: 'البويرة' },
  { code: '11', name: 'Tamanrasset', arName: 'تمنراست' },
  { code: '12', name: 'Tébessa', arName: 'تبسة' },
  { code: '13', name: 'Tlemcen', arName: 'تلمسان' },
  { code: '14', name: 'Tiaret', arName: 'تيارت' },
  { code: '15', name: 'Tizi Ouzou', arName: 'تيزي وزو' },
  { code: '16', name: 'Algiers', arName: 'الجزائر' },
  { code: '17', name: 'Djelfa', arName: 'الجلفة' },
  { code: '18', name: 'Jijel', arName: 'جيجل' },
  { code: '19', name: 'Sétif', arName: 'سطيف' },
  { code: '20', name: 'Saïda', arName: 'سعيدة' },
  { code: '21', name: 'Skikda', arName: 'سكيكدة' },
  { code: '22', name: 'Sidi Bel Abbès', arName: 'سيدي بلعباس' },
  { code: '23', name: 'Annaba', arName: 'عنابة' },
  { code: '24', name: 'Guelma', arName: 'قالمة' },
  { code: '25', name: 'Constantine', arName: 'قسنطينة' },
  { code: '26', name: 'Médéa', arName: 'المدية' },
  { code: '27', name: 'Mostaganem', arName: 'مستغانم' },
  { code: '28', name: "M'Sila", arName: 'المسيلة' },
  { code: '29', name: 'Mascara', arName: 'معسكر' },
  { code: '30', name: 'Ouargla', arName: 'ورقلة' },
  { code: '31', name: 'Oran', arName: 'وهران' },
  { code: '32', name: 'El Bayadh', arName: 'البيض' },
  { code: '33', name: 'Illizi', arName: 'إليزي' },
  { code: '34', name: 'Bordj Bou Arréridj', arName: 'برج بوعريريج' },
  { code: '35', name: 'Boumerdès', arName: 'بومرداس' },
  { code: '36', name: 'El Tarf', arName: 'الطارف' },
  { code: '37', name: 'Tindouf', arName: 'تندوف' },
  { code: '38', name: 'Tissemsilt', arName: 'تيسمسيلت' },
  { code: '39', name: 'El Oued', arName: 'الوادي' },
  { code: '40', name: 'Khenchela', arName: 'خنشلة' },
  { code: '41', name: 'Souk Ahras', arName: 'سوق أهراس' },
  { code: '42', name: 'Tipaza', arName: 'تيبازة' },
  { code: '43', name: 'Mila', arName: 'ميلة' },
  { code: '44', name: 'Aïn Defla', arName: 'عين الدفلى' },
  { code: '45', name: 'Naâma', arName: 'النعامة' },
  { code: '46', name: 'Aïn Témouchent', arName: 'عين تموشنت' },
  { code: '47', name: 'Ghardaïa', arName: 'غرداية' },
  { code: '48', name: 'Relizane', arName: 'غليزان' },
  { code: '49', name: 'Timimoun', arName: 'تيميمون' },
  { code: '50', name: 'Bordj Badji Mokhtar', arName: 'برج باجي مختار' },
  { code: '51', name: 'Ouled Djellal', arName: 'أولاد جلال' },
  { code: '52', name: 'Béni Abbès', arName: 'بني عباس' },
  { code: '53', name: 'In Salah', arName: 'عين صالح' },
  { code: '54', name: 'In Guezzam', arName: 'عين قزام' },
  { code: '55', name: 'Touggourt', arName: 'تقرت' },
  { code: '56', name: 'Djanet', arName: 'جانت' },
  { code: '57', name: "El M'Ghair", arName: 'المغير' },
  { code: '58', name: 'El Meniaa', arName: 'المنيعة' },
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

export const CONTRIBUTION_STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  pending_review: 'Pending Review',
  approved: 'Approved',
  needs_revision: 'Needs Revision',
  rejected: 'Rejected',
};
