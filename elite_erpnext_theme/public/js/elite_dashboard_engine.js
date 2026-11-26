(() => {
  const NAV = [
    ["dashboard","لوحة القيادة","home","elite-dashboard"],
    ["sales","المبيعات","trending-up","elite-sales"],
    ["purchases","المشتريات","shopping-cart","elite-purchases"],
    ["accounts","الحسابات","bar-chart-2","elite-accounts"],
    ["stock","المخزون","package","elite-stock"],
    ["projects","المشاريع","briefcase","elite-projects"],
    ["hr","الموارد البشرية","users","elite-hr"],
    ["manufacturing","التصنيع","settings","elite-manufacturing"],
    ["quality","الجودة","shield","elite-quality"],
  ];
  const MODULE_LINKS = {
    sales: [
      {title:"العملاء والبيانات الأساسية", links:[
        ["كل العملاء","Customer","users"],["جهات الاتصال","Contact","phone"],["العناوين","Address","map-pin"],["مجموعات العملاء","Customer Group","layers"],["المناطق","Territory","map"],["مندوبو المبيعات","Sales Person","user-check"],["قوائم الأسعار","Price List","list"],["أسعار الأصناف","Item Price","tag"],["قواعد التسعير","Pricing Rule","percent"]
      ]},
      {title:"دورة المبيعات", links:[
        ["العملاء المحتملون","Lead","user-plus"],["الفرص البيعية","Opportunity","target"],["كل عروض الأسعار","Quotation","tag"],["كل طلبات البيع","Sales Order","file-text"],["كل أذون التسليم","Delivery Note","truck"],["كل فواتير المبيعات","Sales Invoice","file"],["كل التحصيلات","Payment Entry","credit-card",{filters:[["Payment Entry","payment_type","=","Receive"]]}]
      ]},
      {title:"المرتجعات والمتابعة", links:[
        ["مرتجعات المبيعات","Sales Invoice","rotate-ccw",{filters:[["Sales Invoice","is_return","=",1]]}],["مرتجعات التسليم","Delivery Note","rotate-ccw",{filters:[["Delivery Note","is_return","=",1]]}],["طلبات الدفع","Payment Request","send"],["حالات عروض الأسعار المفتوحة","Quotation","clock",{filters:[["Quotation","docstatus","=",1],["Quotation","status","not in",["Ordered","Lost"]]]}]
      ]},
      {title:"تقارير المبيعات", links:[
        ["تحليلات المبيعات",null,"bar-chart-2",{route:"/app/query-report/Sales Analytics"}],["سجل المبيعات",null,"book-open",{route:"/app/query-report/Sales Register"}],["حسابات العملاء المدينة",null,"users",{route:"/app/query-report/Accounts Receivable"}]
      ]}
    ],
    purchases: [
      {title:"الموردون والبيانات الأساسية", links:[
        ["كل الموردين","Supplier","users"],["مجموعات الموردين","Supplier Group","layers"],["جهات الاتصال","Contact","phone"],["العناوين","Address","map-pin"],["قوائم الأسعار","Price List","list"],["أسعار الأصناف","Item Price","tag"]
      ]},
      {title:"دورة المشتريات", links:[
        ["كل طلبات المواد","Material Request","clipboard"],["طلبات عروض الموردين","Request for Quotation","mail"],["كل عروض الموردين","Supplier Quotation","tag"],["كل أوامر الشراء","Purchase Order","shopping-cart"],["كل أذون الاستلام","Purchase Receipt","package"],["كل فواتير المشتريات","Purchase Invoice","file"],["مدفوعات الموردين","Payment Entry","credit-card",{filters:[["Payment Entry","payment_type","=","Pay"]]}]
      ]},
      {title:"المرتجعات والمتابعة", links:[
        ["مرتجعات المشتريات","Purchase Invoice","rotate-ccw",{filters:[["Purchase Invoice","is_return","=",1]]}],["مرتجعات الاستلام","Purchase Receipt","rotate-ccw",{filters:[["Purchase Receipt","is_return","=",1]]}],["طلبات الدفع","Payment Request","send"]
      ]},
      {title:"تقارير المشتريات", links:[
        ["تحليلات المشتريات",null,"bar-chart-2",{route:"/app/query-report/Purchase Analytics"}],["سجل المشتريات",null,"book-open",{route:"/app/query-report/Purchase Register"}],["حسابات الموردين الدائنة",null,"users",{route:"/app/query-report/Accounts Payable"}]
      ]}
    ],
    stock: [
      {title:"الأصناف والمخازن", links:[
        ["كل الأصناف","Item","box"],["مجموعات الأصناف","Item Group","layers"],["العلامات التجارية","Brand","award"],["وحدات القياس","UOM","maximize"],["كل المخازن","Warehouse","home"],["الأرقام التسلسلية","Serial No","hash"],["الدفعات","Batch","archive"]
      ]},
      {title:"حركات المخزون", links:[
        ["طلبات المواد","Material Request","clipboard"],["كل حركات المخزون","Stock Entry","repeat"],["تسوية المخزون","Stock Reconciliation","check-square"],["كل أذون التسليم","Delivery Note","truck"],["كل أذون الاستلام","Purchase Receipt","package"],["Packing Slip","Packing Slip","package"]
      ]},
      {title:"تقارير المخزون", links:[
        ["دفتر المخزون",null,"book-open",{route:"/app/query-report/Stock Ledger"}],["رصيد المخزون",null,"bar-chart-2",{route:"/app/query-report/Stock Balance"}],["أعمار المخزون",null,"clock",{route:"/app/query-report/Stock Ageing"}],["تحليلات المخزون",null,"trending-up",{route:"/app/query-report/Stock Analytics"}]
      ]}
    ],
    accounts: [
      {title:"المعاملات المالية", links:[
        ["كل فواتير المبيعات","Sales Invoice","file"],["كل فواتير المشتريات","Purchase Invoice","file"],["سندات القبض والصرف","Payment Entry","credit-card"],["القيود اليومية","Journal Entry","edit-3"],["طلبات الدفع","Payment Request","send"]
      ]},
      {title:"الحسابات والبنوك", links:[
        ["دليل الحسابات","Account","book"],["مراكز التكلفة","Cost Center","target"],["الحسابات البنكية","Bank Account","briefcase"],["طرق الدفع","Mode of Payment","credit-card"],["العملات","Currency","dollar-sign"],["السنوات المالية","Fiscal Year","calendar"],["تسوية البنك","Bank Reconciliation Tool","check-circle",{route:"/app/bank-reconciliation-tool"}]
      ]},
      {title:"التقارير المحاسبية", links:[
        ["دفتر الأستاذ",null,"book-open",{route:"/app/query-report/General Ledger"}],["ميزان المراجعة",null,"bar-chart-2",{route:"/app/query-report/Trial Balance"}],["الأرباح والخسائر",null,"trending-up",{route:"/app/query-report/Profit and Loss Statement"}],["الميزانية العمومية",null,"layers",{route:"/app/query-report/Balance Sheet"}],["التدفق النقدي",null,"activity",{route:"/app/query-report/Cash Flow"}],["حسابات العملاء المدينة",null,"users",{route:"/app/query-report/Accounts Receivable"}],["حسابات الموردين الدائنة",null,"users",{route:"/app/query-report/Accounts Payable"}]
      ]}
    ],
    projects: [
      {title:"إدارة المشاريع", links:[["كل المشاريع","Project","briefcase"],["كل المهام","Task","check-square"],["قوالب المشاريع","Project Template","copy"],["أنواع المشاريع","Project Type","layers"]]},
      {title:"الوقت والتكلفة", links:[["Timesheets","Timesheet","clock"],["أنواع الأنشطة","Activity Type","activity"],["تكلفة الأنشطة","Activity Cost","dollar-sign"],["مطالبات المصروفات","Expense Claim","file-text"]]},
      {title:"تقارير المشاريع", links:[["ملخص المشروع",null,"bar-chart-2",{route:"/app/query-report/Project Summary"}],["تحليل الربحية",null,"trending-up",{route:"/app/query-report/Project Profitability"}]]}
    ],
    hr: [
      {title:"الموظفون والهيكل", links:[["كل الموظفين","Employee","users"],["الأقسام","Department","layers"],["المسميات الوظيفية","Designation","briefcase"],["الفروع","Branch","map-pin"],["قوائم العطلات","Holiday List","calendar"]]},
      {title:"الحضور والدوام", links:[["الحضور","Attendance","check-circle"],["طلبات الحضور","Attendance Request","clipboard"],["سجلات دخول الموظفين","Employee Checkin","clock"],["أنواع الورديات","Shift Type","clock"],["تعيينات الورديات","Shift Assignment","calendar"]]},
      {title:"الإجازات والمصروفات", links:[["طلبات الإجازة","Leave Application","calendar"],["تخصيص الإجازات","Leave Allocation","calendar"],["أنواع الإجازات","Leave Type","list"],["مطالبات المصروفات","Expense Claim","file-text"],["سلف الموظفين","Employee Advance","credit-card"]]},
      {title:"الرواتب", links:[["هياكل الرواتب","Salary Structure","layers"],["مسيرات الرواتب","Payroll Entry","play"],["قسائم الرواتب","Salary Slip","file-text"]]}
    ],
    manufacturing: [
      {title:"الهندسة والتخطيط", links:[["كل BOM","BOM","layers"],["خطط الإنتاج","Production Plan","clipboard"],["العمليات","Operation","settings"],["محطات العمل","Workstation","tool"],["Routes","Routing","git-branch"]]},
      {title:"التنفيذ", links:[["كل أوامر العمل","Work Order","settings"],["بطاقات العمل","Job Card","file-text"],["حركات التصنيع","Stock Entry","repeat"]]},
      {title:"تقارير التصنيع", links:[["تحليلات الإنتاج",null,"bar-chart-2",{route:"/app/query-report/Production Analytics"}],["ملخص أوامر العمل",null,"book-open",{route:"/app/query-report/Work Order Summary"}]]}
    ],
    quality: [
      {title:"الفحص والجودة", links:[["كل فحوصات الجودة","Quality Inspection","shield"],["قوالب فحص الجودة","Quality Inspection Template","clipboard"],["إجراءات الجودة","Quality Action","check-circle"],["ملاحظات الجودة","Quality Feedback","message-square"]]},
      {title:"نظام الجودة", links:[["أهداف الجودة","Quality Goal","target"],["إجراءات الجودة القياسية","Quality Procedure","list"],["مراجعات الجودة","Quality Review","search"]]}
    ],
    dashboard: [
      {title:"المبيعات والعملاء", links:[["كل العملاء","Customer","users"],["كل عروض الأسعار","Quotation","tag"],["كل طلبات البيع","Sales Order","file-text"],["كل أذون التسليم","Delivery Note","truck"],["كل فواتير المبيعات","Sales Invoice","file"]]},
      {title:"المشتريات والموردون", links:[["كل الموردين","Supplier","users"],["طلبات المواد","Material Request","clipboard"],["أوامر الشراء","Purchase Order","shopping-cart"],["أذون الاستلام","Purchase Receipt","package"],["فواتير المشتريات","Purchase Invoice","file"]]},
      {title:"المالية والمخزون", links:[["سندات القبض والصرف","Payment Entry","credit-card"],["القيود اليومية","Journal Entry","edit-3"],["كل الأصناف","Item","box"],["كل المخازن","Warehouse","home"],["حركات المخزون","Stock Entry","repeat"]]},
      {title:"التشغيل", links:[["المشاريع","Project","briefcase"],["المهام","Task","check-square"],["الموظفون","Employee","users"],["أوامر العمل","Work Order","settings"],["فحوصات الجودة","Quality Inspection","shield"]]}
    ]
  };
  const esc = (v) => frappe.utils.escape_html(v == null ? "" : String(v));
  const icon = (name, size="md") => frappe.utils.icon(name || "circle", size);
  const money = (v, currency) => {
    if(v == null) return "—";
    try { return new Intl.NumberFormat(document.documentElement.lang || "ar-SA", {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(Number(v||0)) + " " + esc(currency||""); }
    catch(e){ return `${Number(v||0).toFixed(0)} ${esc(currency||"")}`; }
  };
  const raw = (v) => {
    if(v == null) return "—";
    if (typeof v === "number") return new Intl.NumberFormat(document.documentElement.lang || "ar-SA", {maximumFractionDigits: 1}).format(v);
    return esc(v);
  };
  const doctypeRoute = (doctype, name) => `/app/${frappe.router.slug(doctype)}/${encodeURIComponent(name)}`;

  function kpiCard(k, currency){
    return `<article class="elite-kpi ${esc(k.tone||"blue")}"><div class="elite-kpi-icon">${icon(k.icon)}</div><div class="elite-kpi-copy"><div class="elite-kpi-label">${esc(k.label)}</div><div class="elite-kpi-value">${k.money ? money(k.value,currency) : raw(k.value)}</div></div></article>`;
  }
  function chart(values){
    if((values||[]).some(x=>x.value==null)) return `<div class="elite-empty">${__("تعذر عرض الرسم بسبب بيانات غير متاحة")}</div>`;
    const vals=(values||[]).map(x=>Number(x.value||0)); const max=Math.max(...vals,1); const w=900,h=245,pad=28;
    const pts=Array.from({length:12},(_,i)=>{const v=vals[i]||0; const x=pad+i*((w-pad*2)/11); const y=h-pad-(v/max)*(h-pad*2); return [x,y];});
    const labels=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
    const poly=pts.map(p=>p.join(",")).join(" "); const fill=`${pad},${h-pad} ${poly} ${w-pad},${h-pad}`;
    return `<svg viewBox="0 0 ${w} ${h}" class="elite-line-chart" role="img" aria-label="رسم بياني شهري"><defs><linearGradient id="elite-chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2563eb" stop-opacity=".20"/><stop offset="100%" stop-color="#2563eb" stop-opacity="0"/></linearGradient></defs><polygon points="${fill}" fill="url(#elite-chart-fill)"/><polyline points="${poly}" fill="none" stroke="#2563eb" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#2563eb" stroke="#fff" stroke-width="2"/>`).join("")}${labels.map((m,i)=>`<text x="${pts[i][0]}" y="${h-5}" text-anchor="middle">${m}</text>`).join("")}</svg>`;
  }
  function ranking(r,currency){
    const rows=(r.rows||[]).map((x,i)=>{ const key=Object.keys(x).find(k=>k!=="total") || "name"; return `<div class="elite-rank-row"><span class="elite-rank-no">${String(i+1).padStart(2,"0")}</span><div><strong>${esc(x[key])}</strong><small>${esc(r.title||"")}</small></div><b>${r.money ? money(x.total,currency) : raw(x.total)}</b></div>`; }).join("");
    return rows || `<div class="elite-empty">${__("لا توجد بيانات")}</div>`;
  }
  function tableCard(t,currency){
    const cols=t.columns||[]; const body=(t.rows||[]).map(row=>`<tr>${cols.map((c,idx)=>{ let value=row[c.field]; let display=c.money?money(value,row.display_currency||currency):esc(value); if(idx===0 && t.doctype && row.name) display=`<a href="${doctypeRoute(t.doctype,row.name)}">${display}</a>`; return `<td class="${c.danger?'elite-danger-text':''}">${display}</td>`; }).join("")}</tr>`).join("");
    return `<section class="elite-panel elite-table-panel"><div class="elite-panel-head"><h3>${esc(t.title)}</h3></div><div class="elite-table-wrap"><table class="elite-table"><thead><tr>${cols.map(c=>`<th>${esc(c.label)}</th>`).join("")}</tr></thead><tbody>${body || `<tr><td class="elite-empty" colspan="${Math.max(cols.length,1)}">${__("لا توجد بيانات")}</td></tr>`}</tbody></table></div></section>`;
  }
  function quickAction(a){
    const attrs=a.route?`data-route="${esc(a.route)}"`:`data-doctype="${esc(a.doctype||"")}"`;
    return `<button type="button" class="elite-quick-action" ${attrs}>${icon(a.icon)}<span>${esc(a.label)}</span></button>`;
  }
  function localNav(active){
    return `<nav class="elite-module-tabs">${NAV.map(([key,label,ico,route])=>`<a class="${key===active?'active':''}" href="/app/${route}">${icon(ico,"sm")}<span>${esc(label)}</span></a>`).join("")}</nav>`;
  }
  function listRoute(doctype, opts={}){
    if(opts.route) return opts.route;
    const base=`/app/${frappe.router.slug(doctype)}`;
    if(!opts.filters) return base;
    try { return `${base}?filters=${encodeURIComponent(JSON.stringify(opts.filters))}`; } catch(e){ return base; }
  }
  function documentHub(module){
    const groups=MODULE_LINKS[module]||[];
    if(!groups.length) return "";
    const cards=groups.map(group=>`<div class="elite-doc-group"><h4>${esc(group.title||"")}</h4><div class="elite-doc-grid">${(group.links||[]).map(([label,dt,ico,opts])=>`<a class="elite-doc-link" href="${esc(listRoute(dt,opts||{}))}"><span class="elite-doc-icon">${icon(ico||"file","sm")}</span><strong>${esc(label)}</strong><span class="elite-doc-arrow">←</span></a>`).join("")}</div></div>`).join("");
    return `<section class="elite-doc-hub"><div class="elite-doc-hub-head"><div><h3>${__("كل المستندات والبيانات")}</h3><p>${__("وصول مباشر لكل العملاء والموردين والعروض والطلبات والأذون والفواتير والمدفوعات والتقارير من داخل Elite ERP")}</p></div></div><div class="elite-doc-groups">${cards}</div></section>`;
  }
  function render(root,data){
    root.innerHTML = `${localNav(data.module)}<div class="elite-data-context">${esc(data.company||"")} · ${esc(data.currency||"")}<small>${__("المعاملات حسب الشركة المختارة؛ البيانات العامة حسب صلاحياتك")}</small></div>${(data.warnings||[]).length ? `<div class="alert alert-warning" role="status">${data.warnings.map(esc).join("<br>")}</div>` : ""}<div class="elite-kpi-grid">${(data.kpis||[]).map(k=>kpiCard(k,data.currency)).join("")}</div><div class="elite-dashboard-two-col"><section class="elite-panel elite-chart-panel"><div class="elite-panel-head"><h3>${esc(data.chart?.title||"")}</h3><span>${__("هذا العام")}</span></div>${chart(data.chart?.values||[])}</section><section class="elite-panel"><div class="elite-panel-head"><h3>${esc(data.ranking?.title||"")}</h3></div><div class="elite-top-customers">${ranking(data.ranking||{},data.currency)}</div></section></div><h3 class="elite-section-title">${__("إجراءات سريعة")}</h3><div class="elite-quick-grid">${(data.quick_actions||[]).map(quickAction).join("")}</div><div class="elite-dashboard-table-grid">${(data.tables||[]).map(t=>tableCard(t,data.currency)).join("")}</div>${documentHub(data.module)}`;
    root.querySelectorAll(".elite-quick-action").forEach(btn=>btn.addEventListener("click",()=>{
      const route=btn.dataset.route, dt=btn.dataset.doctype;
      if(route){ window.location.href=route; return; }
      if(dt) frappe.new_doc(dt);
    }));
  }
  async function load(module,root,companyControl){
    const requestId=(root._eliteRequestId||0)+1; root._eliteRequestId=requestId;
    root.innerHTML=`<div class="elite-loading">${__("جاري تحميل لوحة القيادة...")}</div>`;
    try {
      const r=await frappe.call("elite_erpnext_theme.api.dashboard.get_dashboard",{module,company:companyControl.get_value()||undefined});
      if(root._eliteRequestId!==requestId) return;
      const data=r.message||{};
      companyControl._eliteUpdating=true;
      try {
        companyControl.df.options=data.companies||[];
        companyControl.refresh();
        await companyControl.set_value(data.company);
      } finally { companyControl._eliteUpdating=false; }
      if(root._eliteRequestId===requestId) render(root,data);
    }
    catch(e){ if(root._eliteRequestId!==requestId)return; root.innerHTML=`<div class="elite-error"><strong>${__("تعذر تحميل البيانات")}</strong><div>${esc(e.message||e)}</div></div>`; }
  }
  function mount(module,wrapper,title){
    const page=frappe.ui.make_app_page({parent:wrapper,title:__(title||"لوحة القيادة"),single_column:true});
    wrapper.classList.add("elite-dashboard-page"); const root=document.createElement("div"); root.className="elite-dashboard-root"; page.main.get(0).appendChild(root);
    let companyControl;
    companyControl=page.add_field({fieldname:'elite_company',label:__('الشركة'),fieldtype:'Select',options:[],change(){
      if(companyControl && !companyControl._eliteUpdating) load(module,root,companyControl);
    }});
    page.set_primary_action(__("إنشاء جديد"),()=>frappe.prompt([{fieldname:"doctype",label:__("المستند"),fieldtype:"Select",options:["Sales Invoice","Quotation","Sales Order","Purchase Order","Purchase Invoice","Payment Entry","Customer","Supplier","Item","Project","Task","Employee"],reqd:1}],v=>frappe.new_doc(v.doctype),__("إنشاء جديد"),__("إنشاء")),"add");
    page.add_inner_button(__("تحديث"),()=>load(module,root,companyControl)); load(module,root,companyControl);
  }
  window.EliteERP={mount,NAV};
})();
