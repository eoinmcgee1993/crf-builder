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
// x 560-1000. The number sits near 866,578 and the name near 1508,560.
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

const draw = {
  // Works race bike: stacked stripes, broken by hard slanted cuts.
  redline(c){
    let s = all(c.base);
    s += band(105, 190, 250, c.main) + band(-34, 46, 62, c.second) + band(-78, 14, 16, c.main) + band(20, 12, 12, c.light) + band(205, 10, 12, c.dark);
    for(const x of [1985, 1330, 655]){
      s += slash(x, 120, c.base) + slash(x+18, 40, c.main) + slash(x+74, 20, c.second) + slash(x+108, 8, c.dark);
    }
    s += poly([[1540,120],[1860,120],[1760,300],[1600,330]], c.main) + poly([[1560,330],[1830,262],[1820,290],[1560,360]], c.light);
    return s;
  },
  // Broken plates, with the cracks showing through.
  fault(c){
    const r = rng(41); let s = all(c.base);
    const plate = (x, y, w, h, f) => {
      const k = .45, p = [[x+w*.5,y+h*(.1+r()*.2)],[x+w*(.1+r()*.15),y+h*.5],[x-w*.32,y+h*(.34+r()*.2)],[x-w*.56,y-h*(.02+r()*.2)],[x-w*(.2+r()*.1),y-h*.5],[x+w*.22,y-h*(.3+r()*.2)]].map(([a,b]) => [a + (b-y)*k, b]);
      s += poly(p.map(([a,b]) => [a+9, b+12]), c.dark) + poly(p, f) + poly([p[4],p[5],[(p[5][0]+x)/2,(p[5][1]+y)/2],[(p[4][0]+x)/2-20,(p[4][1]+y)/2]], c.light, .22);
      s += `<path d="M${n(p[0][0])} ${n(p[0][1])}L${n(x+12)} ${n(y-8)}L${n(x-20)} ${n(y+22)}L${n(p[3][0])} ${n(p[3][1])}M${n(x-20)} ${n(y+22)}L${n(p[1][0])} ${n(p[1][1])}" fill="none" stroke="${c.dark}" stroke-width="6" stroke-linejoin="round"/>`;
    };
    const cols = [c.main, c.second, c.main, c.base, c.main, c.second];
    for(let i=0; i<26; i++){ const [x, y] = flow((i+.4)/26); plate(x, y + [-150, 118, 10][i%3] + (r()-.5)*50, 190 + r()*120, 170 + r()*90, cols[i%6]); }
    plate(1700, 260, 210, 230, c.main);
    for(let i=0; i<70; i++){ const [x, y] = flow(r()), a = 8 + r()*26, q = y + (r()-.5)*420; s += poly([[x,q],[x-a,q-a*.7],[x-a*.5,q+a*.4]], r() < .6 ? c.light : c.second); }
    return s;
  },
  // Dots that swell and fade along the bike, torn by bars of interference.
  staticc(c){
    const r = rng(7); let s = all(c.base), d1 = '', d2 = '';
    s += band(150, 260, 330, c.main);
    const dot = (x, y, R) => `M${n(x-R)} ${n(y)}a${R.toFixed(1)} ${R.toFixed(1)} 0 1 0 ${(2*R).toFixed(1)} 0a${R.toFixed(1)} ${R.toFixed(1)} 0 1 0 ${(-2*R).toFixed(1)} 0`;
    for(let j=0; j<42; j++) for(let i=0; i<100; i++){
      const x = 130 + i*23 + (j%2)*11.5, y = 140 + j*20, [, fy] = flow((2440-x)/2320), v = (y-fy)/190;
      const up = 10.5*(1 - Math.abs(v+.05)*.85);                       // swells where the two colours meet
      if(up > 1.8 && v < .55) d1 += dot(x, y, Math.min(11.5, up));
      if(v >= .42 && v < 1.5){ const q = (v-.42)*9; if(q > 1.8) d2 += dot(x, y, Math.min(9, q)); }
    }
    s += `<path d="${d1}" fill="${c.main}"/><path d="${d2}" fill="${c.dark}"/>`;
    for(let i=0; i<34; i++){ const [x, y] = flow(r()), w = 60 + r()*260, h = [8,14,26,40][Math.floor(r()*4)], q = y - 130 + r()*300; s += `<rect x="${n(x-w/2)}" y="${n(q)}" width="${n(w)}" height="${h}" fill="${[c.second, c.light, c.dark, c.second][i%4]}"/>`; }
    s += band(-112, 16, 20, c.second);
    return s;
  },
  // A map of somewhere worth riding.
  contour(c){
    const f = (x, y) => Math.sin(x*.0061 + 1.2) + Math.sin(y*.0112 - x*.0021) + .75*Math.sin((x+y)*.0083 + 2) + .45*Math.sin(x*.0172 - y*.0104) + .3*Math.sin(y*.024 + x*.006);
    const G = 14, X0 = 150, X1 = 2330, Y0 = 130, Y1 = 1020;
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
    let s = all(c.base) + land(.05, c.main) + land(1.1, c.second);
    for(let i=0; i<15; i++){ const L = -2.45 + i*.35; s += `<path d="${iso(L)}" fill="none" stroke="${i%4 === 3 ? c.light : c.dark}" stroke-width="${i%4 === 3 ? 7 : 3.5}" stroke-linecap="round"/>`; }
    return s;
  },
  // Hot rod flames, licking back from the nose.
  cinder(c){
    const r = rng(23); let s = all(c.base);
    const tongue = (t, up, len, w, fill) => {
      const [x, y0] = flow(t), y = y0 + up, e = flow(t + len/2320), ty = e[1] + up*1.25 - 24, tx = e[0];
      return `<path d="M${n(x+w*.6)} ${n(y+w*.5)}C${n(x+w*.1)} ${n(y-w*.7)} ${n(x-len*.28)} ${n(y-w*.62)} ${n(x-len*.48)} ${n((y+ty)/2-w*.12)}S${n(tx+len*.16)} ${n(ty-w*.2)} ${n(tx)} ${n(ty)}C${n(tx+len*.2)} ${n(ty+w*.2)} ${n(x-len*.42)} ${n((y+ty)/2+w*.5)} ${n(x-len*.25)} ${n(y+w*.38)}S${n(x+w*.1)} ${n(y+w*.9)} ${n(x+w*.6)} ${n(y+w*.5)}Z" fill="${fill}"/>`;
    };
    const set = [];
    for(let i=0; i<30; i++) set.push([i/31 - .02, [-165,-60,45,150,-112,98][i%6] + (r()-.5)*26, 330 + r()*230, 92 + r()*38]);
    for(const [t,u,l,w] of set) s += tongue(t, u, l+46, w+40, c.dark);
    for(const [t,u,l,w] of set) s += tongue(t, u, l, w+8, c.main);
    for(const [t,u,l,w] of set) s += tongue(t+.006, u+4, l*.74, w*.6, c.second);
    for(const [t,u,l,w] of set) s += tongue(t+.011, u+6, l*.48, w*.27, c.light);
    s += `<path d="M1560 440C1600 330 1590 250 1660 120C1660 220 1720 230 1716 140C1790 240 1760 330 1810 440Z" fill="${c.main}"/><path d="M1620 440C1650 350 1640 300 1682 220C1690 290 1740 330 1750 440Z" fill="${c.second}"/>`;
    return s;
  },
  // Tyre tracks: chevrons that stretch as they run back.
  switchback(c){
    let s = all(c.base) + band(0, 330, 420, c.dark);
    for(let i=0; i<40; i++){
      const t = i/40, [x, y] = flow(t), h = 176 + t*40, w = 27 + 12*Math.sin(t*9), lean = 92, f = [c.main, c.main, c.second, c.main, c.light][i%5];
      s += poly([[x,y],[x-lean,y-h],[x-lean-w,y-h],[x-w,y],[x-lean-w,y+h],[x-lean,y+h]], f);
    }
    s += band(0, 13, 13, c.base) + band(-182, 20, 24, c.main) + band(192, 20, 24, c.main);
    return s;
  },
  // Warning tape, scraped and repainted.
  hazard(c){
    const r = rng(90); let s = all(c.base);
    s += band(128, 250, 300, c.main);
    const tape = []; for(let x=-200; x<2900; x+=124) tape.push(slash(x, 62, c.dark, -.8));
    const edge = (off, w) => { const a = [], b = []; for(let i=0; i<=44; i++){ const [x, y] = flow(i/44); a.push(n(x) + ' ' + n(y+off-w)); b.unshift(n(x) + ' ' + n(y+off+w)); } return `M${[...a, ...b].join('L')}Z`; };
    s += `<defs><clipPath id="hz"><path d="${edge(128,112)}"/></clipPath></defs><g clip-path="url(#hz)">${tape.join('')}</g>`;
    s += band(-14, 20, 24, c.second) + band(-52, 9, 10, c.light) + band(270, 16, 16, c.second);
    for(let i=0; i<120; i++){ const [x, y] = flow(r()), l = 24 + r()*150, q = y - 60 + r()*310, h = 2 + r()*7; s += poly([[x,q],[x-l*.4,q-h],[x-l,q-l*.1],[x-l*.5,q+h*.6]], r() < .7 ? c.base : c.light, .9); }
    s += poly([[1560,110],[1850,110],[1800,250],[1590,290]], c.main) + poly([[1560,300],[1830,232],[1826,262],[1560,334]], c.second);
    return s;
  },
  // Overlapping scales, changing colour from nose to tail.
  scales(c){
    const rgb = h => [1,3,5].map(i => parseInt(h.slice(i, i+2), 16)), mix = (a, b, t) => '#' + rgb(a).map((v, i) => n(v + (rgb(b)[i]-v)*t).toString(16).padStart(2, '0')).join('');
    // Columns go on from the tail forward, each covering the last, so what is
    // left of every scale is the rounded tip that points back.
    let s = all(c.base); const W = 50, H = 78;
    for(let i=0; i<46; i++) for(let j=0; j<13; j++){
      const x = 110 + i*W, y = 90 + j*H + (i%2)*H/2, t = 1 - (x-110)/2250, [, fy] = flow(t), v = Math.abs(y-fy-10)/250;
      const k = Math.max(0, Math.min(1, t*1.2 - .08 + Math.sin(j*2.3 + i*.9)*.16)), f = v > .98 + Math.sin(i*2.1)*.2 ? c.base : mix(c.main, c.second, k);
      s += `<ellipse cx="${x}" cy="${y}" rx="76" ry="41" fill="${f}" stroke="${c.dark}" stroke-width="5"/>`;
      if(f !== c.base) s += `<path d="M${x-44} ${y-24}C${x-62} ${y-14} ${x-66} ${y+2} ${x-60} ${y+14}" fill="none" stroke="${c.light}" stroke-width="${(i+j)%3 ? 2.5 : 5}" stroke-linecap="round"/>`;
    }
    return s;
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
return {list, svg:(id, c) => fn(id)(c)};
})();
