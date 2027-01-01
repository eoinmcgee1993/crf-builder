// The ready made designs. Each one is drawn as plain vector shapes in the
// artwork space of bike/workshop.js (2576 x 1441, right side of the bike, front
// wheel to the right) from five colours, so a customer can change any of them
// and the cut file stays sharp at any size.
//
//   base  the plastic itself      main, second  the two big colours
//   light fine lines and edges    dark          shadows and the number outline
//
// Shapes run from the front, low, to the back, high. Panels are at: mask
// 1604-1786 x 154-432, fender 1705-2242 x 405-595, shroud 1060-1655 x 331-716,
// side panel 531-1109 x 419-727, tail 203-640 x 335-546, fork guards 1700-1800
// x 560-1000. The number sits near 886,570 and the name near 1288,410.
window.Designs = (function(){
'use strict';
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s>>>15, 1 | s); t = t + Math.imul(t ^ t>>>7, 61 | t) ^ t; return ((t ^ t>>>14)>>>0)/4294967296; };
const n = v => Math.round(v);
const poly = (p, fill, o) => `<path d="M${p.map(q => n(q[0]) + ' ' + n(q[1])).join('L')}Z" fill="${fill}"${o ? ` opacity="${o}"` : ''}/>`;
const all = f => `<rect width="2576" height="1441" fill="${f}"/>`;

// The line the whole bike follows, nose to tail.
const FLOW = [[2440,640],[2240,545],[1960,470],[1700,520],[1480,570],[1200,560],[960,590],[700,540],[420,430],[120,350]];
function flow(t){
  const x = Math.max(0, Math.min(1, t))*(FLOW.length-1), i = Math.min(FLOW.length-2, Math.floor(x)), f = x-i, p = j => FLOW[Math.max(0, Math.min(FLOW.length-1, j))];
  return [0,1].map(a => { const [q,b,c,d] = [p(i-1)[a],p(i)[a],p(i+1)[a],p(i+2)[a]]; return .5*(2*b + (c-q)*f + (2*q-5*b+4*c-d)*f*f + (3*b-q-3*c+d)*f*f*f); });
}
// A stripe along that line. w0 and w1 are its width at the nose and the tail.
function band(off, w0, w1, fill, t0 = 0, t1 = 1, o){
  const a = [], b = [], N = 44;
  for(let i=0; i<=N; i++){ const u = i/N, [x, y] = flow(t0 + (t1-t0)*u), w = (w0 + (w1-w0)*u)/2; a.push([x, y+off-w]); b.unshift([x, y+off+w]); }
  return poly([...a, ...b], fill, o);
}
// A slanted cut across every panel, leaning back like the shroud does.
const slash = (x, w, fill, lean = .62, y0 = 100, y1 = 1020, o) => poly([[x+(y1-540)*lean,y1],[x+(y0-540)*lean,y0],[x+w+(y0-540)*lean,y0],[x+w+(y1-540)*lean,y1]], fill, o);

