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
