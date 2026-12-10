# MedQuest MVP --- Master Prompt, Tasks & Progress Tracker

> **Project:** MedQuest\
> **Purpose:** منصة بحثية لجمع وتوثيق التعبيرات الطبية باللهجة الجزائرية
> وربطها بالأعراض والمصطلحات الطبية المعيارية، مع اعتماد نهائي من أطباء
> موثّقين.\
> **Stack:** Nuxt 4 + Supabase (PostgreSQL, Auth) + Google OAuth +
> Tailwind CSS v4 + Nuxt Server Routes\
> **Environment:** Linux local development\
> **Theme:** Light + Dark\
> **Primary priority:** إطلاق منصة جمع بيانات قابلة للاستخدام بسرعة، ثم
> تطوير خصائص البحث والتحليل.

------------------------------------------------------------------------

## 1. Master Prompt --- انسخه إلى مساعد البرمجة

أنت Senior Full-Stack Engineer وSoftware Architect متخصص في Nuxt 4 وVue
3 وSupabase وPostgreSQL وTailwind CSS v4 وأمن تطبيقات الويب.

أريد منك تطوير مشروع **MedQuest**، وهو تطبيق بحثي لجمع التعبيرات التي
يستخدمها الناس في الجزائر لوصف الأعراض والمشكلات الصحية باللهجة
الجزائرية، وربط هذه التعبيرات بمفاهيم وأعراض طبية معيارية بعد مراجعة
طبية.

### الهدف الأساسي

إنشاء MVP عملي يسمح للباحثين والطلبة والأطباء بإضافة التعبيرات الطبية
المحلية، ومراجعتها، واعتمادها، ثم البحث في السجلات المعتمدة وتصديرها
لأغراض البحث العلمي.

هذه المنصة **ليست أداة تشخيص طبي** ولا تقدم نصائح علاجية. لا تحول
التعبير الشعبي تلقائياً إلى تشخيص. يجب الحفاظ على التعبير الأصلي كما
أدخله المساهم، وفصل النص الأصلي عن أي تطبيع أو تصنيف طبي.

### قرارات المنتج

-   اسم المنصة: MedQuest.
-   الجمهور: طلبة الطب، الأطباء، والباحثون.
-   اللغة: واجهة إنجليزية في البداية، مع دعم إدخال النصوص العربية
    والدارجة واتجاه RTL عند الحاجة.
-   الثيم: Light وDark.
-   تسجيل الدخول: Google OAuth عبر Supabase Auth.
-   البيئة: تشغيل محلي على Linux.
-   قاعدة البيانات: Supabase PostgreSQL.
-   Backend: Nuxt/Nitro Server Routes.
-   لا تستخدم خدمة Backend إضافية دون سبب واضح.
-   لا تضف ميزات غير ضرورية قبل اكتمال مسار جمع البيانات والمراجعة.

### الأدوار والصلاحيات

1.  **Student / Contributor**
    -   إنشاء مساهمة.
    -   حفظ مسودة إن كان ذلك ضمن المرحلة المنفذة.
    -   إرسال المساهمة للمراجعة.
    -   مشاهدة مساهماته وحالاتها.
    -   تعديل المساهمة فقط عندما تُطلب منه مراجعتها، وفق سياسة آمنة.
2.  **Verified Doctor**
    -   مشاهدة السجلات التي تنتظر المراجعة.
    -   مراجعة التعبير والسياق والتصنيف الطبي.
    -   اعتماد السجل أو رفضه أو طلب تعديله.
    -   لا يجوز للطبيب مراجعة مساهمته الخاصة.
    -   لا يحصل المستخدم على صلاحية الطبيب بمجرد التسجيل؛ يجب التحقق من
        وثائقه بواسطة Admin.
3.  **Admin**
    -   التحقق من الأطباء ومنح الأدوار من عملية إدارية موثوقة.
    -   مراقبة السجلات والمراجعات وسجل التدقيق.
    -   إدارة القوائم المرجعية عند تنفيذ هذه الخاصية.

### حقول المساهمة

يجب أن يدعم نموذج المساهمة على الأقل:

-   المرض أو المجال الطبي، مع توضيح أنه إدخال بحثي وليس تشخيصاً.
-   العرض الطبي المعياري أو وصف العرض.
-   التعبير الأصلي باللهجة الجزائرية.
-   مثال في جملة طبيعية.
-   الولاية.
-   البلدية/المنطقة المحلية، اختيارية.
-   لغة/تنوع لغوي، مثل ar-DZ، مع عدم افتراض أن كل التعبيرات متطابقة
    وطنياً.
