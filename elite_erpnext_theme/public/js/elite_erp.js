(() => {
  const KEY="elite_erp_compact_sidebar";
  const isArabic=()=>((document.documentElement.lang||window.frappe?.boot?.lang||"").toLowerCase().startsWith("ar"));
  const NAV=()=>window.EliteERP?.NAV||[];
  function shell(){document.body.classList.add("elite-erp-theme");if(isArabic()){document.documentElement.dir="rtl";document.body.classList.add("elite-rtl");}document.body.classList.toggle("elite-compact-sidebar",localStorage.getItem(KEY)==="1");}
  function toggle(){const on=!document.body.classList.contains("elite-compact-sidebar");document.body.classList.toggle("elite-compact-sidebar",on);localStorage.setItem(KEY,on?"1":"0");}
  function toggleButton(){if(document.querySelector(".elite-sidebar-toggle"))return;const host=document.querySelector(".navbar .container,.navbar .container-fluid,#navbar");if(!host)return;const b=document.createElement("button");b.className="btn btn-default elite-sidebar-toggle";b.type="button";b.title=__("تصغير / توسيع القائمة");b.innerHTML=frappe.utils.icon("menu","md");b.addEventListener("click",toggle);host.prepend(b);}
  function nav(){
    const side=document.querySelector(".desk-sidebar,.standard-sidebar,.workspace-sidebar,.layout-side-section");
    if(!side)return;
    let box=side.querySelector(".elite-auto-nav");
    if(!box){
      box=document.createElement("div");box.className="elite-auto-nav";
      box.innerHTML=`<div class="elite-auto-nav-title">Elite ERP</div>${NAV().map(([key,label,ico,route])=>`<a data-elite-route="${route}" href="/app/${route}">${frappe.utils.icon(ico,"sm")}<span>${label}</span></a>`).join("")}`;
      side.prepend(box);
    }
    const path=(location.pathname||"").replace(/\/$/,"");
    box.querySelectorAll("a[data-elite-route]").forEach(a=>{
      const route=a.dataset.eliteRoute||"";
      a.classList.toggle("active",path===`/app/${route}`||path.startsWith(`/app/${route}/`));
    });
  }
  function decorate(){
    document.querySelectorAll(".widget,.form-section,.form-dashboard-section,.list-row-container,.modal-dialog,.report-wrapper,.query-report").forEach(x=>x.classList.add("elite-decorated"));
    document.querySelectorAll(".desk-sidebar,.standard-sidebar,.workspace-sidebar,.layout-side-section").forEach(x=>x.classList.add("elite-readable-sidebar"));
  }
  function refresh(){shell();toggleButton();nav();decorate();}
  const ready=fn=>document.readyState==="loading"?document.addEventListener("DOMContentLoaded",fn,{once:true}):fn();
  ready(()=>{refresh();const ob=new MutationObserver(()=>{clearTimeout(window.__eliteThemeTimer);window.__eliteThemeTimer=setTimeout(refresh,100)});ob.observe(document.body,{subtree:true,childList:true});window.addEventListener("hashchange",()=>setTimeout(refresh,120));});
})();