/* ---- the layers a printed kit is built from ---- */
const rgbOf = h => [1,3,5].map(i => parseInt(h.slice(i, i+2), 16));
const mix = (a, b, t) => '#' + rgbOf(a).map((v, i) => Math.max(0, Math.min(255, n(v + (rgbOf(b)[i]-v)*t))).toString(16).padStart(2, '0')).join('');
const P = a => a.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
const slope = t => { const [a, b] = flow(Math.max(0, t-.02)), [c, d] = flow(Math.min(1, t+.02)); return Math.atan2(d-b, c-a); };
const many = (list, fill, o) => list.length ? `<path d="${list.map(p => 'M' + P(p) + 'Z').join('')}" fill="${fill}"${o ? ` opacity="${o}"` : ''}/>` : '';
// A torn blade: sharp at the back, ragged along both edges. It points the way
// the bike's own line runs, turned by `lean`.
function blade(r, t, off, len, w, lean = 0, rag = .5){
  const [x, y] = flow(t), a = slope(t) + lean, cx = Math.cos(a), sy = Math.sin(a), up = [], dn = [], N = 7;
  for(let i=0; i<=N; i++){
    const u = i/N, h = w*Math.sin(Math.min(1, u*3.2+.08)*Math.PI/2)*(1-u)**.8, px = x + cx*len*(u-.3), py = y + off + sy*len*(u-.3);
    const k = h*(1 + (r()-.5)*rag*2), m = h*(1 + (r()-.5)*rag*2), j = (r()-.5)*len*.07;
    up.push([px - sy*k + cx*j, py + cx*k + sy*j]); dn.unshift([px + sy*m, py - cx*m]);
  }
  return [...up, ...dn];
}
// Hair thin scratches, and the chips that come with them.
function scratches(r, count, fill, o, spread = 430, lean = 0){
  const a = [];
  for(let i=0; i<count; i++){ const t = r(); a.push(blade(r, t, (r()-.5)*spread, 60 + r()*r()*420, .8 + r()*2.6, lean + (r()-.5)*.16, .7)); }
  return many(a, fill, o);
}
function chips(r, count, fill, o, size = 9, spread = 460){
  const a = [];
  for(let i=0; i<count; i++){
    const [x, y0] = flow(r()), y = y0 + (r()+r()-1)*spread*.62, s = 1.4 + r()*r()*size, q = r()*6.3, p = [];
    for(let k=0, m=3+Math.floor(r()*3); k<m; k++){ const g = q + k/m*6.283, d = s*(.5 + r()); p.push([x + Math.cos(g)*d*1.5, y + Math.sin(g)*d]); }
    a.push(p);
  }
  return many(a, fill, o);
}
// Fine ruled lines filling a stretch of the bike: the carbon and mesh you see
// between the big shapes on a race kit.
function ruled(x0, x1, y0, y1, gap, w, fill, o, lean = .9){
  let d = '';
  for(let x=x0; x<x1; x+=gap) d += `M${n(x)} ${y1}l${n((y1-y0)*lean)} ${y0-y1}`;
  return `<path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" opacity="${o}"/>`;
}
const weave = c => ruled(-1100, 2600, 60, 1300, 15, 4.5, mix(c.base, c.light, .16), .8) + ruled(-1100, 2600, 60, 1300, 15, 1.5, c.dark, .8);
// The same blade three times, each smaller: shadow, colour, lit edge.
function stacked(r, t, off, len, w, lean, c, f, hi){
  const s = Math.floor(r()*1e6), one = (k, dx, dy) => blade(rng(s), t, off+dy, len*k, w*k, lean).map(([x, y]) => [x+dx, y]);
  return many([one(1.1, 14, 9)], c.dark) + many([one(1, 0, 0)], f) + many([one(.66, 10, -w*.10)], hi || mix(f, c.light, .28), .8) + many([one(.34, 22, -w*.14)], mix(f, c.light, .6), .75);
}

