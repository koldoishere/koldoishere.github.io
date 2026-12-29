export const statuses=['Reading','Want to read','Finished'];
export const palettes=['clay','orchid','forest','blue','gold','ink'];
export function seeds(){
 return {collections:['Fiction','Poetry','Essays'],books:[
 {id:'1',title:'The Quiet Atlas',author:'Mara Fen',collection:'Fiction',pages:320,progress:184,palette:'clay',status:'Reading',year:2025},
 {id:'2',title:'Letters to the Moon',author:'R. Wren',collection:'Poetry',pages:128,progress:54,palette:'orchid',status:'Reading',year:2026},
 {id:'3',title:'A Field of Small Things',author:'Lina Vale',collection:'Essays',pages:224,progress:224,palette:'forest',status:'Finished',year:2024},
 {id:'4',title:'Blue Hour Society',author:'Ivo Hart',collection:'Fiction',pages:288,progress:0,palette:'blue',status:'Want to read',year:2025},
 {id:'5',title:'The Art of Unfolding',author:'Sora Kite',collection:'Essays',pages:192,progress:192,palette:'gold',status:'Finished',year:2026},
 {id:'6',title:'After the Rain',author:'Nora Moss',collection:'Poetry',pages:144,progress:0,palette:'ink',status:'Want to read',year:2024}
 ]};
}
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const clean=(s,n)=>String(s??'').trim().slice(0,n);
export function normalizeBook(raw){
 const title=clean(raw.title,90),author=clean(raw.author,70),collection=clean(raw.collection,35);
 const pages=Number(raw.pages),p=Number(raw.progress),year=Number(raw.year);
 if(!title||!author||!collection||!Number.isInteger(pages)||pages<1||pages>10000||!Number.isFinite(p)||!statuses.includes(raw.status)||!palettes.includes(raw.palette)||!Number.isInteger(year)||year<1000||year>2100)throw new Error('Please enter valid book information.');
 let progress=clamp(Math.round(p),0,pages),status=raw.status;
 if(status==='Finished')progress=pages;
 else if(status==='Want to read')progress=0;
 else if(progress===pages)status='Finished';
 return {id:clean(raw.id,64),title,author,collection,pages,progress,palette:raw.palette,status,year};
}
export function addBook(state,raw){
 const b=normalizeBook(raw);
 if(!b.id||state.books.some(x=>x.id===b.id)||!state.collections.includes(b.collection))throw new Error('Invalid book or collection.');
 return {...state,books:[b,...state.books]};
}
export function updateBook(state,id,raw){
 const prior=state.books.find(b=>b.id===id);if(!prior)return state;
 const b=normalizeBook({...prior,...raw,id});
 if(!state.collections.includes(b.collection))throw new Error('Choose a valid collection.');
 return {...state,books:state.books.map(x=>x.id===id?b:x)};
}
export function deleteBook(state,id){return {...state,books:state.books.filter(b=>b.id!==id)}}
export function addCollection(state,name){
 const value=clean(name,35);
 if(!value||state.collections.some(x=>x.toLowerCase()===value.toLowerCase()))throw new Error('Choose a unique collection name.');
 return {...state,collections:[...state.collections,value]};
}
export function loadState(str){
 try{const x=JSON.parse(str);if(!x||!Array.isArray(x.collections)||!Array.isArray(x.books))throw 0;
 let collections=x.collections.map(c=>clean(c,35));if(!collections.length||collections.some(c=>!c)||new Set(collections.map(c=>c.toLowerCase())).size!==collections.length)throw 0;
 const books=x.books.map(normalizeBook);if(new Set(books.map(b=>b.id)).size!==books.length||books.some(b=>!b.id||!collections.includes(b.collection)))throw 0;
 return {collections,books};}catch{return seeds();}
}
export function filterBooks(state,{query='',status='All',collection='',sort='recent'}={}){
 let q=query.trim().toLowerCase();const a=state.books.filter(b=>(status==='All'||b.status===status)&&(collection===''||b.collection===collection)&&([b.title,b.author,b.collection].join(' ').toLowerCase().includes(q)));
 return sort==='title'?a.sort((x,y)=>x.title.localeCompare(y.title)):sort==='progress'?a.sort((x,y)=>y.progress/y.pages-x.progress/x.pages):a;
}
export function stats(state){return {books:state.books.length,finished:state.books.filter(b=>b.status==='Finished').length,reading:state.books.filter(b=>b.status==='Reading').length,pages:state.books.reduce((t,b)=>t+b.progress,0)}}
export function csv(state){
 const f=v=>{let s=String(v);if(/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 return [['Title','Author','Collection','Status','Pages read','Total pages','Year'],...state.books.map(b=>[b.title,b.author,b.collection,b.status,b.progress,b.pages,b.year])].map(r=>r.map(f).join(',')).join('\r\n');
}
