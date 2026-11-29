const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Element {
 constructor(cls=''){this.className=cls;this.children=[];this.dataset={};this.style={};this.listeners={};}
 replaceChildren(){this.children=[];}
 appendChild(el){el.parent=this;this.children.push(el);return el;}
 prepend(el){el.parent=this;this.children.unshift(el);}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null;}
 contains(el){return this===el||this.children.some(x=>x.contains(el));}
 querySelectorAll(selector){const classes=selector.split(',').map(s=>s.trim().split(' ').pop().slice(1));const all=[];const walk=n=>{for(const c of n.children){if(classes.some(cls=>c.className.split(' ').includes(cls)))all.push(c);walk(c)}};walk(this);return all;}
 querySelector(selector){return this.querySelectorAll(selector)[0]||null;}
 set innerHTML(html){this.children=[];for(const match of html.matchAll(/<button class="([^"]+)"/g))this.appendChild(new Element(match[1]));}
 addEventListener(type,fn){this.listeners[type]=fn;}
}
const body=new Element(),home=body.appendChild(new Element('page-container'));
const homeHead=home.appendChild(new Element('page-actions'));
homeHead.appendChild(new Element('elite-form-toolbar'));
home.appendChild(new Element('elite-draft-status'));
function makeForm(doctype,name){const root=body.appendChild(new Element('page-container'));const title=root.appendChild(new Element('page-title'));const header=root.appendChild(new Element('page-actions'));const actions=root.appendChild(new Element('layout-main-section'));return {doctype,doc:{name,docstatus:0},meta:{is_submittable:1},page:{wrapper:root,page_actions:{get:()=>header},main:{get:()=>actions}},title,actions,header};}
const quotation=makeForm('Quotation','Q-1'),invoice=makeForm('Sales Invoice','INV-1');
let route=['Form','Quotation','Q-1'];
const document={body,readyState:'loading',addEventListener(){},createElement:()=>new Element(),querySelectorAll:s=>body.querySelectorAll(s)};
const context={document,window:{cur_frm:quotation},frappe:{get_route:()=>route,utils:{icon:()=>''},meta:{get_print_formats:dt=>['Standard',dt+' Custom']}},__:x=>x,setTimeout(){},console};
vm.createContext(context);let source=fs.readFileSync('elite_erpnext_theme/public/js/elite_erp.js','utf8');const end=source.lastIndexOf('})();');source=source.slice(0,end)+'globalThis.polish=formPolish;'+source.slice(end);vm.runInContext(source,context);
context.polish();assert.equal(quotation.header.children.length,0,'custom controls must not crowd the document header');assert.equal(homeHead.children.length,0);assert.equal(quotation.actions.querySelectorAll('.elite-form-toolbar').length,1);assert.equal(invoice.actions.children.length,0);
context.polish();assert.equal(quotation.actions.children.length,1,'refresh must not duplicate controls');
const selector=quotation.actions.querySelector('.elite-print-format');selector.value='Quotation Custom';selector.listeners.change();
context.polish();assert.equal(selector.value,'Quotation Custom');assert.equal(quotation.__elitePrintFormat,'Quotation Custom');
route=['Form','Sales Invoice','INV-1'];context.window.cur_frm=invoice;context.polish();assert.equal(quotation.actions.children.length,0);assert.equal(invoice.actions.children.length,1);assert.equal(quotation.title.children.length,0);
route=['Workspaces','Home'];context.polish();assert.equal(body.querySelectorAll('.elite-form-toolbar').length,0);assert.equal(body.querySelectorAll('.elite-draft-status').length,0);
route=['Form','Quotation','Q-1'];context.window.cur_frm=quotation;context.polish();assert.equal(quotation.actions.children.length,1);
route=['Form','Quotation','Q-2'];context.polish();assert.equal(body.querySelectorAll('.elite-form-toolbar').length,0,'stale cur_frm must not target previous record');
quotation.doc.name='Q-2';context.polish();assert.equal(quotation.actions.children.length,1);
console.log('PASS: home cleanup, quotation/invoice navigation, cached form return, no duplicates, stale document protection');
