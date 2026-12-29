/* Dependency-free logic regression tests using a deliberately small DOM double.
 * This verifies the actual app.js but does not simulate browser rendering/accessibility.
 */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const src=fs.readFileSync(path.join(__dirname,'app.js'),'utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'unique HTML IDs');
let checks=0;function check(condition,label){assert.ok(condition,label);console.log('PASS',label);checks++}
let doc;
class El {
 constructor(tag='div'){this.tag=tag;this.children=[];this.attrs={};this.dataset={};this.style={setProperty(){}};this.listeners={};this.hidden=false;this.value='';this.textContent='';this.disabled=false;this.open=false;this.isConnected=true;}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]??null}
 addEventListener(k,f){(this.listeners[k]??=[]).push(f)}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children.forEach(n=>{n.isConnected=false});this.children=nodes}
 get firstElementChild(){return this.children.find(n=>n instanceof El)}
 contains(node){return this===node||this.children.some(n=>n.contains?.(node))}
 focus(){doc.activeElement=this}
 scrollIntoView(){}
 showModal(){this.open=true}
 close(){this.open=false;this.dispatch('close')}
 dispatch(k,props={}){const evt={target:this,currentTarget:this,preventDefault(){},...props};for(const f of this.listeners[k]??[])f(evt)}
 querySelectorAll(selector){return find(this.children,selector)}
}
function find(nodes,selector){let out=[];for(const n of nodes){if(!(n instanceof El))continue;if(selector==='[data-save]'&&n.dataset.save||selector==='.chip'&&n.className==='chip')out.push(n);out.push(...find(n.children,selector))}return out}
const all=Object.fromEntries(ids.map(id=>{let e=new El();e.id=id;return [id,e]}));
doc={getElementById:id=>all[id]??null,createElement:t=>new El(t),querySelectorAll:s=>find(Object.values(all),s),activeElement:null};const storage=new Map;
let blocked=false;const context=vm.createContext({document:doc,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(blocked)throw new Error('storage unavailable');storage.set(k,v)}},console});
vm.runInContext(src,context);
const run=s=>vm.runInContext(s,context);
check(all.gallery.children.length===6,'initial gallery contains 6 cards');
check(all.resultCount.textContent==='6 objects in the archive','result count');
check(all.chips.children.length===4,'all category controls');
all.chips.children.find(e=>e.dataset.category==='Materials').dispatch('click');
check(all.gallery.children.length===2,'category filter');
all.query.value='weather';all.query.dispatch('input');
check(all.gallery.children.length===1&&run('filtered()[0].id')==='weave','combines category and search');
all.query.value='no such item';all.query.dispatch('input');
check(all.empty.hidden===false&&all.gallery.children.length===0,'no results state');
all.emptyReset.dispatch('click');check(all.gallery.children.length===6,'reset');
run('toggleSave("memento")');check(all.saveCount.textContent==='1','save counter');
check(JSON.parse(storage.get('mot.saved.v1'))[0]==='memento','localStorage persistence');
all.savedNav.dispatch('click');check(all.gallery.children.length===1&&run('filtered()[0].id')==='memento','saved filter');
all.savedNav.dispatch('click');check(all.gallery.children.length===6,'exit saved view');
all.featured.dispatch('click');check(all.detail.open&&all.detailTitle.textContent==='Memento No. 04','open featured modal');
all.nextExhibit.dispatch('click');check(all.detailTitle.textContent==='Weather Weave','next object');
all.previousExhibit.dispatch('click');check(all.detailTitle.textContent==='Memento No. 04','previous object');
check(all.detailSave.getAttribute('aria-pressed')==='true','detail reflects saved state');
all.detailSave.dispatch('click');check(all.saveCount.textContent==='0'&&all.detailSave.getAttribute('aria-pressed')==='false','detail unsave');
all.closeDialog.dispatch('click');check(!all.detail.open&&doc.activeElement===all.featured&&run('activeId')===null,'close returns focus to opener');
all.savedNav.dispatch('click');check(all.empty.hidden===false&&all.emptyMessage.textContent.includes('Save an exhibit'),'empty saved explanation');
all.emptyReset.dispatch('click');check(all.gallery.children.length===6,'reset saved filter');
run('populate("seed")');all.previousExhibit.dispatch('click');check(all.previousExhibit.disabled&& !all.nextExhibit.disabled,'first boundary');check(doc.activeElement===all.nextExhibit,'keyboard focus moves to usable next control at first boundary');
run('populate("weave")');all.nextExhibit.dispatch('click');check(all.nextExhibit.disabled&& !all.previousExhibit.disabled,'last boundary');check(doc.activeElement===all.previousExhibit,'keyboard focus moves to usable previous control at last boundary');
all.objectReel.children[1].dispatch('click');
check(all.featuredTitle.textContent==='The Seed Vault'&&all.objectReel.children[1].attrs['aria-pressed']==='true','reel changes the display');
all.featured.dispatch('click');check(all.detailTitle.textContent==='The Seed Vault','reel opens matching story');
all.detail.dispatch('keydown',{key:'ArrowRight'});check(all.detailTitle.textContent==='Anywhere Compass','right key turns a page');
all.detail.dispatch('keydown',{key:'ArrowLeft'});check(all.detailTitle.textContent==='The Seed Vault','left key turns a page back');
all.closeDialog.dispatch('click');
all.chips.children.find(e=>e.dataset.category==='Materials').dispatch('click');
run('openDetail("seed",gallery)');
check(all.previousExhibit.disabled&&!all.nextExhibit.disabled,'filtered tour starts at first matching result');
all.nextExhibit.dispatch('click');
check(all.detailTitle.textContent==='Weather Weave'&&all.nextExhibit.disabled,'filtered tour skips non-matching results');
all.closeDialog.dispatch('click');run('reset()');
blocked=true;run('toggleSave("echo")');check(all.announcement.textContent.includes('only last for this session')&&run('saved.has("echo")'),'unavailable storage announces session-only change');blocked=false;
storage.set('mot.saved.v1','not-json');check(run('loadSaved().size')===0,'corrupt persistence gracefully ignored');
storage.set('mot.saved.v1','["invalid","echo"]');check(run('loadSaved().size')===1&&run('loadSaved().has("echo")'),'unknown saved ids ignored');
check(run('objects.every(o=>typeof o.alt==="string" && o.alt.length>20)'), 'all objects have descriptive alt text');
check(run('objects.every(o=>o.name.length>0 && o.story.length>0 && o.material.length>0 && o.purpose.length>0)'), 'all objects have full content');
for(const f of fs.readdirSync(path.join(__dirname,'art'))){const a=fs.readFileSync(path.join(__dirname,'art',f),'utf8');check(a.startsWith('<svg')&&a.endsWith('</svg>'),f+' original SVG supplied')}
console.log(checks+' logic checks passed; real browser/render not tested by this harness.');
