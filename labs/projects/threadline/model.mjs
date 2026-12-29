export const SHAPES=['diamond','quarter','stripe','dot','solid','weave'];
export const SYMMETRIES=['none','mirror-x','mirror-y','quad','rotate'];
export const PALETTES=[
 {name:'Persimmon dusk',colors:['#EDB76D','#E05B3F','#1B6261','#202D3B','#F3E6CB']},
 {name:'Electric loom',colors:['#FFD84C','#A1287B','#362E7B','#35B9A4','#F6EDE2']},
 {name:'Wild meadow',colors:['#EBCB77','#A24039','#667F52','#234A42','#F7E9BB']},
 {name:'Cobalt linen',colors:['#FCBD8D','#2050AA','#EA694E','#132C59','#EDE5D9']}
];
export const validHex=s=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s);
export function seeded(seed){let x=Number(seed)>>>0;return()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296}}
export function bounds(size){return Math.max(6,Math.min(16,Math.round(Number(size)||8)))}
// Reflect/rotate both cell position and the artwork's orientation. At self-mapping
// center/axis cells, keep one tile rather than overlaying competing motifs.
function placements(x,y,n,sym,tile){
 const t=((tile.turn||0)%4+4)%4, f=!!tile.flip;
 const transformed=(turn,flip)=>({...tile,turn:(turn+4)%4,flip});
 const a=[[x,y,transformed(t,f)]];
 if(sym==='mirror-x'||sym==='quad')a.push([n-1-x,y,transformed(-t,!f)]);
 if(sym==='mirror-y'||sym==='quad')a.push([x,n-1-y,transformed(2-t,!f)]);
 if(sym==='quad'||sym==='rotate')a.push([n-1-x,n-1-y,transformed(t+2,f)]);
 const unique=new Map();
 for(const [xx,yy,value] of a){const key=xx+','+yy;if(!unique.has(key))unique.set(key,[xx,yy,value])}
 return [...unique.values()];
}
export function points(x,y,n,sym){return placements(x,y,n,sym,{turn:0}).map(([xx,yy])=>[xx,yy])}
export function generate(size=8,seed=42,sym='quad'){
 const n=bounds(size),rng=seeded(seed),cells=Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  if(cells[y*n+x])continue;
  const v={color:Math.floor(rng()*4),shape:SHAPES[Math.floor(rng()*SHAPES.length)],turn:Math.floor(rng()*4)};
  for(const [xx,yy,value] of placements(x,y,n,sym,v))cells[yy*n+xx]=value;
 }
 return cells;
}
export function paint(cells,n,x,y,brush,sym){
 if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=n||y>=n)return cells;
 const changes=new Map(placements(x,y,n,sym,brush).map(([a,b,value])=>[a+b*n,value]));
 return cells.map((c,i)=>changes.get(i)??c);
}
export function tileMarkup(tile,palette){
 const color=palette[tile.color],paper=palette[4],shape=tile.shape,turn=(tile.turn||0)*90;
 const parts={
 diamond:'<path d="M50 4 96 50 50 96 4 50Z"/><circle cx="50" cy="50" r="12" fill="PAPER"/>',
 quarter:'<path d="M0 0H100A100 100 0 0 1 0 100Z"/>',
 stripe:'<path d="M0 0H28L100 72V100H72L0 28ZM72 0H100V28ZM0 72V100H28Z"/>',
 dot:'<circle cx="50" cy="50" r="37"/><circle cx="50" cy="50" r="13" fill="PAPER"/>',
 solid:'<path d="M0 0H100V100H0Z"/>',
 weave:'<path d="M0 0H42V58H100V100H58V42H0Z"/>'
 };
 return '<rect width="100" height="100" fill="'+paper+'"/><g fill="'+color+'" transform="rotate('+turn+' 50 50)'+(tile.flip?' translate(100 0) scale(-1 1)':'')+'">'+parts[shape].replaceAll('PAPER',paper)+'</g>';
}
export function exportSVG(state,repeat=1){
 const n=state.size,scale=100*n,rep=Math.max(1,Math.min(4,Math.round(Number(repeat)||1))),dim=scale*rep;
 const tiles=state.cells.map((c,i)=>'<g transform="translate('+(i%n*100)+' '+(Math.floor(i/n)*100)+')">'+tileMarkup(c,state.colors)+'</g>').join('');
 return '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+dim+' '+dim+'"><title>Threadline original geometric pattern</title><defs><pattern id="tile" width="'+scale+'" height="'+scale+'" patternUnits="userSpaceOnUse">'+tiles+'</pattern></defs><rect width="'+dim+'" height="'+dim+'" fill="url(#tile)"/></svg>';
}
export function safePattern(v){
 if(!v||!Array.isArray(v.colors)||v.colors.length!==5||!v.colors.every(validHex)||!SYMMETRIES.includes(v.sym)||!Number.isInteger(v.size)||v.size<6||v.size>16||!Array.isArray(v.cells)||v.cells.length!==v.size*v.size)return null;
 if(!v.cells.every(c=>c&&SHAPES.includes(c.shape)&&Number.isInteger(c.color)&&c.color>=0&&c.color<4&&Number.isInteger(c.turn)&&c.turn>=0&&c.turn<4&&(c.flip===undefined||typeof c.flip==='boolean')))return null;
 return {size:v.size,sym:v.sym,seed:Number(v.seed)>>>0,colors:[...v.colors],cells:v.cells.map(c=>({color:c.color,shape:c.shape,turn:c.turn,flip:!!c.flip})),name:typeof v.name==='string'?v.name.slice(0,64):'Untitled'};
}
export function initial(){return {name:'Evening shuttle',size:8,sym:'quad',seed:1482,colors:[...PALETTES[0].colors],cells:generate(8,1482,'quad')}}
export function loadSaved(s){try{const list=JSON.parse(s);return Array.isArray(list)?list.map(safePattern).filter(Boolean).slice(0,24):[]}catch{return []}}
