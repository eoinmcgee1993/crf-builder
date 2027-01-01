// The studio photos. Four stills of the same bike, each with a map of its
// panels, so any design can be put on the photo in the browser: no WebGL, no
// moving frames. The artwork is the same one Kit.artOf makes for the cut file.
//
// For every view in photo/:
//   <view>-white.webp, <view>-dark.webp   the blank bike in the studio
//   <view>-light.webp   three grey pictures, one under the other: how much of a
//                       pixel is panel, how the panel is lit, and its shine
//   <view>-parts.png    which panel a pixel belongs to (40 per step)
//   views.json          for each panel, the curve from photo to artwork
window.Photo = (function(){
'use strict';
const W = 1800, H = 1200, HERE = document.currentScript.src.replace(/[^/]*$/, 'photo/'), AW = 1288, AH = 721;
const LIN = new Float32Array(256); for(let i=0; i<256; i++){ const c = i/255; LIN[i] = c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4; }
const ENC = new Uint8ClampedArray(4097); for(let i=0; i<=4096; i++){ const l = i/4096; ENC[i] = Math.round(255*(l <= .0031308 ? l*12.92 : 1.055*l**(1/2.4) - .055)); }
const picture = async src => { const i = new Image(); i.src = HERE + src; await i.decode(); return i; };
const pixels = (img, x = 0, y = 0, w = img.width, h = img.height) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', {willReadFrequently:true}); g.drawImage(img, -x, -y); return g.getImageData(0, 0, w, h); };
const once = {}, keep = (k, f) => once[k] ??= f().catch(e => { delete once[k]; throw e; });
const views = () => keep('views', () => fetch(HERE + 'views.json').then(r => { if(!r.ok) throw Error('views ' + r.status); return r.json(); }));

// Where every panel pixel of a view looks in the artwork, worked out once.
const map = name => keep('map ' + name, async () => {
  const [all, light, parts] = await Promise.all([views(), picture(name + '-light.webp'), picture(name + '-parts.png')]);
  const v = all[name], [, , w, h] = v.box, L = pixels(light).data, P = pixels(parts).data, at = [];
  for(let i=0; i<w*h; i++) if(L[i*4] > 3 && v.fit[Math.round(P[i*4]/40) - 1]) at.push(i);
  const n = at.length, px = Uint32Array.from(at), uv = new Float32Array(n*2), a = new Float32Array(n), lit = new Float32Array(n), shine = new Float32Array(n);
  for(let k=0; k<n; k++){
    const i = px[k], f = v.fit[Math.round(P[i*4]/40) - 1], x = (v.box[0] + i%w - f.c[0])/f.s, y = (v.box[1] + (i/w|0) - f.c[1])/f.s;
    let U = 0, V = 0, q = 0;
    for(let p=0, xp=1; p<=f.d; p++, xp*=x) for(let r=0, yr=1; r<=f.d-p; r++, yr*=y, q++){ U += f.u[q]*xp*yr; V += f.v[q]*xp*yr; }
    uv[k*2] = Math.max(0, Math.min(AW*2-2, U)); uv[k*2+1] = Math.max(0, Math.min(AH*2-2, V));
    a[k] = L[i*4]/255; lit[k] = L[(i + w*h)*4]/255; shine[k] = L[(i + w*h*2)*4]/510;
  }
  return {box:v.box, left:v.left, n, px, uv, a, lit, shine};
});

// Draw `art` (both sides of the bike, at twice the working size when `fine`)
// on a view and leave it on `canvas`.
const TAPS = [[-.38,-.13],[.13,-.38],[.38,.13],[-.13,.38]];
async function dress(canvas, name, art, studio = 'white'){
  const [m, back] = await Promise.all([map(name), picture(`${name}-${studio}.webp`)]), [x0, y0, w, h] = m.box;
  const g = Object.assign(document.createElement('canvas'), {width:W, height:H}), c = g.getContext('2d', {willReadFrequently:true});
  c.drawImage(back, 0, 0, W, H);
  const o = c.getImageData(x0, y0, w, h), D = o.data, S = art.data, sw = art.width, z = sw/(AW*4), off = m.left ? sw/2 : 0, xm = sw/2 - 1, ym = art.height - 1;
  for(let k=0; k<m.n; k++){
    const u = m.uv[k*2]*z, v = m.uv[k*2+1]*z; let R = 0, G = 0, B = 0;
    for(const [dx, dy] of TAPS){ const j = (Math.max(0, Math.min(ym, v + dy*3*z + .5 | 0))*sw + off + Math.max(0, Math.min(xm, u + dx*3*z + .5 | 0)))*4; R += LIN[S[j]]; G += LIN[S[j+1]]; B += LIN[S[j+2]]; }
    const a = m.a[k], l = m.lit[k]*a/4, s = m.shine[k]*a, i = m.px[k]*4, b = 1 - a;
    D[i] = ENC[Math.min(4096, (LIN[D[i]]*b + R*l + s)*4096 | 0)]; D[i+1] = ENC[Math.min(4096, (LIN[D[i+1]]*b + G*l + s)*4096 | 0)]; D[i+2] = ENC[Math.min(4096, (LIN[D[i+2]]*b + B*l + s)*4096 | 0)];
  }
  c.putImageData(o, x0, y0);
  canvas.width = W; canvas.height = H; canvas.getContext('2d').drawImage(g, 0, 0);
}
return {W, H, VIEWS:['right','rear','left','front'], dress, blank:(name, studio) => `${HERE}${name}-${studio}.webp`};
})();