-   سياق استعمال التعبير.
-   مصدر المعلومة: خبرة مهنية، ملاحظة طالب، مقابلة بموافقة، مصدر بحثي،
    أو غير ذلك.
-   موافقة/أساس جمع البيانات عند الحاجة.
-   تاريخ الإنشاء وحالة المراجعة.
-   مصدر السجل وبيانات المراجعة اللازمة للتدقيق.

لا تجمع اسم المريض أو رقم هاتفه أو عنوانه أو أي معلومة تكشف هويته. لا
تدخل سجلات مرضى حقيقية قابلة للتعرف عليهم.

### متطلبات التصميم

-   تصميم Medical Research SaaS بسيط وحديث.
-   Responsive للموبايل والحاسوب.
-   دعم Light/Dark.
-   ألوان مقترحة:
    -   Primary teal: `#0F766E`
    -   Accent: `#14B8A6`
    -   Navy: `#0F172A`
    -   Surface: `#F1F5F9`
-   استخدم مكونات قابلة لإعادة الاستخدام.
-   اهتم بحالات loading وempty وerror وsuccess.
-   لا تستخدم بيانات وهمية على أنها بيانات بحثية حقيقية.
-   أضف بيانات demo واضحة وموسومة بأنها تجريبية فقط عند الضرورة.

### الصفحات الأساسية

1.  Landing page.
2.  Login باستخدام Google.
3.  Dashboard.
4.  Contribution Studio.
5.  My Contributions.
6.  Doctor Review Center.
7.  Research Explorer للسجلات المعتمدة فقط.
8.  Admin / Doctor Verification.
9.  Profile / Settings عند الحاجة.

### المتطلبات التقنية والأمنية

-   استخدم Nuxt 4 conventions وبنية `app/` و`server/`.
-   استخدم TypeScript.
-   استخدم Supabase SSR/session handling بالطريقة الموصى بها في إصدار
    الحزمة المثبت.
-   لا تضع `service_role` أو أي secret في كود المتصفح أو متغيرات
    `NUXT_PUBLIC_*`.
-   تحقق من المستخدم والصلاحية على الخادم لكل عملية حساسة.
-   فعّل RLS على كل جدول يحتوي بيانات خاصة.
-   امنع المستخدم من تعديل `role` أو `doctor_verified` بنفسه.
-   لا تعتمد على إخفاء الأزرار في الواجهة كوسيلة أمنية.
-   نفّذ عمليات تغيير الحالة والمراجعة بطريقة ذرية في PostgreSQL RPC أو
    Server Route موثوق.
-   امنع الطبيب من مراجعة مساهمته الخاصة.
-   سجل كل قرار مراجعة في Audit Log.
-   لا تكشف ملاحظات الطبيب أو بيانات المساهم الخاصة في Research
    Explorer.
-   اختبر الصلاحيات بحسابات منفصلة: Student وVerified Doctor وAdmin.
-   أضف validation باستخدام schema validation على الخادم.
-   عالج الأخطاء برسائل واضحة دون تسريب أسرار أو تفاصيل داخلية.

### طريقة العمل المطلوبة منك

-   نفّذ المشروع على مراحل صغيرة قابلة للاختبار.
-   قبل تعديل أي ملف، افحص بنية المشروع الحالية ولا تفترض وجود ملفات غير
    موجودة.
-   أعطني الملفات كاملة مع مساراتها، لا تعطِ مقتطفات ناقصة.
-   اذكر أوامر Terminal المطلوبة.
-   لا تنتقل إلى Task التالية حتى تنجح اختبارات المهمة الحالية.
-   بعد كل Task حدّث ملف `PROJECT_PROGRESS.md`:
    -   الحالة: Not Started / In Progress / Blocked / Done.
    -   ما تم إنجازه.
    -   الملفات التي أُنشئت أو عُدّلت.
    -   أوامر التشغيل والاختبار.
    -   الأخطاء المعروفة.
    -   الخطوة التالية.
-   لا تدّعِ أن ميزة تعمل قبل اختبارها فعلياً.
-   إذا كانت وثائق الحزمة أو API قد تتغير، تحقق من الوثائق الرسمية
    الحالية بدلاً من اختراع أسماء دوال أو إعدادات.
-   أعطِ الأولوية لمسار: Google Login → Submit Contribution → Doctor
    Review → Approved Dataset → Export.

ابدأ أولاً بفحص المشروع والبيئة، ثم نفّذ Task 0 وTask 1 فقط. لا تنشئ كل
المشروع دفعة واحدة.

------------------------------------------------------------------------

## 2. Task Breakdown --- تقسيم المشروع

