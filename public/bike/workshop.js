// The bike on the workshop turntable. Shared by studio.html and the "On the
// bike" preview in index.html, so both always show the same bike.
//
// Artwork is laid out once on a flat side of the bike, ART_W x ART_H, seen from
// its right hand side with the front wheel to the right. One unit is about one
// millimetre. The left side uses the same layout, mirrored by the bike itself.
//
// bike/workshop/ holds pictures of a plain white CRF250L from 288 directions.
// Each has a second picture beside it: what is left with no plastic colour
// (top half) and how much light falls on the plastic (bottom half). MESH says
// which point of the artwork each pixel shows. Dressing a picture is therefore
// light x artwork + reflections, and the artwork keeps the shape of the panel.
(function(){
'use strict';
const ART_W = 2576, ART_H = 1441;
const AW = ART_W / 2, AH = 721;      // the size the bike is dressed at, per side
const N = 288;                       // directions in one turn; 0 = right side, 144 = left

// Where each path of the cut sheet sits on the artwork.
//   m : cut sheet -> artwork, as an SVG matrix
//   v : R / L side of the bike as you sit on it, S = symmetrical part, for which
//       m places the half to the right of the centre line cx
// Fitted to the panels of this bike by outline, and checked by eye.
const CUT = {
  kit: {
    'front-fender': [12],
    'left-shroud': [15, 8, 0, 2, 1],
    'right-shroud': [4, 3, 5, 6, 7],
    'rear-fender': [10, 11],
    'left-fork-guard': [13],
    'right-fork-guard': [14],
  },
  pieces: {
    0: {k:"tank",v:"R",m:[0.0107265,-0.000603759,0.000646028,0.0102427,447.6,223.294]},
    1: {k:"shroud",v:"R",m:[0.0107957,-0.00327353,0.00254568,0.0101251,326.264,471.313]},
    2: {k:"inner",v:"R",m:[0.0114129,-0.00201371,0.00181808,0.0100022,315.482,336.038]},
    3: {k:"tank",v:"L",m:[-0.0105064,-0.000389922,-0.0009203,0.0100812,3033.15,194.468]},
    4: {k:"shroud",v:"L",m:[-0.0106983,0.00208213,0.00124333,0.0103723,2942.43,-178.584]},
    5: {k:"inner",v:"L",m:[-0.0116622,0.00101772,0.000936101,0.0107391,3107.53,-59.5015]},
    6: {k:"side",v:"L",m:[-0.01188,1.64369e-05,-4.12002e-05,0.0123003,3210.28,17.825]},
    7: {k:"airbox",v:"L",m:[-0.0118153,-9.40257e-05,0.000338624,0.0114885,3210.13,87.0672]},
    8: {k:"side",v:"R",m:[0.011651,-0.000208862,-0.000231222,0.0124012,387.166,107.918]},
    10: {k:"tail",v:"S",m:[0.0,0.0117,-0.0115,-0.00155,1806.4,-828.9],bb:[101342.1,99130.17,135481.7,140991.3],cx:118411.9},
    11: {k:"fender",v:"S",m:[-0.00254633,0.0118364,0.01264,0.00615385,1330.4,-1417.55],bb:[98938.02,53876.89,137502.5,101476],cx:118220.3},
    12: {k:"head",v:"S",m:[-0.0137522,0.00132319,0.00377021,0.0192002,3433.68,-21.7704],bb:[107178.7,101.35,136671.1,18992.57],cx:121924.9},
    13: {k:"fork",v:"R",m:[0.00726322,-0.00133063,0.00467771,0.0132087,362.645,94.4367]},
    14: {k:"fork",v:"L",m:[-0.00799087,0.00153095,0.00507405,0.0136334,2995.59,-471.127]},
    15: {k:"airbox",v:"R",m:[0.0108964,0.00113832,-0.00041139,0.0106759,509.027,112.076]},
  },
};
// The same matrix for the half to the left of the centre line.
const otherHalf = p => [-p.m[0], -p.m[1], p.m[2], p.m[3], 2*p.cx*p.m[0] + p.m[4], 2*p.cx*p.m[1] + p.m[5]];
const inverse = ([a, b, c, d, e, f]) => {
  const q = a*d - b*c;
  return [d/q, -b/q, -c/q, a/q, (c*f - d*e)/q, (b*e - a*f)/q];
};

/* ---- pictures, as the files in bike/workshop hand them over ---- */
const VIEW = [2.6666665077209473,0,0,0, 0,0.5806065201759338,3.5078301429748535,-2.4554800987243652,
              0,0.9867744445800781,-0.16332823038101196,4.324374675750732, 0,0.9865772128105164,-0.16329558193683624,4.5234904289245605];
const LIGHT = 1.35, WHITE = 0.92;
const frames = [], stills = [], ready = [];
let backdrop = null, room = null, SW = 0, SH = 0, mesh = null;

const bytes = s => { const b = atob(s), a = new Uint8Array(b.length); for(let i=0; i<b.length; i++) a[i] = b.charCodeAt(i); return a; };
const webp = s => new Blob([bytes(s)], {type:'image/webp'});
const canvas = (w, h) => Object.assign(document.createElement('canvas'), {width:w, height:h});
const picture = async blob => {
  if(window.createImageBitmap) try{ return await createImageBitmap(blob); }catch{}
  const url = URL.createObjectURL(blob), i = new Image();
  i.src = url; await i.decode(); URL.revokeObjectURL(url);
  return i;
};
const listeners = new Set(), changed = () => listeners.forEach(f => f());
window.PUT   = (k, r, w, p) => { frames[k] = {r, w:webp(w), p:webp(p)}; };
window.READY = (k, r, w) => { ready[k] = {r, w:webp(w)}; };
window.STILL = (k, r, w, p) => { stills[k] = {r, w:webp(w), p:webp(p)}; };
window.BG    = async (w, h, d) => { const i = await picture(webp(d)); SW = w; SH = h; backdrop = i; changed(); };
window.ROOM  = async d => { room = await picture(webp(d)); changed(); };
window.MESH  = d => {
  const a = bytes(d).buffer, [nv, nt] = new Uint32Array(a, 0, 2);
  let o = 8;
  const take = (T, n) => { const v = new T(a.slice(o, o + n*T.BYTES_PER_ELEMENT)); o += n*T.BYTES_PER_ELEMENT; return v; };
  mesh = {nv, nt, v:take(Int16Array, nv*3), u:take(Uint16Array, nv*2), f:take(Uint16Array, nt*3), s:take(Uint8Array, nt)};
};
const asked = {};
const load = src => asked[src] ??= new Promise((ok, no) => {
  const e = document.createElement('script');
  e.src = 'bike/workshop/' + src;
  e.onload = ok; e.onerror = () => { delete asked[src]; no(Error(src)); };
  document.head.append(e);
});

/* ---- which point of the artwork each pixel shows ---- */
let PX, PY, PZ, depth, uv, dist, from;
function raster(k, x0, y0, w, h, sw, sh){
  const {nv, nt, v, u, f, s} = mesh, V = VIEW, t = 2*Math.PI*k/N, c = Math.cos(t), d = Math.sin(t);
  PX ||= new Float32Array(nv); PY ||= new Float32Array(nv); PZ ||= new Float32Array(nv);
  for(let i=0; i<nv; i++){
    const a = v[i*3]/2e4, b = v[i*3+1]/2e4, z = v[i*3+2]/2e4, x = a*c - b*d, y = a*d + b*c;
    const q = 1/(V[12]*x + V[13]*y + V[14]*z + V[15]);
    PX[i] = ((V[0]*x + V[1]*y + V[2]*z + V[3])*q*.5 + .5)*sw - x0;
    PY[i] = (.5 - (V[4]*x + V[5]*y + V[6]*z + V[7])*q*.5)*sh - y0;
    PZ[i] = (V[8]*x + V[9]*y + V[10]*z + V[11])*q;
  }
  const n = w*h;
  if(!depth || depth.length < n){ depth = new Float32Array(n); uv = new Float32Array(n*2); }
  depth.fill(9, 0, n); uv.fill(-9, 0, n*2);
  for(let i=0; i<nt; i++){
    const a = f[i*3], b = f[i*3+1], e = f[i*3+2], ax = PX[a], ay = PY[a], bx = PX[b], by = PY[b], cx = PX[e], cy = PY[e];
    const D = (bx-ax)*(cy-ay) - (cx-ax)*(by-ay);
    if(D < 1e-6 && D > -1e-6) continue;
    const X0 = Math.max(0, Math.ceil(Math.min(ax,bx,cx) - .5)), X1 = Math.min(w-1, Math.floor(Math.max(ax,bx,cx) - .5));
    const Y0 = Math.max(0, Math.ceil(Math.min(ay,by,cy) - .5)), Y1 = Math.min(h-1, Math.floor(Math.max(ay,by,cy) - .5));
    const side = s[i]&1 ? AW : 0, far = s[i]&2 ? 5 : 0;
    for(let y=Y0; y<=Y1; y++) for(let x=X0; x<=X1; x++){
      const px = x+.5-ax, py = y+.5-ay, p = (px*(cy-ay) - (cx-ax)*py)/D, q = ((bx-ax)*py - px*(by-ay))/D, o = 1-p-q;
      if(p < -.001 || q < -.001 || o < -.001) continue;
      const z = o*PZ[a] + p*PZ[b] + q*PZ[e] + far, j = y*w + x;
      if(z < depth[j]){
        depth[j] = z;
        uv[j*2]   = Math.min(AW-2, (o*u[a*2] + p*u[b*2] + q*u[e*2])*.5 - 8) + side;
        uv[j*2+1] = Math.max(0, (o*u[a*2+1] + p*u[b*2+1] + q*u[e*2+1])*.5 - 8);
      }
    }
  }
}
// For pixels the mesh just misses, the nearest one it does cover.
function nearest(w, h){
  const n = w*h, D = 1.414;
  if(!dist || dist.length < n){ dist = new Float32Array(n); from = new Int32Array(n); }
  for(let j=0; j<n; j++){ const on = uv[j*2] >= 0; dist[j] = on ? 0 : 1e6; from[j] = on ? j : -1; }
  const g = (j, m, c) => { const v = dist[m] + c; if(v < dist[j]){ dist[j] = v; from[j] = from[m]; } };
  for(let y=0, j=0; y<h; y++) for(let x=0; x<w; x++, j++){
    if(!dist[j]) continue;
    if(x) g(j, j-1, 1);
    if(y){ g(j, j-w, 1); if(x) g(j, j-w-1, D); if(x < w-1) g(j, j-w+1, D); }
  }
  for(let y=h-1, j=n-1; y>=0; y--) for(let x=w-1; x>=0; x--, j--){
    if(!dist[j]) continue;
    if(x < w-1) g(j, j+1, 1);
    if(y < h-1){ g(j, j+w, 1); if(x < w-1) g(j, j+w+1, D); if(x) g(j, j+w-1, D); }
  }
  return from;
}

/* ---- one picture of the bike, wearing the artwork ---- */
const artLinear = new Float32Array(256), linear = new Float32Array(256), encode = new Uint8Array(4097);
for(let i=0; i<256; i++){ const c = i/255; linear[i] = c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4; artLinear[i] = linear[i]*WHITE; }
for(let i=0; i<4097; i++){ const x = (i/4096)**2; encode[i] = 255*(x <= .0031308 ? x*12.92 : 1.055*x**(1/2.4) - .055) + .5; }

async function dress(k, art, f, sw, sh){
  const [x0, y0, w0, h0, x, y, w, h] = f.r, [white, parts] = await Promise.all([picture(f.w), picture(f.p)]);
  const pc = canvas(w, h*2).getContext('2d', {willReadFrequently:true});
  pc.drawImage(parts, 0, 0);
  const d = pc.getImageData(0, 0, w, h*2).data;
  const out = canvas(w0, h0), oc = out.getContext('2d');
  oc.drawImage(white, 0, 0);
  const im = oc.getImageData(x-x0, y-y0, w, h), q = im.data;
  raster(k, x, y, w, h, sw, sh);
  const A = art.data, TW = AW*2, n = w*h, near = nearest(w, h);
  for(let j=0; j<n; j++){
    const g = d[(n+j)*4];
    if(g < 5) continue;
    let U = uv[j*2], Q = uv[j*2+1];
    if(U < 0){
      // Just outside the mesh: carry on past the edge at the same slope, by
      // reflecting the pixel in the edge, instead of smearing the edge colour.
      const m = near[j];
      if(m < 0) continue;
      U = uv[m*2]; Q = uv[m*2+1];
      const rx = 2*(m%w) - j%w, ry = 2*(m/w|0) - (j/w|0);
      if(rx >= 0 && ry >= 0 && rx < w && ry < h){
        const r = (ry*w + rx)*2, a = uv[r], b = U-a, c = Q-uv[r+1];
        if(a >= 0 && b*b + c*c < 2000 && (a >= AW) === (U >= AW)){
          const lo = U >= AW ? AW : 0;
          U = Math.max(lo, Math.min(lo+AW-2, U+b)); Q = Math.max(0, Q+c);
        }
      }
    }
    const L = (g/255)**2*LIGHT, ux = U|0, uy = Math.min(AH-2, Q|0), fx = U-ux, fy = Q-uy, a = (uy*TW+ux)*4, b = a + TW*4;
    const w1 = (1-fx)*(1-fy), w2 = fx*(1-fy), w3 = (1-fx)*fy, w4 = fx*fy;
    for(let c=0; c<3; c++){
      const v = A[a+c]*w1 + A[a+4+c]*w2 + A[b+c]*w3 + A[b+4+c]*w4, l = linear[d[j*4+c]] + L*artLinear[v+.5|0];
      q[j*4+c] = encode[l >= 1 ? 4096 : Math.sqrt(l)*4096|0];
    }
  }
  oc.putImageData(im, x-x0, y-y0);
  return new Promise(ok => out.toBlob(ok, 'image/jpeg', .93));
}
const breathe = () => new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = ok; c.port2.postMessage(0); });

