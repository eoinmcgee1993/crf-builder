// Draws artwork on the photographs of the real bike. Shared by studio.html and
// the "On the bike" preview in index.html, so both always show the same thing.
//
// Side space: one flat side of the bike, in the pixels of the right hand photo
// (2400 x 1500). Artwork is laid out there once. GEO.A carries it to the left
// hand photo and GEO.pieces carries it to the cut sheet.
//   pieces[i].m : cut sheet -> side space for path i, as an SVG matrix
//   pieces[i].v : R / L side of the bike as you sit on it, S = symmetrical part
(function(){
'use strict';
const GEO={"order":["shroud","tank","inner","side","airbox","tail","swing","fender","fork","head"],"polyR":{"shroud":[[1178.0,368.7],[1211.6,377.9],[1240.9,399.3],[1289.7,423.1],[1338.6,473.7],[1417.9,573.3],[1424.1,582.4],[1414.9,592.8],[1363.0,645.9],[1302.0,724.1],[1256.2,786.9],[1168.9,801.6],[1179.9,772.9],[1216.5,690.5],[1234.8,630.6],[1244.0,606.8],[1302.0,594.0],[1312.9,583.0],[1303.2,566.5],[1265.3,508.5],[1216.5,434.1]],"tank":[[1131.0,379.1],[1143.2,370.6],[1171.3,371.8],[1204.9,428.0],[1198.2,446.3],[1155.4,476.8],[1134.1,500.0],[1118.8,509.2],[1027.2,530.5],[946.6,548.2],[943.6,544.6],[1021.1,473.7]],"inner":[[914.3,556.2],[996.7,539.7],[1118.8,514.7],[1141.4,494.5],[1179.9,510.4],[1240.9,547.0],[1302.0,573.3],[1305.0,585.5],[1236.0,608.7],[1224.4,635.5],[1179.9,766.8],[1182.3,690.5],[1184.7,660.0],[1173.7,642.9],[1118.8,620.3],[1051.6,602.0],[1002.8,606.2]],"side":[[551.0,463.4],[581.6,481.7],[691.5,536.6],[752.5,564.7],[813.6,562.9],[912.5,556.2],[1001.6,606.2],[874.6,629.4],[822.7,643.5],[808.7,660.0],[810.5,690.5],[817.8,766.8],[807.4,773.5],[752.5,742.4],[715.9,711.8],[642.6,617.2],[551.0,510.4],[532.7,479.9]],"airbox":[[436.9,450.5],[477.8,473.7],[551.0,520.8],[606.0,583.6],[682.9,684.4],[679.2,694.7],[606.0,697.2],[538.8,691.7],[508.3,675.2],[465.6,647.7],[441.1,605.0],[413.7,537.9],[412.5,501.2],[419.8,473.7]],"tail":[[302.0,360.8],[312.9,358.4],[380.1,373.0],[447.3,386.4],[499.1,395.6],[491.2,406.6],[494.9,424.9],[515.6,443.2],[519.3,459.7],[532.7,465.8],[549.8,464.6],[532.7,482.9],[502.2,463.4],[447.3,429.2],[386.2,397.4],[305.6,374.2]],"fork":[[1606.0,779.9],[1636.6,844.0],[1667.2,933.0],[1704.3,1022.1],[1738.5,1100.4],[1741.3,1114.7],[1725.6,1132.5],[1715.0,1139.6],[1657.3,1157.4],[1599.6,1006.4],[1578.9,955.1],[1586.8,872.5],[1593.9,801.3]],"head":[[1499.1,193.0],[1513.4,195.2],[1566.8,198.0],[1590.3,260.0],[1606.0,306.3],[1604.6,327.6],[1577.5,331.2],[1559.7,420.2],[1544.0,409.5],[1512.0,345.4],[1496.3,329.8],[1496.3,267.1]],"fender":[[1527.6,534.2],[1604.6,503.6],[1682.9,487.9],[1761.3,485.8],[1818.2,498.6],[1885.9,537.7],[1959.3,566.2],[1939.3,569.8],[1853.8,550.6],[1775.5,548.4],[1661.5,576.9],[1570.4,592.6],[1544.0,569.8]],"swing":[[454.8,920.3],[511.7,913.9],[635.9,903.4],[701.2,901.4],[712.8,921.5],[736.1,945.5],[754.1,949.9],[635.9,957.9],[461.6,956.3]]},"polyL":{"shroud":[[842.0,401.9],[823.7,402.4],[796.5,410.8],[766.9,425.6],[737.2,455.3],[687.8,475.0],[633.4,497.3],[588.9,526.9],[554.3,556.6],[524.7,591.2],[513.8,611.0],[515.8,623.3],[561.7,655.4],[608.7,697.5],[660.6,744.4],[707.5,796.3],[737.2,806.2],[791.6,811.1],[781.7,796.3],[737.2,734.5],[707.5,675.2],[687.8,638.1],[672.9,629.7],[613.6,620.8],[601.3,611.9],[612.6,593.7],[650.7,554.1],[712.5,494.8],[769.3,448.8],[815.3,425.6]],"tank":[[823.7,410.8],[836.1,407.3],[875.6,410.8],[915.2,423.1],[949.8,447.8],[984.4,482.4],[1033.8,526.9],[1097.1,568.9],[1063.4,568.9],[934.9,549.2],[885.5,541.8],[860.8,535.8],[841.0,514.6],[801.5,491.3],[795.5,487.4],[796.5,442.9],[811.4,423.1]],"inner":[[828.7,522.0],[842.0,522.0],[846.9,532.9],[885.5,544.2],[934.9,551.6],[1033.8,564.0],[1110.4,576.4],[1011.5,624.3],[969.5,622.3],[930.0,623.3],[860.8,638.1],[801.5,652.0],[781.7,659.4],[779.2,667.8],[785.2,699.9],[786.6,754.3],[787.6,798.8],[779.2,791.4],[737.2,724.6],[707.5,665.3],[687.8,633.2],[668.0,623.3],[616.1,616.9],[611.2,610.0],[616.1,601.1],[677.9,571.4],[761.9,544.2]],"side":[[1110.4,577.3],[1167.2,582.3],[1110.9,577.2],[1166.5,581.1],[1216.6,588.3],[1277.7,589.5],[1302.7,583.9],[1344.5,561.7],[1400.1,528.3],[1466.8,497.7],[1553.0,464.3],[1560.2,469.9],[1572.5,499.4],[1533.5,517.2],[1477.9,561.7],[1422.3,617.3],[1372.3,672.9],[1333.3,717.4],[1316.7,745.2],[1272.2,775.7],[1216.6,804.7],[1208.2,800.8],[1205.4,778.5],[1219.3,706.2],[1213.8,689.6],[1199.9,675.6],[1155.4,659.0],[1110.9,650.6],[1083.2,639.6],[1011.5,624.3]],"airbox":[[1705.9,443.8],[1710.4,447.7],[1700.4,489.4],[1683.7,545.0],[1667.0,606.1],[1655.9,633.9],[1600.3,662.9],[1544.6,697.9],[1489.0,722.9],[1422.3,736.8],[1350.0,744.0],[1340.0,740.7],[1344.5,725.7],[1372.3,689.6],[1405.6,650.6],[1444.6,606.1],[1500.2,556.1],[1572.5,506.0],[1644.7,467.1]],"tail":[[2042.3,291.9],[2040.7,297.5],[2006.2,319.8],[1945.0,336.4],[1861.6,361.5],[1778.2,389.3],[1694.8,428.2],[1644.7,456.0],[1575.2,497.7],[1568.0,489.4],[1558.5,464.3],[1564.1,458.8],[1583.6,475.5],[1603.0,469.9],[1611.4,439.3],[1644.7,425.4],[1667.0,397.6],[1672.5,386.5],[1689.2,380.9],[1750.4,360.3],[1833.8,336.4],[1917.2,318.1],[2000.6,301.4]],"fender":[[319.5,603.5],[341.8,583.8],[381.3,561.5],[415.9,544.2],[455.5,535.8],[509.8,532.9],[537.0,535.8],[538.5,551.6],[529.6,568.9],[512.3,593.7],[480.2,593.7],[440.6,581.3],[411.0,581.3],[366.5,588.7],[336.8,601.1]],"swing":[[1255.0,944.4],[1358.3,946.9],[1443.1,959.7],[1612.5,997.8],[1724.4,1014.7],[1718.5,1052.9],[1578.6,1048.6],[1443.1,1031.7],[1316.0,1010.5],[1255.0,989.3]],"fork":[[498.2,764.8],[526.2,781.7],[536.4,841.0],[532.1,908.8],[523.7,951.2],[511.0,1027.4],[502.5,1048.6],[453.3,1048.6],[460.1,1002.0],[472.8,925.8],[487.2,858.0],[495.7,807.1]]},"A":{"shroud":[-1.258089,0.0492665,-0.1037662,0.9397853,2351.509,-1.969146],"tank":[-1.273185,0.001849572,-0.1591952,0.924762,2380.433,61.95669],"inner":[-1.274251,0.02865771,0.02047022,1.013118,2272.058,-14.32816],"side":[-1.159494,0.01189864,-0.1488031,1.099846,2257.539,-47.20764],"airbox":[-1.246153,0.1770447,-0.2105161,1.050218,2333.088,-105.4216],"tail":[-1.703559,0.208649,-0.5014024,1.188578,2724.571,-193.2041],"swing":[-1.638829,-0.1729065,0.4181896,1.289325,2081.689,-96.31549],"fender":[-0.9105405,-0.0355077,0.5210992,0.8886255,1811.332,165.6251],"fork":[-0.558208,0.4330736,0.05065891,0.688747,1370.47,-470.6434]},"pieces":{"15":{"k":"airbox","v":"R","m":[0.009081769,-0.0006401634,-0.001183383,0.009583212,441.9306,220.6014]},"8":{"k":"side","v":"R","m":[0.009365336,-0.0002372213,-0.0005203652,0.01021904,356.4618,241.8658]},"0":{"k":"tank","v":"R","m":[0.007694394,-0.001127609,-0.00180448,0.00984751,524.7401,321.2208]},"2":{"k":"inner","v":"R","m":[0.008572296,-0.001004734,0.0004414818,0.01161648,378.0735,254.6437]},"1":{"k":"shroud","v":"R","m":[0.01064874,-0.001935783,0.0006931111,0.01049301,160.8852,405.9627]},"13":{"k":"fork","v":"R","m":[0.006329234,-0.001028963,0.003831576,0.01154944,337.6437,139.8893]},"4":{"k":"shroud","v":"L","m":[-0.00981568,0.00139816,-0.0005171368,0.009970151,2654.385,13.03947]},"3":{"k":"tank","v":"L","m":[-0.00700144,-0.0007291768,-0.002991936,0.01114379,2303.741,268.5766]},"5":{"k":"inner","v":"L","m":[-0.008822605,-0.0003000591,-0.0006604136,0.01132529,2514.812,179.9976]},"6":{"k":"side","v":"L","m":[-0.009112855,-0.0001837897,-0.0008763207,0.009873853,2575.325,211.4229]},"7":{"k":"airbox","v":"L","m":[-0.0110712,0.003446839,-0.001850255,0.01177719,3018.841,-660.6998]},"14":{"k":"fork","v":"L","m":[-0.006964479,0.001190232,0.004168307,0.01192504,2633.463,-305.3555]},"12":{"k":"head","v":"S","m":[-0.007710458,0.0,0.0,0.01234436,2548.097,188.7489],"cx":121924.9,"cy":9546.96,"bb":[107178.7,101.35,136671.1,18992.57]},"10":{"k":"tail","v":"S","m":[0.0,0.0065,-0.006062909,-0.002385776,1153.817,-93.07968],"cx":118411.9,"cy":120060.7,"bb":[101342.1,99130.17,135481.7,140991.3]},"11":{"k":"fender","v":"S","m":[0.0,0.0065,0.009195556,0.0008656318,1029.172,-329.1652],"cx":118220.3,"cy":77676.43,"bb":[98938.02,53876.89,137502.5,101476.0]}},"s":0.0104,"kit":{"front-fender":[12],"left-shroud":[15,8,0,2,1],"right-shroud":[4,3,5,6,7],"rear-fender":[10,11],"left-fork-guard":[13],"right-fork-guard":[14]}};
const W=2400,H=1500,T=2048,ID=[1,0,0,1,0,0];
const inv=a=>{const[x,y,u,v,e,f]=a,d=x*v-y*u;return[v/d,-y/d,-u/d,x/d,(u*f-v*e)/d,(y*e-x*f)/d]};
const ap=(m,p)=>[m[0]*p[0]+m[2]*p[1]+m[4],m[1]*p[0]+m[3]*p[1]+m[5]];
const Z=GEO.order,toL={},frL={},rect={},cell={};
for(const k of Z){toL[k]=GEO.A[k]||ID;frL[k]=inv(toL[k]);const pts=[...GEO.polyR[k],...(GEO.polyL[k]||[]).map(p=>ap(frL[k],p))],xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);rect[k]=[Math.min(...xs)-8,Math.min(...ys)-8,Math.max(...xs)-Math.min(...xs)+16,Math.max(...ys)-Math.min(...ys)+16]}
let sc=2.6;
for(;;sc-=.05){let x=0,y=0,h=0,ok=1;for(const k of[...Z].sort((a,b)=>rect[b][3]-rect[a][3])){const w=Math.ceil(rect[k][2]*sc)+4,q=Math.ceil(rect[k][3]*sc)+4;if(x+w>T){x=0;y+=h;h=0}if(x+w>T||y+q>T){ok=0;break}cell[k]=[x+2,y+2];x+=w;h=Math.max(h,q)}if(ok)break}
const VS=`#version 300 es
out vec2 v;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;
uniform sampler2D P,M0,M1,M2,M3,M4,M5,A;uniform vec4 C[10];uniform vec3 X[10],Y[10];uniform vec4 seat,rim,guard;uniform vec3 glow;uniform int light,fin;uniform vec2 under;
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 tint(vec3 c,vec4 t,float m,float ref){float l=lu(c)/ref;vec3 n=t.rgb*min(l,1.5)+max(l-1.25,0.)*.12+.02*l;return mix(c,n,m*t.a);}
void main(){vec2 p=v*vec2(2400.,1500.);vec3 c=texture(P,v).rgb;vec3 a=texture(M0,v).rgb,b=texture(M1,v).rgb,d=texture(M2,v).rgb,e=texture(M3,v).rgb,f=texture(M4,v).rgb;
 float m[10]=float[10](a.x,a.y,a.z,b.x,b.y,b.z,d.x,d.y,d.z,e.x);float sh=texture(M5,v).r*1.4,sp=f.z,g=f.y;
 c=tint(c,seat,e.y,.52);c=tint(c,rim,e.z,.24);c=tint(c,guard,f.x,.60);
 for(int i=0;i<10;i++)if(m[i]>.004){vec3 q=vec3(p,1.);vec2 s=vec2(dot(X[i],q),dot(Y[i],q));vec4 t=texture(A,(C[i].xy+s*C[i].z)/2048.);
  float S=sh,k=sp;vec3 art=t.rgb;if(fin==1){S=mix(1.,sh,.8);k=0.;art=art*.93+.02*t.a;}
  if(fin==2){float h=dot(s,vec2(.0032,.0051))+sh*1.7+.25*sin(s.x*.011+s.y*.004);vec3 r=.5+.5*cos(6.2832*(h+vec3(0.,.33,.67)));art=art*(.55+.8*r)+r*.16*t.a;}
  c=mix(c,c*(1.-t.a)+art*S*.94+k*.42*t.a,m[i]);}
 vec2 w=(p-vec2(1150.,820.))/vec2(1300.,860.);float vg=smoothstep(1.05,.35,length(w));vec3 bg=vec3(.071,.067,.075);
 vec2 n=(p-under)/vec2(560.,150.);float gl=exp(-dot(n,n));
 if(light==0){c=mix(c,mix(bg,c*.42,vg),g);}
 else if(light==1){float day=smoothstep(1.25,.5,length(w));c=mix(c,mix(bg,c*1.12,day),g);}
 else{vec3 dark=mix(bg*.6,c*.10,vg)+lu(c)*glow*(gl*1.7+.35*exp(-dot(n*.45,n*.45)));float lo=smoothstep(under.y-700.,under.y-60.,p.y);vec3 bk=c*mix(vec3(.84,.84,.94),vec3(.56,.54,.66),lo)+c*glow*lo*.9+glow*lo*.035;c=mix(bk,dark,g);}
 vec2 er=light==1?vec2(.16,.17):vec2(.05,.07);vec2 ed=smoothstep(vec2(0.),er,v)*smoothstep(vec2(0.),er,1.-v);c=mix(c,bg,(1.-ed.x*ed.y)*g);
 o=vec4(c,1.);}`;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);

