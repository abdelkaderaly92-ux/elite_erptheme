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
  function formPolish(){
    const form=document.querySelector('.form-layout'); if(!form||document.querySelector('.elite-form-toolbar'))return;
    const head=document.querySelector('.page-head .page-actions'); if(!head)return;
    const bar=document.createElement('div');bar.className='elite-form-toolbar';bar.innerHTML=`<button class="btn btn-default" type="button">${__('طباعة')}</button><button class="btn btn-default" type="button">${__('PDF')}</button><button class="btn btn-default" type="button">${__('نسخ الرابط')}</button>`;
    head.prepend(bar); const b=bar.querySelectorAll('button');
    b[0].onclick=()=>document.querySelector('[data-label="Print"],.menu-btn-group .dropdown-menu a[data-label="Print"]')?.click();
    b[1].onclick=()=>frappe.ui.form.get_open_grid_form?null:window.print();
    b[2].onclick=()=>navigator.clipboard?.writeText(location.href).then(()=>frappe.show_alert({message:__('تم نسخ الرابط'),indicator:'blue'}));
  }
  function listPolish(){
    document.querySelectorAll('.list-row-container').forEach(r=>{if(r.dataset.eliteV5)return;r.dataset.eliteV5='1';r.addEventListener('dblclick',()=>r.querySelector('a')?.click())});
  }
  function refreshV5(){injectHeaderActions();addRecent();formPolish();listPolish();}
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPalette()}if(e.key==='Escape')document.querySelector('.elite-command-overlay')?.remove()});
  const ready=()=>{refreshV5();new MutationObserver(()=>{clearTimeout(window.__eliteV5T);window.__eliteV5T=setTimeout(refreshV5,120)}).observe(document.body,{subtree:true,childList:true});};
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',ready,{once:true}):ready();
})();