const draw = {
  // Works race bike: swept stripes that tear apart towards the tail.
  redline(c){
    const r = rng(12); let s = all(c.base) + weave({...c, light:mix(c.base, c.dark, .5), dark:mix(c.base, c.dark, .12)});
    s += band(96, 210, 270, c.dark) + band(104, 190, 250, c.main) + band(150, 60, 90, mix(c.main, c.dark, .35)) + band(-36, 46, 66, c.second) + band(-76, 9, 11, c.main) + band(20, 9, 10, c.light) + band(212, 7, 9, c.light);
    for(const x of [1985, 1330, 655]){
      s += slash(x-6, 150, c.dark) + slash(x, 130, c.base) + slash(x+16, 46, c.main) + slash(x+74, 16, c.second) + slash(x+104, 6, c.light);
    }
    for(let i=0; i<26; i++) s += stacked(r, .06 + i/28, [70,150,-20,190,-110][i%5] + (r()-.5)*40, 170 + r()*300, 9 + r()*20, -.18 + r()*.12, c, [c.second, c.main, c.dark, c.light][i%4]);
    s += poly([[1540,120],[1860,120],[1760,300],[1600,330]], c.main) + poly([[1640,120],[1720,120],[1690,318],[1660,324]], c.second) + poly([[1560,330],[1830,262],[1820,290],[1560,360]], c.light);
    return s + scratches(r, 170, c.base, .85) + scratches(r, 120, c.dark, .55) + chips(r, 420, c.light, .8, 7) + chips(r, 300, c.main, .9, 7);
  },
  // Broken plates, with the cracks showing through.
  fault(c){
    const r = rng(41); let s = all(c.base) + weave(c);
    const plate = (x, y, w, h, f) => {
      const k = .45, p = [[x+w*.5,y+h*(.1+r()*.2)],[x+w*(.1+r()*.15),y+h*.5],[x-w*.32,y+h*(.34+r()*.2)],[x-w*.56,y-h*(.02+r()*.2)],[x-w*(.2+r()*.1),y-h*.5],[x+w*.22,y-h*(.3+r()*.2)]].map(([a,b]) => [a + (b-y)*k, b]);
      s += poly(p.map(([a,b]) => [a+12, b+14]), c.dark);
      // every plate is itself split into facets that catch the light differently
      const m = [x + (r()-.5)*w*.22, y + (r()-.5)*h*.2], lit = [.30, .12, -.18, -.34, -.10, .42];
      p.forEach((a, i) => { const b = p[(i+1)%6], v = lit[i] + (r()-.5)*.1, g = v > 0 ? mix(f, c.light, v) : mix(f, c.dark, -v); s += poly([a, b, m], g) + poly([[a[0]*.55+m[0]*.45, a[1]*.55+m[1]*.45],[b[0]*.72+m[0]*.28, b[1]*.72+m[1]*.28], m], f, .55); });
      s += `<path d="M${p.map(q => n(q[0])+' '+n(q[1])).join('L')}Z" fill="none" stroke="${mix(f, c.light, .55)}" stroke-width="2.5" opacity=".8"/>`;
      let d = ''; for(const a of [p[0], p[2], p[4]]){ let [u, v] = m; d += `M${n(u)} ${n(v)}`; for(let i=1; i<5; i++) d += `L${n(m[0] + (a[0]-m[0])*i/4 + (r()-.5)*16)} ${n(m[1] + (a[1]-m[1])*i/4 + (r()-.5)*16)}`; }
      s += `<path d="${d}" fill="none" stroke="${c.dark}" stroke-width="5" stroke-linejoin="bevel"/>`;
    };
    const cols = [c.main, c.second, c.main, mix(c.base, c.light, .1), c.main, c.second, mix(c.main, c.dark, .45)];
    for(let i=0; i<46; i++){ const [x, y] = flow((i+.4)/46); plate(x, y + [-150, 118, 10, -70, 190][i%5] + (r()-.5)*50, 92 + r()*120, 88 + r()*86, cols[i%7]); }
    for(let i=0; i<5; i++) plate(1650 + (i%2)*95, 170 + i*50, 110, 100, [c.main, c.second, c.main, c.main, c.second][i]);
    for(let i=0; i<16; i++) s += stacked(r, i/16, (r()-.5)*380, 130 + r()*220, 5 + r()*9, .3 + r()*.5, c, r() < .5 ? c.light : c.second);
    return s + chips(r, 520, c.light, .9, 9) + chips(r, 420, c.second, .9, 9) + scratches(r, 140, c.dark, .8, 430, .5) + scratches(r, 90, c.light, .6, 430, .5);
  },
  // Dots that swell and fade along the bike, torn by bars of interference.
  staticc(c){
    const r = rng(7); let s = all(c.base), d1 = '', d2 = '';
    s += band(150, 260, 330, c.main) + band(190, 120, 160, mix(c.main, c.dark, .3));
    const dot = (x, y, R) => `M${n(x-R)} ${n(y)}a${R.toFixed(1)} ${R.toFixed(1)} 0 1 0 ${(2*R).toFixed(1)} 0a${R.toFixed(1)} ${R.toFixed(1)} 0 1 0 ${(-2*R).toFixed(1)} 0`;
    for(let j=0; j<56; j++) for(let i=0; i<134; i++){
      const x = 130 + i*17.2 + (j%2)*8.6, y = 140 + j*15, [, fy] = flow((2440-x)/2320), v = (y-fy)/190;
      const up = 7.9*(1 - Math.abs(v+.05)*.85);
      if(up > 1.5 && v < .55) d1 += dot(x, y, Math.min(8.6, up));
      if(v >= .42 && v < 1.5){ const q = (v-.42)*7; if(q > 1.5) d2 += dot(x, y, Math.min(6.8, q)); }
    }
    s += `<path d="${d1}" fill="${c.main}"/><path d="${d2}" fill="${c.dark}"/>`;
    for(let i=0; i<30; i++){
      const [x, y] = flow(r()), w = 70 + r()*300, h = [8,14,26,44][Math.floor(r()*4)], q = y - 140 + r()*320, f = [c.second, c.light, c.dark, c.second, c.main][i%5];
      s += poly([[x-w/2+12,q+9],[x+w/2+12,q+9],[x+w/2-h*.8+12,q+h+9],[x-w/2-h*.8+12,q+h+9]], c.dark, .8) + poly([[x-w/2,q],[x+w/2,q],[x+w/2-h*.8,q+h],[x-w/2-h*.8,q+h]], f);
      for(let k=0; k<3; k++){ const u = x - w/2 + r()*w; s += poly([[u,q],[u+4+r()*14,q],[u+4-h*.8+r()*14,q+h],[u-h*.8,q+h]], r() < .5 ? c.base : c.light); }
    }
    for(let i=0; i<12; i++) s += stacked(r, i/12, -40 + (r()-.5)*300, 200 + r()*260, 6 + r()*13, (r()-.5)*.1, c, i%2 ? c.second : c.light);
    return s + chips(r, 300, c.second, .95, 8) + chips(r, 260, c.light, .95, 8) + scratches(r, 150, c.base, .7) + scratches(r, 110, c.dark, .7);
  },
  // A map of somewhere worth riding.
  contour(c){
    const f = (x, y) => Math.sin(x*.0061 + 1.2) + Math.sin(y*.0112 - x*.0021) + .75*Math.sin((x+y)*.0083 + 2) + .45*Math.sin(x*.0172 - y*.0104) + .3*Math.sin(y*.024 + x*.006);
    const G = 14, X0 = 150, X1 = 2330, Y0 = 130, Y1 = 1020, r = rng(58);
    const iso = L => {                                                  // marching squares
      let d = '';
      for(let y=Y0; y<Y1; y+=G) for(let x=X0; x<X1; x+=G){
        const a = f(x,y)-L, b = f(x+G,y)-L, e = f(x+G,y+G)-L, g = f(x,y+G)-L, p = [];
        if(a*b < 0) p.push([x+G*a/(a-b), y]); if(b*e < 0) p.push([x+G, y+G*b/(b-e)]);
        if(g*e < 0) p.push([x+G*g/(g-e), y+G]); if(a*g < 0) p.push([x, y+G*a/(a-g)]);
        for(let i=0; i+1<p.length; i+=2) d += `M${p[i].map(v => v.toFixed(1)).join(' ')}L${p[i+1].map(v => v.toFixed(1)).join(' ')}`;
      }
      return d;
    };
    const land = (L, fill) => {                                         // everything above a height
      let d = '';
      for(let y=Y0; y<Y1; y+=G){
        let run = null;
        for(let x=X0; x<=X1; x+=G){
          const q = [[x,y],[x+G,y],[x+G,y+G+.6],[x,y+G+.6]], v = q.map(([a,b]) => f(a, Math.min(b, y+G)) - L), full = x < X1 && v.every(a => a > 0);
          if(full){ run ??= x; continue; }
          if(run !== null){ d += `M${run} ${y}H${x+.6}V${y+G+.6}H${run}Z`; run = null; }
          if(x >= X1 || v.every(a => a <= 0)) continue;
          const o = [];
          for(let k=0; k<4; k++){ const m = (k+1)%4; if(v[k] > 0) o.push(q[k]); if(v[k]*v[m] < 0){ const t = v[k]/(v[k]-v[m]); o.push([q[k][0]+(q[m][0]-q[k][0])*t, q[k][1]+(q[m][1]-q[k][1])*t]); } }
          d += 'M' + o.map(a => a.map(b => b.toFixed(1)).join(' ')).join('L') + 'Z';
        }
      }
      return `<path d="${d}" fill="${fill}"/>`;
    };
    let s = all(c.base) + land(-.9, mix(c.base, c.main, .38)) + land(-.2, mix(c.base, c.main, .75)) + land(.35, c.main) + land(.95, mix(c.main, c.second, .55)) + land(1.5, c.second) + land(2, mix(c.second, c.dark, .35));
    for(let i=0; i<24; i++){ const L = -2.45 + i*.22, big = i%5 === 4; s += `<path d="${iso(L)}" fill="none" stroke="${big ? c.light : c.dark}" stroke-width="${big ? 4.5 : 1.8}" stroke-linecap="round" opacity="${big ? .95 : .75}"/>`; }
    return s + scratches(r, 120, c.light, .5) + chips(r, 260, c.dark, .6, 6) + chips(r, 220, c.light, .8, 6);
  },
  // Hot rod flames, licking back from the nose.
  cinder(c){
    const r = rng(23); let s = all(c.base) + weave(c);
    const tongue = (t, up, len, w, fill) => {
      const [x, y0] = flow(t), y = y0 + up, e = flow(t + len/2320), ty = e[1] + up*1.25 - 24, tx = e[0];
      return `<path d="M${n(x+w*.6)} ${n(y+w*.5)}C${n(x+w*.1)} ${n(y-w*.7)} ${n(x-len*.28)} ${n(y-w*.62)} ${n(x-len*.48)} ${n((y+ty)/2-w*.12)}S${n(tx+len*.16)} ${n(ty-w*.2)} ${n(tx)} ${n(ty)}C${n(tx+len*.2)} ${n(ty+w*.2)} ${n(x-len*.42)} ${n((y+ty)/2+w*.5)} ${n(x-len*.25)} ${n(y+w*.38)}S${n(x+w*.1)} ${n(y+w*.9)} ${n(x+w*.6)} ${n(y+w*.5)}Z" fill="${fill}"/>`;
    };
    const set = [];
    for(let i=0; i<44; i++) set.push([i/45 - .02, [-165,-60,45,150,-112,98,200][i%7] + (r()-.5)*26, 260 + r()*260, 60 + r()*46]);
    for(const [t,u,l,w] of set) s += tongue(t-.004, u+10, l+60, w+34, c.dark);
    for(const [t,u,l,w] of set) s += tongue(t, u, l, w+8, mix(c.main, c.dark, .28)) + tongue(t+.003, u-1, l*.93, w-4, c.main);
    for(const [t,u,l,w] of set) s += tongue(t+.006, u+2, l*.76, w*.62, mix(c.main, c.second, .55)) + tongue(t+.009, u+3, l*.64, w*.44, c.second);
    for(const [t,u,l,w] of set) s += tongue(t+.013, u+5, l*.46, w*.22, c.light);
    s += `<path d="M1560 440C1600 330 1590 250 1660 120C1660 220 1720 230 1716 140C1790 240 1760 330 1810 440Z" fill="${c.main}"/><path d="M1620 440C1650 350 1640 300 1682 220C1690 290 1740 330 1750 440Z" fill="${c.second}"/><path d="M1660 440C1674 380 1670 350 1690 310C1694 350 1716 370 1718 440Z" fill="${c.light}"/>`;
    return s + chips(r, 620, c.second, .95, 7) + chips(r, 300, c.light, .95, 5) + scratches(r, 130, c.dark, .6);
  },
  // Tyre tracks: chevrons that stretch as they run back.
  switchback(c){
    const r = rng(66); let s = all(c.base) + band(0, 350, 440, c.dark) + weave({...c, base:mix(c.base, c.dark, .5)});
    for(let i=0; i<62; i++){
      const t = i/62, [x, y] = flow(t), h = 176 + t*40, w = 17 + 9*Math.sin(t*9), lean = 92, f = [c.main, c.main, c.second, c.main, c.light][i%5], m = mix(f, c.dark, .3);
      s += poly([[x,y],[x-lean,y-h],[x-lean-w,y-h],[x-w,y]], f) + poly([[x,y],[x-w,y],[x-lean-w,y+h],[x-lean,y+h]], m);
      if(i%2) s += poly([[x+6,y-20],[x-lean*.6,y-h*.66],[x-lean*.6-4,y-h*.66],[x+2,y-20]], c.light, .7);
    }
    s += band(0, 16, 16, c.base) + band(0, 5, 5, c.main) + band(-182, 18, 22, c.main) + band(192, 18, 22, c.main) + band(-204, 5, 6, c.light) + band(215, 5, 6, c.light);
    for(let i=0; i<18; i++) s += stacked(r, i/18, [-190,200,-120,140][i%4] + (r()-.5)*40, 190 + r()*280, 7 + r()*15, (r()-.5)*.14, c, [c.second, c.base, c.main][i%3]);
    return s + scratches(r, 180, c.dark, .8) + scratches(r, 120, c.base, .8) + chips(r, 560, c.dark, .9, 9) + chips(r, 240, c.light, .8, 6);
  },
  // Warning tape, scraped and repainted.
  hazard(c){
    const r = rng(90); let s = all(c.base) + weave(c);
    s += band(134, 262, 314, c.dark) + band(128, 250, 300, c.main);
    const tape = []; for(let x=-200; x<2900; x+=96) tape.push(slash(x, 48, c.dark, -.8), slash(x+52, 5, mix(c.main, c.light, .5), -.8));
    const edge = (off, w) => { const a = [], b = []; for(let i=0; i<=44; i++){ const [x, y] = flow(i/44); a.push(n(x) + ' ' + n(y+off-w)); b.unshift(n(x) + ' ' + n(y+off+w)); } return `M${[...a, ...b].join('L')}Z`; };
    s += `<defs><clipPath id="hz"><path d="${edge(128,112)}"/></clipPath></defs><g clip-path="url(#hz)">${tape.join('')}</g>`;
    s += band(-14, 20, 24, c.second) + band(-44, 6, 7, c.light) + band(-62, 6, 7, c.main) + band(270, 14, 14, c.second);
    for(let i=0; i<28; i++) s += stacked(r, i/28, [-150,-90,60,200,-30][i%5] + (r()-.5)*50, 150 + r()*330, 8 + r()*20, (r()-.5)*.2, c, [c.main, c.base, c.second, c.dark][i%4]);
    s += poly([[1560,110],[1850,110],[1800,250],[1590,290]], c.main) + poly([[1600,110],[1660,110],[1640,282],[1612,287]], c.dark) + poly([[1560,300],[1830,232],[1826,262],[1560,334]], c.second);
    return s + scratches(r, 260, c.base, .9) + scratches(r, 130, c.light, .6) + chips(r, 620, c.base, .95, 11) + chips(r, 300, c.light, .8, 6);
  },
  // Overlapping scales, changing colour from nose to tail.
  scales(c){
    // Columns go on from the tail forward, each covering the last, so what is
    // left of every scale is the rounded tip that points back.
    const r = rng(31); let s = all(c.base); const W = 34, H = 54;
    for(let i=0; i<68; i++) for(let j=0; j<19; j++){
      const x = 110 + i*W, y = 90 + j*H + (i%2)*H/2, t = 1 - (x-110)/2250, [, fy] = flow(t), v = Math.abs(y-fy-10)/260;
      if(v > 1.5) continue;
      const k = Math.max(0, Math.min(1, t*1.2 - .08 + Math.sin(j*1.9 + i*.7)*.18)), g = v > .98 + Math.sin(i*1.7)*.22, f = g ? mix(c.base, c.dark, .25) : mix(c.main, c.second, k), e = (r()-.5)*.24;
      s += `<ellipse cx="${x}" cy="${y}" rx="53" ry="29" fill="${e > 0 ? mix(f, c.light, e) : mix(f, c.dark, -e)}" stroke="${c.dark}" stroke-width="4"/>`;
      if(!g) s += `<path d="M${x-26} ${y-18}C${x-42} ${y-11} ${x-46} ${y} ${x-43} ${y+9}" fill="none" stroke="${mix(f, c.light, .7)}" stroke-width="${(i+j)%3 ? 1.8 : 4}" stroke-linecap="round"/>`;
    }
    for(let i=0; i<14; i++) s += stacked(r, i/14, [-170,170,-60][i%3] + (r()-.5)*60, 220 + r()*280, 7 + r()*14, (r()-.5)*.12, c, [c.dark, c.main, c.light][i%3]);
    return s + chips(r, 240, c.light, .8, 6) + scratches(r, 110, c.dark, .6);
  },
};

