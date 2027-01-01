// From a design to what the bike wears and what the printer cuts. Shared by
// studio.html (mixes and AI designs) and designs.html (the ready made range).
//
// A design is {over, pal, num, nam, title, base0}: `over` is the crisp vector
// layer in artwork units. Designs with pictures also pass `below`, a function
// that draws the picture layer underneath; without it only the number and name are images.
window.Kit = (function(){
'use strict';
const {ART_W, ART_H, AW, AH, CUT, otherHalf, inverse} = Workshop;
const mk = (w, h) => Object.assign(document.createElement('canvas'), {width:Math.round(w), height:Math.round(h)});
const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const rgb = h => [1,3,5].map(i => parseInt(h.slice(i, i+2), 16));
const REGION = [130, 100, 2270, 1160];           // the part of the artwork any cut piece uses
const svgImage = async (body, w, h, box = [0, 0, ART_W, ART_H]) => {
  const i = new Image(w, h);
  i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}" width="${w}" height="${h}">${body}</svg>`);
  await i.decode(); return i;
};

/* ---- number and name ---- */
// Both stay inside one cut piece on each side of the bike, clear of the pieces
// that overlap it in the artwork. Move them only after checking the cut sheet.
const LABELS = d => [
  d.num && {id:'tn', txt:d.num, x:886, y:570, font:'"Black Ops One"', size:138, max:172},
  d.nam && {id:'tw', txt:d.nam, x:1288, y:410, font:'"Racing Sans One"', size:42, max:130, tilt:-27},
].filter(Boolean);
function label(c, t, pal){                            // centred on 0,0
  c.font = `400 100px ${t.font}`;
  const s = Math.min(t.size, t.max/c.measureText(t.txt).width*100);
  c.font = `400 ${s}px ${t.font}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const m = c.measureText(t.txt), y = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent)/2;
  c.lineJoin = 'round'; c.strokeStyle = hex(pal.dark); c.lineWidth = s*.26; c.strokeText(t.txt, 0, y);
  c.strokeStyle = hex(pal.hot); c.lineWidth = s*.1; c.strokeText(t.txt, 0, y);
  c.fillStyle = '#ffffff'; c.fillText(t.txt, 0, y);
  return [m.width + s*.3, s*1.15];
}

/* ---- what the bike wears: right side, then left side ---- */
// `z` is the scale: .5 for the moving bike, 1 for the studio photos.
async function artOf(d, below, z = .5){
  const w = Math.round(ART_W*z), h = z === .5 ? AH : Math.round(ART_H*z), made = d.made ??= {};
  const base = made[z] ??= await (async () => { const b = mk(w, h), x = b.getContext('2d'); if(below) x.drawImage(await below(d, z, [0,0,ART_W,h/z]), 0, 0); else { x.fillStyle = d.base0; x.fillRect(0, 0, w, h); } x.drawImage(await svgImage(d.over, w, ART_H*z), 0, 0); return b; })();
  await Promise.all(LABELS(d).map(t => document.fonts.load(`40px ${t.font}`, t.txt).catch(() => {})));
  const both = mk(w*2, h), c = both.getContext('2d', {willReadFrequently:true});
  for(let side=0; side<2; side++){
    c.drawImage(base, side*w, 0);
    for(const t of LABELS(d)){ c.save(); c.translate(side*w + t.x*z, t.y*z); c.scale(side ? -z : z, z); c.rotate((t.tilt||0)*(side ? -1 : 1)*Math.PI/180); label(c, t, d.pal); c.restore(); }
  }
  if(z === .5) d.both = both;
  return c.getImageData(0, 0, w*2, h);
}

/* ---- to the cut sheet ----
   Pictures go in as one image, shapes as real vector shapes, and every cut
   piece shows its own part of them through its own matrix. */
const mx = m => `matrix(${m.map(v => +v.toPrecision(7)).join(' ')})`, use = id => `<use href="#${id}" xlink:href="#${id}"/>`;
// The order service refuses a file that looks as if it holds a script, and a
// long image can spell "on...=" by accident.
const SAFE = s => !/on[a-z]+\s*=/i.test(s);
async function flat(d, below){
  // Outside the cut pieces nothing is printed, so leave it plain: the room in
  // the file goes to detail that is.
  const PATHS = await cutPaths(), [rx, ry, rw, rh] = REGION, big = navigator.deviceMemory && navigator.deviceMemory < 4 ? 1.4 : 2;
  const full = await below(d, big, REGION), keep = mk(full.width, full.height), k = keep.getContext('2d');
  k.setTransform(big, 0, 0, big, -rx*big, -ry*big);
  for(const i in CUT.pieces){
    const p = CUT.pieces[i];
    for(const m of p.v === 'S' ? [p.m, otherHalf(p)] : [p.m]){ k.save(); k.transform(...m); const q = new Path2D(PATHS[i]); k.fill(q); k.lineWidth = 2400; k.lineJoin = 'round'; k.stroke(q); k.restore(); }
  }
  k.setTransform(1,0,0,1,0,0); k.globalCompositeOperation = 'source-in'; k.drawImage(full, 0, 0);
  k.globalCompositeOperation = 'destination-over'; k.fillStyle = hex(d.pal.dark); k.fillRect(0, 0, keep.width, keep.height);
  let img, w = keep.width, q = .88;
  do{ const c = mk(w, w*rh/rw), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(keep, 0, 0, c.width, c.height); img = c.toDataURL('image/jpeg', q); w *= .9; q = Math.max(.74, q-.03); }while(img.length > 1.25e6 || !SAFE(img));
  return `<image x="${rx}" y="${ry}" width="${rw}" height="${rh}" preserveAspectRatio="none" xlink:href="${img}"/>`;
}
async function kit(d, below){
  if(!d.both) await artOf(d, below);
  let picture = '';
  if(below) picture = await flat(d, below);
  let defs = `<g id="sd"><rect width="${ART_W}" height="${ART_H}" fill="${d.base0 || hex(d.pal.dark)}"/>${picture}${d.over}</g>`;
  const labels = LABELS(d);
  for(const t of labels){
    let s, z = 5;
    do{ const c = mk(340*z, 230*z), x = c.getContext('2d'); x.translate(c.width/2, c.height/2); x.scale(z, z); label(x, t, d.pal); s = c.toDataURL('image/png'); z *= .93; }while(!SAFE(s));
    defs += `<image id="${t.id}" x="-170" y="-115" width="340" height="230" xlink:href="${s}"/>`;
  }
  const zones = {};
  for(const id in CUT.kit){
    zones[id] = CUT.kit[id].map(i => {
      const p = CUT.pieces[i], side = m => {
        const M = inverse(m), flip = M[0]*M[3] - M[1]*M[2] < 0;
        return `<g transform="${mx(M)}">${use('sd')}${labels.map(t => `<g transform="translate(${t.x} ${t.y})${flip ? ' scale(-1 1)' : ''} rotate(${(t.tilt||0)*(flip ? -1 : 1)})">${use(t.id)}</g>`).join('')}</g>`;
      };
      let g = side(p.m);
      if(p.v === 'S'){
        const [a, b, c, e] = p.bb, z = 600;
        defs += `<clipPath id="sh${i}a"><rect x="${a-z}" y="${b-z}" width="${p.cx-a+z+50}" height="${e-b+2*z}"/></clipPath><clipPath id="sh${i}b"><rect x="${p.cx}" y="${b-z}" width="${c-p.cx+z}" height="${e-b+2*z}"/></clipPath>`;
        g = `<g clip-path="url(#sh${i}b)">${g}</g><g clip-path="url(#sh${i}a)">${side(otherHalf(p))}</g>`;
      }
      return `<g mask="url(#sm${i})">${g}</g>`;
    }).join('');
  }
  const art = await new Promise(ok => d.both.toBlob(ok, 'image/jpeg', .92));
  return {at:Date.now(), defs, zones, art, name:d.title, finish:'Gloss'};
}
// The cut lines live in index.html, which is the one copy of them.
let cutText;
const cutPaths = () => cutText ??= fetch('./index.html').then(r => r.text()).then(t => JSON.parse(t.match(/const PATHS\s*=\s*(\[[\s\S]*?\]);/)[1]));

return {mk, hex, rgb, svgImage, REGION, artOf, kit};
})();
