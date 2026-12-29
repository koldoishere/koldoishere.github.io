(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.OrchardModel=api})(globalThis,function(){
'use strict';
const TYPES={monstera:'Monstera deliciosa',rubber:'Rubber plant',pothos:'Golden pothos',snake:'Snake plant',other:'Houseplant'};
const DAY=86400000;
function today(){let d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function dayNumber(value){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(value||'');if(!m)return NaN;const n=Date.UTC(+m[1],+m[2]-1,+m[3]);return new Date(n).toISOString().slice(0,10)===value?n/DAY:NaN}
function addDays(value,n){let d=dayNumber(value);return Number.isFinite(d)?new Date((d+n)*DAY).toISOString().slice(0,10):''}
function next(pl){return addDays(pl.lastWatered,pl.interval)}
function remaining(pl,date=today()){return dayNumber(next(pl))-dayNumber(date)}
function isDue(pl,date=today()){return remaining(pl,date)<=0}
function dateText(date){return new Intl.DateTimeFormat('en',{month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'))}
function newId(){return globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)}
function seed(date=today()){
return {plants:[
{id:'p1',name:'Milo',type:'monstera',location:'Living room',interval:7,lastWatered:addDays(date,-8)},
{id:'p2',name:'Olive',type:'rubber',location:'Studio window',interval:6,lastWatered:addDays(date,-6)},
{id:'p3',name:'Pip',type:'pothos',location:'Bedroom shelf',interval:8,lastWatered:addDays(date,-4)},
{id:'p4',name:'Fern',type:'snake',location:'Entryway',interval:14,lastWatered:addDays(date,-2)}
],journal:[]}}
function validate(p,date=today()){if(!p.name?.trim()||!p.location?.trim())return 'A name and location are required.';if(p.name.trim().length>40||p.location.trim().length>40)return 'Keep names and locations under 40 characters.';if(!Object.hasOwn(TYPES,p.type))return 'Choose a plant type.';if(!Number.isInteger(p.interval)||p.interval<1||p.interval>90)return 'Choose a care interval from 1 to 90 days.';if(!Number.isFinite(dayNumber(p.lastWatered))||dayNumber(p.lastWatered)>dayNumber(date))return 'Last watered must be a valid date that is not in the future.';return ''}
function savePlant(state,input,date=today()){const p={id:input.id||newId(),name:input.name.trim(),type:input.type,location:input.location.trim(),interval:Number(input.interval),lastWatered:input.lastWatered};const error=validate(p,date);if(error)throw Error(error);const i=state.plants.findIndex(x=>x.id===p.id);if(i>=0)state.plants[i]=p;else state.plants.push(p);return p}
function water(state,id,date=today()){const p=state.plants.find(x=>x.id===id);if(!p||p.lastWatered===date)return false;const previous=p.lastWatered;p.lastWatered=date;state.journal.unshift({id:newId(),plantId:id,name:p.name,date,previous});return true}
// Only roll back today's most recent watering for this plant. Older journal
// records without a previous date remain readable but cannot rewrite its schedule.
function canUndoWater(state,entry,date=today()){
  const plant=state.plants.find(p=>p.id===entry?.plantId);
  return Boolean(plant&&entry.date===date&&plant.lastWatered===date&&
    dayNumber(entry.previous)<dayNumber(date)&&state.journal.find(e=>e.plantId===plant.id)===entry);
}
function undoWater(state,entry,date=today()){
  if(!canUndoWater(state,entry,date))return false;
  state.plants.find(p=>p.id===entry.plantId).lastWatered=entry.previous;
  state.journal.splice(state.journal.indexOf(entry),1);
  return true;
}
function remove(state,id){state.plants=state.plants.filter(x=>x.id!==id)}
function filtered(state,filter,query='',sort='care',date=today()){const q=query.trim().toLowerCase();return state.plants.filter(p=>(filter==='all'||(filter==='due'?isDue(p,date):!isDue(p,date)))&&[p.name,p.location,TYPES[p.type]].some(x=>x.toLowerCase().includes(q))).sort((a,b)=>sort==='name'?a.name.localeCompare(b.name):remaining(a,date)-remaining(b,date)||a.name.localeCompare(b.name))}
function calendarDates(plant,start,end,date=today()){let first=next(plant);if(dayNumber(first)<dayNumber(date))first=date;let n=dayNumber(first),l=dayNumber(start),r=dayNumber(end);if(![l,r,n].every(Number.isFinite))return [];if(n<l)n+=Math.ceil((l-n)/plant.interval)*plant.interval;let result=[];while(n<=r){result.push(new Date(n*DAY).toISOString().slice(0,10));n+=plant.interval}return result}
function load(raw,date=today()){if(raw==null)return seed(date);try{const s=JSON.parse(raw);if(!Array.isArray(s.plants)||!Array.isArray(s.journal))return seed(date);const seen=new Set();return{plants:s.plants.filter(p=>{if(!p||typeof p.id!=='string'||!p.id||seen.has(p.id)||typeof p.name!=='string'||typeof p.location!=='string'||validate(p,date))return false;seen.add(p.id);return true}),journal:s.journal.filter(j=>j&&typeof j.name==='string'&&Number.isFinite(dayNumber(j.date))&&typeof j.plantId==='string')}}catch{return seed(date)}}
return {TYPES,today,dayNumber,addDays,next,remaining,isDue,dateText,seed,validate,savePlant,water,canUndoWater,undoWater,remove,filtered,calendarDates,load};
})
