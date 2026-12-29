export function normalizeHex(value) {
  let v=String(value).trim().replace(/^#/,'');
  if(/^[\da-f]{3}$/i.test(v)) v=v.split('').map(x=>x+x).join('');
  if(!/^[\da-f]{6}$/i.test(v)) throw new Error('Use a 3 or 6 digit hex color.');
  return '#'+v.toUpperCase();
}
export function rgb(hex){const x=normalizeHex(hex).slice(1);return [0,2,4].map(i=>parseInt(x.slice(i,i+2),16));}
export function luminance(hex){
  return rgb(hex).map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4)
    .reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
}
export function contrast(a,b){let x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
export function evaluate(a,b){
  const ratio=contrast(a,b);
  return {ratio,normalAA:ratio>=4.5,largeAA:ratio>=3,normalAAA:ratio>=7,largeAAA:ratio>=4.5,nonTextAA:ratio>=3};
}
function mix(a,b,t){let c=rgb(a),d=rgb(b);return '#'+c.map((v,i)=>Math.round(v+(d[i]-v)*t).toString(16).padStart(2,'0')).join('').toUpperCase();}
export function suggest(foreground,background,target=4.5){
  let a=normalizeHex(foreground),b=normalizeHex(background);
  if(contrast(a,b)>=target)return {color:a,ratio:contrast(a,b),changed:false};
  const possible=[];
  for(const end of ['#000000','#FFFFFF']){
    if(contrast(end,b)<target)continue;
    for(let i=1;i<=1000;i++){
      const color=mix(a,end,i/1000),ratio=contrast(color,b);
      if(ratio>=target){possible.push({color,ratio,changed:true,distance:i});break;}
    }
  }
  if(!possible.length)return null;
  possible.sort((a,b)=>a.distance-b.distance);
  return possible[0];
}
export const initialPalette=['#342B86','#F7F2E9','#FFD54A','#FF8065','#62C3A5'];
export function validPalette(value){
  return Array.isArray(value)&&value.length===5&&value.every(v=>{try{normalizeHex(v);return true;}catch{return false;}});
}
export function restore(raw){
  try{
    const record=JSON.parse(raw);
    if(!validPalette(record.palette))throw Error();
    const indexes=[record.fg,record.bg].every(i=>Number.isInteger(i)&&i>=0&&i<5)&&record.fg!==record.bg;
    if(!indexes)throw Error();
    return {palette:record.palette.map(normalizeHex),fg:record.fg,bg:record.bg};
  }catch{return {palette:[...initialPalette],fg:0,bg:1};}
}
export function cssExport(palette,fg,bg){
  if(!validPalette(palette))throw Error('Invalid palette');
  if(![fg,bg].every(i=>Number.isInteger(i)&&i>=0&&i<5)||fg===bg)throw Error('Choose distinct palette indexes');
  return ':root {\n'+palette.map((v,i)=>'  --color-'+(i+1)+': '+normalizeHex(v)+';').join('\n')+'\n  --foreground: var(--color-'+(fg+1)+');\n  --background: var(--color-'+(bg+1)+');\n}\n';
}

// Contrast is symmetric. Check the ten distinct index pairs, with stable ties.
export function strongestPair(palette){
 if(!validPalette(palette))throw Error('Invalid palette');
 let best={ratio:0};
 for(let fg=0;fg<palette.length;fg++){
   for(let bg=fg+1;bg<palette.length;bg++){
     const ratio=contrast(palette[fg],palette[bg]);
     if(ratio>best.ratio)best={fg,bg,ratio};
   }
 }
 return best;
}
