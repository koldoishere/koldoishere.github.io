'use strict';
(() => {
const categories = [
 ['Housing','#263d56'],['Bills','#79929c'],['Food','#c5a66f'],['Transport','#689586'],['Lifestyle','#a77b79'],['Other','#adb5a8']
];
const monthKeys=['2027-01','2027-02','2027-03'];
const storageKey='pocket-observatory.v1';
const $=id=>document.getElementById(id);
const usd=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2,minimumFractionDigits:2}).format(n);
const shortUsd=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2}).format(n);
const cents=n=>Math.round(n*100)/100;
const validAmount=(n,min=0)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=100000000;
function sample(){
 const base=[['Apartment rent','Housing',1220,1],['Internet','Bills',55,3],['Electricity','Bills',81,5],['Groceries','Food',168.40,7],['Weekly groceries','Food',94.60,16],['Transit pass','Transport',85,8],['Coffee & lunches','Food',112,12],['Gym membership','Lifestyle',46,9],['Books & cinema','Lifestyle',74,18],['Household supplies','Other',39,21],['Train tickets','Transport',48,22]];
 return Object.fromEntries(monthKeys.map((month,mi)=>[month,{income:mi===1?3200:3400,expenses:base.map(([name,category,amount,day],i)=>({id:month+'-'+i,name,category,amount:cents(amount+(mi===1&&category==='Food'?12:mi===2&&category==='Transport'?9:0)),date:month+'-'+String(day).padStart(2,'0')}))}]));
}
function validData(data){
 return data&&typeof data==='object'&&monthKeys.every(month=>{const x=data[month];return x&&validAmount(x.income)&&Array.isArray(x.expenses)&&x.expenses.length<=5000&&new Set(x.expenses.map(e=>e?.id)).size===x.expenses.length&&x.expenses.every(e=>e&&typeof e.id==='string'&&typeof e.name==='string'&&e.name.trim()&&e.name.length<=80&&categories.some(([c])=>c===e.category)&&validAmount(e.amount,.01)&&typeof e.date==='string'&&e.date.startsWith(month+'-')&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&!Number.isNaN(Date.parse(e.date))&&new Date(e.date).toISOString().slice(0,10)===e.date)});
}
function restore(){try{const parsed=JSON.parse(localStorage.getItem(storageKey));if(validData(parsed))return parsed}catch{}return sample()}
let data=restore(),month='2027-01',filter='all',search='',sortKey='date',ascending=false,editing=null,toastTimer;
const rowButtons=new Map();
const flexible=categories.slice(2).map(([category])=>category);
const included=new Set(flexible);
const scopeControls=flexible.map(category=>{
 const button=node('button',{type:'button','aria-pressed':'true'},category);
 button.onclick=()=>{
   if(included.has(category))included.delete(category);
   else included.add(category);
   renderScenario();
 };
 $('scenario-scope').append(button);
 return button;
});
const model=()=>data[month];
const total=arr=>cents(arr.reduce((s,e)=>s+e.amount,0));
function toast(text){$('toast').textContent=text;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3000)}
function save(message){try{localStorage.setItem(storageKey,JSON.stringify(data));if(message)toast(message)}catch{toast('Changes are only available until this page closes; storage is unavailable.')}}
function node(tag,attrs={},text=''){const n=document.createElement(tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));n.textContent=text;return n}
function svg(tag,attrs){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));return n}
categories.forEach(([c])=>{$('category-filter').append(node('option',{value:c},c));$('entry-category').append(node('option',{value:c},c))});
function render(){
 const m=model(),t=total(m.expenses),left=cents(m.income-t),rate=m.income===0?null:Math.round(left/m.income*100);
 $('income-val').textContent=shortUsd(m.income);$('expense-val').textContent=shortUsd(t);$('left-val').textContent=shortUsd(left);
 $('expense-note').textContent=m.expenses.length+' expense'+(m.expenses.length===1?'':'s')+' recorded';
 $('left-note').textContent=left<0?'Modeled shortfall':'Income minus expenses';
 $('rate-val').textContent=rate===null?'—':rate+'%';$('rate-bar').style.width=Math.max(0,Math.min(100,rate??0))+'%';
 renderChart(t);renderScenario();renderRows();
}
function setFilter(c,retainFocus=false){filter=filter===c?'all':c;$('category-filter').value=filter;renderChart(total(model().expenses));renderRows();if(retainFocus){[...$('legend').children].find(b=>b.dataset.category===c)?.focus()}}
function renderChart(t){
 const donut=$('donut'),legend=$('legend');donut.replaceChildren();legend.replaceChildren();
 const r=96,C=2*Math.PI*r;donut.append(svg('circle',{cx:125,cy:125,r,fill:'none',stroke:'#e7e8df','stroke-width':24}));
 let offset=0;const groups=categories.map(([c,col])=>[c,col,total(model().expenses.filter(e=>e.category===c))]);
 groups.forEach(([c,col,v])=>{
  if(v&&t){
   const len=v/t*C;const visible=Math.max(0,len-1.7);
   if(visible>0){
    const arc=svg('circle',{cx:125,cy:125,r,fill:'none',stroke:col,'stroke-width':24,'stroke-dasharray':visible+' '+(C-visible),'stroke-dashoffset':-offset,transform:'rotate(-90 125 125)',class:'donut-segment'+(filter===c?' active':filter!=='all'?' dimmed':''),'aria-hidden':'true'});
    arc.addEventListener('click',()=>setFilter(c));const title=svg('title',{});title.textContent=c+' '+usd(v);arc.append(title);donut.append(arc);
   }offset+=len;
  }
  const b=node('button',{type:'button',class:'legend-btn'+(filter===c?' active':''),'aria-pressed':String(filter===c),'aria-label':'Filter '+c+', '+usd(v)});
  const sw=node('i',{'aria-hidden':'true'});sw.style.background=col;b.append(sw,node('span',{},c),node('b',{},shortUsd(v)));b.dataset.category=c;b.addEventListener('click',()=>setFilter(c,true));legend.append(b);
 });
 const selected=filter==='all'?t:(groups.find(g=>g[0]===filter)?.[2]??0);
 $('chart-total').textContent=shortUsd(selected);
 $('chart-summary').textContent=filter==='all'?'Select a category to see its share and filter the ledger.':
   filter+' accounts for '+(t?(100*selected/t).toFixed(1):'0')+'% of spending. Select it again to clear.';
 $('view-ledger').textContent=filter==='all'?'View ledger':'View '+filter.toLowerCase();
 $('chart-label').textContent=filter==='all'?'Total expenses':filter;
 donut.setAttribute('aria-label','Expense distribution. '+groups.map(([c,,v])=>c+': '+usd(v)).join(', '));
}
function renderScenario(){
 const pct=Number($('reduction').value),m=model(),flex=total(m.expenses.filter(e=>flexible.includes(e.category)));
 const adjustable=total(m.expenses.filter(e=>included.has(e.category)));
 const s=cents(adjustable*pct/100);
 scopeControls.forEach((button,index)=>button.setAttribute('aria-pressed',String(included.has(flexible[index]))));
 $('scope-hint').textContent=!included.size?'Select at least one category to model a reduction.':
   adjustable?'Choose which expenses to reduce in this scenario.':'No expenses in the selected categories this month.';
 $('scenario-base').textContent=usd(flex);
 $('scenario-after').textContent=usd(cents(flex-s));
 $('scenario-bar').style.width=(flex?100*(flex-s)/flex:0)+'%';
 $('reduction').setAttribute('aria-valuetext',pct+'% off '+usd(adjustable)+' in selected expenses');
 $('reduction-value').textContent=pct+'%';$('scenario-savings').textContent=usd(s);$('scenario-left').textContent=usd(cents(m.income-total(m.expenses)+s));
}
function shown(){
 return model().expenses.filter(e=>(filter==='all'||filter===e.category)&&(!search||[e.name,e.category,e.date].some(a=>a.toLowerCase().includes(search)))).sort((a,b)=>{let n=sortKey==='amount'?a.amount-b.amount:String(a[sortKey]).localeCompare(String(b[sortKey]));return ascending?n:-n});
}
function renderRows(){
 const items=shown(),rows=$('rows');rows.replaceChildren();rowButtons.clear();
 for(const e of items){
  const row=node('tr');row.append(node('td',{class:'expense-name'},e.name));
  const cat=node('td'),pill=node('span',{class:'cat-pill'}),dot=node('i',{'aria-hidden':'true'});dot.style.background=categories.find(([c])=>c===e.category)[1];pill.append(dot,node('span',{},e.category));cat.append(pill);row.append(cat);
  row.append(node('td',{},new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(e.date+'T00:00:00Z'))),node('td',{class:'numeric'},usd(e.amount)));
  const td=node('td'),b=node('button',{class:'row-action',type:'button','aria-label':'Edit '+e.name},'Edit');b.addEventListener('click',()=>openEntry(e));rowButtons.set(e.id,b);td.append(b);row.append(td);rows.append(row);
 }
 $('empty').hidden=items.length!==0;
 $('entry-count').textContent=items.length+' of '+model().expenses.length+' entries';$('filtered-total').textContent='Showing '+usd(total(items))+' of '+usd(total(model().expenses));
 document.querySelectorAll('[data-sort]').forEach(b=>{const th=b.closest('th');th.removeAttribute('aria-sort');if(b.dataset.sort===sortKey)th.setAttribute('aria-sort',ascending?'ascending':'descending')});
}
function clearEntryError(){$('entry-error').hidden=true;$('entry-error').textContent='';$('entry-name').removeAttribute('aria-invalid')}
function showEntryError(text,invalidName=false){$('entry-error').hidden=false;$('entry-error').textContent=text;if(invalidName){$('entry-name').setAttribute('aria-invalid','true');$('entry-name').focus()}}
$('entry-name').oninput=clearEntryError;
function openEntry(e=null){clearEntryError();editing=e?.id??null;$('dialog-title').textContent=e?'Edit expense':'Add expense';$('entry-name').value=e?.name??'';$('entry-category').value=e?.category??(filter==='all'?'Food':filter);$('entry-amount').value=e?.amount??'';$('entry-date').min=month+'-01';$('entry-date').max=month+'-'+String(new Date(Number(month.slice(0,4)),Number(month.slice(5)),0).getDate()).padStart(2,'0');$('entry-date').value=e?.date??month+'-01';$('delete-entry').hidden=!e;$('entry-dialog').showModal();$('entry-name').focus()}
$('add').onclick=$('table-add').onclick=()=>openEntry();$('close-dialog').onclick=()=>$('entry-dialog').close();
$('entry-form').onsubmit=ev=>{
 ev.preventDefault();const name=$('entry-name').value.trim(),category=$('entry-category').value,amount=Number($('entry-amount').value),date=$('entry-date').value;
 if(!name){showEntryError('Enter a non-blank expense description.',true);return}
 if(!validAmount(amount,.01)||!date.startsWith(month+'-')||!categories.some(([c])=>c===category)){showEntryError('Please enter a valid category, amount and date.');return}
 const e={id:editing??(globalThis.crypto?.randomUUID?.()??'entry-'+Date.now()+'-'+Math.random().toString(36).slice(2)),name,category,amount:cents(amount),date};
 if(editing){const index=model().expenses.findIndex(x=>x.id===editing);if(index<0)return;model().expenses[index]=e}
 else {if(model().expenses.length>=5000){showEntryError('This month has reached the sandbox entry limit.');return}model().expenses.push(e)}
 $('entry-dialog').close();save(editing?'Expense updated.':'Expense saved.');render();if(editing)(rowButtons.get(editing)??$('table-add')).focus();
};
$('delete-entry').onclick=()=>{if(!editing)return;model().expenses=model().expenses.filter(e=>e.id!==editing);$('entry-dialog').close();save('Expense deleted.');render();$('table-add').focus()};
$('edit-income').onclick=()=>{$('income-input').value=model().income;$('income-dialog').showModal();$('income-input').focus()};$('close-income').onclick=()=>$('income-dialog').close();
$('income-form').onsubmit=e=>{e.preventDefault();const v=Number($('income-input').value);if(!validAmount(v))return;model().income=cents(v);$('income-dialog').close();save('Monthly income updated.');render()};
$('month').onchange=()=>{month=$('month').value;filter='all';search='';$('search').value='';$('category-filter').value='all';render()};
$('category-filter').onchange=()=>{filter=$('category-filter').value;renderChart(total(model().expenses));renderRows()};
$('search').oninput=()=>{search=$('search').value.trim().toLowerCase();renderRows()};
$('clear-filters').onclick=()=>{filter='all';search='';$('category-filter').value='all';$('search').value='';render();$('search').focus()};
document.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{if(sortKey===b.dataset.sort)ascending=!ascending;else {sortKey=b.dataset.sort;ascending=true}renderRows()});
function resetScenario(){flexible.forEach(c=>included.add(c));$('reduction').value=15;renderScenario()}
$('reduction').oninput=renderScenario;$('scenario-reset').onclick=resetScenario;
$('reset').onclick=()=>$('reset-dialog').showModal();$('cancel-reset').onclick=()=>$('reset-dialog').close();
$('confirm-reset').onclick=()=>{data=sample();filter='all';search='';sortKey='date';ascending=false;$('search').value='';$('category-filter').value='all';resetScenario();$('reset-dialog').close();save('Fictional sample restored.');render()};
function csvCell(s){s=String(s);if(/^\s*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
$('export').onclick=()=>{const records=model().expenses;const csv=[['Description','Category','Date','Amount USD'],...records.map(e=>[e.name,e.category,e.date,e.amount.toFixed(2)])].map(row=>row.map(csvCell).join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='pocket-observatory-'+month+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Monthly expense CSV exported.')};
document.querySelectorAll('.nav-link').forEach(link=>link.addEventListener('click',()=>{document.querySelectorAll('.nav-link').forEach(l=>l.classList.remove('selected'));link.classList.add('selected')}));
render();
})();
