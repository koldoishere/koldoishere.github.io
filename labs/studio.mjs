import { collection, categories, findProject, matches, step, frameSize } from './gallery.mjs';

const $ = id => document.getElementById(id);
const narrow = matchMedia('(max-width: 960px)');
const buttons = [...document.querySelectorAll('[data-device]')];
const cards = new Map();
const initialMode = () => window.innerWidth <= 650 ? 'mobile' : narrow.matches ? 'tablet' : 'desktop';
let mode = initialMode(), chosen = false, current, filtered = collection;
let drawer = false, timeout, actual = false, expanded = false;

for (const name of categories.slice(1)) $('filters').append(new Option(name,name));
for (const p of collection) {
  const card = document.createElement('a');
  card.href = '#'+p.slug;
  card.className = 'card';
  card.setAttribute('aria-label',p.name);
  const art = new Image(70,50);
  art.alt = '';
  art.decoding = 'async';
  art.loading = cards.size < 8 ? 'eager' : 'lazy';
  art.src = 'thumbnails/'+p.slug+'.svg';
  art.style.backgroundColor = p.color;
  const title = document.createElement('strong');
  title.textContent = p.name;
  const category = document.createElement('small');
  category.textContent = p.category;
  const text = document.createElement('span');
  text.append(title,category);
  card.append(art,text);
  card.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    select(p);
  });
  cards.set(p,card);
  $('cards').append(card);
}

function setDrawer(open, restore = true) {
  drawer = open && narrow.matches;
  document.body.classList.toggle('browsing',drawer);
  $('browse').setAttribute('aria-expanded', String(drawer));
  $('shade').hidden = !drawer;
  $('collection').inert = narrow.matches && !drawer;
  $('viewer').inert = drawer;
  document.querySelector('.mast').inert = drawer;
  document.querySelector('.skip').inert = drawer;
  if (drawer) $('close').focus();
  else if (restore && narrow.matches) $('browse').focus();
}

function updatePaging() {
  const i = filtered.indexOf(current);
  $('position').textContent = (i === -1 ? '–' : String(i+1).padStart(2,'0'))+' / '+String(filtered.length).padStart(2,'0');
  $('previous').disabled = $('next').disabled = !filtered.length || (filtered.length===1 && i===0);
}

function filter() {
  filtered = matches($('filters').value,$('search').value);
  for (const [p,link] of cards) link.hidden = !filtered.includes(p);
  $('count').textContent = filtered.length+' / '+collection.length;
  $('empty').hidden = filtered.length > 0;
  $('cards').hidden = !filtered.length;
  $('cards').scrollTop = 0;
  updatePaging();
}

function select(p, push = true) {
  if (push && location.hash !== '#'+p.slug) history.pushState(null,'','#'+p.slug);
  if (drawer) setDrawer(false);
  if (p === current) return;
  if (current) cards.get(current).removeAttribute('aria-current');
  current = p;
  const link = cards.get(p);
  link.setAttribute('aria-current','page');
  if (!link.hidden) link.scrollIntoView({block:'nearest'});
  document.title = p.name+' · Fieldwork by Koldo';
  $('name').textContent = $('expanded-title').textContent = p.name;
  $('category').textContent = p.category;
  $('hint').textContent = p.hint;
  $('open').href = 'projects/'+p.slug+'/';
  $('source').href = $('repo').href+'/projects/'+p.slug;
  $('source').title = 'View '+p.name+' on GitHub in a new tab';
  $('open').title = 'Open '+p.name+' in a new tab';
  updatePaging();
  clearTimeout(timeout);
  $('loading').textContent = 'Opening '+p.name+'…';
  $('loading').hidden = false;
  const frame = document.createElement('iframe');
  frame.title = p.name+' interactive preview';
  frame.src = $('open').href;
  frame.addEventListener('load', () => {
    if (!frame.isConnected) return;
    clearTimeout(timeout);
    $('loading').hidden = true;
    frame.classList.add('ready');
    // The standalone apps link back to this collection. Inside the gallery,
    // put focus on the project picker without loading another gallery.
    const doc = frame.contentDocument;
    if (!doc) return;
    for (const a of doc.querySelectorAll('a[target="_top"]')) {
      if (a.origin !== location.origin || a.pathname !== new URL('./',location.href).pathname) continue;
      a.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        if (expanded) setExpanded(false);
        if (narrow.matches) setDrawer(true);
        else (link.hidden ? $('search') : link).focus();
      });
    }
  });
  timeout = setTimeout(() => {
    $('loading').textContent = 'Still loading. Try Open project.';
  },10000);
  $('sleeve').replaceChildren(frame);
  sizePreview();
}

