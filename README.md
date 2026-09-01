# Elite ERPNext Theme V6 FINAL

Final full operating interface for ERPNext/Frappe v15.

## ما الجديد في الإصدار النهائي
- واجهة زرقاء كاملة RTL.
- وصول مباشر لكل المستندات داخل كل قسم بدون الرجوع إلى Workspaces القديمة.
- المبيعات: العملاء، Lead/Opportunity، عروض الأسعار، طلبات البيع، أذون التسليم، الفواتير، التحصيلات، المرتجعات والتقارير.
- المشتريات: الموردون، طلبات المواد، RFQ، عروض الموردين، أوامر الشراء، أذون الاستلام، الفواتير، المدفوعات، المرتجعات والتقارير.
- المخزون: الأصناف، المجموعات، المخازن، Serial/Batch، Material Request، Stock Entry، التسوية، التسليم والاستلام والتقارير.
- الحسابات: الفواتير، Payment Entry، Journal Entry، الحسابات، مراكز التكلفة، البنوك، العملات والتقارير المالية الرئيسية.
- المشاريع، HR، التصنيع والجودة بواجهات وصول شاملة.
- Ctrl+K: بحث سريع في الأقسام + بحث فعلي برقم/اسم المستند في المستندات الرئيسية.
- زر إنشاء موحد، المفضلة، وآخر الصفحات.
- إصلاحات Sidebar الأبيض وتعارض ألوان الثيمات القديمة.

## التحديث من إصدار سابق
```bash
cd /home/frappe/frappe-bench/apps/elite_erpnext_theme
git pull
cd /home/frappe/frappe-bench
bench build --app elite_erpnext_theme
bench --site site1.local migrate
bench --site site1.local clear-cache
bench clear-cache
bench restart
```

ثم نفّذ Ctrl+Shift+R في المتصفح.

> لا يعدّل هذا التطبيق Core ERPNext. خذ Backup قبل أي تحديث إنتاجي.
