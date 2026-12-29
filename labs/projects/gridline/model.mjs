export const CATALOG = Object.freeze({
 sofa:{label:'Sofa',w:5,h:2,color:'#b4b39a',icon:'sofa'},
 chair:{label:'Lounge chair',w:2,h:2,color:'#b9c5b4',icon:'chair'},
 table:{label:'Coffee table',w:3,h:2,color:'#ceb89c',icon:'table'},
 desk:{label:'Writing desk',w:4,h:2,color:'#c7c9c0',icon:'desk'},
 bed:{label:'Double bed',w:4,h:5,color:'#c8b8a7',icon:'bed'},
 shelf:{label:'Bookshelf',w:4,h:1,color:'#a5b8ad',icon:'shelf'},
 rug:{label:'Area rug',w:6,h:4,color:'#ddc8ad',icon:'rug'},
 plant:{label:'Plant',w:1,h:1,color:'#a0af84',icon:'plant'}
});
export const CELL=.5;
export function initial(){return {version:1,width:16,height:12,snap:true,items:[
{id:'f1',kind:'sofa',x:1,y:1,rotation:0},{id:'f2',kind:'rug',x:1,y:4,rotation:0},{id:'f3',kind:'table',x:2.5,y:5,rotation:0},{id:'f4',kind:'chair',x:6.5,y:1,rotation:90},{id:'f5',kind:'desk',x:10,y:8,rotation:0},{id:'f6',kind:'plant',x:14,y:10,rotation:0}
],next:7};}
export const round=(x,snap)=>Math.round(x*(snap?1:2))/(snap?1:2);
export const size=(kind,rotation=0)=>{if(!Object.hasOwn(CATALOG,kind)||![0,90,180,270].includes(rotation))return null;const c=CATALOG[kind];return rotation%180===0?{w:c.w,h:c.h}:{w:c.h,h:c.w}};
export const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export function fit(state,item){const d=size(item.kind,item.rotation);if(!d||d.w>state.width||d.h>state.height)return null;return {...item,x:clamp(item.x,0,state.width-d.w),y:clamp(item.y,0,state.height-d.h)};}
export function add(state,kind,x,y){if(!Object.hasOwn(CATALOG,kind)||!Number.isFinite(x)||!Number.isFinite(y)||state.items.length>=150)return null;let next=state.next;if(!Number.isInteger(next)||next<1||next>999999)next=1;const used=new Set(state.items.map(item=>item.id));while(used.has('f'+next))next=next===999999?1:next+1;const item=fit(state,{id:'f'+next,kind,x:round(x,state.snap),y:round(y,state.snap),rotation:0});if(!item)return null;state.items.push(item);state.next=next+1;return item;}
export function move(state,id,x,y){if(!Number.isFinite(x)||!Number.isFinite(y))return false;let i=state.items.findIndex(a=>a.id===id);if(i<0)return false;const item=fit(state,{...state.items[i],x:round(x,state.snap),y:round(y,state.snap)});if(!item)return false;state.items[i]=item;return true;}
export function rotate(state,id){let i=state.items.findIndex(a=>a.id===id);if(i<0)return false;const item=fit(state,{...state.items[i],rotation:(state.items[i].rotation+90)%360});if(!item)return false;state.items[i]=item;return true;}
export function remove(state,id){let n=state.items.length;state.items=state.items.filter(i=>i.id!==id);return n!==state.items.length;}
export function resize(state,width,height){if(!Number.isInteger(width)||!Number.isInteger(height)||width<8||width>24||height<8||height>24)return false;const view={...state,width,height};let fitted=state.items.map(i=>fit(view,i));if(fitted.includes(null))return false;state.width=width;state.height=height;state.items=fitted;return true;}
export function metrics(state){let area=state.width*state.height*CELL*CELL,occupied=0;let occupiedCells=new Set();for(const item of state.items){if(item.kind==='rug')continue;let {w,h}=size(item.kind,item.rotation);for(let y=item.y*2;y<(item.y+h)*2;y++)for(let x=item.x*2;x<(item.x+w)*2;x++)occupiedCells.add(x+','+y);}occupied=occupiedCells.size*CELL*CELL/4;return {area,occupied,free:area-occupied,count:state.items.length};}
export function restore(raw){try{const v=typeof raw==='string'?JSON.parse(raw):raw;if(!v||v.version!==1||!Number.isInteger(v.width)||!Number.isInteger(v.height)||v.width<8||v.width>24||v.height<8||v.height>24||typeof v.snap!=='boolean'||!Array.isArray(v.items)||v.items.length>150)return initial();const seen=new Set();const out={version:1,width:v.width,height:v.height,snap:v.snap,items:[],next:1};for(const i of v.items){if(!i||!/^f[1-9]\d{0,5}$/.test(i.id)||seen.has(i.id)||!Object.hasOwn(CATALOG,i.kind)||![0,90,180,270].includes(i.rotation)||!Number.isFinite(i.x)||!Number.isFinite(i.y))return initial();const fitted=fit(out,{id:i.id,kind:i.kind,x:round(i.x,false),y:round(i.y,false),rotation:i.rotation});if(!fitted)return initial();seen.add(i.id);out.items.push(fitted);out.next=Math.max(out.next,Number(i.id.slice(1))+1);}return out;}catch{return initial();}}
export function gridPoint(clientX,clientY,rect,width,height){if(!rect.width||!rect.height)return null;const x=(clientX-rect.left)/rect.width*width,y=(clientY-rect.top)/rect.height*height;return Number.isFinite(x)&&Number.isFinite(y)?{x,y}:null;}