function sizePreview() {
  const stage = $('stage'), sleeve = $('sleeve'), frame = sleeve.firstElementChild;
  if (!frame || !stage.clientWidth || !stage.clientHeight) return;
  const fit = frameSize(expanded ? 'expanded' : mode,stage.clientWidth,stage.clientHeight);
  const zoomable = fit.scale < 0.85;
  if (!zoomable && !expanded) actual = false;
  const {width,height,scale} = actual ? {...fit,scale:1,height:stage.clientHeight} : fit;
  $('scale').hidden = !zoomable;
  $('scale').textContent = actual ? 'Fit' : '100%';
  $('scale').title = actual ? 'Fit preview to screen' : 'Show at actual size and pan horizontally';
  $('scale').setAttribute('aria-label',$('scale').title);
  stage.classList.toggle('actual',actual && !expanded);
  sleeve.style.width = width*scale+'px';
  sleeve.style.height = height*scale+'px';
  frame.style.width = width+'px';
  frame.style.height = height+'px';
  frame.style.transform = 'scale('+scale+')';
  $('width').textContent = width+' px'+(scale < .995 ? ' · '+Math.round(scale*100)+'%' : '');
  for (const button of buttons) button.setAttribute('aria-pressed',String(button.dataset.device===mode));
}

// Resize the same browsing context. A new document would discard unsaved work.
function setExpanded(value) {
  expanded = value;
  document.body.classList.toggle('expanded',expanded);
  const button = $('expand');
  button.title = expanded ? 'Back to gallery' : 'Expand preview';
  button.setAttribute('aria-label',button.title);
  $('stage').scrollLeft = 0;
  sizePreview();
  button.focus({preventScroll:true});
}
$('expand').onclick = () => setExpanded(!expanded);

for (const button of buttons) button.addEventListener('click', () => {
  actual = false;
  mode = button.dataset.device;
  chosen = true;
  sizePreview();
});
$('scale').onclick = () => {
  actual = !actual;
  sizePreview();
  if (!actual) $('stage').scrollLeft = 0;
};
document.querySelector('.skip').onclick = e => {
  e.preventDefault();
  $('viewer').focus();
};
$('browse').onclick = () => setDrawer(true);
$('shade').onclick = $('close').onclick = () => setDrawer(false);
$('info').onclick = () => $('about').showModal();
$('previous').onclick = () => select(step(filtered,current,-1));
$('next').onclick = () => select(step(filtered,current,1));
$('filters').onchange = $('search').oninput = filter;
$('clear').onclick = () => {
  $('search').value = '';
  $('filters').value = 'All';
  filter();
  $('search').focus();
};
$('search').onkeydown = e => {
  if (e.key==='Enter' && filtered.length) {
    e.preventDefault();
    select(filtered[0]);
    if (!narrow.matches) cards.get(current).focus();
  }
  if (e.key==='ArrowDown' && filtered.length) {
    e.preventDefault();
    cards.get(filtered[0]).focus();
  }
};
$('cards').onkeydown = e => {
  if (!['Home','End','ArrowUp','ArrowDown'].includes(e.key)) return;
  e.preventDefault();
  const item = filtered.find(p => cards.get(p)===e.target);
  const next = e.key==='Home' ? filtered[0] : e.key==='End' ? filtered.at(-1) :
    step(filtered,item,e.key==='ArrowDown' ? 1 : -1);
  cards.get(next)?.focus();
};
document.addEventListener('keydown', e => {
  if ($('about').open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (expanded && e.key==='Escape') {
    setExpanded(false);
    return;
  }
  if (drawer && e.key==='Escape' && !(e.target===$('search') && $('search').value)) {
    e.preventDefault();
    setDrawer(false);
  }
  if (e.key==='/' && !e.target.matches('input,select,textarea')) {
    e.preventDefault();
    if (expanded) setExpanded(false);
    if (narrow.matches) setDrawer(true);
    $('search').focus();
    $('search').select();
  }
});
narrow.addEventListener('change', () => setDrawer(false,false));
new ResizeObserver(() => {
  if (!chosen) mode = initialMode();
  sizePreview();
}).observe($('stage'));
window.addEventListener('hashchange', () => {
  if (location.hash === '#viewer') return;
  select(findProject(location.hash.slice(1)) ?? collection[0],false);
});
setDrawer(false,false);
select(findProject(location.hash.slice(1)) ?? collection[0],false);
filter();
cards.get(current).scrollIntoView({block:'nearest'});
