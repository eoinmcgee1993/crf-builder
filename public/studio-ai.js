// The studio's side of the AI designer: ask /api/wrap for a design, and make
// the SVG it sends safe. The drawing ends up in the customer's order file, so
// only plain shapes get through: everything is rebuilt from a list of allowed
// names and values, and nothing is copied across as it came.
window.StudioAI = (function(){
'use strict';
const TAGS = new Set('g path rect circle ellipse line polyline polygon defs linearGradient radialGradient stop pattern clipPath'.split(' '));
// patternContentUnits is left out on purpose: "...ontentUnits=" looks like a
// script handler to the order service, which would refuse the file.
const ATTRS = new Set(('id d points x y x1 y1 x2 y2 cx cy r rx ry fx fy width height transform fill fill-opacity fill-rule stroke stroke-width '
  + 'stroke-opacity stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset stroke-miterlimit opacity offset stop-color stop-opacity '
  + 'gradientUnits gradientTransform spreadMethod patternUnits patternTransform clipPathUnits clip-path clip-rule viewBox').split(' '));
const PLAIN = /^[\w\s#.,()%+\-]*$/, REF = /^url\(\s*['"]?#([\w\-.:]+)['"]?\s*\)$/;

function clean(body, prefix){
  if(typeof body !== 'string' || !body.trim()) return '';
  const src = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">${body.replace(/<\/?svg\b[^>]*>/gi, '')}</svg>`;
  let doc = new DOMParser().parseFromString(src, 'image/svg+xml');
  if(doc.querySelector('parsererror')) doc = new DOMParser().parseFromString(src, 'text/html');
  const root = doc.querySelector('svg'), ids = new Map();
  if(!root) return '';
  root.querySelectorAll('[id]').forEach(e => ids.has(e.id) || ids.set(e.id, prefix + ids.size));
  let left = 600;
  const walk = (el, depth) => {
    if(!TAGS.has(el.localName) || depth > 12 || left-- <= 0) return '';
    let a = '';
    for(const {name, value} of el.attributes){
      if(!ATTRS.has(name)) continue;
      let v = value.trim();
      const ref = v.match(REF);
      if(name === 'id') v = ids.get(value);
      else if(ref){ if(!ids.has(ref[1])) continue; v = `url(#${ids.get(ref[1])})`; }
      else if(!PLAIN.test(v) || /url\s*\(/i.test(v)) continue;
      a += ` ${name}="${v}"`;
    }
    return `<${el.localName}${a}>${[...el.children].map(c => walk(c, depth+1)).join('')}</${el.localName}>`;
  };
  return [...root.children].map(c => walk(c, 0)).join('');
}

const ready = fetch('/api/wrap').then(r => r.ok ? r.json() : null).then(j => !!j?.on).catch(() => false);

// A smaller copy is enough to design from, and keeps the request small.
function shrink(c){
  const k = Math.min(1, 900/Math.max(c.width, c.height)), o = document.createElement('canvas');
  o.width = Math.max(1, Math.round(c.width*k)); o.height = Math.max(1, Math.round(c.height*k));
  const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height);
  return o.toDataURL('image/jpeg', .8);
}
async function design(pics, ask, current){
  const res = await fetch('/api/wrap', {method:'POST', headers:{'Content-Type':'application/json'}, signal:AbortSignal.timeout?.(175000),
    body:JSON.stringify({pictures:pics.map(p => shrink(p.c)), ask, current:current || undefined})});
  const j = await res.json().catch(() => null);
  if(!res.ok || !j?.design) throw Object.assign(new Error('No design'), {code:j?.error || 'failed'});
  return j.design;
}
return {clean, ready, design};
})();
