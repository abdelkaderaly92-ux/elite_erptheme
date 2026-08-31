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
      ["كل العملاء","Customer","users"],
      ["كل عروض الأسعار","Quotation","tag"],
      ["كل طلبات البيع","Sales Order","file-text"],
      ["كل إشعارات التسليم","Delivery Note","truck"],
      ["كل فواتير المبيعات","Sales Invoice","file"],
      ["كل التحصيلات","Payment Entry","credit-card", {filters:[["Payment Entry","payment_type","=","Receive"]]}],
      ["المرتجعات","Sales Invoice","rotate-ccw", {filters:[["Sales Invoice","is_return","=",1]]}],
      ["تقارير المبيعات",null,"bar-chart-2", {route:"/app/query-report/Sales Analytics"}]
    ],
    purchases: [
      ["كل الموردين","Supplier","users"],
      ["طلبات المواد","Material Request","clipboard"],
      ["طلبات عروض الموردين","Request for Quotation","mail"],
      ["عروض الموردين","Supplier Quotation","tag"],
      ["أوامر الشراء","Purchase Order","shopping-cart"],
      ["استلام المشتريات","Purchase Receipt","package"],
      ["فواتير المشتريات","Purchase Invoice","file"],
      ["مدفوعات الموردين","Payment Entry","credit-card", {filters:[["Payment Entry","payment_type","=","Pay"]]}]
    ],
    stock: [
      ["كل الأصناف","Item","box"],
      ["المخازن","Warehouse","home"],
      ["طلبات المواد","Material Request","clipboard"],
      ["حركات المخزون","Stock Entry","repeat"],
      ["التسليمات","Delivery Note","truck"],
      ["استلام المشتريات","Purchase Receipt","package"],
      ["تسوية المخزون","Stock Reconciliation","check-square"],
      ["دفتر المخزون",null,"book-open", {route:"/app/query-report/Stock Ledger"}]
    ],
    accounts: [
      ["سندات الدفع والتحصيل","Payment Entry","credit-card"],
      ["القيود اليومية","Journal Entry","edit-3"],
      ["فواتير المبيعات","Sales Invoice","file"],
      ["فواتير المشتريات","Purchase Invoice","file"],
      ["تسوية البنك","Bank Reconciliation Tool","check-circle", {route:"/app/bank-reconciliation-tool"}],
      ["دفتر الأستاذ",null,"book-open", {route:"/app/query-report/General Ledger"}],
      ["ميزان المراجعة",null,"bar-chart-2", {route:"/app/query-report/Trial Balance"}],
      ["الأرباح والخسائر",null,"trending-up", {route:"/app/query-report/Profit and Loss Statement"}]
    ],
    projects: [["كل المشاريع","Project","briefcase"],["كل المهام","Task","check-square"],["Timesheet","Timesheet","clock"]],
    hr: [["الموظفون","Employee","users"],["الحضور","Attendance","check-circle"],["الإجازات","Leave Application","calendar"],["الرواتب","Salary Slip","file-text"]],
    manufacturing: [["أوامر العمل","Work Order","settings"],["BOM","BOM","layers"],["خطط الإنتاج","Production Plan","clipboard"],["حركات التصنيع","Stock Entry","repeat"]],
    quality: [["فحص الجودة","Quality Inspection","shield"],["إجراء الجودة","Quality Action","check-circle"],["ملاحظات الجودة","Quality Feedback","message-square"]],
    dashboard: [["عروض الأسعار","Quotation","tag"],["فواتير المبيعات","Sales Invoice","file"],["طلبات البيع","Sales Order","file-text"],["أوامر الشراء","Purchase Order","shopping-cart"],["سندات الدفع","Payment Entry","credit-card"],["الأصناف","Item","box"]]
  };
  const esc = (v) => frappe.utils.escape_html(v == null ? "" : String(v));
  const icon = (name, size="md") => frappe.utils.icon(name || "circle", size);
  const money = (v, currency) => {
    try { return new Intl.NumberFormat(document.documentElement.lang || "ar-SA", {maximumFractionDigits: 0}).format(Number(v||0)) + " " + (currency||""); }
    catch(e){ return `${Number(v||0).toFixed(0)} ${currency||""}`; }
  };
  const raw = (v) => {
    if (typeof v === "number") return new Intl.NumberFormat(document.documentElement.lang || "ar-SA", {maximumFractionDigits: 1}).format(v);
    return esc(v);
  };
  const doctypeRoute = (doctype, name) => `/app/${frappe.router.slug(doctype)}/${encodeURIComponent(name)}`;

  function kpiCard(k, currency){
    return `<article class="elite-kpi ${esc(k.tone||"blue")}"><div class="elite-kpi-icon">${icon(k.icon)}</div><div class="elite-kpi-copy"><div class="elite-kpi-label">${esc(k.label)}</div><div class="elite-kpi-value">${k.money ? money(k.value,currency) : raw(k.value)}</div></div></article>`;
  }
  function chart(values){
    const vals=(values||[]).map(x=>Number(x.value||0)); const max=Math.max(...vals,1); const w=900,h=245,pad=28;
    const pts=Array.from({length:12},(_,i)=>{const v=vals[i]||0; const x=pad+i*((w-pad*2)/11); const y=h-pad-(v/max)*(h-pad*2); return [x,y];});
    const labels=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
    const poly=pts.map(p=>p.join(",")).join(" "); const fill=`${pad},${h-pad} ${poly} ${w-pad},${h-pad}`;
    return `<svg viewBox="0 0 ${w} ${h}" class="elite-line-chart" role="img" aria-label="رسم بياني شهري"><defs><linearGradient id="elite-chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2563eb" stop-opacity=".20"/><stop offset="100%" stop-color="#2563eb" stop-opacity="0"/></linearGradient></defs><polygon points="${fill}" fill="url(#elite-chart-fill)"/><polyline points="${poly}" fill="none" stroke="#2563eb" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#2563eb" stroke="#fff" stroke-width="2"/>`).join("")}${labels.map((m,i)=>`<text x="${pts[i][0]}" y="${h-5}" text-anchor="middle">${m}</text>`).join("")}</svg>`;
  }
  function ranking(r,currency){
    const rows=(r.rows||[]).map((x,i)=>{ const key=Object.keys(x).find(k=>k!=="total") || "name"; return `<div class="elite-rank-row"><span class="elite-rank-no">${String(i+1).padStart(2,"0")}</span><div><strong>${esc(x[key])}</strong><small>${esc(r.title||"")}</small></div><b>${money(x.total||0,currency)}</b></div>`; }).join("");
    return rows || `<div class="elite-empty">${__("لا توجد بيانات")}</div>`;
  }
  function tableCard(t,currency){
    const cols=t.columns||[]; const body=(t.rows||[]).map(row=>`<tr>${cols.map((c,idx)=>{ let value=row[c.field]; let display=c.money?money(value,currency):esc(value); if(idx===0 && t.doctype && row.name) display=`<a href="${doctypeRoute(t.doctype,row.name)}">${display}</a>`; return `<td class="${c.danger?'elite-danger-text':''}">${display}</td>`; }).join("")}</tr>`).join("");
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
    const links=MODULE_LINKS[module]||[];
    if(!links.length) return "";
    return `<section class="elite-doc-hub"><div class="elite-doc-hub-head"><div><h3>${__("الوصول السريع لكل المستندات")}</h3><p>${__("افتح كل العروض والفواتير والطلبات والتقارير مباشرة بدون الرجوع لواجهات النظام القديمة")}</p></div></div><div class="elite-doc-grid">${links.map(([label,dt,ico,opts])=>`<a class="elite-doc-link" href="${esc(listRoute(dt,opts||{}))}"><span class="elite-doc-icon">${icon(ico||"file","sm")}</span><strong>${esc(label)}</strong><span class="elite-doc-arrow">←</span></a>`).join("")}</div></section>`;
  }
  function render(root,data){
    root.innerHTML = `${localNav(data.module)}${documentHub(data.module)}<div class="elite-kpi-grid">${(data.kpis||[]).map(k=>kpiCard(k,data.currency)).join("")}</div><div class="elite-dashboard-two-col"><section class="elite-panel elite-chart-panel"><div class="elite-panel-head"><h3>${esc(data.chart?.title||"")}</h3><span>${__("هذا العام")}</span></div>${chart(data.chart?.values||[])}</section><section class="elite-panel"><div class="elite-panel-head"><h3>${esc(data.ranking?.title||"")}</h3></div><div class="elite-top-customers">${ranking(data.ranking||{},data.currency)}</div></section></div><h3 class="elite-section-title">${__("إجراءات سريعة")}</h3><div class="elite-quick-grid">${(data.quick_actions||[]).map(quickAction).join("")}</div><div class="elite-dashboard-table-grid">${(data.tables||[]).map(t=>tableCard(t,data.currency)).join("")}</div>`;
    root.querySelectorAll(".elite-quick-action").forEach(btn=>btn.addEventListener("click",()=>{
      const route=btn.dataset.route, dt=btn.dataset.doctype;
      if(route){ window.location.href=route; return; }
      if(dt) frappe.new_doc(dt);
    }));
  }
  async function load(module,root){
    root.innerHTML=`<div class="elite-loading">${__("جاري تحميل لوحة القيادة...")}</div>`;
    try { const r=await frappe.call("elite_erpnext_theme.api.dashboard.get_dashboard",{module}); render(root,r.message||{}); }
    catch(e){ root.innerHTML=`<div class="elite-error"><strong>${__("تعذر تحميل البيانات")}</strong><div>${esc(e.message||e)}</div></div>`; }
  }
  function mount(module,wrapper,title){
    const page=frappe.ui.make_app_page({parent:wrapper,title:__(title||"لوحة القيادة"),single_column:true});
    wrapper.classList.add("elite-dashboard-page"); const root=document.createElement("div"); root.className="elite-dashboard-root"; page.main.get(0).appendChild(root);
    page.set_primary_action(__("إنشاء جديد"),()=>frappe.prompt([{fieldname:"doctype",label:__("المستند"),fieldtype:"Select",options:["Sales Invoice","Quotation","Sales Order","Purchase Order","Purchase Invoice","Payment Entry","Customer","Supplier","Item","Project","Task","Employee"],reqd:1}],v=>frappe.new_doc(v.doctype),__("إنشاء جديد"),__("إنشاء")),"add");
    page.add_inner_button(__("تحديث"),()=>load(module,root),"refresh"); load(module,root);
  }
  window.EliteERP={mount,NAV};
})();
