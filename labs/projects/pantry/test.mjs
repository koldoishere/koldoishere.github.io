import assert from "node:assert/strict";import test from "node:test";import {localDate,dateAfter,daysLeft,urgency,seed,visibleStock,recipeMatches,validate,saveItem,removeItem,addShopping,loadState,persist} from "./model.mjs";
const now=new Date(2026,11,29,12),today=localDate(now),stock=seed(now);
test("date arithmetic crosses year",()=>{assert.equal(today,"2026-12-29");assert.equal(dateAfter(3,now),"2027-01-01");assert.equal(daysLeft("2027-01-01",today),3);assert.equal(daysLeft("",today),Infinity)});
test("use-first includes past dates; no date is not urgent",()=>{assert.equal(urgency({expiry:"2026-12-28"},today),"Past date");assert.equal(urgency({expiry:"2026-12-31"},today),"Use first");assert.equal(urgency({expiry:"2027-01-03"},today),"This week");assert.equal(urgency({expiry:""},today),"Later")});
test("inventory search, category and expiry sort",()=>{assert.equal(visibleStock(stock,{},today)[0].name,"Spinach");assert.equal(visibleStock(stock,{query:"  spi ",category:"Produce"},today)[0].id,"i1");assert.equal(visibleStock(stock,{query:"other"},today).length,0);assert.equal(visibleStock(stock,{sort:"name"},today)[0].name,"Bread")});
test("inventory CRUD replaces by ID, validates amounts and dates",()=>{const x={id:"i9",name:" Basil ",amount:"2",unit:"pcs",category:"Produce",expiry:"2027-01-02"};let s=saveItem(stock,x);assert.equal(s.length,9);assert.equal(s.at(-1).name,"Basil");assert.equal(s.at(-1).amount,2);s=saveItem(s,{...x,amount:3});assert.equal(s.length,9);assert.equal(s.at(-1).amount,3);assert.equal(removeItem(s,x.id).length,8);assert.throws(()=>validate({...x,amount:0}));assert.throws(()=>validate({...x,expiry:"2027-02-30"}));assert.throws(()=>validate({...x,name:"  "}));});
test("recipe matching, diet filter and past dates",()=>{const r=recipeMatches(stock,"All",today);assert.equal(r.find(x=>x.id==="gold").missing.length,0);assert.equal(r.find(x=>x.id==="tomato").missing.length,0);assert.ok(recipeMatches(stock,"Vegan",today).every(x=>x.tag==="Vegan"));assert.ok(recipeMatches(stock,"Vegetarian",today).every(x=>x.tag!=="Any"));const aged=stock.map(x=>x.id==="i1"?{...x,expiry:"2026-12-28"}:x);assert.ok(recipeMatches(aged,"All",today).find(x=>x.id==="gold").missing.includes("spinach"));});
test("shopping deduplication is case- and whitespace-insensitive",()=>{const s=addShopping([],["Basil","basil"," basil ","","onion"]);assert.equal(s.length,2);assert.equal(addShopping(s,["onion","Lemon"]).length,3);assert.equal(s[0].done,false)});
test("storage roundtrip and malformed-data fallback",()=>{let memory;const storage={getItem:()=>memory,setItem:(_,x)=>memory=x};let state=loadState(storage,now);assert.equal(state.stock.length,8);state.plan=["gold"];state.shopping=addShopping(state.shopping,["lemon"]);assert.equal(persist(storage,state),true);assert.deepEqual(loadState(storage,now),state);memory="{invalid";assert.equal(loadState(storage,now).stock.length,8);assert.equal(persist({setItem:()=>{throw Error("disabled")}},state),false)});
test("partial storage corruption holds onto valid data and removes ambiguous duplicate identities",()=>{const data={version:1,stock:[stock[0],null,{...stock[0],name:"Duplicate"},stock[1],{...stock[2],id:null}],shopping:[null,{id:"s-b",name:" Basil ",done:false},{id:"s-b2",name:"basil",done:true},{id:"s-l",name:"Lemon",done:"false"}],plan:["gold","gold","unknown"]};const loaded=loadState({getItem:()=>JSON.stringify(data)},now);assert.deepEqual(loaded.stock.map(x=>x.id),["i1","i2"]);assert.deepEqual(loaded.shopping,[{id:"s-b",name:"Basil",done:false},{id:"s-l",name:"Lemon",done:false}]);assert.deepEqual(loaded.plan,["gold"])});

test("date check includes past reminders, excludes long shelf life and items without a date",()=>{
 const changed=stock.map(x=>x.id==="i2"?{...x,expiry:"2026-12-24"}:x);
 assert.deepEqual(visibleStock(changed,{soon:true},today).map(x=>x.id),["i2","i1"]);
 assert.equal(visibleStock(changed,{soon:true,category:"Pantry"},today).length,0);
});
test("recipe actions only add ingredients missing from the list",async()=>{
 const {shoppingNeeds}=await import("./model.mjs");
 const pasta=recipeMatches(stock,"All",today).find(x=>x.id==="pesto");
 const list=addShopping([],[" BASIL "]);
 assert.deepEqual(shoppingNeeds(pasta,list),["parmesan"]);
 assert.deepEqual(shoppingNeeds(pasta,addShopping(list,["Parmesan"])),[]);
});