/* ---- the turntable ----
   o.canvas, o.stage : what to draw on, and the element that is dragged
   o.files  : which picture files, in loading order: a = 24 directions, a-c = 96, a-f = 288
   o.wrapped: the main page's bike, already wearing a wrap (bike/workshop/show/).
              It cannot change its wrap, and needs the backdrop from an ordinary
              turntable on the same page
   o.hd     : fetch one sharp picture whenever the bike stops
   o.spin   : turn by itself until it is touched
   o.ready, o.failed, o.progress(0..1) : callbacks */
function create(o){
  const shots = o.wrapped ? ready : frames;
  const cv = o.canvas, cx = cv.getContext('2d'), dir = Math.min(screen.width, innerWidth) < 700 ? 'phone/' : 'full/';
  let ang = o.start ?? 264, vel = 0, drag = null, rest = 0, hold = 0, last = 0, dirty = 1, shown = -1;
  let spin = o.spin && !matchMedia('(prefers-reduced-motion:reduce)').matches, seen = true, opened = false;
  let look = null, made = 0, cache = new Map(), stamp = 0, sharp = null, asking = -1, loaded = 0;
  listeners.add(() => { dirty = 1; });

  const have = k => shots[k] && (!look || look.b[k]);
  function near(a){
    const k = ((Math.round(a)%N)+N)%N;
    for(let d=0; d<N/2; d++){ if(have((k+d)%N)) return (k+d)%N; if(have((k-d+N)%N)) return (k-d+N)%N; }
    return -1;
  }
  function get(k){
    const key = (look ? look.id : 0) + '_' + k;
    let e = cache.get(key);
    if(!e){
      e = {t:0}; cache.set(key, e);
      picture(look ? look.b[k] : shots[k].w).then(i => { e.i = i; dirty = 1; }).catch(() => cache.delete(key));
    }
    e.t = ++stamp;
    if(cache.size > 14){
      let m = null;
      for(const c of cache) if(!m || c[1].t < m[1].t) m = c;
      m[1].i?.close?.(); cache.delete(m[0]);
    }
    return e.i;
  }
  function fit(){
    const w = cv.width, h = cv.height, S = Math.max(Math.min(w/(SW*.8), h/(SH*.9)), w/SW/2, h/SH/2);
    const lim = (v, n, f) => Math.max(n - f*1.5*S, Math.min(f*.5*S, v));
    return [S, lim((w-SW*S)/2, w, SW), lim(h*.5 - SH*S*.565, h, SH)];
  }
  function paint(c, k, s, x, y, i){
    const r = shots[k].r;
    c.drawImage(backdrop, x-SW*s/2, y-SH*s/2, SW*2*s, SH*2*s);
    c.drawImage(i, x+r[0]*s, y+r[1]*s, r[2]*s, r[3]*s);
  }
  async function sharpen(k){
    if(!o.hd || asking === k) return;
    asking = k;
    const me = look;
    try{
      load('hd/room.js').catch(() => {});
      if(!stills[k]) await load('hd/' + Math.floor(k/12) + '.js');
      if(me && !mesh) await load('mesh.js');
      const i = await picture(me ? await dress(k, me.art, stills[k], 2000, 1500) : stills[k].w);
      if(look === me && asking === k){ sharp?.i.close?.(); sharp = {k, i, r:stills[k].r, me}; dirty = 1; }
    }catch(e){ console.warn(e); }
  }
  const isSharp = k => sharp && sharp.k === k && sharp.me === look;
  function tick(t){
    requestAnimationFrame(tick);
    const dt = Math.min(60, t-last); last = t;
    if(!backdrop || !seen) return;
    if(drag) asking = -1;
    else if(Math.abs(vel) > .002){ ang += vel*dt; vel *= .994**dt; }
    else if(rest > 0 && !hold){ rest -= dt; ang += (Math.round(ang/3)*3 - ang)*Math.min(1, dt/90); }
    else if(spin && !hold){ ang += dt*N/17000; asking = -1; }
    const still = !drag && (rest > 0 || hold || !spin) && Math.abs(vel) <= .002;
    if(!still && sharp){ sharp.i.close?.(); sharp = null; dirty = 1; }
    const k = near(ang);
    if(k < 0) return;
    if(still && k%3 === 0 && !isSharp(k)) sharpen(k);
    if(!still) for(let i=1; i<4; i++){ const n = near(ang + i*(vel < 0 ? -1 : 1)); if(n >= 0) get(n); }
    const i = get(k);
    if(!i || (k === shown && !dirty)) return;
    const D = Math.min(devicePixelRatio || 1, 3), W = Math.round(o.stage.clientWidth*D), H = Math.round(o.stage.clientHeight*D);
    if(cv.width !== W || cv.height !== H){ cv.width = W; cv.height = H; }
    const [s, x, y] = fit();
    cx.imageSmoothingQuality = 'high';
    if(isSharp(k)){
      const q = SW*s/2000, r = sharp.r;
      cx.drawImage(room || backdrop, x-SW*s/2, y-SH*s/2, SW*2*s, SH*2*s);
      cx.drawImage(sharp.i, x+r[0]*q, y+r[1]*q, r[2]*q, r[3]*q);
    } else paint(cx, k, s, x, y, i);
    shown = k; dirty = 0;
    if(!opened){ opened = true; o.ready?.(); }
  }

  o.stage.addEventListener('pointerdown', e => {
    if(e.target.closest('button,a')) return;
    drag = {x:e.clientX, a:ang, t:e.timeStamp, lx:e.clientX}; vel = 0;
    o.stage.setPointerCapture(e.pointerId);
  });
  o.stage.addEventListener('pointermove', e => {
    if(!drag) return;
    const g = N/(o.stage.clientWidth*1.3), d = e.timeStamp - drag.t;
    ang = drag.a + (e.clientX - drag.x)*g;
    if(d > 0){ vel = (e.clientX - drag.lx)*g/d; drag.lx = e.clientX; drag.t = e.timeStamp; }
  });
  const drop = e => { if(drag){ if(e.timeStamp - drag.t > 80) vel = 0; rest = 7000; } drag = null; };
  o.stage.addEventListener('pointerup', drop);
  o.stage.addEventListener('pointercancel', drop);
  o.stage.addEventListener('keydown', e => {
    const d = {ArrowLeft:-12, ArrowRight:12}[e.key];
    if(d){ ang = Math.round((ang+d)/12)*12; vel = 0; rest = 7000; dirty = 1; e.preventDefault(); }
  });
  new ResizeObserver(() => { dirty = 1; }).observe(o.stage);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; dirty = 1; }).observe(o.stage);

  // art: ImageData AW*2 x AH, right side then left side. null = plain white bike.
  // The direction on screen is dressed first, then the rest, coarse to fine.
  async function wear(art){
    const me = ++made;
    if(!art){ look = null; hold = 0; dirty = 1; asking = -1; o.progress?.(1); return; }
    await load('mesh.js');
    const k0 = near(ang), n = {id:me, b:[], art};
    if(k0 < 0) return;
    n.b[k0] = await dress(k0, art, shots[k0], SW, SH);
    if(made !== me) return;
    look = n; hold = 1; dirty = 1; asking = -1;
    for(const [key, e] of cache) if(!key.startsWith(me + '_')){ e.i?.close?.(); cache.delete(key); }
    const todo = [];
    for(const s of [24,12,6,3,1]) for(let i=0; i<N; i+=s) if(!todo.includes(i)) todo.push(i);
    const want = [24,48,96,160,224,288][o.files.length - 1];
    for(let c=0; c<want; ){
      const k = todo.find(i => shots[i] && !n.b[i]);
      if(k === undefined){                       // still downloading
        if(loaded === o.files.length) break;
        await new Promise(ok => setTimeout(ok, 120));
      } else {
        const w = ((Math.round(ang)%N)+N)%N;     // under the finger first
        const pick = drag && shots[w] && !n.b[w] ? w : k;
        n.b[pick] = await dress(pick, art, shots[pick], SW, SH);
        dirty = 1; o.progress?.(++c/want);
        await breathe();
      }
      if(made !== me) return;
    }
    hold = 0; rest = 5000; o.progress?.(1);
  }
  function face(k){ ang = k; vel = 0; rest = 9000; dirty = 1; }

  async function snapshot(){
    const k = near(Math.round(ang/3)*3);
    face(k);
    await sharpen(k);
    const c = canvas(2000, 1500), g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    if(isSharp(k)){
      g.drawImage(room || backdrop, -1000, -750, 4000, 3000);
      g.drawImage(sharp.i, sharp.r[0], sharp.r[1]);
    } else paint(g, k, 2000/SW, 0, 0, await picture(look ? look.b[k] : shots[k].w));
    return new Promise(ok => c.toBlob(ok, 'image/jpeg', .94));
  }

  (async () => {
    try{
      for(const f of o.files){ await load((o.wrapped ? 'show/' : '') + dir + f + '.js'); loaded++; if(loaded === 1) requestAnimationFrame(tick); }
    }catch(e){ console.warn(e); if(!loaded) o.failed?.(e); loaded = o.files.length; }
  })();
  return {wear, face, snapshot};
}

// One finished studio kit, handed from studio.html to index.html.
const db = () => new Promise((ok, no) => {
  const r = indexedDB.open('crf-studio', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kit');
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const store = (mode, f) => db().then(d => new Promise((ok, no) => {
  const t = d.transaction('kit', mode), q = f(t.objectStore('kit'));
  t.oncomplete = () => { ok(q.result); d.close(); };
  t.onerror = t.onabort = () => no(t.error);
}));

window.Workshop = {ART_W, ART_H, AW, AH, CUT, otherHalf, inverse, create, picture,
                   saveKit: k => store('readwrite', s => s.put(k, 'kit')),
                   readKit: () => store('readonly', s => s.get('kit'))};
})();
