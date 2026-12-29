export const fonts = {
  'Grotesk': 'Arial, Helvetica, sans-serif',
  'Editorial': 'Georgia, "Times New Roman", serif',
  'Humanist': '"Trebuchet MS", "Segoe UI", sans-serif',
  'Mono': '"Courier New", Courier, monospace',
  'System': 'system-ui, sans-serif',
};
export const tones = ['#121212','#f4f0e7','#163cff','#2654b9','#fffdf6','#685a4e','#e0bbff'];
export const steps = [
  ['xs',-2,'Caption'], ['sm',-1,'Label'], ['base',0,'Body'], ['lg',1,'Lead'], ['xl',2,'Subhead'], ['2xl',3,'Section'], ['3xl',4,'Headline'], ['4xl',5,'Display']
];
export function clamp(value,min,max,fallback=min) {
  const n=typeof value==='number'||(typeof value==='string'&&value.trim())?Number(value):NaN; return Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback;
}
export const round=(value,precision=2)=>Number(value.toFixed(precision));
export function resolve(settings={}) {
 if(!settings||typeof settings!=='object'||Array.isArray(settings)) settings={};
 return {
    base:clamp(settings.base,12,24,16), ratio:clamp(settings.ratio,1.1,1.618,1.25),
    leading:clamp(settings.leading,1.1,2,1.5), tracking:clamp(settings.tracking,-0.06,0.10,-0.02),
    heading:typeof settings.heading==='string'&&Object.hasOwn(fonts,settings.heading)?settings.heading:'Editorial',
    body:typeof settings.body==='string'&&Object.hasOwn(fonts,settings.body)?settings.body:'Grotesk',
    fg:typeof settings.fg==='string'&&/^#[a-f0-9]{6}$/i.test(settings.fg)?settings.fg:'#121212',
    bg:typeof settings.bg==='string'&&/^#[a-f0-9]{6}$/i.test(settings.bg)?settings.bg:'#f4f0e7',
 };
}
export function scale(base,ratio) {
  let s=resolve({base,ratio});
  return steps.map(([name,exponent,label])=>({name,exponent,label,px:round(s.base*s.ratio**exponent),rem:round(s.base*s.ratio**exponent/16,4)}));
}
function luminance(hex) {
 if(!/^#[0-9a-f]{6}$/i.test(hex)) throw new TypeError('Expected six-digit hex');
 const v=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
 return .2126*v[0]+.7152*v[1]+.0722*v[2];
}
export function contrast(fg,bg) {
 let a=luminance(fg),b=luminance(bg); return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}
export function contrastScore(fg,bg) {
 const ratio=contrast(fg,bg);
 return {ratio:round(ratio,2),normalAA:ratio>=4.5,largeAA:ratio>=3,normalAAA:ratio>=7,largeAAA:ratio>=4.5};
}
export function exportCSS(settings) {
 const s=resolve(settings);
 return '/* Type Foundry • type system */\n:root {\n'+scale(s.base,s.ratio).map(x=>'  --text-'+x.name+': '+x.rem+'rem;').join('\n')+'\n  --font-heading: '+fonts[s.heading]+';\n  --font-body: '+fonts[s.body]+';\n  --leading-body: '+s.leading+';\n  --tracking-heading: '+s.tracking+'em;\n  --ink: '+s.fg+';\n  --paper: '+s.bg+';\n}\n\nbody {\n  background: var(--paper);\n  color: var(--ink);\n  font: var(--text-base) / var(--leading-body) var(--font-body);\n}\nh1 {\n  font-family: var(--font-heading);\n  font-size: var(--text-4xl);\n  letter-spacing: var(--tracking-heading);\n  line-height: 1.04;\n}\n';
}

// Search along both tint paths, taking the smallest RGB blend that clears AA.
export function readableInk(ink,paper){
  if (contrast(ink,paper)>=4.5) return ink;
  const channels = ink.slice(1).match(/../g).map(pair=>parseInt(pair,16));
  for (let step=1; step<=255; step++){
    for (const target of [0,255]){
      const candidate = '#' + channels.map(c=>Math.round(c+(target-c)*step/255)
        .toString(16).padStart(2,'0')).join('');
      if (contrast(candidate,paper)>=4.5) return candidate;
    }
  }
}
