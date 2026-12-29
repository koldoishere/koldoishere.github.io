export const CITIES = {
  arcadia:{name:'Arcadia',region:'Maritime · 41° N',icon:'☁',mean:15,amp:9,rain:4.8,sun:5.8},
  solara:{name:'Solara',region:'Arid · 27° N',icon:'☀',mean:24,amp:12,rain:0.8,sun:9.6},
  neve:{name:'Neve',region:'Highland · 58° N',icon:'❄',mean:7,amp:15,rain:3.5,sun:4.4},
  delta:{name:'Delta',region:'Tropical · 13° N',icon:'≈',mean:27,amp:3,rain:9.2,sun:7.3}
};
export const METRICS = {
 temp:{label:'Temperature',unit:'°C',decimals:1,color:'#ff629e'},
 rain:{label:'Precipitation',unit:'mm/day',decimals:1,color:'#70ddea'},
 sun:{label:'Sunlight',unit:'h/day',decimals:1,color:'#fbd376'}
};
export const SEASONS={winter:{label:'Winter',months:[0,1,11]},spring:{label:'Spring',months:[2,3,4]},summer:{label:'Summer',months:[5,6,7]},autumn:{label:'Autumn',months:[8,9,10]},year:{label:'Full year',months:[0,1,2,3,4,5,6,7,8,9,10,11]}};
export const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const round=n=>Math.round(n*10)/10;
function jitter(n,seed){let x=Math.sin((n+1)*12.9898+seed*78.233)*43758.5453;return x-Math.floor(x)}
export function generate(city){
 const c=CITIES[city];if(!Object.hasOwn(CITIES,city))throw Error('Unknown city');
 let seed=Object.keys(CITIES).indexOf(city)+1;
 return Array.from({length:365},(_,i)=>{
  const d=new Date(Date.UTC(2025,0,i+1)), phase=Math.sin((i-105)*2*Math.PI/365);
  return {date:d.toISOString().slice(0,10),month:d.getUTCMonth(),day:d.getUTCDate(),
   temp:round(c.mean+c.amp*phase+(jitter(i,seed)-.5)*7),
   rain:round(Math.max(0,(c.rain*(1-.27*phase))*(jitter(i,seed+8)<.35?0:1.7*jitter(i,seed+3)))),
   sun:round(Math.max(0,Math.min(15,c.sun+2.2*phase+(jitter(i,seed+5)-.5)*3)))};
 });
}
export function select(city,season='year'){
 if(!Object.hasOwn(SEASONS,season))throw Error('Unknown season');
 return generate(city).filter(d=>SEASONS[season].months.includes(d.month));
}
export function summarize(rows,metric){
 if(!Object.hasOwn(METRICS,metric)||!rows.length)throw Error('Invalid selection');
 let values=rows.map(d=>d[metric]);let min=Math.min(...values),max=Math.max(...values),mean=values.reduce((s,n)=>s+n,0)/values.length;
 return {mean:round(mean),min,max,range:round(max-min),minDay:rows[values.indexOf(min)].date,maxDay:rows[values.indexOf(max)].date};
}
export function monthly(rows,metric){
 return MONTHS.map((month,i)=>{let days=rows.filter(d=>d.month===i);return {month,index:i,value:days.length?summarize(days,metric).mean:null}}).filter(x=>x.value!==null);
}
export function csv(primary,comparison,season,metric){
 if(!Object.hasOwn(METRICS,metric))throw Error('Unknown metric');
 const rows=select(primary,season), other=comparison?new Map(select(comparison,season).map(d=>[d.date,d[metric]])):null;
 return ['Date,'+CITIES[primary].name+' '+METRICS[metric].unit+(other?','+CITIES[comparison].name+' '+METRICS[metric].unit:''),
 ...rows.map(d=>[d.date,d[metric],...(other?[other.get(d.date)]:[])].join(','))].join('\r\n')+'\r\n';
}

// The winter filter contains two separated portions of the same calendar year.
export function monthlySegments(values){
 return values.reduce((segments,value)=>{
  const last=segments.at(-1);
  if(!last||value.index!==last.at(-1).index+1)segments.push([value]);
  else last.push(value);
  return segments;
 },[]);
}
// Explicit sRGB mixing and WCAG luminance: select the higher-contrast text.
export function heatColors(color,ratio){
 const bg=[48,40,61],fg=color.match(/[0-9a-f]{2}/gi).map(x=>parseInt(x,16));
 const weight=(10+Math.round(Math.max(0,Math.min(1,ratio))*85))/100;
 const rgb=bg.map((x,i)=>Math.round(x*(1-weight)+fg[i]*weight));
 const l=rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
  .reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
 const dark=(l+.05)/.05, light=1.05/(l+.05);
 return {background:'#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join(''),foreground:dark>=light?'#000':'#fff',contrast:Math.max(dark,light)};
}

// Keep day navigation inside the selected month.
export function dayOffset(index,key,count){
 if(key==='Home')return 0;
 if(key==='End')return count-1;
 const offsets={ArrowRight:1,ArrowLeft:-1,ArrowUp:-7,ArrowDown:7};
 if(!Object.hasOwn(offsets,key))return null;
 return Math.max(0,Math.min(count-1,index+offsets[key]));
}