### Phase 0 --- Environment & Project Setup

  ----------------------------------------------------------------------------
  ID             Task            Deliverable     Priority       Status
  -------------- --------------- --------------- -------------- --------------
  T0.1           فحص Node.js     تقرير البيئة    Critical       Done (حسب
                 وnpm وإصدار                                    اختيار
                 Linux                                          المستخدم؛ تحقق
                                                                عملياً)

  T0.2           إنشاء Nuxt 4    مشروع يعمل      Critical       Not Started
                 project         محلياً                          

  T0.3           تثبيت Supabase  اتصال الحزمة    Critical       Not Started
                 Nuxt module     بالمشروع                       

  T0.4           إعداد Tailwind  CSS يعمل        Critical       Not Started
                 CSS v4                                         

  T0.5           إعداد `.env`    أسرار خارج Git  Critical       Not Started
                 و`.gitignore`                                  

  T0.6           تنظيم مجلدات    هيكل واضح       High           Not Started
                 `app/`,                                        
                 `server/`,                                     
                 `supabase/`                                    

  T0.7           تشغيل المشروع   `npm run dev`   Critical       Not Started
                 وفحص الصفحة     يعمل                           
  ----------------------------------------------------------------------------

### Phase 1 --- UI Foundation & Theme

  ---------------------------------------------------------------------------------
  ID             Task                  Deliverable    Priority       Status
  -------------- --------------------- -------------- -------------- --------------
  T1.1           إعداد global CSS      ألوان وخطوط    High           Not Started
                 وdesign tokens                                      

  T1.2           بناء App Layout       Layout         High           Not Started
                 وNavigation           responsive                    

  T1.3           تنفيذ Light/Dark      تبديل وحفظ     High           Not Started
                 theme                 الثيم                         

  T1.4           بناء Landing page     صفحة تعريفية   Medium         Not Started

  T1.5           بناء حالات            UX متناسق      Medium         Not Started
                 Loading/Empty/Error                                 
  ---------------------------------------------------------------------------------

### Phase 2 --- Supabase Database & Security

  ----------------------------------------------------------------------------
  ID             Task             Deliverable    Priority       Status
  -------------- ---------------- -------------- -------------- --------------
  T2.1           إنشاء Supabase   Project URL    Critical       Not Started
                 project          وPublishable                  
                                  key                           

  T2.2           تصميم الجداول    SQL migration  Critical       Not Started
                 والعلاقات                                      

  T2.3           إنشاء profiles   Profile لكل    Critical       Not Started
                 وroles           مستخدم                        

  T2.4           إنشاء            جدول المساهمات Critical       Not Started
                 contributions                                  

  T2.5           إنشاء            سجل مراجعات    High           Not Started
                 doctor_reviews   وتدقيق                        
                 وaudit_logs                                    

  T2.6           تفعيل RLS وكتابة صلاحيات على    Critical       Not Started
                 policies         مستوى DB                      

  T2.7           كتابة RPC آمنة   تغيير حالة ذري Critical       Not Started
                 للمراجعة                                       

  T2.8           اختبار RLS       نتائج اختبار   Critical       Not Started
                 بثلاثة أدوار     موثقة                         
  ----------------------------------------------------------------------------

### Phase 3 --- Google Authentication & Roles

  ---------------------------------------------------------------------------
  ID             Task           Deliverable     Priority       Status
  -------------- -------------- --------------- -------------- --------------
  T3.1           إعداد Google   Client          Critical       Not Started
                 Cloud OAuth    ID/Secret                      
                 Client                                        

  T3.2           تفعيل Google   Provider        Critical       Not Started
                 Provider في    configured                     
                 Supabase                                      

  T3.3           ضبط redirect   OAuth callback  Critical       Not Started
                 URLs           works                          

  T3.4           تنفيذ          جلسة مستخدم     Critical       Not Started
                 Login/Logout                                  

  T3.5           إنشاء profile  Default student Critical       Not Started
                 تلقائياً        role                           

  T3.6           حماية الصفحات  Server-side     Critical       Not Started
                 والـ APIs      authorization                  

  T3.7           تنفيذ آلية     Verified doctor Critical       Not Started
                 Admin للتحقق   only                           
                 من الطبيب                                     
  ---------------------------------------------------------------------------