/* ---- a picture frame with the four views under it ----
   wear(art) puts a design on, show(view) changes side, snapshot() gives a JPG.
   Nothing moves by itself. `tabs` is filled with one button per view, each
   showing the same design from that side. */
Photo.viewer = function({canvas, tabs, view = 'right', studio = 'white', ready, failed}){
  const LABEL = {right:'Right side', rear:'From behind', left:'Left side', front:'From the front'};
  let art = null, turn = 0, shown = view, timer;
  const small = {}, buttons = {};
  const draw = async (to, v) => { if(art) return Photo.dress(to, v, art, studio); const i = new Image(); i.src = Photo.blank(v, studio); await i.decode(); to.width = Photo.W; to.height = Photo.H; to.getContext('2d').drawImage(i, 0, 0); };
  for(const v of Photo.VIEWS){
    const b = buttons[v] = document.createElement('button'), c = small[v] = document.createElement('canvas');
    c.width = 240; c.height = 160; b.type = 'button'; b.title = LABEL[v]; b.setAttribute('aria-label', LABEL[v]); b.append(c);
    b.onclick = () => show(v); tabs?.append(b);
  }
  const mark = () => Photo.VIEWS.forEach(v => buttons[v].setAttribute('aria-pressed', v === shown));
  const shrink = (from, v) => { const x = small[v].getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(from, 0, 0, 240, 160); };
  async function paint(){
    const t = ++turn, c = document.createElement('canvas');
    await draw(c, shown); if(t !== turn) return;
    canvas.width = c.width; canvas.height = c.height; canvas.getContext('2d').drawImage(c, 0, 0); shrink(c, shown);
    ready?.(); ready = null;
    clearTimeout(timer);                               // the other three once the choice has settled
    if(tabs) timer = setTimeout(async () => { for(const v of Photo.VIEWS){ if(v === shown) continue; const s = document.createElement('canvas'); try{ await draw(s, v); }catch(e){ console.error(e); } if(t !== turn) return; shrink(s, v); await new Promise(r => setTimeout(r, 30)); } }, 350);
  }
  const show = v => { shown = v; mark(); return paint(); };
  mark();
  return {
    wear(a){ art = a; return paint().catch(e => { failed?.(e); throw e; }); }, show, view:() => shown,
    snapshot:() => new Promise((ok, no) => canvas.toBlob(b => b ? ok(b) : no(Error('no picture')), 'image/jpeg', .94)),
  };
};
