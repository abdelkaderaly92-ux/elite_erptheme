const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('elite_erpnext_theme/public/js/elite_erp.js','utf8');
let writes=0,badge=null,alerts=[],errors=[],downloads=0,fetchCalls=0;
const host={querySelector:()=>badge,appendChild:x=>{badge=x;}};
const document={readyState:'loading',addEventListener(){},querySelector:()=>host,
  body:{appendChild(){}},createElement(tag){return {set innerHTML(v){writes++},click(){downloads++},remove(){if(tag==='span')badge=null}};}};
const frappe={get_route:()=>['Form'],show_alert:x=>alerts.push(x),msgprint:x=>errors.push(x),boot:{lang:'ar'}};
let response;
const context={document,frappe,window:{location:{assign:url=>context.lastNavigation=url}},URLSearchParams,__:x=>x,console:{error(){}},setTimeout(){},
 URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},fetch:async()=>{fetchCalls++;return response;}};
vm.createContext(context);
const at=source.lastIndexOf('})();');
vm.runInContext(source.slice(0,at)+'globalThis.testAPI={openElitePrintPreview,printQuery,ensureDraftBadge,ensureSavedDraft,downloadElitePdf,saveAsEliteDraft,runFormAction};'+source.slice(at),context);
const api=context.testAPI;
const form={doc:{name:'INV-1',docstatus:0},doctype:'Sales Invoice',meta:{is_submittable:1},page:{wrapper:{querySelector:()=>host}},is_new:()=>false,is_dirty:()=>false,save:async()=>{}};
(async()=>{
 api.ensureDraftBadge(form);for(let n=0;n<100;n++)api.ensureDraftBadge(form);
 assert.equal(writes,1,'badge must not mutate DOM on repeated refresh');
 form.doc.docstatus=1;api.ensureDraftBadge(form);assert.equal(badge,null);form.doc.docstatus=0;
 const failedSave={...form,is_dirty:()=>true};
 await assert.rejects(api.ensureSavedDraft(failedSave,'PDF'));
 alerts=[];response={ok:false,status:403,headers:{get:()=> 'application/json'}};
 await api.downloadElitePdf(form);assert.equal(downloads,0);assert.equal(alerts.length,0);assert.equal(errors.length,1);
 response={ok:true,status:200,headers:{get:()=> 'text/html'}};
 await api.downloadElitePdf(form);assert.equal(downloads,0);
 response={ok:true,status:200,headers:{get:()=> 'application/pdf'},blob:async()=>({size:100})};
 await api.downloadElitePdf(form);assert.equal(downloads,1);assert.equal(alerts.length,1);
 let resolve,actions=0;context.window.cur_frm=form;
 const buttons=[{}],button={closest:()=>({querySelectorAll:()=>buttons})};
 const action=()=>{actions++;return new Promise(r=>resolve=r)};
 const pending=api.runFormAction(button,action);await api.runFormAction(button,action);
 assert.equal(actions,1);assert.equal(buttons[0].disabled,true);resolve();await pending;assert.equal(buttons[0].disabled,false);
 const special={...form,doctype:'Sales Invoice',doc:{name:'INV/عربي & 1',docstatus:1}};
 await api.openElitePrintPreview(special);
 let url=new URL(context.lastNavigation,'https://example.test');
 assert.equal(url.pathname,'/printview');assert.equal(url.searchParams.get('doctype'),'Sales Invoice');
 assert.equal(url.searchParams.get('name'),'INV/عربي & 1');assert.equal(url.searchParams.has('trigger_print'),false);
 await api.openElitePrintPreview(special,true);
 assert.equal(new URL(context.lastNavigation,'https://example.test').searchParams.get('trigger_print'),'1');
 context.lastNavigation=null;await api.openElitePrintPreview(failedSave);assert.equal(context.lastNavigation,null);
 let saved=false;
 const fresh={...form,doc:{name:'new-invoice',docstatus:0},is_new:()=>!saved,is_dirty:()=>!saved,
   save:async()=>{saved=true;fresh.doc.name='INV-SAVED';}};
 await api.openElitePrintPreview(fresh);
 assert.equal(new URL(context.lastNavigation,'https://example.test').searchParams.get('name'),'INV-SAVED');
 console.log('PASS: printview preview/print, encoded names, failed/new document save; idempotent badge, submitted state, failed save, PDF HTTP/content errors, valid PDF, duplicate-action guard');
})().catch(e=>{console.error(e);process.exitCode=1});