// Colourways: base, main, second, light, dark.
const way = (name, ...v) => ({name, c:{base:v[0], main:v[1], second:v[2], light:v[3], dark:v[4]}});
const list = [
  {id:'redline', name:'Redline', about:'Stacked race stripes, broken by hard slanted cuts.', ways:[
    way('Works red', '#f3f2ee','#d3141f','#16213f','#ffffff','#101218'), way('Blackout', '#15161a','#2c2e35','#e2231a','#f3f2ee','#050507'),
    way('Coast', '#9fd0e6','#f26a1b','#123a63','#ffffff','#0b1f38'), way('Lime', '#121316','#a6e22e','#f3f2ee','#e9ffd0','#050507')]},
  {id:'fault', name:'Fault', about:'Broken plates with the cracks showing through.', ways:[
    way('Ultraviolet', '#17121f','#7c35d8','#c8f04a','#f1eaff','#08060c'), way('Ember', '#17120f','#e5531a','#ffb52e','#fff0d8','#0a0605'),
    way('Glacier', '#e9eef1','#2f9fd0','#12324a','#ffffff','#0a1a27'), way('Slate', '#24272c','#5c646e','#e2231a','#e7eaee','#0c0d10')]},
  {id:'static', name:'Static', about:'Halftone dots torn up by bars of interference.', ways:[
    way('Signal', '#f4f1ea','#ff3d2e','#1746d1','#ffffff','#12131a'), way('Night TV', '#101318','#18c2c0','#ff2f83','#effffe','#05070a'),
    way('Mustard', '#1c1a17','#e8ab14','#f4f1ea','#fff6dc','#0b0a08'), way('Mono', '#ececec','#1b1c20','#8d9199','#ffffff','#000000')]},
  {id:'contour', name:'Contour', about:'A map of somewhere worth riding.', ways:[
    way('Forest', '#e3dcc6','#5b7a3c','#2f4a2c','#fbf6e4','#1c2a1b'), way('Desert', '#efd9ae','#d98636','#a33d1e','#fff5df','#43200f'),
    way('Night map', '#12171d','#1d4d63','#2c8aa6','#d7f6ff','#060a0e'), way('Snow line', '#f4f6f7','#b9c8d1','#e2231a','#ffffff','#2b3a45')]},
  {id:'cinder', name:'Cinder', about:'Hot rod flames, licking back from the nose.', ways:[
    way('Classic', '#131316','#d8201a','#ff9d1c','#ffeaa0','#050505'), way('Cold burn', '#0f1219','#1f55d6','#3fc8f4','#ecfbff','#04060c'),
    way('Toxic', '#141611','#3f9a22','#c3f02f','#faffdc','#060805'), way('Bone', '#1a1a1c','#8f8a80','#dcd6c8','#ffffff','#070708')]},
  {id:'switchback', name:'Switchback', about:'Tyre tracks that stretch as they run back.', ways:[
    way('Dirt', '#1b1815','#e0631b','#f0e6d2','#ffffff','#0c0a08'), way('Pine', '#eef0ea','#1f6a45','#f2b90c','#ffffff','#10251a'),
    way('Pink slip', '#15131a','#f0408c','#7b3fe4','#ffe9f3','#08070b'), way('Service', '#dfe3e6','#c8191f','#2a2d33','#ffffff','#15171b')]},
  {id:'hazard', name:'Hazard', about:'Warning tape, scraped and repainted.', ways:[
    way('Warning', '#1a1b1e','#f5bd0a','#f3f2ee','#ffffff','#101114'), way('Roadworks', '#f2f1ec','#ff6a13','#1d2024','#ffffff','#1d2024'),
    way('Quarantine', '#15181a','#9be11d','#e9ece8','#ffffff','#0b0d0c'), way('Rescue', '#eef0f1','#d3141f','#1b3a8f','#ffffff','#15171c')]},
  {id:'scales', name:'Scales', about:'Overlapping scales that change colour from nose to tail.', ways:[
    way('Koi', '#f3efe6','#e4481c','#f6a821','#fff8ea','#2a1510'), way('Deep', '#0d1620','#0f8a8a','#3b3bc4','#c8fff6','#040a10'),
    way('Viper', '#131611','#6fae1c','#14532d','#efffcf','#060805'), way('Rose gold', '#1c1618','#c0576b','#eab28c','#fff0ea','#0b0709')]},
];
const fn = id => draw[id === 'static' ? 'staticc' : id];
// The fork guards hang below everything else, out of reach of the line the
// designs follow, and the photos do not show them. They get their own flash.
function guards(c){
  const r = rng(77), X0 = 1560, X1 = 1940, cut = (y, h, f) => poly([[X0,y+90],[X1,y-90],[X1,y-90+h],[X0,y+90+h]], f);
  let s = cut(800, 320, c.dark) + cut(812, 190, c.main) + cut(1016, 34, c.second) + cut(1062, 10, c.light) + cut(786, 8, c.light);
  const bits = []; for(let i=0; i<26; i++){ const x = X0 + r()*(X1-X0), y = 760 + r()*330, l = 30 + r()*120, w = 2 + r()*9; bits.push([[x,y],[x+l*.9,y-l*.44-w],[x+l,y-l*.47],[x+l*.4,y-l*.18+w]]); }
  return s + many(bits.slice(0, 11), c.base) + many(bits.slice(11, 18), c.light) + many(bits.slice(18), c.dark);
}
return {list, svg:(id, c) => fn(id)(c) + guards(c)};
})();