// base: folder of the pictures, or a function (side, name) -> address.
const under={R:[1120,1130],L:[1190,1200]},NAMES=['photo','m0','m1','m2','m3','m4','m5'];
const pics=(base,v)=>Promise.all(NAMES.map(n=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(Error('picture'));i.src=typeof base==='function'?base(v,n):base+v+'_'+n+'.webp'})));
function paintAtlas(ac,o,f){ac.setTransform(1,0,0,1,0,0);ac.clearRect(0,0,T*f,T*f);
 for(const k of Z){const[x,y,w,h]=rect[k],[p,q]=cell[k];ac.save();ac.beginPath();ac.rect((p-1)*f,(q-1)*f,(w*sc+2)*f,(h*sc+2)*f);ac.clip();ac.translate(p*f,q*f);ac.scale(sc*f,sc*f);ac.translate(-x,-y);o.paint(ac,k,o.side==='L');ac.restore()}}

// WebGL 2 when the browser has it, plain canvas when it does not: many in app
// browsers on phones have none. The trial runs on a spare canvas, because a
// canvas that has once held a WebGL context can never be used for 2D.
function create(cv,base){
 let ok=false;try{if(sessionStorage.getItem('bike-soft'))return soft(cv,base)}catch{}
 try{const t=document.createElement('canvas');t.width=t.height=8;const e=hard(t,base);ok=!!e;if(e)e.end()}catch(e){console.warn(e)}
 if(ok)try{const e=hard(cv,base);if(e){cv.addEventListener('webglcontextlost',()=>{try{sessionStorage.setItem('bike-soft','1')}catch{}});return e}}catch(e){console.warn(e);return null}
 return soft(cv,base);
}
function hard(cv,base){
 const gl=cv.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false});if(!gl)return null;
 const atlas=Object.assign(document.createElement('canvas'),{width:T,height:T}),ac=atlas.getContext('2d'),tex={R:[],L:[]},ready={},U={};
 const sh=(t,x)=>{const h=gl.createShader(t);gl.shaderSource(h,x);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));return h};
 const mk=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[a,b]of[['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+a],gl[b]);return t};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('link');gl.useProgram(pr);gl.bindVertexArray(gl.createVertexArray());
 const u=n=>U[n]??=gl.getUniformLocation(pr,n);['P','M0','M1','M2','M3','M4','M5','A'].forEach((n,i)=>gl.uniform1i(u(n),i));const atex=mk();
 const load=v=>ready[v]??=pics(base,v).then(a=>{gl.activeTexture(gl.TEXTURE7);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);tex[v]=a.map(i=>{const t=mk();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB8,gl.RGB,gl.UNSIGNED_BYTE,i);return t})}).catch(e=>{delete ready[v];throw e});
 // o: {side, light, fin, glow, parts, paint(ctx, zone, isLeft)}. paint draws in side space.
 function draw(o,repaint){const v=o.side;if(!tex[v].length)return false;
  if(repaint!==false){paintAtlas(ac,o,1);
   gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,atex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas)}
  tex[v].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)});gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,atex);
  const C=[],X=[],Y=[];for(const k of Z){C.push(cell[k][0]-rect[k][0]*sc,cell[k][1]-rect[k][1]*sc,sc,0);const m=v==='L'?frL[k]:ID;X.push(m[0],m[2],m[4]);Y.push(m[1],m[3],m[5])}
  gl.uniform4fv(u('C'),C);gl.uniform3fv(u('X'),X);gl.uniform3fv(u('Y'),Y);const parts=o.parts||{};for(const k of['seat','rim','guard'])gl.uniform4f(u(k),...(parts[k]?[...rgb(parts[k]),1]:[0,0,0,0]));
  gl.uniform3f(u('glow'),...rgb(o.glow||'#8a2bff'));gl.uniform1i(u('light'),o.light||0);gl.uniform1i(u('fin'),o.fin||0);gl.uniform2f(u('under'),...under[v]);gl.viewport(0,0,W,H);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return true}
 return{load,draw,has:v=>tex[v].length>0,end:()=>gl.getExtension('WEBGL_lose_context')?.loseContext()};
}