### Phase 4 --- Contribution Collection

  ---------------------------------------------------------------------------
  ID             Task           Deliverable     Priority       Status
  -------------- -------------- --------------- -------------- --------------
  T4.1           بناء           نموذج إدخال     Critical       Not Started
                 Contribution                                  
                 Studio                                        

  T4.2           إضافة المرض    الحقول الأساسية Critical       Not Started
                 والعرض                                        
                 والتعبير                                      

  T4.3           إضافة الجملة   بيانات لغوية    High           Not Started
                 والسياق        وسياقية                        
                 والمصدر                                       

  T4.4           إضافة الولاية  Metadata        High           Not Started
                 والبلدية       جغرافية                        

  T4.5           التحقق من      Server          Critical       Not Started
                 المدخلات على   validation                     
                 الخادم                                        

  T4.6           حفظ المساهمة   POST API        Critical       Not Started
                 في Supabase                                   

  T4.7           عرض مساهمات    My              Critical       Not Started
                 المستخدم       Contributions                  
                 وحالاتها                                      

  T4.8           اختبار إدخال   Unicode/RTL     High           Not Started
                 نص عربي/دارجة  verified                       
  ---------------------------------------------------------------------------

### Phase 5 --- Doctor Review Workflow

  ----------------------------------------------------------------------------
  ID             Task           Deliverable      Priority       Status
  -------------- -------------- ---------------- -------------- --------------
  T5.1           بناء Review    قائمة انتظار     Critical       Not Started
                 Center                                         

  T5.2           السماح للطبيب  Authorization    Critical       Not Started
                 الموثق فقط                                     

  T5.3           تنفيذ Approve  approved status  Critical       Not Started

  T5.4           تنفيذ Reject   rejected status  High           Not Started

  T5.5           تنفيذ Request  needs_revision   High           Not Started
                 Changes        status                          

  T5.6           حفظ الملاحظات  Doctor review    Critical       Not Started
                 والقرار        record                          

  T5.7           منع            Security test    Critical       Not Started
                 self-review                                    

  T5.8           حفظ Audit Log  Traceable        High           Not Started
                                decisions                       
  ----------------------------------------------------------------------------

### Phase 6 --- Research Explorer & Export

  --------------------------------------------------------------------------
  ID             Task           Deliverable    Priority       Status
  -------------- -------------- -------------- -------------- --------------
  T6.1           إنشاء          Safe research  Critical       Not Started
                 read-only view view                          
                 للسجلات                                      
                 المعتمدة                                     

  T6.2           بناء Research  جدول بحثي      High           Not Started
                 Explorer                                     

  T6.3           إضافة بحث      Search &       High           Not Started
                 وتصفية         filters                       

  T6.4           إضافة إحصاءات  Geographic     Medium         Not Started
                 حسب الولاية    summary                       

  T6.5           تصدير CSV      CSV download   Critical       Not Started

  T6.6           تصدير JSON     JSON download  High           Not Started

  T6.7           إخفاء البيانات Privacy-safe   Critical       Not Started
                 الشخصية        export                        
                 والملاحظات                                   
                 الداخلية                                     
  --------------------------------------------------------------------------

### Phase 7 --- Quality, Testing & Launch

  ---------------------------------------------------------------------------
  ID             Task            Deliverable    Priority       Status
  -------------- --------------- -------------- -------------- --------------
  T7.1           اختبار Student  E2E checklist  Critical       Not Started
                 flow                                          

  T7.2           اختبار Doctor   E2E checklist  Critical       Not Started
                 flow                                          

  T7.3           اختبار Admin    E2E checklist  Critical       Not Started
                 flow                                          

  T7.4           اختبار RLS وAPI Security       Critical       Not Started
                 authorization   checklist                     

  T7.5           اختبار          QA report      High           Not Started
                 validation                                    
                 والأخطاء                                      

  T7.6           اختبار          UI QA          Medium         Not Started
                 responsive وRTL                               

  T7.7           إعداد النسخ     Operational    High           Not Started
                 الاحتياطي       readiness                     
                 وسياسة البيانات                               

  T7.8           نشر نسخة        MVP pilot      High           Not Started
                 تجريبية                                       
  ---------------------------------------------------------------------------

------------------------------------------------------------------------

## 3. MVP Definition --- متى نعتبر النسخة الأولى جاهزة؟

لا تعتبر MedQuest جاهزاً لجمع البيانات الفعلية إلا بعد نجاح جميع النقاط
التالية:

-   [ ] تسجيل الدخول عبر Google يعمل.
-   [ ] ينشأ profile جديد بدور Student افتراضياً.
-   [ ] لا يستطيع المستخدم تغيير دوره أو اعتماد نفسه كطبيب.
-   [ ] يستطيع Student إرسال مساهمة.
-   [ ] تحفظ المساهمة مع الولاية والمصدر والسياق.
-   [ ] يستطيع المستخدم مشاهدة مساهماته فقط، إضافة إلى السجلات العامة
    المعتمدة وفق سياسة الوصول.
