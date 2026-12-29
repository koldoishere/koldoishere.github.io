export const MAX_GUESTS = 500;
export const STATUS = ['Confirmed','Waiting','Declined'];
export const DAYS = ['Friday, 16 Jul','Saturday, 17 Jul','Sunday, 18 Jul'];
export const SESSIONS = [
{day:0,time:'09:30',title:'Doors open',place:'Main courtyard',kind:'Welcome',emoji:'✳'},
{day:0,time:'10:00',title:'Design in motion',place:'Studio A',kind:'Talk',emoji:'↗'},
{day:0,time:'11:30',title:'Build an idea',place:'Workshop 02',kind:'Workshop',emoji:'◈'},
{day:0,time:'14:00',title:'Open studio',place:'Main courtyard',kind:'Meetup',emoji:'◎'},
{day:0,time:'15:30',title:'Future forms',place:'Studio B',kind:'Talk',emoji:'◉'},
{day:1,time:'10:00',title:'Creative systems',place:'Studio A',kind:'Talk',emoji:'◈'},
{day:1,time:'12:30',title:'Paper to prototype',place:'Workshop 01',kind:'Workshop',emoji:'✳'},
{day:1,time:'14:30',title:'Portfolio salon',place:'Studio B',kind:'Meetup',emoji:'◎'},
{day:2,time:'10:00',title:'Make it matter',place:'Studio A',kind:'Talk',emoji:'↗'},
{day:2,time:'13:30',title:'The closing circle',place:'Main courtyard',kind:'Meetup',emoji:'◎'}
];
const guests = [
['Alex Sample','Design','Confirmed'],['Casey Example','Development','Waiting'],['Morgan Demo','Design','Confirmed'],['Jordan Fiction','Research','Confirmed'],['Sam Placeholder','Media','Declined'],['Taylor Sample','Development','Confirmed'],['River Example','Research','Waiting'],['Sky Demo','Media','Confirmed']
];
export function seed(){return guests.map(([name,role,status],index)=>({id:'guest-'+(index+1),name,role,status}))}
export function normalizeGuest(value){
 if(!value||typeof value.name!=='string'||typeof value.id!=='string'||(value.role!=null&&typeof value.role!=='string'))throw new Error('Invalid fictional guest data.');
 const name=value.name.trim(), role=(value.role??'').trim(), status=value.status, id=value.id.trim();
 if(!id||!name||name.length>60||role.length>48||!STATUS.includes(status))throw new Error('Invalid fictional guest data.');
 return {id,name,role:role||'Guest',status};
}
export function parseGuests(raw){try{const list=JSON.parse(raw);if(!Array.isArray(list)||list.length>MAX_GUESTS) return seed();const rows=list.map(normalizeGuest);if(new Set(rows.map(r=>r.id)).size!==rows.length)return seed();return rows}catch{return seed()}}
export function counts(rows){let c={Confirmed:0,Waiting:0,Declined:0};for(const row of rows)if(STATUS.includes(row.status))c[row.status]++;return {...c,total:rows.length,confirmedRate:rows.length?Math.round(c.Confirmed/rows.length*100):0}}
export function filterGuests(rows,{query='',status='All',sort='name'}={}){
 const q=query.trim().toLowerCase();return rows.filter(r=>(status==='All'||r.status===status)&&[r.name,r.role,r.status].join(' ').toLowerCase().includes(q)).sort((a,b)=>sort==='status'?STATUS.indexOf(a.status)-STATUS.indexOf(b.status)||a.name.localeCompare(b.name):a.name.localeCompare(b.name))
}
export function upsert(rows,guest){const g=normalizeGuest(guest);const existing=rows.some(r=>r.id===g.id);if(!existing&&rows.length>=MAX_GUESTS)throw new Error('The demo supports up to '+MAX_GUESTS+' fictional guests. Delete a sample first.');return existing?rows.map(r=>r.id===g.id?g:r):[...rows,g]}
export function remove(rows,id){return rows.filter(r=>r.id!==id)}
export function csvCell(value){let text=String(value??'');if(/^[\s\u0000-\u001f]*[=+\-@]/u.test(text)||/^[\t\r\n]/.test(text))text="'"+text;return '"'+text.replace(/"/g,'""')+'"'}
export function exportCSV(rows){return [['Fictional guest','Role','RSVP'],...rows.map(r=>[r.name,r.role,r.status])].map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n'}
export function sessionsFor(day,kind='All'){return SESSIONS.filter(s=>s.day===day&&(kind==='All'||s.kind===kind))}
