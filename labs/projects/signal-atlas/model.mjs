export const baseline = Object.freeze([
{id:'E-1046',time:'23:00',title:'Health check completed',service:'gateway',level:'info',message:'The fictional gateway returned a successful status for the sample health check.'},
{id:'E-1045',time:'22:38',title:'Cache pressure elevated',service:'cache',level:'warning',message:'Sample cache occupancy crossed the example 75% warning threshold. No live systems are affected.'},
{id:'E-1044',time:'21:12',title:'Worker pool balanced',service:'worker',level:'info',message:'Fictional workload was distributed evenly across the demo worker pool.'},
{id:'E-1043',time:'20:45',title:'Snapshot checkpoint',service:'storage',level:'info',message:'A synthetic checkpoint was created in the fictional storage service.'},
{id:'E-1042',time:'19:30',title:'Latency threshold recovered',service:'gateway',level:'info',message:'The baseline response time sample returned below its demonstration threshold.'},
{id:'E-1041',time:'18:07',title:'Queue depth rising',service:'worker',level:'warning',message:'An illustrative queue of fictional background tasks grew above the example threshold.'}
]);
export const incidentEvent=Object.freeze({id:'E-1047',time:'23:15',title:'Gateway degradation simulated',service:'gateway',level:'critical',message:'The simulation reduced sample gateway health and increased normalized latency. This is a local, synthetic scenario, not a real incident.'});
export const baseServices=Object.freeze([
{name:'API Gateway',slug:'gateway',sub:'Edge & routing',mark:'GW',score:99.9},
{name:'Compute Workers',slug:'worker',sub:'Background jobs',mark:'WK',score:98.7},
{name:'Data Storage',slug:'storage',sub:'Persistence',mark:'DB',score:99.4},
{name:'Cache Layer',slug:'cache',sub:'Memory store',mark:'CA',score:97.2}
]);
export function sampleSeries(hours=24,incident=false){
 const safe=[6,12,24].includes(Number(hours))?Number(hours):24;
 return Array.from({length:24},(_,i)=>{
 const requests=Math.round(1720+520*Math.sin(i*.55)+180*Math.cos(i*1.33)+i*17);
 const latency=Math.round(39+12*Math.cos(i*.72)+6*Math.sin(i*1.13));
 return {hour:i,label:String(i).padStart(2,'0')+':00',requests:Math.max(0,requests-(incident&&i>=20?260+(i-20)*65:0)),latency:latency+(incident&&i>=20?36+(i-20)*27:0)};
 }).slice(-safe);
}
export function serviceHealth(incident=false){return baseServices.map(s=>({...s,score:incident&&s.slug==='gateway'?68.4:s.score}));}
export function eventRecords(incident=false){return incident?[incidentEvent,...baseline]:[...baseline];}
export function filterEvents(events,query='',level='all'){let needle=String(query).trim().toLowerCase();return events.filter(e=>(level==='all'||e.level===level)&&[e.title,e.service,e.message,e.id,e.level,e.time].some(value=>value.toLowerCase().includes(needle)));}
export function linePoints(values,width,height,max){return values.map((v,i)=>[i*width/Math.max(1,values.length-1),Math.max(0,Math.min(height,height-v/max*height))]);}
