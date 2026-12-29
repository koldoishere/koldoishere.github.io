import { projects } from './catalog.mjs';

// Curate adjacent projects for a change of medium. Keep original catalog IDs stable.
const order = [19,12,5,2,14,7,15,1,6,3,9,18,10,11,4,8,17,16,13,20];
export const collection = order.map(n => projects.find(p => Number(p.number) === n));
export const categories = ['All', ...new Set(collection.map(p => p.category))];
export const findProject = slug => collection.find(p => p.slug === slug);
export function matches(category, text) {
  const terms = text.trim().toLowerCase().split(/\s+/);
  return collection.filter(p => {
    if (category !== 'All' && p.category !== category) return false;
    const content = [p.name,p.description,p.category,p.hint].join(' ').toLowerCase();
    return terms.every(term => content.includes(term));
  });
}
export function step(filtered, current, delta) {
  if (!filtered.length) return current;
  const i = filtered.indexOf(current);
  if (i < 0) return delta < 0 ? filtered.at(-1) : filtered[0];
  return filtered[(i + delta + filtered.length) % filtered.length];
}

// Narrow screens use their native width by default. Alternative breakpoints fit
// inside the stage without changing the iframe URL, app state, or scroll context.
export function frameSize(mode, w, h) {
  if (mode === 'expanded') return {width:w,height:h,scale:1};
  const width = mode === 'mobile' ? Math.min(390,w) : mode === 'tablet' ? 768 : Math.max(1100,w);
  const scale = Math.min(1,w / width);
  const height = Math.floor(Math.min(h/scale, mode === 'desktop' && w < 760 ? 950 : 1800));
  return {width:Math.round(width),height,scale};
}