/* V5 Full Operating Shell */
(() => {
  const DOCS=[
    ['Quotation','عروض الأسعار','tag'],['Sales Order','طلبات البيع','file-text'],['Delivery Note','أذون التسليم','truck'],['Sales Invoice','فواتير المبيعات','file'],['Customer','العملاء','users'],
    ['Material Request','طلبات المواد','clipboard'],['Request for Quotation','طلبات عروض الموردين','mail'],['Supplier Quotation','عروض الموردين','tag'],['Purchase Order','أوامر الشراء','shopping-cart'],['Purchase Receipt','أذون الاستلام','package'],['Purchase Invoice','فواتير المشتريات','file'],['Supplier','الموردون','users'],
    ['Payment Entry','سندات القبض والصرف','credit-card'],['Journal Entry','القيود اليومية','edit-3'],['Item','الأصناف','box'],['Warehouse','المخازن','home'],['Stock Entry','حركات المخزون','repeat'],['Stock Reconciliation','تسوية المخزون','check-square'],
    ['Project','المشاريع','briefcase'],['Task','المهام','check-square'],['Employee','الموظفون','users'],['Attendance','الحضور','check-circle'],['Salary Slip','قسائم الرواتب','file-text'],['Work Order','أوامر العمل','settings'],['BOM','BOM','layers'],['Quality Inspection','فحوصات الجودة','shield']
  ];
  const SEARCHABLE=[
    ['Quotation','quotation_to'],['Sales Order','customer_name'],['Delivery Note','customer_name'],['Sales Invoice','customer_name'],['Customer','customer_name'],
    ['Purchase Order','supplier_name'],['Purchase Receipt','supplier_name'],['Purchase Invoice','supplier_name'],['Supplier','supplier_name'],['Item','item_name'],['Project','project_name']
  ];
  const RECENT='elite_recent_routes_v5', FAV='elite_favorites_v5';
  const slug=(dt)=>frappe.router.slug(dt);
  const esc=(s)=>frappe.utils.escape_html(String(s||''));
  function addRecent(){
    const p=location.pathname; if(!p.startsWith('/app/')) return;
    let list=[]; try{list=JSON.parse(localStorage.getItem(RECENT)||'[]')}catch(e){}
    const title=(document.querySelector('.page-title .title-text')?.textContent||document.title||p).trim();
    list=[{path:p,title},...list.filter(x=>x.path!==p)].slice(0,10); localStorage.setItem(RECENT,JSON.stringify(list));
  }
  function injectHeaderActions(){
    const host=document.querySelector('.navbar .container,.navbar .container-fluid,#navbar'); if(!host||host.querySelector('.elite-v5-tools'))return;
    const wrap=document.createElement('div');wrap.className='elite-v5-tools';
    wrap.innerHTML=`<button type="button" class="btn btn-default elite-v5-cmd" title="Ctrl+K">⌘ <span>بحث سريع</span></button><button type="button" class="btn btn-default elite-v5-create">＋ <span>إنشاء</span></button><button type="button" class="btn btn-default elite-v5-fav" title="المفضلة">☆</button>`;
    host.prepend(wrap);
    wrap.querySelector('.elite-v5-cmd').addEventListener('click',openPalette);
    wrap.querySelector('.elite-v5-create').addEventListener('click',openCreate);
    wrap.querySelector('.elite-v5-fav').addEventListener('click',toggleFavorite);
  }
  function toggleFavorite(){
    const path=location.pathname,title=(document.querySelector('.page-title .title-text')?.textContent||document.title).trim();
    let f=[];try{f=JSON.parse(localStorage.getItem(FAV)||'[]')}catch(e){}
    if(f.some(x=>x.path===path)) f=f.filter(x=>x.path!==path); else f.unshift({path,title});
    localStorage.setItem(FAV,JSON.stringify(f.slice(0,20))); frappe.show_alert({message:__('تم تحديث المفضلة'),indicator:'blue'});
  }
  function openCreate(){
    const d=new frappe.ui.Dialog({title:__('إنشاء مستند'),fields:[{fieldname:'doctype',label:__('المستند'),fieldtype:'Select',reqd:1,options:DOCS.map(x=>x[0]).join('\n')}],primary_action_label:__('إنشاء'),primary_action(v){d.hide();frappe.new_doc(v.doctype)}});d.show();
  }
  function openPalette(){
    document.querySelector('.elite-command-overlay')?.remove();
    const ov=document.createElement('div');ov.className='elite-command-overlay';
    let recent=[];try{recent=JSON.parse(localStorage.getItem(RECENT)||'[]')}catch(e){}
    let fav=[];try{fav=JSON.parse(localStorage.getItem(FAV)||'[]')}catch(e){}
    const items=[...DOCS.map(([dt,label,ico])=>({label,sub:dt,path:`/app/${slug(dt)}`,ico})),...(window.EliteERP?.NAV||[]).map(([k,l,i,r])=>({label:l,sub:'Elite ERP',path:`/app/${r}`,ico:i})),...fav.map(x=>({...x,label:`★ ${x.title}`,sub:'المفضلة',ico:'star'})),...recent.map(x=>({...x,label:x.title,sub:'الأخيرة',ico:'clock'}))];
    ov.innerHTML=`<div class="elite-command-box"><div class="elite-command-search"><input type="search" placeholder="ابحث عن فاتورة، عرض سعر، قسم..." autofocus><span>ESC</span></div><div class="elite-command-results"></div></div>`;
    document.body.appendChild(ov); const input=ov.querySelector('input'),res=ov.querySelector('.elite-command-results');
    let searchToken=0;
    const staticMatches=(q)=>items.filter(x=>(x.label+' '+x.sub).toLowerCase().includes(q)).slice(0,12);
    const resultHtml=(arr)=>arr.map(x=>`<a href="${esc(x.path)}"><span class="elite-command-icon">${frappe.utils.icon(x.ico||'circle','sm')}</span><div><strong>${esc(x.label)}</strong><small>${esc(x.sub||'')}</small></div><kbd>↵</kbd></a>`).join('');
    const draw=async()=>{
      const token=++searchToken,q=input.value.trim(); const ql=q.toLowerCase(); let arr=staticMatches(ql);
      res.innerHTML=resultHtml(arr)||`<div class="elite-command-empty">${__('ابدأ الكتابة للبحث في المستندات')}</div>`;
      if(q.length<2) return;
      const lookups=SEARCHABLE.map(async([dt,titleField])=>{
        try{
          const fields=['name',titleField].filter((x,i,a)=>x&&a.indexOf(x)===i);
          const rows=await frappe.db.get_list(dt,{fields,or_filters:[['name','like',`%${q}%`],[titleField,'like',`%${q}%`]],limit:4,order_by:'modified desc'});
          return (rows||[]).map(r=>({label:r[titleField]||r.name,sub:`${dt} · ${r.name}`,path:`/app/${slug(dt)}/${encodeURIComponent(r.name)}`,ico:'search'}));
        }catch(e){return []}
      });
      const found=(await Promise.all(lookups)).flat().slice(0,16); if(token!==searchToken)return;
      const merged=[...found,...arr].filter((x,i,a)=>a.findIndex(y=>y.path===x.path)===i).slice(0,22);
      res.innerHTML=resultHtml(merged)||`<div class="elite-command-empty">${__('لا توجد نتائج')}</div>`;
    };
    draw(); let timer; input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(draw,220)}); ov.addEventListener('click',e=>{if(e.target===ov)ov.remove()}); input.addEventListener('keydown',e=>{if(e.key==='Escape')ov.remove();if(e.key==='Enter'){res.querySelector('a')?.click()}});setTimeout(()=>input.focus(),40);
  }
  function getOpenForm(){
    const frm=window.cur_frm, route=frappe.get_route?.()||[];
    if(!frm||!frm.doc||!frm.doctype||route[0]!=="Form") return null;
    if(route[1] && route[1]!==frm.doctype) return null;
    if(route[2] && route[2]!==frm.doc.name) return null;
    return frm;
  }
  const domNode=value=>value?.get?.(0)||value?.[0]||value;
  function formRoot(frm){ return domNode(frm?.page?.wrapper)||domNode(frm?.wrapper); }
  function formActions(frm){
    // Keep custom actions in normal document flow, outside the narrow title toolbar.
    return domNode(frm?.page?.main)||formRoot(frm)?.querySelector('.layout-main-section');
  }
  function docIsDraft(frm){
    return Boolean(frm.meta?.is_submittable) && Number(frm.doc.docstatus || 0)===0;
  }
  function ensureDraftBadge(frm){
    const titleHost=formRoot(frm)?.querySelector('.page-head .page-title,.page-head .title-area,.page-title');
    if(!titleHost) return;
    let badge=titleHost.querySelector('.elite-draft-status');
    if(!docIsDraft(frm)){ badge?.remove(); return; }
    if(!badge){
      badge=document.createElement('span'); badge.className='elite-draft-status';
      badge.innerHTML=`<span class="elite-draft-dot"></span><span>${__('مسودة')}</span><small>DRAFT</small>`;
      titleHost.appendChild(badge);
    }
  }
  async function ensureSavedDraft(frm, actionLabel){
    if(!frm) throw new Error('No open form');
    const isNew=frm.is_new?.() || !frm.doc.name || String(frm.doc.name).startsWith('new-');
    const dirty=frm.is_dirty?.();
    if(!isNew && !dirty) return frm;
    frappe.show_alert({message:__(`سيتم حفظ التغييرات أولاً لإتاحة ${actionLabel}`),indicator:'blue'},5);
    await frm.save();
    if(frm.is_new?.() || frm.is_dirty?.()) throw new Error('Document was not saved');
    ensureDraftBadge(frm);
    return frm;
  }
  function availablePrintFormats(frm){
    let names=frappe.meta?.get_print_formats?.(frm.doctype)||['Standard'];
    return [...new Set(names)].filter(name=>{
      const format=frappe.get_doc?.(':Print Format',name);
      return !format || (!Number(format.disabled) && !Number(format.raw_printing) && format.print_format_type!=='JS');
    });
  }
  function selectedPrintFormat(frm){
    const names=availablePrintFormats(frm);
    const preferred=frm.__elitePrintFormat||frm.meta?.default_print_format||'Standard';
    return names.includes(preferred)?preferred:(names.includes('Standard')?'Standard':names[0]||'Standard');
  }
  function syncPrintFormatSelector(frm,bar){
    let label=bar.querySelector('.elite-format-field');
    if(!label){
      label=document.createElement('label');label.className='elite-format-field';
      const caption=document.createElement('span');caption.textContent=__('تنسيق الطباعة');label.appendChild(caption);
      const select=document.createElement('select');select.className='elite-print-format';select.title=__('تنسيق الطباعة');
      select.addEventListener('change',()=>{const active=getOpenForm();if(active && formActions(active)?.contains(bar))active.__elitePrintFormat=select.value;});
      label.appendChild(select);bar.prepend(label);
    }
    const select=label.querySelector('.elite-print-format');
    const names=availablePrintFormats(frm), signature=JSON.stringify([frm.doctype,names]);
    if(select.dataset.options!==signature){
      select.replaceChildren();
      names.forEach(name=>{const option=document.createElement('option');option.value=name;option.textContent=name==='Standard'?__('قياسي'):name;select.appendChild(option);});
      select.dataset.options=signature;
    }
    select.value=selectedPrintFormat(frm);
    select.disabled=Boolean(frm.__eliteActionBusy);
    label.hidden=Boolean(frm.meta?.issingle||frm.meta?.istable);
  }
  function toolbarIcon(name){
    const paths={
      preview:'<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
      print:'<path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z"/><path d="M17 11h1"/>',
      pdf:'<path d="M14 2H5v20h14V7zM14 2v5h5M8 12h8M8 16h6"/>',
      save:'<path d="M19 21H3V3h15l3 3v15zM7 3v6h10V3M7 21v-8h10v8"/>',
      link:'<path d="m10 13 4-4M8 16l-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0M16 8l1-1a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0"/>'
    };
    return `<svg class="elite-action-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name]}</svg>`;
  }
  function printQuery(frm){
    return new URLSearchParams({doctype:frm.doctype,name:frm.doc.name,
      format:selectedPrintFormat(frm),
      no_letterhead:'0',_lang:frappe.boot?.lang||'ar'});
  }
  async function openElitePrintPreview(frm, triggerPrint=false){
    try{
      await ensureSavedDraft(frm,__('معاينة الطباعة'));
      const params=printQuery(frm);
      if(triggerPrint) params.set('trigger_print','1');
      // Same-tab navigation also works after asynchronous save without popup blockers.
      window.location.assign(`/printview?${params.toString()}`);
    }catch(e){
      console.error(e); frappe.msgprint({title:__('تعذر فتح المعاينة'),message:__('راجع الحقول الإلزامية وصلاحيات الحفظ ثم حاول مرة أخرى.'),indicator:'red'});
    }
  }
  async function downloadElitePdf(frm){
    try{
      await ensureSavedDraft(frm,__('تنزيل PDF'));
      const url=`/api/method/frappe.utils.print_format.download_pdf?${printQuery(frm).toString()}`;
      const response=await fetch(url,{credentials:'same-origin',headers:{Accept:'application/pdf'}});
      if(!response.ok || !(response.headers.get('content-type')||'').toLowerCase().includes('application/pdf')) {
        throw new Error(`PDF request failed (${response.status})`);
      }
      const blob=await response.blob();
      if(!blob.size) throw new Error('Empty PDF');
      const objectUrl=URL.createObjectURL(blob);
      try {
        const a=document.createElement('a'); a.href=objectUrl;
        a.download=String(frm.doc.name).replace(/[\\/:*?"<>|]/g,'_')+'.pdf';
        document.body.appendChild(a); a.click(); a.remove();
      } finally { setTimeout(()=>URL.revokeObjectURL(objectUrl),30000); }
      frappe.show_alert({message:__('تم تجهيز ملف PDF وبدء التنزيل'),indicator:'green'});
    }catch(e){
      console.error(e); frappe.msgprint({title:__('تعذر إنشاء PDF'),message:__('تعذر تنزيل PDF. تحقق من صلاحية الطباعة والسماح بطباعة المسودات وإعداد محرك PDF على الخادم. يمكنك استخدام زر طباعة ثم الحفظ كـ PDF من المتصفح.'),indicator:'red'});
    }
  }
  async function saveAsEliteDraft(frm){
    try{
      if(!frm || !docIsDraft(frm)) return;
      await frm.save();
      if(frm.is_new?.() || frm.is_dirty?.()) throw new Error('Document was not saved');
      ensureDraftBadge(frm);
      frappe.show_alert({message:__('تم الحفظ كمسودة'),indicator:'green'});
    }catch(e){ console.error(e); frappe.msgprint({message:__('تعذر الحفظ. راجع الحقول والصلاحيات.'),indicator:'red'}); }
  }
  async function runFormAction(button, action){
    const frm=getOpenForm();
    if(!frm){ frappe.msgprint(__('افتح مستندًا أولاً لاستخدام الطباعة أو PDF.')); return; }
    if(frm.__eliteActionBusy) return;
    frm.__eliteActionBusy=true;
    const buttons=button.closest('.elite-form-toolbar').querySelectorAll('button,select');
    buttons.forEach(b=>b.disabled=true);
    try { await action(frm); }
    finally { frm.__eliteActionBusy=false; buttons.forEach(b=>b.disabled=false); }
  }
  function formPolish(){
    const frm=getOpenForm(), head=frm?formActions(frm):null;
    const root=frm?formRoot(frm):null;
    // Desk retains hidden pages in the DOM. Remove controls outside this form.
    document.querySelectorAll('.elite-form-toolbar').forEach(bar=>{
      if(!head || !head.contains(bar)) bar.remove();
    });
    document.querySelectorAll('.elite-draft-status').forEach(badge=>{
      if(!root || !root.contains(badge)) badge.remove();
    });
    if(!frm || !head) return;
    ensureDraftBadge(frm);
    let bar=head.querySelector('.elite-form-toolbar');
    if(bar && bar.dataset.eliteVersion!=='6.2.5'){bar.remove();bar=null;}
    if(!bar){
      bar=document.createElement('div');bar.className='elite-form-toolbar';bar.dataset.eliteVersion='6.2.5';
      bar.innerHTML=[['preview','معاينة'],['print','طباعة'],['pdf','PDF'],['draft','حفظ كمسودة'],['copy','نسخ الرابط']].map(([key,label])=>`<button class="btn btn-default elite-${key}-btn" type="button" title="${__(label)}" aria-label="${__(label)}">${toolbarIcon({draft:'save',copy:'link'}[key]||key)}<span>${__(label)}</span></button>`).join('');
      head.prepend(bar);
      bar.querySelector('.elite-preview-btn').addEventListener('click',e=>runFormAction(e.currentTarget,openElitePrintPreview));
      bar.querySelector('.elite-print-btn').addEventListener('click',e=>runFormAction(e.currentTarget,frm=>openElitePrintPreview(frm,true)));
      bar.querySelector('.elite-pdf-btn').addEventListener('click',e=>runFormAction(e.currentTarget,downloadElitePdf));
      bar.querySelector('.elite-draft-btn').addEventListener('click',e=>runFormAction(e.currentTarget,saveAsEliteDraft));
      bar.querySelector('.elite-copy-btn').addEventListener('click',()=>{
        if(navigator.clipboard?.writeText) navigator.clipboard.writeText(location.href).then(()=>frappe.show_alert({message:__('تم نسخ الرابط'),indicator:'blue'}));
      });
    }
    syncPrintFormatSelector(frm,bar);
    bar.querySelectorAll('.elite-preview-btn,.elite-print-btn,.elite-pdf-btn').forEach(b=>b.hidden=Boolean(frm.meta?.issingle || frm.meta?.istable));
    const draftBtn=bar.querySelector('.elite-draft-btn');
    if(draftBtn) draftBtn.hidden=!docIsDraft(frm);
  }
  function listPolish(){
    document.querySelectorAll('.list-row-container').forEach(r=>{if(r.dataset.eliteV5)return;r.dataset.eliteV5='1';r.addEventListener('dblclick',()=>r.querySelector('a')?.click())});
  }
  function refreshV5(){injectHeaderActions();addRecent();formPolish();listPolish();}
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPalette()}if(e.key==='Escape')document.querySelector('.elite-command-overlay')?.remove()});
  const ready=()=>{
    frappe.router?.on?.('change',()=>{formPolish();setTimeout(refreshV5,0);});
    if(window.jQuery) window.jQuery(document).on('form-refresh.eliteERP form-load.eliteERP',()=>setTimeout(formPolish,0));
    refreshV5();new MutationObserver(()=>{clearTimeout(window.__eliteV5T);window.__eliteV5T=setTimeout(refreshV5,120)}).observe(document.body,{subtree:true,childList:true});};
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',ready,{once:true}):ready();
})();