// The same picture without WebGL. Every step below repeats the shader above, so
// change them together. Only the panels are worked out again while artwork
// moves; the rest of the picture is kept.
function soft(cv,base){
 const g=cv.getContext('2d');if(!g)return null;
 const img={},ready={},sets={},st=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 const load=v=>ready[v]??=pics(base,v).then(a=>{img[v]=a}).catch(e=>{delete ready[v];throw e});
 // Pixels of one side at one size.
 function build(v,w){const h=w*H/W,c=Object.assign(document.createElement('canvas'),{width:w,height:h}),x=c.getContext('2d',{willReadFrequently:true}),n=w*h,d=img[v].map(i=>{x.drawImage(i,0,0,w,h);return x.getImageData(0,0,w,h).data});
  const zone=[],rest=[];for(let i=0;i<n;i++){const q=i*4;let on=0;for(let k=0;k<10&&!on;k++)on=d[1+(k/3|0)][q+k%3]>1;(on?zone:rest).push(i)}
  return{w,h,d,c,x,out:x.createImageData(w,h),zone:Uint32Array.from(zone),rest:Uint32Array.from(rest),key:''}}
 function shade(s,list,o,A,f){const{w,h,d,out}=s,[P,M0,M1,M2,M3,M4,M5]=d,v=o.side,u=under[v],px=W/w,light=o.light||0,fin=o.fin||0,G=rgb(o.glow||'#8a2bff'),pt=o.parts||{},E=light===1?[.16,.17]:[.05,.07],O=out.data;
  const tints=[['seat',M3,1,.52],['rim',M3,2,.24],['guard',M4,0,.60]].filter(t=>pt[t[0]]).map(t=>[rgb(pt[t[0]]),t[1],t[2],t[3]]),aw=T*f,masks=[M0,M0,M0,M1,M1,M1,M2,M2,M2,M3],zs=Z.map(k=>[cell[k][0]-rect[k][0]*sc,cell[k][1]-rect[k][1]*sc,v==='L'?frL[k]:ID]);
  for(let z=0;z<list.length;z++){const i=list[z],q=i*4,X=(i%w+.5)*px,Y=((i/w|0)+.5)*px;let R=P[q]/255,V=P[q+1]/255,B=P[q+2]/255;
   for(const[t,M,c,ref]of tints){const m=M[q+c]/255;if(m>.004){const l=(R*.3+V*.59+B*.11)/ref,a=Math.min(l,1.5),b=Math.max(l-1.25,0)*.12+.02*l;R+=(t[0]*a+b-R)*m;V+=(t[1]*a+b-V)*m;B+=(t[2]*a+b-B)*m}}
   if(A){const sh=M5[q]/255*1.4,sp=M4[q+2]/255;
    for(let k=0;k<10;k++){const m=masks[k][q+k%3]/255;if(m<=.004)continue;const[cx,cy,F]=zs[k],sx=F[0]*X+F[2]*Y+F[4],sy=F[1]*X+F[3]*Y+F[5];
     const tx=Math.min(aw-2,Math.max(0,(cx+sx*sc)*f-.5)),ty=Math.min(aw-2,Math.max(0,(cy+sy*sc)*f-.5)),x0=tx|0,y0=ty|0,fx=tx-x0,fy=ty-y0,a=(y0*aw+x0)*4,b=a+aw*4,w0=(1-fx)*(1-fy)*A[a+3],w1=fx*(1-fy)*A[a+7],w2=(1-fx)*fy*A[b+3],w3=fx*fy*A[b+7],t=(w0+w1+w2+w3)/255;
     let r=(A[a]*w0+A[a+4]*w1+A[b]*w2+A[b+4]*w3)/65025,e=(A[a+1]*w0+A[a+5]*w1+A[b+1]*w2+A[b+5]*w3)/65025,l=(A[a+2]*w0+A[a+6]*w1+A[b+2]*w2+A[b+6]*w3)/65025,S=sh,K=sp;
     if(fin===1){S=1+(sh-1)*.8;K=0;r=r*.93+.02*t;e=e*.93+.02*t;l=l*.93+.02*t}
     else if(fin===2){const H0=sx*.0032+sy*.0051+sh*1.7+.25*Math.sin(sx*.011+sy*.004),c0=.5+.5*Math.cos(6.2832*H0),c1=.5+.5*Math.cos(6.2832*(H0+.33)),c2=.5+.5*Math.cos(6.2832*(H0+.67));r=r*(.55+.8*c0)+c0*.16*t;e=e*(.55+.8*c1)+c1*.16*t;l=l*(.55+.8*c2)+c2*.16*t}
     S*=.94;K*=.42*t;R+=(r*S+K-R*t)*m;V+=(e*S+K-V*t)*m;B+=(l*S+K-B*t)*m}}
   const gr=M4[q+1]/255;
   if(gr>0||light===2){const wx=(X-1150)/1300,wy=(Y-820)/860,L=Math.sqrt(wx*wx+wy*wy);let D0=0,D1=0,D2=0;
    if(light<2){const a=light?1-st(.5,1.25,L):1-st(.35,1.05,L),k=(light?1.12:.42)*a,b=1-a;D0=.071*b+R*k;D1=.067*b+V*k;D2=.075*b+B*k;R+=(D0-R)*gr;V+=(D1-V)*gr;B+=(D2-B)*gr}
    else{const a=1-st(.35,1.05,L),b=(1-a)*.6,nx=(X-u[0])/560,ny=(Y-u[1])/150,n=nx*nx+ny*ny,q0=(R*.3+V*.59+B*.11)*(Math.exp(-n)*1.7+.35*Math.exp(-n*.2025)),lo=st(u[1]-700,u[1]-60,Y),k=lo*.9,j=lo*.035,ka=.84-.28*lo,kb=.84-.3*lo,kc=.94-.28*lo;
     D0=.071*b+R*.1*a+q0*G[0];D1=.067*b+V*.1*a+q0*G[1];D2=.075*b+B*.1*a+q0*G[2];
     const r=R*(ka+G[0]*k)+G[0]*j,e=V*(kb+G[1]*k)+G[1]*j,l=B*(kc+G[2]*k)+G[2]*j;R=r+(D0-r)*gr;V=e+(D1-e)*gr;B=l+(D2-l)*gr}
    const vx=X/W,vy=Y/H,ed=(1-st(0,E[0],vx)*st(0,E[1],vy)*st(0,E[0],1-vx)*st(0,E[1],1-vy))*gr;R+=(.071-R)*ed;V+=(.067-V)*ed;B+=(.075-B)*ed}
   O[q]=R*255+.5;O[q+1]=V*255+.5;O[q+2]=B*255+.5;O[q+3]=255}}
 const atl={};
 // o.fine: one slower, sharper picture, for saving.
 function draw(o,repaint){const v=o.side;if(!img[v])return false;const w=o.fine?2000:1200,f=o.fine?1:.5,s=o.fine?build(v,w):sets[v]??=build(v,w);
  const a=atl[f]??=Object.assign(document.createElement('canvas'),{width:T*f,height:T*f}).getContext('2d',{willReadFrequently:true});
  if(repaint!==false||o.fine||!a.px||a.side!==v){paintAtlas(a,o,f);a.px=a.getImageData(0,0,T*f,T*f).data;a.side=v}
  const key=JSON.stringify([o.light,o.glow,o.parts]);if(s.key!==key){shade(s,s.rest,o,null,f);s.key=key}
  shade(s,s.zone,o,a.px,f);s.x.putImageData(s.out,0,0);g.imageSmoothingQuality='high';g.drawImage(s.c,0,0,cv.width,cv.height);if(o.fine)delete atl[f];return true}
 return{load,draw,has:v=>!!img[v],soft:true,end(){}};
}

// One finished studio kit, handed from studio.html to index.html.
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('crf-studio',1);r.onupgradeneeded=()=>r.result.createObjectStore('kit');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=(mode,f)=>db().then(d=>new Promise((ok,no)=>{const t=d.transaction('kit',mode),q=f(t.objectStore('kit'));t.oncomplete=()=>{ok(q.result);d.close()};t.onerror=()=>no(t.error)}));
window.BikeEngine={create,GEO,W,H,ID,inv,ap,toL,frL,rect,saveKit:k=>tx('readwrite',s=>s.put(k,'kit')),readKit:()=>tx('readonly',s=>s.get('kit'))};
})();
