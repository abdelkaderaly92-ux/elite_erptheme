# Elite ERPNext Theme v4.1 — Full ERP Navigation

**V4.1** يجعل Elite ERP نقطة الدخول الأساسية للعمل اليومي: روابط مباشرة لكل عروض الأسعار، طلبات البيع، فواتير المبيعات، التحصيلات، المشتريات، المخزون، الحسابات والتقارير، مع هوية زرقاء كاملة.

## أهم إضافات V4.1
- مركز وصول سريع داخل كل لوحة لعرض **كل المستندات** وليس أحدثها فقط.
- كل عروض الأسعار / كل طلبات البيع / كل الفواتير / التحصيلات والمرتجعات.
- المشتريات: RFQ، Supplier Quotation، PO، Purchase Receipt، Purchase Invoice.
- المخزون: Item، Warehouse، Material Request، Stock Entry، Reconciliation، Stock Ledger.
- الحسابات: Payment Entry، Journal Entry، GL، Trial Balance، P&L، Bank Reconciliation.
- روابط المشاريع وHR والتصنيع والجودة.
- اللون الأساسي أزرق `#2563EB` والـhover `#1D4ED8`.
- فتح القوائم والنماذج الأصلية لـERPNext داخل نفس الثيم للحفاظ على الصلاحيات وSubmit/Cancel والطباعة والتعليقات والمرفقات.


نسخة كاملة لـ ERPNext/Frappe v15 مصممة لتُرفع وتُثبت مرة واحدة، ثم تنشئ الواجهات تلقائيًا بدون تعديل Core ERPNext.

## ما يتم إنشاؤه تلقائيًا
- `/app/elite-dashboard` — لوحة الإدارة التنفيذية
- `/app/elite-sales` — المبيعات
- `/app/elite-purchases` — المشتريات
- `/app/elite-accounts` — الحسابات
- `/app/elite-stock` — المخزون
- `/app/elite-projects` — المشاريع
- `/app/elite-hr` — الموارد البشرية
- `/app/elite-manufacturing` — التصنيع
- `/app/elite-quality` — الجودة
- Workspace باسم **Elite ERP** يتم إنشاؤه تلقائيًا قدر الإمكان حسب إصدار Frappe، مع بقاء الصفحات مستقلة حتى لو اختلفت بنية Workspace.
- قائمة Elite ERP سريعة تظهر تلقائيًا في الـ Desk Sidebar.
- RTL عربي كامل + Sidebar قابل للتصغير.
- تحسين Forms / Lists / Reports / Dialogs / Workspaces / Buttons / Cards / Tables.

## البيانات
اللوحات تقرأ من ERPNext الحقيقي: Sales Invoice, Quotation, Sales Order, Purchase Invoice, Purchase Order, Payment Entry, Journal Entry, Item, Stock Entry, Project, Task, Employee, Attendance, Work Order, Quality Inspection وغيرها. يتم احترام صلاحيات القراءة قدر الإمكان؛ الوحدات غير المثبتة أو غير المسموح بها تظهر بقيم فارغة بدل أن تكسر الواجهة.

## التثبيت لأول مرة
فك الملف على السيرفر ثم:

```bash
cd /home/frappe/frappe-bench
bench get-app /PATH/TO/elite_erpnext_theme_v3
bench --site YOUR-SITE install-app elite_erpnext_theme
bench build --app elite_erpnext_theme
bench --site YOUR-SITE migrate
bench --site YOUR-SITE clear-cache
bench restart
```

## إذا كان V1/V2 مثبتًا بالفعل
استبدل ملفات التطبيق بالمجلد الجديد ثم:

```bash
cd /home/frappe/frappe-bench
bench build --app elite_erpnext_theme
bench --site YOUR-SITE migrate
bench --site YOUR-SITE clear-cache
bench restart
```

## ملاحظات مهمة
- صمم لـ ERPNext/Frappe v15.
- لا يعدّل ملفات ERPNext الأساسية.
- HR يعتمد على HRMS إذا كانت DocTypes الخاصة به مثبتة؛ عند عدم وجودها لا يتوقف القالب.
- بعض عناصر الجودة/التصنيع تختلف حسب التطبيقات المثبتة وصلاحيات المستخدم، وقد تظهر صفرًا عند عدم توفر الـ DocType.
- قبل تطبيقه على الإنتاج، خذ Backup كامل من قاعدة البيانات وملفات الموقع.


## V4.1 Fix & Polish
- إصلاح القوائم البيضاء والنصوص/الأيقونات غير الظاهرة في الـSidebar والـWorkspace.
- تثبيت الخلفية البيضاء مع نص داكن وحالة Active/Hover زرقاء.
- توحيد اللون الأساسي إلى الأزرق #2563EB والـHover #1D4ED8.
- تحسين تحديد القسم النشط تلقائيًا في قائمة Elite ERP.
- تحسين قابلية القراءة داخل Workspaces والاختصارات مع وجود ثيمات أخرى مثبتة.
