const types=['text','email','textarea','select','checkbox'];
export {types};
export function seed(){return {title:'Let’s work together.',description:'Tell us a little about your project. We’ll find the right next step together.',fields:[{id:'f1',label:'What should we call you?',type:'text',required:true,options:[]},{id:'f2',label:'Your email address',type:'email',required:true,options:[]},{id:'f3',label:'What kind of project?',type:'select',required:true,options:['Brand identity','Website','Something else']},{id:'f4',label:'Anything else we should know?',type:'textarea',required:false,options:[]}]}}
const string=(v,max,fallback='')=>typeof v==='string'?v.slice(0,max):fallback;
export function cleanOptions(value){const items=Array.isArray(value)?value:typeof value==='string'?value.split(/\r?\n/):[];return [...new Set(items.filter(x=>typeof x==='string').map(x=>x.trim().slice(0,60)).filter(Boolean))].slice(0,20)}
export function clean(raw){if(!raw||typeof raw!=='object'||!Array.isArray(raw.fields))return seed();const seen=new Set();const fields=raw.fields.slice(0,30).map((field,i)=>{const f=field&&typeof field==='object'?field:{};let id=typeof f.id==='string'&&/^[a-zA-Z0-9_-]{1,40}$/.test(f.id)?f.id:'field-'+i;const base=id;let n=1;while(seen.has(id)){const suffix='-'+n++;id=base.slice(0,40-suffix.length)+suffix}seen.add(id);return{id,label:string(f.label,90,'New question'),type:types.includes(f.type)?f.type:'text',required:!!f.required,options:cleanOptions(f.options)}});return{title:string(raw.title,80,'Untitled form'),description:string(raw.description,240),fields}}
export function load(s){try{return clean(JSON.parse(s))}catch{return seed()}}
export function makeField(state){let i=1;while(state.fields.some(f=>f.id==='new-'+i))i++;return{id:'new-'+i,label:'New question',type:'text',required:false,options:[]}}
export function move(fields,id,direction){const copy=[...fields],i=copy.findIndex(f=>f.id===id),j=i+direction;if(i<0||j<0||j>=copy.length)return copy;[copy[i],copy[j]]=[copy[j],copy[i]];return copy}
export function validate(field,value){if(field.type==='checkbox')return field.required&&value!==true?'Please check this box.':'';if(field.type==='select'&&field.required&&!field.options?.length)return'Add at least one dropdown option in the builder.';const s=typeof value==='string'?value.trim():'';if(!s)return field.required?'This question is required.':'';if(field.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s))return'Enter a valid email address.';if(field.type==='select'&&!field.options.includes(value))return'Choose an option from this list.';return''}
export function schema(state){const f=clean(state);return{schemaVersion:1,title:f.title,description:f.description,fields:f.fields.map(({id,label,type,required,options})=>({id,label,type,required,...(type==='select'?{options}:{} )}))}}

export function previewIds(id){// A draft field id can also be a reserved UI name such as "form".
 const reserved=['title','form','form-title','form-description','result','fields','stage'];
 return {inputId:'preview-'+(reserved.includes(id)?':':'')+id,errorId:'preview-error:'+id}}

export function duplicateField(model,id){
 const index=model.fields.findIndex(f=>f.id===id);
 if(index<0||model.fields.length>=30)return null;
 const source=model.fields[index];
 const field={...source,id:makeField(model).id,label:(source.label||'Question').slice(0,83)+' (copy)',options:[...source.options]};
 model.fields.splice(index+1,0,field);
 return field;
}
