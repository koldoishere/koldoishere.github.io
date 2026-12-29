import {CITIES,METRICS,SEASONS,MONTHS,select,summarize,monthly,csv,monthlySegments,heatColors,dayOffset} from './model.mjs';
const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg';
let city='arcadia',season='year',metric='temp',compare=false,other='solara',selectedMonth=6,selectedDate=null;
function option(value,text){let o=document.createElement('option');o.value=value;o.textContent=text;return o}
function initSelect(el,items,initial){el.replaceChildren(...items.map(([k,v])=>option(k,v.name??v.label)));el.value=initial}
initSelect($('city'),Object.entries(CITIES),city);initSelect($('season'),Object.entries(SEASONS),season);
function comparisonOptions(){let options=Object.entries(CITIES).filter(([k])=>k!==city);if(other===city)other=options[0][0];initSelect($('comparison'),options,other);$('comparison').disabled=!compare}
comparisonOptions();
function svg(tag,attrs={},text){const n=document.createElementNS(NS,tag);for(let [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(text!==undefined)n.textContent=text;return n}
function html(tag,cls,label){let e=document.createElement(tag);if(cls)e.className=cls;if(label!==undefined)e.textContent=label;return e}
function number(x){return x.toFixed(1)}
function dateLabel(d){return MONTHS[Number(d.slice(5,7))-1]+' '+Number(d.slice(8))}
function metricValue(x){return number(x)+' '+METRICS[metric].unit}
function pickMonth(index,focus){selectedMonth=index;selectedDate=null;render();if(focus) $(focus).querySelector('[aria-pressed="true"]')?.focus()}
function render(){
 const rows=select(city,season), m=METRICS[metric], a=monthly(rows,metric), b=compare?monthly(select(other,season),metric):[];
 if(!a.some(x=>x.index===selectedMonth)){selectedMonth=a[0].index;selectedDate=null}
 document.documentElement.style.setProperty('--metric',m.color);
 $('planet-city').textContent=CITIES[city].name.toUpperCase()+' / '+CITIES[city].region.split(' · ')[1];
 $('planet-metric').textContent=m.label.toUpperCase();
 $('city-icon').textContent=CITIES[city].icon;$('city-name').textContent=CITIES[city].name;$('city-region').textContent=CITIES[city].region;$('period').textContent=SEASONS[season].label+' · '+rows.length+' daily readings';
 document.querySelectorAll('[data-metric]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.metric===metric));
 const s=summarize(rows,metric);
 $('stats').replaceChildren(...[['Period mean',s.mean],['Peak',s.max,s.maxDay],['Low',s.min,s.minDay]].map(([label,value,date])=>{
   const card=html(date?'button':'div','stat');
   card.append(html('span','caption',label),html('strong','',number(value)),html('small','',m.unit),html('span','jump',date?'Inspect '+dateLabel(date):rows.length+' days'));
   if(date){
     card.type='button';
     card.addEventListener('click',()=>{
       selectedDate=date;selectedMonth=Number(date.slice(5,7))-1;render();
       $('heatmap').querySelector('[aria-pressed="true"]').focus();
     });
   }
   return card;
 }));
 renderChart(a,b,m);renderHeat(rows,m);renderTable(a,b,m);
}
function renderChart(a,b,m){
 const chart=$('chart'), title=svg('title',{id:'chart-title'},'Monthly mean '+m.label+' in '+CITIES[city].name+(compare?' compared with '+CITIES[other].name:''));chart.replaceChildren(title);
 const left=62,right=658,top=20,bottom=266;
 const selected=a.findIndex(item=>item.index===selectedMonth);
 $('selected-mean').textContent=a[selected].month+' · '+CITIES[city].name+' '+metricValue(a[selected].value)+(compare?' / '+CITIES[other].name+' '+metricValue(b[selected].value):'');
 const defs=svg('defs'),gradient=svg('linearGradient',{id:'plot-fill',x1:0,x2:0,y1:0,y2:1});
 gradient.append(svg('stop',{offset:0,'stop-color':m.color,'stop-opacity':.34}),svg('stop',{offset:1,'stop-color':m.color,'stop-opacity':.01}));
 defs.append(gradient);chart.append(defs);
 let vals=[...a,...b].map(x=>x.value), min=Math.floor(Math.min(...vals)/2)*2,max=Math.ceil(Math.max(...vals)/2)*2;if(min===max)max=min+2;
 const px=i=>left+(a.length===1?(right-left)/2:i*(right-left)/(a.length-1)),py=v=>bottom-(v-min)/(max-min)*(bottom-top);
 for(let i=0;i<=4;i++){let v=min+i*(max-min)/4;chart.append(svg('line',{x1:left,y1:py(v),x2:right,y2:py(v),class:'gridline'}),svg('text',{x:left-10,y:py(v)+4,'text-anchor':'end'},v.toFixed(1)))}
 for(let i=0;i<a.length;i++){chart.append(svg('text',{x:px(i),y:289,'text-anchor':'middle'},a[i].month));if(a[i].index===selectedMonth)chart.append(svg('line',{x1:px(i),y1:top,x2:px(i),y2:bottom,stroke:'#d6b1cf','stroke-dasharray':'3 5',opacity:'.7'}))}
 const series=(data,color,dashed)=>{let d=monthlySegments(data).map(segment=>segment.map((v,i)=>(i?'L':'M')+px(data.indexOf(v))+' '+py(v.value)).join(' ')).join(' ');chart.append(svg('path',{d,fill:'none',stroke:color,'stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round',...(dashed?{'stroke-dasharray':'8 5'}:{})}));data.forEach((v,i)=>{let point=svg('circle',{cx:px(i),cy:py(v.value),r:v.index===selectedMonth?7:4,fill:color,stroke:'#211c2d','stroke-width':2});point.append(svg('title',{},v.month+' '+metricValue(v.value)));point.style.cursor='pointer';point.addEventListener('click',()=>pickMonth(v.index));chart.append(point)})};
 for(const segment of monthlySegments(a)){
   if(segment.length<2)continue;
   let d='M'+px(a.indexOf(segment[0]))+' '+bottom;
   for(const point of segment)d+='L'+px(a.indexOf(point))+' '+py(point.value);
   d+='L'+px(a.indexOf(segment.at(-1)))+' '+bottom+'Z';
   chart.append(svg('path',{d,fill:'url(#plot-fill)'}));
 }
 series(a,m.color,false);if(compare)series(b,'#80eadb',true);
 // Full vertical hit lanes make the chart usable without aiming for a tiny dot.
 a.forEach((point,i)=>{
   const width=(right-left)/(a.length-1);
   const start=Math.max(0,px(i)-width/2),end=Math.min(690,px(i)+width/2);
   const lane=svg('rect',{x:start,y:top-9,width:end-start,height:bottom-top+40,fill:'transparent'});
   lane.style.cursor='pointer';
   lane.append(svg('title',{},point.month+' · '+metricValue(point.value)+(compare?' / '+metricValue(b[i].value):'')));
   lane.addEventListener('click',()=>pickMonth(point.index));
   chart.append(lane);
 });
 let legend=$('legend');legend.replaceChildren();[[CITIES[city].name,m.color],...(compare?[[CITIES[other].name,'#80eadb']]:[])].forEach(([name,color])=>{let span=html('span');let dot=html('i');dot.style.background=color;span.append(dot,document.createTextNode(name+(compare&&name===CITIES[other].name?' · dashed':'')));legend.append(span)});
 $('month-chips').replaceChildren(...a.map(v=>{let btn=html('button','',v.month);btn.type='button';btn.setAttribute('aria-pressed',v.index===selectedMonth);btn.addEventListener('click',()=>pickMonth(v.index,'month-chips'));return btn}));
}
function renderHeat(rows,m){
 const days=rows.filter(x=>x.month===selectedMonth);if(!days.some(x=>x.date===selectedDate))selectedDate=days[0].date;
 $('heat-title').textContent=MONTHS[selectedMonth]+' 2025 · Daily detail';
 const bounds=summarize(rows,metric), low=bounds.min, high=bounds.max;
 function choose(day){
   selectedDate=day.date;
   renderHeat(rows,m);
   $('heatmap').querySelector('[aria-pressed="true"]').focus();
 }
 const dates=days.map((day,index)=>{let btn=html('button','',day.day);btn.type='button';const ratio=high===low?.5:(day[metric]-low)/(high-low);const colors=heatColors(m.color,ratio);btn.style.background=colors.background;btn.style.color=colors.foreground;btn.setAttribute('aria-label',dateLabel(day.date)+': '+metricValue(day[metric]));btn.setAttribute('aria-pressed',day.date===selectedDate);btn.tabIndex=day.date===selectedDate?0:-1;
 btn.addEventListener('click',()=>choose(day));
 btn.addEventListener('keydown',event=>{
   const next=dayOffset(index,event.key,days.length);
   if(next===null)return;
   event.preventDefault();
   if(next!==index)choose(days[next]);
 });
 return btn});
 let blanks=Array.from({length:new Date(Date.UTC(2025,selectedMonth,1)).getUTCDay()},()=>html('span'));
 $('heatmap').replaceChildren(...['Su','Mo','Tu','We','Th','Fr','Sa'].map(x=>html('span','weekday',x)),...blanks,...dates);
 const day=days.find(x=>x.date===selectedDate);let d=$('day-details');d.replaceChildren(html('span','',dateLabel(day.date)+' · '+CITIES[city].name),html('strong','',metricValue(day[metric])));
 if(compare){
   const second=select(other,season).find(item=>item.date===day.date);
   d.append(html('span','comparison-label',CITIES[other].name),html('strong','comparison-value',metricValue(second[metric])));
 }
}
function renderTable(a,b,m){
 const th=html('tr');['Month',CITIES[city].name,...(compare?[CITIES[other].name,'Primary − comparison']:[])].forEach(x=>{let e=html('th','',x);e.scope='col';th.append(e)});$('table-head').replaceChildren(th);$('table-unit').textContent=m.unit;
 $('table-body').replaceChildren(...a.map((x,i)=>{let tr=html('tr',x.index===selectedMonth?'selected':'');let td=html('td'),btn=html('button','',x.month);btn.type='button';btn.setAttribute('aria-pressed',x.index===selectedMonth);btn.addEventListener('click',()=>pickMonth(x.index,'table-body'));td.append(btn);tr.append(td,html('td','',number(x.value)));if(compare)tr.append(html('td','',number(b[i].value)),html('td','',number(x.value-b[i].value)));return tr}))
}
$('city').onchange=e=>{city=e.target.value;comparisonOptions();render()};$('season').onchange=e=>{season=e.target.value;render()};$('compare').onchange=e=>{compare=e.target.checked;comparisonOptions();render()};$('comparison').onchange=e=>{other=e.target.value;render()};
document.querySelectorAll('[data-metric]').forEach(btn=>btn.onclick=()=>{metric=btn.dataset.metric;render()});
$('export').onclick=()=>{let url=URL.createObjectURL(new Blob([csv(city,compare?other:null,season,metric)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='orbit-synthetic-'+city+'-'+season+'-'+metric+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
render();
