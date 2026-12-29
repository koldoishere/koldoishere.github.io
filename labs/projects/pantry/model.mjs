export const recipes = [
  {id:"gold",title:"Golden chickpea bowl",minutes:20,tag:"Vegan",color:"#f3bc53",art:"bowl",ingredients:["chickpeas","lemon","spinach","rice"],note:"Bright, cozy and pantry-friendly."},
  {id:"pesto",title:"Green market pasta",minutes:25,tag:"Vegetarian",color:"#b5c399",art:"pasta",ingredients:["pasta","spinach","basil","parmesan"],note:"A little garden in every forkful."},
  {id:"tomato",title:"Tomato & egg skillet",minutes:18,tag:"Vegetarian",color:"#f18b73",art:"skillet",ingredients:["tomato","eggs","bread"],note:"One pan, plenty of color."},
  {id:"toast",title:"Avocado lemon toast",minutes:10,tag:"Vegan",color:"#e1d1a1",art:"toast",ingredients:["avocado","lemon","bread"],note:"A crisp, sunny little lunch."},
  {id:"rice",title:"Sesame chicken rice",minutes:30,tag:"Any",color:"#e8c5a4",art:"rice",ingredients:["chicken","rice","spinach"],note:"A warm weeknight favorite."},
  {id:"soup",title:"Rustic tomato soup",minutes:28,tag:"Vegan",color:"#de8d76",art:"soup",ingredients:["tomato","onion","bread"],note:"Simple, slow-looking comfort."}
];
export const normalize = s => String(s||"").trim().toLowerCase().replace(/\s+/g," ");
export function localDate(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
export function dateAfter(days,now=new Date()){const dt=new Date(now);dt.setDate(dt.getDate()+days);return localDate(dt)}
export function daysLeft(date,today=localDate()){if(!date)return Infinity;return Math.round((Date.parse(date+"T00:00:00Z")-Date.parse(today+"T00:00:00Z"))/86400000)}
export function urgency(item,today=localDate()){const d=daysLeft(item.expiry,today);return d<0?"Past date":d<=2?"Use first":d<=7?"This week":"Later"}
export function validate(item){const name=String(item.name||"").trim();if(!name||name.length>50)throw Error("Enter an ingredient name, up to 50 characters.");const amount=Number(item.amount);if(!Number.isFinite(amount)||amount<=0||amount>9999)throw Error("Enter an amount greater than zero and below 10,000.");if(!["Produce","Pantry","Fridge","Freezer"].includes(item.category))throw Error("Choose a storage category.");if(!["pcs","g","kg","ml","l","can","bag","pack"].includes(item.unit))throw Error("Choose a unit.");if(item.expiry&&(!/^\d{4}-\d{2}-\d{2}$/.test(item.expiry)||!Number.isFinite(Date.parse(item.expiry))||new Date(item.expiry).toISOString().slice(0,10)!==item.expiry))throw Error("Enter a valid date.");return {...item,name,amount,expiry:item.expiry||""}}
export function seed(now=new Date()){return [
 {id:"i1",name:"Spinach",amount:180,unit:"g",category:"Produce",expiry:dateAfter(1,now)},
 {id:"i2",name:"Tomato",amount:4,unit:"pcs",category:"Produce",expiry:dateAfter(2,now)},
 {id:"i3",name:"Lemon",amount:2,unit:"pcs",category:"Produce",expiry:dateAfter(5,now)},
 {id:"i4",name:"Chickpeas",amount:2,unit:"can",category:"Pantry",expiry:dateAfter(90,now)},
 {id:"i5",name:"Rice",amount:750,unit:"g",category:"Pantry",expiry:dateAfter(180,now)},
 {id:"i6",name:"Eggs",amount:6,unit:"pcs",category:"Fridge",expiry:dateAfter(10,now)},
 {id:"i7",name:"Pasta",amount:400,unit:"g",category:"Pantry",expiry:""},
 {id:"i8",name:"Bread",amount:1,unit:"pack",category:"Pantry",expiry:dateAfter(4,now)}]}
export function visibleStock(stock,{query="",category="All",sort="expiry",soon=false}={},today=localDate()){
 const filtered=stock.filter(x=>(!soon||daysLeft(x.expiry,today)<=2)&&(category==="All"||x.category===category)&&normalize(x.name).includes(normalize(query)));
 return filtered.sort((a,b)=>sort==="name"?a.name.localeCompare(b.name):(daysLeft(a.expiry,today)-daysLeft(b.expiry,today)||a.name.localeCompare(b.name)))
}
export function recipeMatches(stock,preference="All",today=localDate()){
 const available=new Set(stock.filter(i=>i.amount>0&&daysLeft(i.expiry,today)>=0).map(i=>normalize(i.name)));
 return recipes.filter(r=>preference==="All"||r.tag===preference||(preference==="Vegetarian"&&r.tag==="Vegan"))
 .map(r=>({...r,missing:r.ingredients.filter(i=>!available.has(i)),have:r.ingredients.filter(i=>available.has(i))})).sort((a,b)=>b.have.length/b.ingredients.length-a.have.length/a.ingredients.length||a.minutes-b.minutes)
}
export function saveItem(stock,item){const fixed=validate(item);return stock.some(x=>x.id===fixed.id)?stock.map(x=>x.id===fixed.id?fixed:x):[...stock,fixed]}
export function removeItem(stock,id){return stock.filter(x=>x.id!==id)}
export function addShopping(list,names){let result=[...list];for(const name of names){const cleaned=normalize(name);if(cleaned&&!result.some(x=>normalize(x.name)===cleaned))result.push({id:"s-"+cleaned,name:String(name).trim(),done:false})}return result}
export function loadState(storage,now=new Date()){try{const saved=JSON.parse(storage.getItem("pantry-v1"));if(saved&&saved.version===1&&Array.isArray(saved.stock)&&Array.isArray(saved.shopping)&&Array.isArray(saved.plan)){const ids=new Set(),stock=[];for(const item of saved.stock){try{if(!item||typeof item.id!=="string"||!item.id||ids.has(item.id))continue;stock.push(validate(item));ids.add(item.id)}catch{}}const shopping=[];for(const x of saved.shopping){if(!x||typeof x.name!=="string"||typeof x.id!=="string"||!normalize(x.name)||x.name.trim().length>50||shopping.some(i=>i.id===x.id||normalize(i.name)===normalize(x.name)))continue;shopping.push({id:x.id,name:x.name.trim(),done:x.done===true})}return {version:1,stock,shopping,plan:[...new Set(saved.plan.filter(x=>recipes.some(r=>r.id===x)))]}}}catch{}return {version:1,stock:seed(now),shopping:[{id:"s-basil",name:"basil",done:false}],plan:[]}}
export function persist(storage,state){try{storage.setItem("pantry-v1",JSON.stringify(state));return true}catch{return false}}

export function shoppingNeeds(recipe, list) {
 const already = new Set(list.map(item=>normalize(item.name)));
 return recipe.missing.filter(name=>!already.has(normalize(name)));
}