-   [ ] لا يستطيع إلا طبيب موثّق مراجعة المساهمات.
-   [ ] لا يستطيع الطبيب مراجعة مساهمته الخاصة.
-   [ ] تسجل قرارات المراجعة في Audit Log.
-   [ ] تظهر السجلات المعتمدة فقط في Research Explorer.
-   [ ] لا تظهر بيانات تعريف المرضى أو المساهمين في التصدير العام.
-   [ ] يعمل تصدير CSV وJSON.
-   [ ] تم اختبار RLS باستخدام حسابات منفصلة للأدوار الثلاثة.

------------------------------------------------------------------------

## 4. Progress Log --- سجل التقدم

> حدّث هذا القسم بعد كل جلسة عمل. لا تغيّر حالة Task إلى Done إلا بعد
> تشغيلها واختبارها.

### Current Project Status

  Item                Current Value
  ------------------- -----------------------------------------
  Overall status      Planning / Initial implementation
  Current phase       Phase 0 --- Environment & Project Setup
  Current task        T0.1 --- Verify local environment
  Completed tasks     0 verified
  Blocked tasks       0
  Last updated        2026-12-10
  Local environment   Linux
  Framework           Nuxt 4
  Database/Auth       Supabase
  OAuth               Google
  Theme               Light + Dark

### Session Log

  --------------------------------------------------------------------------
  Date           Task IDs       Work completed Tests          Issues / Next
                                                              action
  -------------- -------------- -------------- -------------- --------------
  2026-12-10     Planning       تثبيت نطاق MVP لم يبدأ اختبار ابدأ T0.1 ثم
                                والتقنيات      التنفيذ        T0.2
                                وتقسيم المهام                 

  --------------------------------------------------------------------------

### Known Risks / Decisions

-   يجب التحقق من توافق إصدارات Nuxt وSupabase module وTailwind CSS عند
    التثبيت، وعدم افتراض أن كل مثال قديم ما زال صالحاً.
-   لا تضع Supabase service role key في المتصفح أو `NUXT_PUBLIC_*`.
-   لا تعتمد على حماية الواجهة وحدها؛ كل صلاحية يجب فرضها في الخادم
    وRLS.
-   يجب التحقق من الطبيب قبل منحه `doctor_verified = true`.
-   موافقة المساهم لا تغني عن الموافقات الأخلاقية أو موافقة المشاركين
    المطلوبة حسب طبيعة الدراسة.
-   يجب فصل التعبير الشعبي الأصلي عن التفسير الطبي والتصنيف.
-   لا تعتبر التكرارات أخطاء تلقائياً؛ قد تمثل اختلافات لهجية بين
    المناطق.
-   يجب مراجعة قائمة الولايات والبلديات مع مصدر إداري موثوق قبل اعتماد
    الإحصاءات.
-   لا تستخدم بيانات مرضى قابلة للتعرف عليهم.

------------------------------------------------------------------------

## 5. تعليمات تحديث سجل التقدم

بعد إنجاز أي Task، اطلب من مساعد البرمجة:

> حدّث `PROJECT_PROGRESS.md` الآن. غيّر حالة المهام التي تم تنفيذها
> واختبارها فقط إلى Done، وسجّل الملفات التي تغيرت، وأوامر الاختبار
> ونتائجها، والأخطاء المعروفة، والمهمة التالية. لا تعتبر أي مهمة مكتملة
> إذا لم يتم اختبارها. حافظ على سجل الجلسات السابق ولا تحذف التاريخ.

### صيغة حالة المهام

-   `Not Started` --- لم يبدأ العمل.
-   `In Progress` --- يجري التنفيذ.
-   `Blocked` --- متوقف بسبب مشكلة أو اعتماد خارجي.
-   `Done` --- تم التنفيذ والاختبار بنجاح.

------------------------------------------------------------------------

## 6. أول أمر تنفيذي للمساعد البرمجي

ابدأ الآن بـ **T0.1 فقط**:

1.  افحص إصدار Node.js وnpm ونظام التشغيل.
2.  افحص هل يوجد مجلد مشروع حالي باسم `medquest`.
3.  إذا لم يوجد، أنشئ مشروع Nuxt 4 جديداً.
4.  ثبّت الحزم الضرورية فقط.
5.  شغّل خادم التطوير وتأكد من فتح الصفحة.
6.  سجّل النتائج في `PROJECT_PROGRESS.md`.
7.  توقف واعرض لي النتائج قبل الانتقال إلى T0.2 أو أي مهمة أخرى.

**قاعدة أساسية:** السرعة تأتي من إكمال مسار جمع البيانات بأقل تعقيد، لا
من كتابة كمية كبيرة من الكود غير المختبر.
