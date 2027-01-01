(()=>{'use strict';
if(window.VRTGaGardenHouse)return;
window.VRTGaGardenHouse={mount(host,groups,open,platform,T){
const title=T('四季庭院 · 3D 房屋','Courtyard homes · 3D houses','សួនបុរាណ · ផ្ទះ 3D');
const sh=host.shadowRoot||host.attachShadow({mode:'open'});
sh.innerHTML='<style>:host{display:block;min-width:0}:host([hidden]){display:none!important}*{box-sizing:border-box}.shell{border:1px solid #9fae9f;border-radius:13px;overflow:hidden;background:#e5e8de;color:#2d413a;font:13px system-ui,sans-serif}.bar,.links{display:flex;gap:5px;flex-wrap:wrap;align-items:center;padding:8px;background:#f5f4ec}.bar strong{font-size:15px;margin-right:auto}.bar button,.bar select,.links button{min-height:40px;font:inherit;border:1px solid #aabbb2;border-radius:7px;padding:7px 9px;background:#fff;color:#304c43;cursor:pointer}.bar button[aria-pressed=true],.links button[aria-pressed=true]{background:#35675d;color:white}.view{position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 40%,#faf8ef,#c9d3c5)}.view canvas{display:block;width:100%;height:clamp(360px,105vw,565px);touch-action:none}.pins{position:absolute;inset:0;pointer-events:none}.pins button{position:absolute;transform:translate(-50%,-100%);pointer-events:auto;max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:1px solid #e9f2e7;background:#203d37e9;color:white;border-radius:8px;padding:7px 9px;font:700 12px system-ui;cursor:pointer}.note{padding:6px 9px;font-size:11px;background:#f5f4ec}.sub{border-top:1px solid #cbd0c6}.sub[hidden],.direct[hidden],.groups[hidden],.pins[hidden],.bar button[hidden]{display:none!important}.direct{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))} .bar select[data-a=scene]{flex:1;min-width:135px;font-weight:700}.direct button{min-height:44px;font-weight:650}.bar select{max-width:100%}@media(max-width:520px){.direct{grid-template-columns:repeat(2,minmax(0,1fr))}}.groups,.sub{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}.sub button{background:#e9f1e6;font-weight:700}.groups button{min-height:44px}.pins button[hidden]{display:none!important}.pins button[aria-pressed=true]{background:#a44d2e;border-color:#fff3d5}@media(max-width:520px){.groups,.sub{grid-template-columns:repeat(2,minmax(0,1fr))}.bar strong{width:100%;margin-bottom:2px}.pins button{font-size:11px;max-width:112px;padding:6px 7px}}:host-context(.vrt-menu-full) .view canvas{height:clamp(280px,60dvh,690px)}</style><div class="shell"><div class="bar"><strong></strong><button data-a="motion"></button><button data-a="life"></button><select data-a="scene" aria-label="House"><option value="0"></option><option value="1"></option><option value="2"></option><option value="3"></option></select><button data-a="cycle"></button><select data-a="light"><option value="0"></option><option value="1"></option><option value="2"></option><option value="3"></option><option value="4"></option></select><button data-a="lamps" hidden></button><select data-a="layout" aria-label="Menu layout"><option value="house"></option><option value="above"></option><option value="below"></option><option value="scene"></option></select><button data-a="minus">−</button><span data-a="zoom">100%</span><button data-a="plus">＋</button><button data-a="reset">1:1</button></div><div class="links direct" hidden></div><div class="view" data-noswipe="1"><canvas data-noswipe="1"></canvas><div class="pins"></div></div><div class="links groups"></div><div class="links sub" hidden></div><div class="note"></div></div>';
const q=s=>sh.querySelector(s),ctrl=n=>q('[data-a="'+n+'"]'),pins=q('.pins');let C=q('canvas');q('strong').textContent=title;C.setAttribute('aria-label',title);
[['日景','Day','ថ្ងៃ'],['夕陽','Dusk','ល្ងាច'],['夜景','Night','យប់'],['本地時間','Local time','ម៉ោងក្នុងស្រុក'],['日夜循環','Day/night cycle','វដ្តថ្ងៃយប់']].forEach((v,i)=>ctrl('light').options[i].textContent=T(...v));
const names=[['雪景暖屋','Snow cabin','ផ្ទះព្រិល'],['紅楓溫泉','Maple retreat','ផ្ទះស្លឹកក្រហម'],['田園茅屋','Rustic cottage','ផ្ទះជនបទ'],['中式水榭','Pond pavilion','សាលាទឹក']];names.forEach((v,i)=>ctrl('scene').options[i].textContent=T(...v));
[['房屋標籤','House labels','ស្លាកផ្ទះ'],['選單在上方','Menu above','ម៉ឺនុយខាងលើ'],['選單在下方','Menu below','ម៉ឺនុយខាងក្រោម'],['純庭園','Garden only','សួនតែប៉ុណ្ណោះ']].forEach((v,i)=>ctrl('layout').options[i].textContent=T(...v));
const key='gaexp_courtyard_v1';let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch(_){}
let scene=[0,1,2,3].includes(saved.scene)?saved.scene:1,season=[3,2,0,1][scene],cycle=saved.cycle===true,lamps=saved.lamps!==false,layout=["house","above","below","scene"].includes(saved.layout)?saved.layout:"below",activity=saved.activity!==false&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
let yaw=.32,pitch=.72,zoom=1,lightMode=[0,1,2,3,4].includes(saved.lightMode)?saved.lightMode:0,light=lightMode<3?lightMode:0,motion=saved.motion===true&&!matchMedia('(prefers-reduced-motion: reduce)').matches,dead=false,visible=true,raf=0,last=0,time=0,cycleTime=0,dayTime=0,W=1,H=1,scale=1,focus=-1,dirty=true,drag=new Map(),pinch=0;
let trayMesh=[];
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255),minus=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{let l=Math.hypot(...a)||1;return a.map(v=>v/l)},dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
let mesh=[];function tri(a,b,c,k){mesh.push({a,b,c,n:unit(cross(minus(b,a),minus(c,a))),k:rgb(k)})}function quad(a,b,c,d,k){tri(a,b,c,k);tri(a,c,d,k)}
function box(x,y,z,w,h,d,k){let p=[[-w/2,-h/2,-d/2],[w/2,-h/2,-d/2],[w/2,-h/2,d/2],[-w/2,-h/2,d/2],[-w/2,h/2,-d/2],[w/2,h/2,-d/2],[w/2,h/2,d/2],[-w/2,h/2,d/2]].map(a=>[a[0]+x,a[1]+y,a[2]+z]);for(let f of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])quad(...f.map(i=>p[i]),k)}
function ell(x,y,z,rx,ry,rz,k,n=9,m=5){if(lowDetail){n=Math.min(n,9);m=Math.min(m,4)}let p=(a,b)=>[x+rx*Math.sin(b)*Math.cos(a),y+ry*Math.cos(b),z+rz*Math.sin(b)*Math.sin(a)];for(let j=0;j<m;j++)for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,t=j*Math.PI/m,u=(j+1)*Math.PI/m;quad(p(a,t),p(b,t),p(b,u),p(a,u),k)}}
function cyl(x,y,z,r,h,k,r2=r,n=9){for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,p=[x+r*Math.cos(a),y-h/2,z+r*Math.sin(a)],q=[x+r*Math.cos(b),y-h/2,z+r*Math.sin(b)],u=[x+r2*Math.cos(a),y+h/2,z+r2*Math.sin(a)],v=[x+r2*Math.cos(b),y+h/2,z+r2*Math.sin(b)];quad(p,u,v,q,k);tri([x,y+h/2,z],v,u,k);tri([x,y-h/2,z],p,q,k)}}
let gl=null,ctx=null,prog=null,uniforms={},buffers=new Map(),renderer='2D',waterMesh=[],pondBoundary=[],waterProgram=null,waterUniforms={},reflection=null,reflectionStamp=-100;const WATER_Y=-.116;
try{gl=C.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});if(gl){const compile=(type,src)=>{let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};prog=gl.createProgram();gl.attachShader(prog,compile(gl.VERTEX_SHADER,'attribute vec3 p,n,k;uniform vec2 cam,fit,shift,rot;uniform float elev,level;uniform mediump float mirror;varying mediump vec3 col;varying mediump float rawHeight;void main(){vec3 a=vec3(p.x*rot.x-p.z*rot.y,p.y,p.x*rot.y+p.z*rot.x)+vec3(shift.x,elev,shift.y);rawHeight=a.y;if(mirror>.5)a.y=-.232-a.y;vec3 nn=vec3(n.x*rot.x-n.z*rot.y,n.y,n.x*rot.y+n.z*rot.x);float u=a.x*cam.x-a.z*cam.y,v=a.x*cam.y+a.z*cam.x;float sy=(a.y-1.0)*cos(level)-v*sin(level);float depth=v*cos(level)+(a.y-1.0)*sin(level);gl_Position=vec4(u*fit.x,sy*fit.y,-depth/35.,1.);col=k*(.67+.33*max(0.,dot(nn,normalize(vec3(-.45,.85,.65))))); }'));gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,'precision mediump float;varying mediump vec3 col;varying mediump float rawHeight;uniform vec3 tint;uniform mediump float mirror;void main(){if(mirror>.5&&rawHeight<-.108)discard;gl_FragColor=vec4(col*tint,1.);}'));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);for(let k of ['cam','fit','shift','rot','elev','level','tint','mirror'])uniforms[k]=gl.getUniformLocation(prog,k);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);renderer='WebGL'}}
catch(e){gl=null;let nc=C.cloneNode();C.replaceWith(nc);C=nc}
if(!gl)ctx=C.getContext('2d');
const lowDetail=!gl;
function buildGarden(){
// Four miniature courtyard dioramas, each with a real pond opening in a sculpted ceramic tray.
let seed=723+scene*83;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const ground=['d9e3d9','aab08a','9aa175','a0ad88'][scene],water=['80b9c9','6aa9a3','55b2ba','497e7a'][scene],white='eee7d7',timber='7b5133',roofColors=scene===1?['73513a','8b6243','98714d','6b4b36']:scene===2?['8b734c','aa8e5b','baa273','786445']:['35434a','47545a','56626a','43535b'];
function beam(a,b,r1,r2,k,n=7){
 if(lowDetail)n=4;let axis=unit(minus(b,a)),u=unit(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),v=unit(cross(axis,u));
 const p=(c,r,i)=>{let t=i*2*Math.PI/n;return c.map((x,j)=>x+r*(u[j]*Math.cos(t)+v[j]*Math.sin(t)))};
 for(let i=0;i<n;i++){let a0=p(a,r1,i),a1=p(a,r1,i+1),b0=p(b,r2,i),b1=p(b,r2,i+1);quad(a0,a1,b1,b0,k);if(!lowDetail){tri(a,a1,a0,k);tri(b,b0,b1,k)}}
}
function rock(x,z,s=.34,y=.02){
 let colors=['807f72','9d9a87','a8a699','c2bda9','74776f'];let k=colors[Math.floor(rnd()*colors.length)];
 let a=rnd()*6.28,rx=s*(.82+rnd()*.5),rz=s*(.72+rnd()*.45),ry=s*(.42+rnd()*.47);
 let p0=[],p1=[],p2=[],n=lowDetail?7:9;
 for(let i=0;i<n;i++){let t=a+i*6.28/n,r=.8+rnd()*.24;p0.push([x+Math.cos(t)*rx*r,y-ry*.35,z+Math.sin(t)*rz*r]);p1.push([x+Math.cos(t)*rx*r,y+ry*.45,z+Math.sin(t)*rz*r]);p2.push([x+Math.cos(t)*rx*.47,y+ry*(.72+rnd()*.25),z+Math.sin(t)*rz*.56])}
 for(let i=0;i<n;i++){let j=(i+1)%n;quad(p0[i],p1[i],p1[j],p0[j],k);quad(p1[i],p2[i],p2[j],p1[j],colors[(i+2)%colors.length]);tri(p2[i],[x,y+ry,z],p2[j],k)}
}
function island(x,z,rx,rz,top,color,seedShift=0,n=32,skipTop=false){
 const p=[];for(let i=0;i<n;i++){let a=i*Math.PI*2/n,f=1+.08*Math.sin(a*3+seedShift)+.055*Math.sin(a*7+seedShift*2);p.push([x+rx*Math.cos(a)*f,top,z+rz*Math.sin(a)*f])}
 for(let i=0;i<n;i++){let j=(i+1)%n,a=p[i],b=p[j];if(!skipTop)tri([x,top,z],b,a,color);quad(a,[a[0]*.995,-.20,a[2]*.995],[b[0]*.995,-.20,b[2]*.995],b,i%3?'8c8875':'a29a83')}
 return p
}
function waterfront(p,skip=1){for(let i=0;i<p.length;i+=lowDetail?skip*2:skip){let a=p[i],b=p[(i+1)%p.length];rock(a[0],a[2],.23+rnd()*.25,.01);if(rnd()>(lowDetail?.81:.36))rock((a[0]+b[0])/2,(a[2]+b[2])/2,.16+rnd()*.17,.04)}}
function pave(x,z,w=.46,d=.42,col='bcb4a0'){box(x,.16,z,w,.075,d,col);box(x,.203,z,w*.91,.012,d*.90,'d1c9b6')}
function path(a,b,n,w=.55){for(let i=0;i<=n;i++){let t=i/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;pave(x,z,w*(.88+rnd()*.16),.38+rnd()*.09,['aea898','b8af9a','c9c0ab'][i%3])}}
function shrink(a,b,t){return a+(b-a)*t}
function roofCurved(x,z,w,d,y,rise,col='465052'){
 // Hip roof, curved pitch and raised corners. At the ridge the back/front and two hip slopes meet.
 let ridge=w*.30,hw=w/2,hd=d/2,N=lowDetail?6:w<1?5:12,M=lowDetail?3:w<1?3:6,K=lowDetail?3:w<1?3:6;
 function face(sign,u,t){let xx=shrink(hw,ridge,t)*u,zz=sign*hd*(1-t);let lift=Math.min(.27,w*.10)*Math.pow(Math.abs(u),4)*Math.pow(1-t,2);
  return [x+xx,y+rise*Math.pow(t,1.55)+lift,z+zz]}
 function side(sign,u,t){let xx=sign*shrink(hw,ridge,t),zz=hd*(1-t)*u;let lift=Math.min(.27,w*.10)*Math.pow(Math.abs(u),4)*Math.pow(1-t,2);return [x+xx,y+rise*Math.pow(t,1.55)+lift,z+zz]}
 for(let sign of [-1,1]){
  for(let v=0;v<M;v++)for(let i=0;i<N;i++){let u=-1+2*i/N,U=-1+2*(i+1)/N,t=v/M,T=(v+1)/M;
   const c=roofColors[(i+v%2)%4],pts=[face(sign,u,t),face(sign,U,t),face(sign,U,T),face(sign,u,T)];quad(...(sign===1?pts:pts.reverse()),c)}
  for(let v=0;v<M;v++)for(let i=0;i<K;i++){let u=-1+2*i/K,U=-1+2*(i+1)/K,t=v/M,T=(v+1)/M,pts=[side(sign,u,t),side(sign,U,t),side(sign,U,T),side(sign,u,T)];quad(...(sign===1?pts.reverse():pts),roofColors[(i+v)%4])}
  // Raised dark tile channels, ridge caps, and curved eaves.
  for(let i=0;i<=N;i+=lowDetail?2:1){let u=-1+2*i/N;for(let j=0;j<M;j++){let a=face(sign,u,j/M),b=face(sign,u,(j+1)/M);a[1]+=.026;b[1]+=.026;quad([a[0]-.012,a[1],a[2]],[b[0]-.012,b[1],b[2]],[b[0]+.012,b[1],b[2]],[a[0]+.012,a[1],a[2]],'66706c')}}
  for(let i=0;i<N;i++){let a=face(sign,-1+2*i/N,0),b=face(sign,-1+2*(i+1)/N,0);beam(a,b,.045,.045,'303b3e',4)}
  for(let i=0;i<K;i++){let a=side(sign,-1+2*i/K,0),b=side(sign,-1+2*(i+1)/K,0);beam(a,b,.045,.045,'303b3e',4)}
  for(let j=0;j<M;j++)for(let end of [-1,1]){let a=face(sign,end,j/M),b=face(sign,end,(j+1)/M);a[1]+=.04;b[1]+=.04;beam(a,b,.038,.038,'344246',4)}
 }
 beam([x-ridge-.12,y+rise+.06,z],[x+ridge+.12,y+rise+.06,z],.072,.072,'313c40',8);
 for(let sign of [-1,1]){let a=[x+sign*ridge,y+rise+.06,z],b=[x+sign*(ridge+.16),y+rise+.12,z],c=[x+sign*(ridge+.24),y+rise+.28,z];beam(a,b,.068,.06,'313c40');beam(b,c,.06,.028,'313c40');ell(c[0],c[1],c[2],.055,.075,.045,'d6c8a8',6,3)}
 for(let dx of [-1,1])for(let dz of [-1,1]){
  let a=face(dz,dx,0),b=[a[0]+dx*.12,a[1]+.13,a[2]+dz*.08];beam(a,b,.047,.018,'344447',7)
 }
}
function lattice(x,y,z,w,h,side=0,back=false){
 let m=side?1:0,sg=back?-1:1,fr='6b5040',panel='ad9a79',glass='49595b';
 if(!m){box(x,y,z,w+.09,h+.06,.075,fr);box(x,y,z+sg*.045,w,h,.036,panel);box(x,y+.06,z+sg*.068,w*.86,h*.79,.02,glass);
 for(let i=1;i<5;i+=lowDetail?2:1)box(x-w*.5+w*i/5,y+.035,z+sg*.085,.025,h*.86,.025,fr);
 for(let i=1;i<4;i+=lowDetail?2:1)box(x,y-h*.5+h*i/4,z+sg*.085,w*.88,.027,.026,fr)}
 else{box(x,y,z,.075,h+.06,w+.09,fr);box(x+sg*.045,y,z,.036,h,w,panel);box(x+sg*.068,y+.06,z,.02,h*.79,w*.86,glass);
 for(let i=1;i<5;i+=lowDetail?2:1)box(x+sg*.085,y+.035,z-w*.5+w*i/5,.025,h*.86,.025,fr);
 for(let i=1;i<4;i+=lowDetail?2:1)box(x+sg*.085,y-h*.5+h*i/4,z,.026,.027,w*.88,fr)}
}
function lantern(x,y,z){beam([x,y+.22,z],[x,y+.1,z],.012,.012,timber,5);ell(x,y,z,.105,.145,.105,'bd623d',10,5);cyl(x,y+.135,z,.061,.045,'70503d');cyl(x,y-.13,z,.055,.032,'70503d');beam([x,y-.15,z],[x,y-.24,z],.014,.009,'c9a45d',5)}
function hall(x,z,w,d,h,variant=0,two=false){
 let base=.15,pl=.28,wallY=base+pl+h/2,wallTop=base+pl+h;
 box(x,base+pl/2,z,w+.36,pl,d+.34,'aaa28e');box(x,base+pl+.025,z,w+.22,.07,d+.20,'c9c2af');
 let doorway=variant===2||variant===3;
 if(doorway){box(x,wallY,z-d/2+.09,w,h,.18,white);for(let dx of [-1,1]){box(x+dx*(w/2-.08),wallY,z,.16,h,d,white);box(x+dx*w*.34,wallY,z+d/2-.07,w*.32,h,.14,white)}box(x,wallTop-.14,z+d/2-.07,w,.28,.14,white);
  box(x,.465,z,w-.16,.055,d-.08,'aa8a65');for(let dx of [-1,1])box(x+dx*w*.34,.51,z-d*.32,.36,.085,.23,'7b624d');box(x-w*.30,.76,z-d*.34,.40,.37,.21,'855f42');
  for(let j=0;j<5;j++)box(x-w*.30-.15+j*.065,.84,z-d*.34+.12,.045,.19,.035,['676b57','b2a386','875b4e'][j%3]);box(x+w*.28,.70,z-d*.24,.33,.07,.29,'9c7856');for(let dx of [-.12,.12])for(let dz of [-.10,.10])box(x+w*.28+dx,.58,z-d*.24+dz,.035,.20,.035,'68503d')
 }else{box(x,wallY,z,w,h,d,white)}box(x,base+pl+.065,z,w+.07,.12,d+.07,'817b6b');
 let col=variant%2?'765845':'675143',front=z+d/2,back=z-d/2;
 for(let xx of [-1,1])for(let zz of [-1,1])box(x+xx*(w/2-.055),wallY,z+zz*(d/2-.055),.11,h,.11,col);
 for(let f of [front,back]){box(x,wallTop-.075,f,w+.07,.13,.085,col);for(let i=0;i<3;i++){if(doorway&&f===front&&i===1)continue;let dx=(i-1)*w*.29;lattice(x+dx,wallY+.02,f+(f===front?.035:-.035),w*.22,h*.68,0,f===back)}}
 for(let side of [-1,1]){let xx=x+side*w/2;for(let zz of [-.24,.24])lattice(xx+side*.035,wallY+.035,z+zz*d,d*.26,h*.58,1,side<0);box(xx,wallTop-.07,z,.08,.14,d+.06,col)}
 // The main entrance and porch, carved columns, stone stairs.
 if(!doorway){box(x,base+pl+h*.43,front+.055,w*.21,h*.81,.08,'624534');box(x,base+pl+h*.43,front+.105,w*.17,h*.74,.028,'9b7755');box(x,base+pl+h*.43,front+.13,.035,h*.74,.022,'523f35');
 for(let side of [-1,1])ell(x+side*.055,base+pl+h*.43,front+.15,.029,.029,.028,'d6b576',7,3)}else{for(let dx of [-1,1])box(x+dx*w*.20,base+pl+h*.38,front+.035,.06,h*.76,.10,'6c5040');box(x,wallTop-.27,front+.035,w*.46,.10,.10,'6c5040')}
 const pw=w+.22,pd=.48;
 box(x,base+pl*.75,front+.22,pw,.12,pd,'b8ad94');for(let xx of [-.45,.45]){box(x+w*xx,base+pl+h*.43,front+.43,.09,h*.85,.09,col);box(x+w*xx,base+pl+.08,front+.43,.17,.11,.17,'98978a')}
 for(let i=0;i<3;i++)box(x,base+pl*(3-i)/6,front+.54+i*.16,w*.50,.10,.22,'b7b09e');
 roofCurved(x,z,w+.55,d+.73,wallTop+.03,h*.53,'455052');
 if(variant!==4){lantern(x-w*.31,wallTop-.34,front+.38);lantern(x+w*.31,wallTop-.34,front+.38)}
 if(two){
  let w2=w*.69,d2=d*.73,h2=h*.80,y2=wallTop+h*.40;box(x,y2+h2/2,z,w2,h2,d2,white);
  for(let xx of [-1,1])for(let zz of [-1,1])box(x+xx*w2*.48,y2+h2/2,z+zz*d2*.48,.08,h2,.08,col);
  for(let j of [-1,0,1]){lattice(x+j*w2*.29,y2+h2*.51,z+d2*.505,w2*.23,h2*.67);lattice(x+j*w2*.29,y2+h2*.51,z-d2*.505,w2*.23,h2*.67,0,true)}
  for(let xx of [-1,1])lattice(x+xx*w2*.505,y2+h2*.52,z,d2*.42,h2*.61,1,xx<0);
  roofCurved(x,z,w2+.58,d2+.67,y2+h2+.04,h2*.62,'485354');
 }
}
function pavilion(x,z,w,d,h){
 box(x,.25,z,w+.35,.28,d+.35,'a6a08e');box(x,.42,z,w+.19,.10,d+.19,'c3bba7');
 for(let a of [-1,1])for(let b of [-1,1]){box(x+a*w*.43,.49+h/2,z+b*d*.43,.13,h,.13,'765644');box(x+a*w*.43,.49,z+b*d*.43,.22,.12,.22,'b3ad98')}
 for(let y of [.62,.86])for(let a of [-1,1]){box(x,y,z+a*d*.43,w*.82,.055,.07,'9e7e5b');box(x+a*w*.43,y,z,.07,.055,d*.84,'9e7e5b')}
 box(x,.49+h,z,w+.12,.12,d+.12,'795a46');roofCurved(x,z,w+.65,d+.65,.49+h+.05,h*.7);
 box(x,.5,z,w*.48,.075,d*.26,'8b6f52');cyl(x,.69,z,.32,.065,'92765a',.32,12);cyl(x,.55,z,.055,.28,'654e3d');
}
function willow(x,z,h,autumn=false,sparse=false){
 let root=[x,.08,z],mid=[x-.06*h,h*.54,z+.04*h],top=[x+.04*h,h*.93,z-.025*h];beam(root,mid,h*.055,h*.027,'706451',9);beam(mid,top,h*.027,h*.009,'756958',8);
 const cols=[['d2a3ac','e5b9c0','f1d4cd','b9c58d','a5bd7d'],['476f43','77974f','648848','8aa759','a0b669'],['a07541','c59854','d0a667','b6894c','e1bd78'],['cbcfc3','b7c3b9','dfe1d8','9aa79b','b4bdb0']][season];if(season===3)sparse=true;
 for(let i=0;i<(lowDetail?4:6);i++){let a=i*2.399+ rnd()*.4,len=h*(.25+rnd()*.13),from=[mid[0]+(top[0]-mid[0])*.45, h*(.49+i*.055),mid[2]],end=[x+Math.cos(a)*len,h*(.65+i*.052),z+Math.sin(a)*len];
 beam(from,end,h*.024,h*.009,'7c6d55',6);
 for(let j=0;j<(lowDetail?2:3);j++){let ang=a+(j-1)*.72,p=[end[0]+Math.cos(ang)*h*.14,end[1]+h*(.06+rnd()*.07),end[2]+Math.sin(ang)*h*.14];if(!lowDetail)beam(end,p,h*.008,h*.0025,'85735a',5);
  if(!sparse||rnd()>.7){ell(p[0],p[1],p[2],h*(.20+rnd()*.045),h*(.14+rnd()*.06),h*(.18+rnd()*.06),cols[(i+j)%cols.length],7,4);if(!lowDetail)ell(p[0]+h*.055,p[1]+h*.10,p[2],h*.14,h*.11,h*.14,cols[(i+j+1)%cols.length],7,3)}
 }
 }
 if(!sparse){ell(top[0],top[1],top[2],h*.19,h*.14,h*.18,cols[2],9,5)}
}
function pine(x,z,h){let a=[x,.10,z],b=[x+.14,h*.52,z],c=[x-.16,h*.90,z+.04];beam(a,b,h*.043,h*.027,'6e5b47');beam(b,c,h*.027,h*.011,'6e5b47');for(let i=0;i<(lowDetail?3:5);i++){let t=i*2.38,p=[x+Math.cos(t)*h*.31,h*(.45+i*.09),z+Math.sin(t)*h*.26],q=[p[0]+Math.cos(t)*h*.17,p[1]+.09,p[2]+Math.sin(t)*h*.13];beam(b,p,h*.02,h*.011,'735e48');beam(p,q,h*.01,h*.004,'735e48');for(let j=0;j<(lowDetail?2:3);j++)ell(q[0]+Math.cos(j*2.1)*h*.10,q[1]+j*.018,q[2]+Math.sin(j*2.1)*h*.09,h*.21,h*.085,h*.17,(season===3?['7e9990','a6bbb2','ccdbcf']:['476143','53734c','6d8154'])[j],9,4)}ell(c[0],c[1],c[2],h*.23,h*.12,h*.22,'708556',9,4)}
function bush(x,z,s){for(let i=0;i<3;i++){let a=i*2.4;ell(x+Math.cos(a)*s*.37,.13+s*.47,z+Math.sin(a)*s*.35,s*.57,s*.53,s*.54,(season===3?['b9c6b8','cdd7cf','dce2da']:season===0?['80a964','a1bb76','c4b2a9']:season===1?['517746','7b9d55','9db568']:['68774d','8a9261','a9a16a'])[i],7,4)}}
function bridge(x,z,w=3.3,d=.82){
 let n=18,pt=(v)=>.18+.72*Math.cos(v*Math.PI/2);
 for(let i=0;i<n;i++){let a=-1+2*i/n,b=-1+2*(i+1)/n,x0=x+a*w/2,x1=x+b*w/2,y0=pt(a),y1=pt(b);const k=i%3?'bcb6a2':'d0c7b3';quad([x0,y0,z-d/2],[x0,y0,z+d/2],[x1,y1,z+d/2],[x1,y1,z-d/2],k);
 for(let s of [-1,1]){quad([x0,y0-.22,z+s*d/2],[x1,y1-.22,z+s*d/2],[x1,y1,z+s*d/2],[x0,y0,z+s*d/2],i%2?'9e9a89':'a9a391');beam([x0,y0+.25,z+s*d/2],[x1,y1+.25,z+s*d/2],.044,.044,'9e9985',6)}
 }
 for(let k=0;k<9;k++){let t=-1+k/4,xx=x+t*w/2,y=pt(t);for(let s of [-1,1]){box(xx,y+.15,z+s*d/2,.09,.32,.095,'c9c0a9');box(xx,y+.32,z+s*d/2,.135,.06,.13,'aca48d')}}
 for(let s of [-1,1]){box(x+s*w*.53,.19,z,.20,.13,d+.10,'c0b8a4');box(x+s*w*.58,.13,z,.20,.09,d+.10,'c9c0ad')}
}
function stoneLamp(x,z){cyl(x,.26,z,.07,.28,'9d9c8c',.065,8);box(x,.42,z,.25,.14,.25,'b7b4a3');box(x,.49,z,.17,.15,.17,'d8c192');cyl(x,.63,z,.23,.10,'465052',.095,4);cyl(x,.79,z,.03,.07,'9b998a')}
const n=lowDetail?44:64,pond=[],edge=[],foot=[],bottom=[],rim=[];
const cx=.02,cz=1.22,rx=2.65,rz=1.88;
for(let i=0;i<n;i++){
 const a=i*Math.PI*2/n,c=Math.cos(a),s=Math.sin(a),f=1+.055*Math.sin(a*3+scene)+.031*Math.cos(a*5);
 pond.push([cx+rx*c*f,WATER_Y,cz+rz*s*f]);
 const exp=.52,u=Math.sign(c)*Math.pow(Math.abs(c),exp),v=Math.sign(s)*Math.pow(Math.abs(s),exp);
 edge.push([u*4.06,.105,v*3.75-.12]);rim.push([u*4.28,.04,v*3.98-.12]);
 foot.push([u*4.39,-.35,v*4.09-.12]);bottom.push([u*4.18,-.50,v*3.90-.12]);
}
trayMesh=buildMesh(()=>{for(let i=0;i<n;i++){let j=(i+1)%n;quad(edge[i],rim[i],rim[j],edge[j],'f2ead8');quad(rim[i],foot[i],foot[j],rim[j],'e5dbca');quad(foot[i],bottom[i],bottom[j],foot[j],'c9bca7');tri([0,-.5,0],bottom[i],bottom[j],'bdaf9d');tri([0,-.4,0],foot[j],foot[i],'c4b8a5')}});
pondBoundary=pond;waterMesh=buildMesh(()=>{for(let i=0;i<n;i++)tri([cx,WATER_Y,cz],pond[(i+1)%n],pond[i],water)});
for(let i=0;i<n;i++){let j=(i+1)%n,a=pond[i],b=pond[j],pa=[a[0],.095,a[2]],pb=[b[0],.095,b[2]];quad(pa,pb,edge[j],edge[i],i%4===0?(scene===0?'e7ece6':'aeb78e'):ground);quad(a,b,pb,pa,scene===0?'a9bab9':'8e927d')}
waterfront(pond,lowDetail?2:1);
function deck(x,z,w,d,y=.21){box(x,y-.08,z,w,.16,d,'77543b');for(let i=0;i<Math.ceil(w/.20);i++){let W=w/Math.ceil(w/.20);box(x-w/2+W*(i+.5),y+.016,z,W*.95,.045,d,['b78d5e','c49a6c','a98055'][i%3])}}
function table(x,z,y=.2){cyl(x,y+.33,z,.29,.065,'ae8051',.31,12);cyl(x,y+.16,z,.052,.31,'79573f');cyl(x-.10,y+.38,z-.06,.062,.048,'f1e0ba',.07);cyl(x-.10,y+.407,z-.06,.048,.008,'805735');cyl(x+.10,y+.38,z+.05,.083,.025,'f5dbac');ell(x+.10,y+.40,z+.05,.063,.024,.055,'a77b47',7,3)}
function seat(x,z,y=.2,dir=1){box(x,y+.16,z,.37,.065,.36,'a1845d');box(x,y+.29,z-dir*.16,.37,.28,.057,'92724f');for(let d of [-1,1])for(let e of [-1,1])box(x+d*.13,y+.07,z+e*.12,.045,.14,.045,'654b38')}
function bed(x,z,y){box(x,y+.13,z,.88,.24,1.33,'836547');box(x,y+.27,z,.83,.14,1.25,'e9e0c8');box(x,y+.37,z+.16,.82,.12,.89,scene===0?'a3b8c6':scene===2?'b68c60':'b1ad82');box(x,y+.39,z-.46,.68,.16,.25,'f5ead8');box(x,y+.30,z-.68,.90,.52,.10,'725137')}
function maple(x,z,h){let base=[x,.12,z],mid=[x-.16,h*.48,z],top=[x+.16,h*.90,z+.02];beam(base,mid,.11,.06,'755242',7);beam(mid,top,.06,.027,'825d42',7);let pal=scene===1?['a23f2d','ce6339','de8d46','eab05c']:['ad582e','c88742','d2a04d','a56140'];for(let i=0;i<9;i++){let a=i*2.4,end=[x+Math.cos(a)*h*.32,h*(.52+i*.06),z+Math.sin(a)*h*.27];beam(mid,end,.045,.015,'866148',5);for(let j=0;j<(lowDetail?3:5);j++){let p=[end[0]+Math.cos(j*2)*h*.12,end[1]+.06+j*.035,end[2]+Math.sin(j*2)*h*.11];ell(...p,h*.145,h*.075,h*.135,pal[(i+j)%4],8,4)}}ell(...top,h*.20,h*.10,h*.17,pal[2],8,4)}
// A gabled, genuinely open-front cabin with interior furnishings and tiered patterned roof.
function cabin(x,z,w,d,h,mode){
 const y=.23,top=y+h,front=z+d/2,wood=mode===0?'a18a71':mode===2?'7b5737':'92643f';
 deck(x,z,w+.24,d+.13,y);box(x,y+h*.5,z-d/2,w,h,.14,mode===0?'eee8d5':wood);
 for(let dir of [-1,1]){
  box(x+dir*(w/2-.06),y+h*.5,z,.13,h,d,mode===0?'e3dcc7':wood);
  for(let dz of [-1,1])box(x+dir*(w/2-.04),y+h/2,z+dz*(d/2-.05),.15,h,.15,'694a33');
  for(let i=0;i<5;i++)box(x+dir*(w/2+.013),y+.15+i*h/5,z,.025,.033,d*.97,'b89872');
  lattice(x+dir*(w/2+.026),y+h*.58,z,d*.46,h*.62,1,dir===-1);
 }
 // open front is maintained for viewing daily life
 for(let dir of [-1,1]){box(x+dir*w*.35,y+h/2,front,.14,h,.15,'7d593c');box(x+dir*w*.43,y+h/2,front,w*.14,h,.12,mode===0?'e6dfcd':wood)}
 box(x,top-.09,front,w+.08,.18,.15,'775236');
 for(let i=0;i<3;i++)box(x,.16-i*.02,front+.10+i*.14,w*.55,.10-i*.02,.20,'b9ae98');
 bed(x-w*.25,z-.32,y+.05);box(x+w*.29,y+.33,z-.39,.43,.60,.40,'b59064');for(let i=0;i<3;i++)box(x+w*.29,y+.17+i*.19,z-.17,.32,.025,.03,'d7c1a0');
 table(x+w*.24,z+.1,y+.025);seat(x+w*.24,z+.47,y+.025,-1);
 if(mode===0){
  box(x,top+.07,z,w+.57,.22,d+.56,'727e85');box(x,top+.27,z,w+.38,.22,d+.37,'f3f4ed');box(x,top+.41,z-.20,w*.74,.17,d*.64,'eef0eb');
  for(let i=0;i<8;i++)ell(x-w*.51+i*w*.145,top+.185,front+.25,.24,.095,.16,'e8f0ed',7,3);
 }else{
  let ww=w+.56,dd=d+.66,rise=mode===2?.92:.60;
  for(let sg of [-1,1])for(let j=0;j<12;j++){let t=j/12,u=(j+1)/12,a=top+.05+rise*t,b=top+.05+rise*u,z0=z+sg*dd/2*(1-t),z1=z+sg*dd/2*(1-u);quad([x-ww/2,a,z0],[x+ww/2,a,z0],[x+ww/2,b,z1],[x-ww/2,b,z1],roofColors[j%4]);beam([x-ww/2,a+.036,z0],[x+ww/2,a+.036,z0],mode===2?.048:.035,mode===2?.048:.035,roofColors[(j+1)%4],4);if(mode===2)for(let k=0;k<(lowDetail?8:24);k++){let X=x-ww/2+(k+.5)*ww/(lowDetail?8:24);beam([X,a+.05,z0],[X+.035,b+.05,z1],.017,.012,'c0a16a',4)}}
  for(let sg of [-1,1])tri([x+sg*w/2,top,z-dd/2],[x+sg*w/2,top,z+dd/2],[x+sg*w/2,top+rise,z],wood);
  beam([x-ww/2,top+rise+.09,z],[x+ww/2,top+rise+.09,z],.07,.07,roofColors[0],7);
  if(mode===2){box(x+w*.37,top+.6,z-.35,.27,1.03,.29,'6c6253');box(x+w*.37,top+1.14,z-.35,.38,.12,.38,'a49a82')}
 }
}
const hx=.44,hz=-2.15,w=3.36,d=2.10,h=1.75;
if(scene===3){
 pavilion(hx,hz,3.05,2.12,1.64);deck(hx,hz,3.10,2.14,.43);table(hx+.40,hz+.18,.43);seat(hx+.4,hz+.55,.43,-1);
 // private shaded resting nook behind the pavilion (visible from side)
 bed(-.35,-2.62,.43);
}else cabin(hx,hz,w,d,h,scene);
deck(.55,-.80,3.36,.61,.22);
if(scene===1){maple(-2.65,-1.7,2.95);maple(3.10,-2.8,2.3)}
else if(scene===2){maple(-2.65,-2.1,2.8);pine(3.12,-2.6,2.15)}
else {pine(-2.8,-2.1,2.75);pine(3.05,-2.83,2.05);if(scene===0)pine(-3.4,-.5,1.50)}
for(let i=0;i<13;i++){let a=i*2.4,x=Math.cos(a)*3.45,z=Math.sin(a)*3.03;if(z<-.9&&Math.abs(x)<2.23)continue;bush(x,z,.16+rnd()*.11);if(i%3===0)rock(x,z,.25+rnd()*.18,.07)}
for(let i=0;i<20;i++){let a=i*2.399,x=Math.cos(a)*3.43,z=Math.sin(a)*3.16;if(z<-.60&&Math.abs(x)<2.43)continue;if(Math.abs(x)>2.86&&Math.abs(x)<3.38&&z>-.7&&z<3.0)continue;rock(x,z,.12+rnd()*.13,.105);for(let j=0;j<3;j++){let ang=a+j*.9,xx=x+j*.045,zz=z+.06*j;tri([xx-.017,.12,zz],[xx+.017,.12,zz],[xx+.055*Math.cos(ang),.22+.05*rnd(),zz+.06*Math.sin(ang)],scene===0?'b3c4b5':'778d55')}}
for(let i=0;i<7;i++){pave(-3.12,-.67+i*.53,.45,.49,scene===0?'c9cfcc':'bbad93');pave(3.14,-.67+i*.53,.43,.46)}
for(let i=0;i<5;i++)pave(-2.85+i*.58,3.26,.5,.47);
seat(3.13,-.07,.15,1);table(3.15,.38,.15);
if(scene===3){bridge(0,2.72,4.25,.63);rock(-3.12,.95,.76,.33);rock(-3.08,1.04,.44,.95);pine(-3.13,1.03,1.82)}
else {for(let [x,z] of [[-3.12,2.83],[3.1,2.85],[-2.95,-.4]])stoneLamp(x,z);seat(-3.03,2.62,.15,-1)}
for(let [x,z] of [[-2.22,2.15],[2.35,2.11]])ell(x,.05,z,.33,.16,.26,'a4a69a',9,4);
if(scene===0){for(let i=0;i<24;i++){let a=i*2.4,x=Math.cos(a)*(3.03+rnd()*.52),z=Math.sin(a)*3.04;if(z<-1.0&&Math.abs(x)<2.12)continue;ell(x,.12,z,.23+rnd()*.22,.07,.27,'edf2ec',7,3)}}
if(scene===1||scene===2){for(let i=0;i<24;i++){let a=rnd()*6.28,x=Math.cos(a)*(2.85+rnd()*.52),z=1.15+Math.sin(a)*2.13;if(z>3.5||z<-1.4)continue;let k=['c96435','dfac59','ad5933'][i%3];quad([x-.10,.12,z],[x,.137,z-.07],[x+.10,.12,z],[x,.12,z+.075],k)}}
const result=mesh;mesh=[];return result;
}
let staticMesh=buildGarden();
let ca=1,sa=0,cp=1,sp=0;function project(a){let u=a[0]*ca-a[2]*sa,v=a[0]*sa+a[2]*ca,sy=(a[1]-1.0)*cp-v*sp;return [W/2+u*scale,H/2-sy*scale,v*cp+(a[1]-1.0)*sp]}
// Original miniature inhabitants. Assembled articulated body poses and activity-specific objects.
const costumes=[
 ['3a7180','d9b48c','352b26','364c55','a98769'],['b36c52','edc6a1','50382e','514f46','ecdbb4'],
 ['748451','e3b691','383532','4f5444','b0b29a'],['9077a3','ebc5a3','49362d','354750','cfb2bf'],
 ['c5a15f','e4b58b','2c302c','3c5460','f1e4c7'],['597ca8','eac4a2','574337','465362','bbbcd0'],
 ['a88571','e7b893','4d4035','686150','d0bba0'],['617c75','f0c9a5','30312f','45505a','accec1']
];
function buildMesh(fn){let previous=mesh;mesh=[];fn();const result=mesh;mesh=previous;return result}
function limb(a,b,r1,r2,k,n=6){
 let axis=unit(minus(b,a)),side=unit(cross(axis,Math.abs(axis[1])>.92?[1,0,0]:[0,1,0])),up=unit(cross(axis,side));
 let at=(v,r,i)=>v.map((c,j)=>c+r*(side[j]*Math.cos(i*Math.PI*2/n)+up[j]*Math.sin(i*Math.PI*2/n)));
 for(let i=0;i<n;i++){let p=at(a,r1,i),q=at(a,r1,i+1),u=at(b,r2,i),v=at(b,r2,i+1);quad(p,q,v,u,k);tri(a,q,p,k);tri(b,u,v,k)}
}
const people=new Map();
function person(kind,pose,frame=0){
 const key=kind+':'+pose+':'+frame+':'+season;if(people.has(key))return people.get(key);
 const m=buildMesh(()=>{
  let [coat,skin,hair,pants,accent]=costumes[kind%costumes.length],sit=['read','meal','rest','tea'].includes(pose),walk=pose==='walk'||pose==='carry',stride=walk?Math.sin(frame*Math.PI/2):0,shift=sit?-.15:0,body=.49+shift,head=.78+shift,leg=.29+shift;
  if(season===3){coat=['6e655f','496779','a57151','68778c'][kind%4]}
  // Clothes, pelvis, neck, round face, hair cap, expressive details.
  ell(0,body,0,.13,.161,.098,coat,8,5);ell(0,.315+shift,0,.105,.072,.085,pants,8,4);
  cyl(0,head-.14,0,.048,.10,skin,.052,7);ell(0,head,0,.105,.126,.101,skin,10,5);
  ell(0,head+.059,-.019,.109,.077,.107,hair,9,5);
  if(kind%3===1){ell(0,head-.035,-.078,.108,.141,.051,hair,8,5);ell(.067,head-.114,-.115,.052,.073,.044,hair,7,4)}
  else if(kind%3===2){cyl(0,head+.089,0,.132,.024,accent,.125,10);ell(0,head+.115,0,.102,.056,.096,coat,9,4)}
  for(let d of [-1,1]){ell(d*.043,head+.003,.095,.013,.015,.008,'34312e',6,3);ell(d*.043,head+.009,.101,.004,.004,.003,'f4dfc3',5,3);ell(d*.102,head-.006,0,.015,.024,.019,skin,6,3)}
  ell(0,head-.025,.106,.014,.016,.014,skin,6,3);box(0,head-.057,.095,.03,.007,.004,'8e5e50');
  if(kind%4===0||season===3){cyl(0,body+.135,0,.084,.036,accent,.086,8);box(-.036,body+.05,.086,.038,.11,.025,accent)}
  box(0,body-.024,.10,.024,.09,.017,accent);
  for(let sign of [-1,1]){
   let hip=[sign*.061,leg,0],knee=sit?[sign*.068,.16,.14]:[sign*.064,.16,sign*stride*.078],foot=sit?[sign*.071,.035,.16]:[sign*.065,.034,sign*stride*.14];
   limb(hip,knee,.053,.044,pants);limb(knee,foot,.045,.034,pants);ell(foot[0],.025,foot[2]+.034,.049,.031,.066,'3c3935',7,4);
   let shoulder=[sign*.116,body+.083,0],elbow=[sign*.166,body-.018,-sign*stride*.055],hand=[sign*.14,body-.142,-sign*stride*.10];
   if(sit||pose==='carry'){elbow=[sign*.158,body-.027,.047];hand=[sign*.072,body-.032,.167]}
   if(pose==='feed'&&sign===1){elbow=[.18,body+.017,.07];hand=[.08,body+.14+Math.sin(frame*Math.PI/2)*.045,.24]}
   if(pose==='fish'||pose==='fishbridge'){elbow=[sign*.145,body-.02,.08];hand=[sign*.051,body+.02,.18]}
   if(pose==='tea'&&sign===1){elbow=[.18,body+.045,.060];hand=[.068,body+.03+Math.max(0,Math.sin(frame*Math.PI/2))*.20,.17]}
   if(pose==='play'&&sign===1){elbow=[.19,body+.02,.04];hand=[.15,body+.07+Math.sin(frame*Math.PI/2)*.095,.18]}
   if(pose==='view'){elbow=[sign*.145,body-.03,.04];hand=[sign*.11,body-.12,.095]}
   limb(shoulder,elbow,.047,.038,coat);limb(elbow,hand,.039,.027,coat);ell(...hand,.034,.038,.032,skin,7,4);
  }
  if(pose==='read'){// opened book, pages with visible center crease
   let y=body-.016;quad([-.125,y+.04,.13],[0,y,.115],[0,y,.273],[-.125,y+.04,.29],'d8c6a3');
   quad([0,y,.115],[.125,y+.04,.13],[.125,y+.04,.29],[0,y,.273],'f2e7d0');box(0,y-.009,.20,.013,.012,.155,'8f7051')
  }
  if(pose==='tea'){let Y=body+.055+Math.max(0,Math.sin(frame*Math.PI/2))*.20;cyl(.07,Y,.18,.062,.07,'eee2bf',.071,9);cyl(.07,Y+.038,.18,.053,.006,'986a38')}
  if(pose==='play'){ell(.15,body+.11+Math.sin(frame*Math.PI/2)*.095,.18,.078,.078,.078,'d7854a',9,5)}
  if(pose==='meal'||pose==='carry'){cyl(0,body+.005,.18,.092,.028,'dbcda8',.10,10);ell(0,body+.025,.18,.068,.025,.065,'b99a62',8,4);ell(.026,body+.044,.185,.027,.02,.026,'8c974b',7,3)}
  if(pose==='feed'){cyl(-.11,body-.078,.12,.056,.084,'b09a65',.062,8);for(let j=0;j<3;j++)ell(-.11+j*.024,body-.03,.12,.014,.013,.015,'e5d0aa',5,3)}
  if(pose==='fish'||pose==='fishbridge'){let y=body+.01,tip=[.025,.96,.91];limb([.026,y,.18],tip,.013,.005,'83674b',5);limb(tip,[.025,pose==='fishbridge'?-.96:-.28,1.12],.003,.002,'c3c6b6',4)}
 });people.set(key,m);return m
}
function koi(kind,phase){
 return buildMesh(()=>{let col=['d97239','ded3a5','e4a754','cf613b','d0d1b9','e1aa61'][kind%6],tail=Math.sin(phase*Math.PI/2)*.10;
 ell(0,.016,.025,.086,.036,.19,col,9,5);ell(-.018,.038,.065,.062,.021,.077,kind%2?'d07840':'f1e6ce',7,4);
 ell(.022,.039,-.08,.048,.015,.061,kind%2?'e6d8be':'a84b34',7,3);tri([0,.018,-.145],[tail-.115,.009,-.31],[tail+.115,.014,-.29],col);
 tri([-.048,.018,.04],[-.145,.003,-.025],[-.052,.018,-.056],col);tri([.048,.018,.04],[.145,.003,-.025],[.052,.018,-.056],col);
 for(let x of [-.06,.06])ell(x,.035,.145,.012,.012,.013,'32322e',6,3);
 })
}
const fishMeshes=Array.from({length:6},(_,i)=>Array.from({length:4},(_,f)=>koi(i,f)));
const turtle=buildMesh(()=>{ell(0,.083,0,.13,.098,.176,'6e7545',10,5);ell(0,.115,0,.117,.067,.144,'8a8751',9,4);for(let i=0;i<5;i++){let a=i*1.257;ell(Math.cos(a)*.058,.148,Math.sin(a)*.079,.043,.015,.05,'b4a46c',6,3)}ell(0,.055,.19,.055,.045,.071,'648055',8,4);for(let d of [-1,1]){ell(d*.12,.035,.085,.073,.028,.045,'80915f',7,3);ell(d*.12,.035,-.105,.072,.028,.04,'80915f',7,3);ell(d*.028,.073,.225,.008,.009,.008,'353b2e',5,3)}tri([-.022,.034,-.162],[.021,.034,-.162],[0,.022,-.24],'64794f')});
let lampGlow=[],wanderRoutes=[];
function buildLights(){return buildMesh(()=>{
 for(let [x,z] of [[-2.95,-.4],[-3.12,2.83],[3.1,2.85]]){if(scene!==3)box(x,.49,z,.156,.122,.156,'ffd38d')}
 for(let x of [-.86,1.77]){ell(x,1.60,-1.03,.105,.13,.105,'ffc070',8,4);if(scene!==3)box(x,1.39,-3.11,.42,.45,.025,'e2b47e')}
 if(scene!==3){box(.44,.30,-1.32,2.73,.008,.30,'b78752');box(.44,.62,-3.105,2.55,.34,.025,'95754e');box(.44,1.32,-3.105,.84,.50,.025,'c49559')}
 else box(.44,.47,-1.4,1.72,.009,.26,'b88e60');
})}
const hold=(x,z,y,dwell,pose='view',face=0)=>({x,z,y,dwell,pose,face});
const moveTo=(x,z,y=.20)=>hold(x,z,y,0);
function routes(){let left=[hold(.15,-.56,.25,2.6,'view',0),moveTo(-1.65,-.60,.22),moveTo(-2.75,-.65,.21),moveTo(-3.12,.35,.21),moveTo(-3.12,1.48,.21),hold(-3.12,2.28,.21,4.8,'feed',-1.57)];
 let right=[hold(1.4,-1.14,.25,3,'carry',0),moveTo(1.50,-.61,.25),moveTo(2.73,-.65,.20),moveTo(3.12,-.57,.21),hold(3.1,.95,.21,4,'view',1.57)];
 if(scene===3){left=[hold(.34,-1.43,.47,3,'view',0),moveTo(.34,-.76,.35),moveTo(-2.5,-.68,.20),moveTo(-3.1,.3,.21),moveTo(-3.12,2.73,.21),...[-2.1,-1.6,-1.05,-.5,0,.5,1.05,1.6,2.1].map(x=>moveTo(x,2.72,.18+.72*Math.cos(x/2.125*Math.PI/2))),hold(3.15,2.73,.21,4,'view',1.57)];right=[hold(1.1,-1.44,.47,4,'view',0),moveTo(1.1,-.72,.30),moveTo(2.8,-.60,.20),hold(3.12,.70,.21,4,'view',1.57)]}
 return [left,right]
}
function sampleRoute(route,t,speed=.44){
 let timeline=[],duration=0;const addHold=p=>{if(p.dwell>0){timeline.push({start:duration,end:duration+p.dwell,p,q:p,rest:true});duration+=p.dwell}};
 const addMove=(p,q)=>{let dt=Math.max(.1,Math.hypot(q.x-p.x,q.z-p.z,q.y-p.y)/speed);timeline.push({start:duration,end:duration+dt,p,q,rest:false});duration+=dt};
 addHold(route[0]);for(let i=1;i<route.length;i++){addMove(route[i-1],route[i]);addHold(route[i])}for(let i=route.length-1;i>0;i--)addMove(route[i],route[i-1]);
 const cycle=Math.floor(t/duration),clock=t%duration,leg=timeline.find(v=>clock>=v.start&&clock<v.end)||timeline[0],u=leg.rest?0:(clock-leg.start)/(leg.end-leg.start);const p=leg.p,q=leg.q;
 return {x:p.x+(q.x-p.x)*u,z:p.z+(q.z-p.z)*u,y:p.y+(q.y-p.y)*u,face:leg.rest?p.face:Math.atan2(-(q.x-p.x),q.z-p.z),pose:leg.rest?p.pose:'walk',cycle};
}
const sleepMesh=buildMesh(()=>{ell(0,.12,0,.19,.10,.40,'c0b4a0',9,5);ell(0,.13,-.31,.105,.095,.102,'dcb998',8,4);ell(0,.17,-.35,.11,.051,.085,'4b3b32',8,4);box(0,.14,.06,.34,.13,.55,'bcb9a2')});
function instances(){
 const list=[[staticMesh,0,0,0,0]],t=time,frame=Math.floor(t*5)%4;
 if((light===2||light===1)&&lamps)list.push([lampGlow,0,0,0,0,[1.1,.93,.7]]);
 if(light!==2){
  for(let i=0;i<wanderRoutes.length;i++){let p=sampleRoute(wanderRoutes[i],t+i*5.7,.54+i*.04),kind=(scene*2+i+p.cycle*3)%costumes.length,pose=i===1&&p.pose==='walk'?'carry':p.pose;list.push([person(kind,pose,frame),p.x,p.z,p.y+(pose==='walk'||pose==='carry'?Math.abs(Math.sin(t*8))*.022:0),p.face])}
  let turn=Math.floor(t/26),a=scene===0?'read':scene===1?'tea':scene===2?'meal':'read',b=scene===1?'tea':scene===2?'read':scene===0?'meal':'rest';
  list.push([person((scene+2+turn)%8,turn%2?'meal':a,frame),scene===3?.84:1.25,scene===3?-1.6:-1.69,scene===3?.52:.29,Math.PI],
   [person((scene+4+turn)%8,turn%2?'read':b,frame),3.13,-.07,.17,0]);
  if(scene!==0){list.push([person((scene+6+turn)%8,scene===2?'play':'feed',frame),-2.92,2.36,.20,-1.57],[turtle,2.35+.04*Math.sin(t*.2),2.11,.20,-.4])}
 }else{
  // One visible sleeping resident in the bed; a single quiet angler in the pavilion/courtyard.
  list.push([sleepMesh,scene===3?-.35:-.40,scene===3?-2.62:-2.47,scene===3?.86:.65,0]);
  if(scene===3)list.push([person(6,'fishbridge',0),.12,2.72,.90,Math.PI]);
  else list.push([person(scene+2,'fish',0),-3.13,1.32,.20,-1.57]);
 }
 for(let i=0;i<5;i++){let a=t*(light===2?.16:.35)+i*1.256,rx=1.15+(i%3)*.33,rz=.52+(i%2)*.31,x=.02+rx*Math.cos(a),z=1.22+rz*Math.sin(a);list.push([fishMeshes[i][frame],x,z,-.080,Math.atan2(rx*Math.sin(a),rz*Math.cos(a)),light===2?[.44,.63,.85]:undefined])}
 return list
}
lampGlow=buildLights();wanderRoutes=routes();

// Separate pond surface: a low-resolution reflected scene, wave normals, depth tint and shore caustics.
// Meshes are reused; the extra reflection pass is throttled and the render target is capped for phones.
const WATER_VERTEX=`attribute vec3 p;
uniform mediump vec2 cam;uniform vec2 fit;uniform mediump float level;varying mediump vec3 world;
void main(){world=p;float u=p.x*cam.x-p.z*cam.y,v=p.x*cam.y+p.z*cam.x;
float sy=(p.y-1.)*cos(level)-v*sin(level),depth=v*cos(level)+(p.y-1.)*sin(level);
gl_Position=vec4(u*fit.x,sy*fit.y,-depth/35.,1.);}`;
const WATER_FRAGMENT=`precision mediump float;
varying mediump vec3 world;uniform vec2 viewport;uniform mediump vec2 cam;uniform mediump float level;uniform float clock,season,day,reflectOK;uniform sampler2D reflected;
float sd(vec2 p,vec2 c,vec2 r){return (length((p-c)/r)-1.)*min(r.x,r.y);}
float noise(vec2 p){return fract(sin(dot(p,vec2(37.13,57.71)))*437.3);}
void main(){
 vec2 p=world.xz;float t=clock;
 float shore=-sd(p,vec2(.02,1.22),vec2(2.65,1.88));
 float deep=smoothstep(.02,1.22,shore);
 float w1=sin(dot(p,vec2(8.2,13.7))+t*1.75),w2=sin(dot(p,vec2(19.0,-9.1))-t*1.05),w3=sin(dot(p,vec2(-4.4,23.3))+t*1.2);
 float swell=sin(dot(p,vec2(2.6,3.2))-t*.7);
 vec3 N=normalize(vec3(.09*w1+.045*w2+.025*swell,1.,.09*w3+.065*w1));
 vec3 V=normalize(vec3(cam.y*cos(level),sin(level),cam.x*cos(level)));
 float fres=.10+.65*pow(1.-clamp(dot(N,V),0.,1.),3.);
 vec3 shallow=vec3(.37,.74,.65),abyss=vec3(.035,.38,.43);
 if(season>1.5&&season<2.5){shallow=vec3(.43,.65,.55);abyss=vec3(.045,.34,.38);}
 if(season>2.5){shallow=vec3(.52,.74,.77);abyss=vec3(.12,.41,.55);}
 vec3 sky=vec3(.67,.84,.91),horizon=vec3(.37,.60,.69);
 if(day>.5&&day<1.5){shallow*=vec3(1.02,.87,.68);abyss*=vec3(.95,.83,.70);sky=vec3(.95,.65,.41);horizon=vec3(.53,.44,.54);}
 if(day>1.5){shallow=vec3(.10,.26,.35);abyss=vec3(.024,.097,.19);sky=vec3(.23,.37,.54);horizon=vec3(.07,.16,.29);}
 // Interference patterns on the visible shallow bottom, subtle mineral texture and soft underwater shadow.
 float c=pow(max(0.,cos(p.x*15.+sin(p.y*12.+t*.65)*2.2)*sin(p.y*20.+sin(p.x*9.-t*.6)*1.5)),5.);
 float grains=noise(floor(p*37.));
 vec3 col=mix(shallow,abyss,deep);
 col+=vec3(.16,.19,.14)*c*(1.-deep)*(.25+.75*step(day,1.5));
 col*=.92+.045*w1+.04*w2+.035*swell+.03*grains;
 vec2 uv=gl_FragCoord.xy/viewport;
 vec2 distortion=vec2(w1*.0045+w2*.0018,w3*.0038+swell*.0025);
 vec4 r=texture2D(reflected,clamp(uv+distortion,.002,.998));
 float reflWeight=clamp(.30+fres+.04*w2,0.,.78);
 vec3 reflectedSky=mix(horizon,sky,.46+.18*swell);
 vec3 surface=mix(reflectedSky,r.rgb,clamp(r.a*reflectOK,0.,1.));
 col=mix(col,surface,reflWeight);
 // Reflect the lit sky with narrow fragmented glints, not a painted white strip.
 float track=exp(-pow((p.x*cam.x-p.y*cam.y+.35)*.56,2.));
 float sparkle=pow(max(0.,.48*w1+.34*w2+.30*w3),9.);
 vec3 shine=day>1.5?vec3(.19,.31,.49):(day>.5?vec3(.95,.54,.24):vec3(.83,.97,1.));
 col+=shine*sparkle*track*(day>1.5?.20:.32);
 float shimmer=pow(max(0.,.55*w1+.45*w3),7.);
 col+=shine*shimmer*(.025+.035*track);
 float rim=(1.-smoothstep(.035,.22,abs(shore)))*(.55+.45*w2);
 col+=mix(vec3(.10,.21,.18),vec3(.055,.09,.14),step(1.5,day))*rim;
 gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`;
function initWater(){
 if(waterProgram!==null)return !!waterProgram;
 try{let shaders=[];for(let [type,src] of [[gl.VERTEX_SHADER,WATER_VERTEX],[gl.FRAGMENT_SHADER,WATER_FRAGMENT]]){let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));shaders.push(sh)}
 let wp=gl.createProgram();for(let sh of shaders)gl.attachShader(wp,sh);gl.linkProgram(wp);for(let sh of shaders)gl.deleteShader(sh);if(!gl.getProgramParameter(wp,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(wp));waterProgram=wp;
 for(let k of ['cam','fit','level','viewport','clock','season','day','reflectOK','reflected'])waterUniforms[k]=gl.getUniformLocation(wp,k);return true
 }catch(e){waterProgram=false;console.warn('Water shader unavailable:',e);return false}
}
function freeReflection(){if(!reflection)return;gl.deleteFramebuffer(reflection.fb);gl.deleteTexture(reflection.tex);gl.deleteRenderbuffer(reflection.rb);reflection=null}
function getReflection(){let ratio=Math.min(.60,800/Math.max(C.width,C.height));let w=Math.max(32,Math.round(C.width*ratio)),h=Math.max(32,Math.round(C.height*ratio));if(reflection&&reflection.w===w&&reflection.h===h)return reflection;freeReflection();let fb=gl.createFramebuffer(),tex=gl.createTexture(),rb=gl.createRenderbuffer();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);let ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);reflectionStamp=-100;return reflection={fb,tex,rb,w,h,ok}}
function meshBuffer(m){let b=buffers.get(m);if(!b){let data=new Float32Array(m.length*27),o=0;for(let f of m)for(let p of [f.a,f.b,f.c]){data.set(p,o);data.set(f.n,o+3);data.set(f.k,o+6);o+=9}b={buf:gl.createBuffer(),n:data.length/9};gl.bindBuffer(gl.ARRAY_BUFFER,b.buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);buffers.set(m,b)}return b}
function drawMeshes(list,tint,mirrored){gl.useProgram(prog);gl.uniform2f(uniforms.cam,ca,sa);gl.uniform2f(uniforms.fit,2*scale/W,2*scale/H);gl.uniform1f(uniforms.level,pitch);gl.uniform1f(uniforms.mirror,mirrored?1:0);
 for(let [m,x,z,y,r,override] of list){if(mirrored&&y<-.07)continue;gl.uniform3fv(uniforms.tint,override||tint);let b=meshBuffer(m);gl.bindBuffer(gl.ARRAY_BUFFER,b.buf);for(let [i,n] of ['p','n','k'].entries()){let loc=gl.getAttribLocation(prog,n);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,36,i*12)}gl.uniform2f(uniforms.shift,x,z);gl.uniform2f(uniforms.rot,Math.cos(r),Math.sin(r));gl.uniform1f(uniforms.elev,y);gl.drawArrays(gl.TRIANGLES,0,b.n)}}
function drawWebGL(list,tint){
 if(!initWater()){gl.viewport(0,0,C.width,C.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);drawMeshes([[trayMesh,0,0,0,0],...list,[waterMesh,0,0,0,0]],tint,false);return}
 let r=getReflection(),now=performance.now();
 if(r.ok&&(dirty||drag.size||now-reflectionStamp>125)){gl.bindFramebuffer(gl.FRAMEBUFFER,r.fb);gl.viewport(0,0,r.w,r.h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);drawMeshes(list,tint,true);gl.bindFramebuffer(gl.FRAMEBUFFER,null);reflectionStamp=now}
 gl.viewport(0,0,C.width,C.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);drawMeshes([[trayMesh,0,0,0,0],...list],tint,false);
 gl.useProgram(waterProgram);let u=waterUniforms;gl.uniform2f(u.cam,ca,sa);gl.uniform2f(u.fit,2*scale/W,2*scale/H);gl.uniform1f(u.level,pitch);gl.uniform2f(u.viewport,C.width,C.height);gl.uniform1f(u.clock,time%600);gl.uniform1f(u.season,season);gl.uniform1f(u.day,light);gl.uniform1f(u.reflectOK,r.ok?1:0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,r.tex);gl.uniform1i(u.reflected,0);
 let b=meshBuffer(waterMesh);gl.bindBuffer(gl.ARRAY_BUFFER,b.buf);let loc=gl.getAttribLocation(waterProgram,'p');for(let name of ['p','n','k']){let a=gl.getAttribLocation(prog,name);if(a!==loc)gl.disableVertexAttribArray(a)}gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,36,0);gl.drawArrays(gl.TRIANGLES,0,b.n);
}
// Non-WebGL devices retain a layered pond, softly distorted architectural reflections and fine ripples.
function paintCanvasWater(){
 let pts=pondBoundary.map(project);ctx.save();ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.clip();
 const c=project([.02,WATER_Y,1.22]),g=ctx.createRadialGradient(c[0],c[1],scale*.25,c[0],c[1],scale*2.75);
 let colors=light===2?['#102b43','#1a4156','#42667b']:light===1?['#24535c','#4e867f','#b1ab7f']:season===3?['#317a94','#75b8bf','#b9ded6']:['#225f70','#4f9f99','#a6d7be'];g.addColorStop(0,colors[0]);g.addColorStop(.55,colors[1]);g.addColorStop(1,colors[2]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 let poly=(ps,color,alpha)=>{ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();ps.map(p=>project([p[0],2*WATER_Y-p[1],p[2]])).forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill()};
 // Render reflected silhouettes in short bands to break their edges into wavelets.
 for(let [x,z,w,d,h] of [[.44,-2.15,3.36,2.1,1.75]]){
 for(let j=0;j<19;j++){let y=.23+h*j/19,Y=.23+h*(j+1)/19,dx=.055*Math.sin(j*2.4+x);poly([[x-w/2+dx,y,z+d/2],[x+w/2+dx,y,z+d/2],[x+w/2+dx,Y,z+d/2],[x-w/2+dx,Y,z+d/2]],light===2?'#668da3':'#e0c9a1',light===2?.24:.25);if(light===2&&lamps&&j<14)poly([[x-.4+dx,y,z+d/2],[x+.4+dx,y,z+d/2],[x+.4+dx,Y,z+d/2],[x-.4+dx,Y,z+d/2]],'#ffbc64',.43)}
 poly([[x-w*.6,h+.24,z+d*.62],[x+w*.6,h+.24,z+d*.62],[x+w*.4,h+.95,z],[x-w*.4,h+.95,z]],'#36505a',.32);
 }
 // Visible underwater stones and refracted caustic patterns.
 for(let i=0;i<24;i++){let a=i*2.399,r=.35+.62*(i%7)/6,x=.02+2.3*r*Math.cos(a),z=1.22+1.6*r*Math.sin(a),p=project([x,WATER_Y,z]);ctx.globalAlpha=.23;ctx.fillStyle=['#4d7776','#b2b7a2','#6e8c80'][i%3];ctx.beginPath();ctx.ellipse(p[0],p[1],scale*(.08+i%4*.022),scale*.045,0,0,Math.PI*2);ctx.fill()}
 ctx.globalAlpha=1;let seed=151;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<165;i++){let x=(rand()-.5)*5.9,z=1.22+(rand()-.5)*4.4,l=.08+rand()*.40;let a=project([x,WATER_Y,z]),b=project([x+l,WATER_Y,z+.025]),m=project([x+l*.53,WATER_Y,z+.025+.018*Math.sin(i)]);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.quadraticCurveTo(m[0],m[1],b[0],b[1]);ctx.lineWidth=.45+rand()*.65;ctx.strokeStyle=light===2?'rgba(155,198,232,.17)':light===1?'rgba(255,221,170,.23)':'rgba(219,254,246,.27)';ctx.stroke()}
 ctx.restore();
}

// The non-WebGL path caches the garden and its depth map. Moving figures/fish do not repaint
// tens of thousands of static roof and landscape triangles for every animation frame.
let canvasCache=null;
function drawCanvasFallback(list,tint){
 const key=[W,H,C.width,C.height,yaw,pitch,zoom,light,scene,lamps].join(':');
 const sun=unit([-.45,.85,.65]),cell=2,dw=Math.ceil(W/cell),dh=Math.ceil(H/cell);
 function faces(items){let out=[];for(let [m,x,z,y,r,override] of items){let lt=override||tint,c=Math.cos(r),s=Math.sin(r);for(let f of m){let ps=[f.a,f.b,f.c].map(p=>project([p[0]*c-p[2]*s+x,p[1]+y,p[0]*s+p[2]*c+z]));let area=(ps[1][0]-ps[0][0])*(ps[2][1]-ps[0][1])-(ps[1][1]-ps[0][1])*(ps[2][0]-ps[0][0]);if(Math.abs(area)<.025)continue;out.push({isWater:m===waterMesh,ps,d:(ps[0][2]+ps[1][2]+ps[2][2])/3,area,col:f.k.map((v,i)=>Math.round(v*lt[i]*(.67+.33*Math.max(0,dot(f.n,sun)))*255))})}}return out.sort((a,b)=>a.d-b.d)}
 function paint(f,stroke){ctx.beginPath();ctx.moveTo(f.ps[0][0],f.ps[0][1]);ctx.lineTo(f.ps[1][0],f.ps[1][1]);ctx.lineTo(f.ps[2][0],f.ps[2][1]);ctx.closePath();ctx.fillStyle='rgb('+f.col.join(',')+')';ctx.fill();if(stroke){ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.25;ctx.stroke()}}
 if(!canvasCache||canvasCache.key!==key){
  ctx.clearRect(0,0,W,H);for(let f of faces([[trayMesh,0,0,0,0]]))paint(f,true);paintCanvasWater();const depth=new Float32Array(dw*dh);depth.fill(-Infinity);
  for(let f of faces([list[0],[waterMesh,0,0,0,0]])){if(!f.isWater)paint(f,true);let [a,b,c]=f.ps;
   let minx=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0])/cell)),maxx=Math.min(dw-1,Math.floor(Math.max(a[0],b[0],c[0])/cell)),miny=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])/cell)),maxy=Math.min(dh-1,Math.floor(Math.max(a[1],b[1],c[1])/cell));
   for(let yy=miny;yy<=maxy;yy++)for(let xx=minx;xx<=maxx;xx++){let px=(xx+.5)*cell,py=(yy+.5)*cell,u=((px-a[0])*(c[1]-a[1])-(py-a[1])*(c[0]-a[0]))/f.area,v=((b[0]-a[0])*(py-a[1])-(b[1]-a[1])*(px-a[0]))/f.area;if(u>=-.025&&v>=-.025&&u+v<=1.025){let dd=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]);let index=yy*dw+xx;if(dd>depth[index])depth[index]=dd}}
  }
  canvasCache={key,depth,pixels:ctx.getImageData(0,0,C.width,C.height)};
 }else ctx.putImageData(canvasCache.pixels,0,0);
 const depth=canvasCache.depth;
 for(let f of faces(list.slice(1))){let x=Math.floor((f.ps[0][0]+f.ps[1][0]+f.ps[2][0])/(3*cell)),y=Math.floor((f.ps[0][1]+f.ps[1][1]+f.ps[2][1])/(3*cell));if(x<0||x>=dw||y<0||y>=dh)continue;if(f.d>=depth[y*dw+x]-.085)paint(f,false)}
}
function draw(){if(!W||!H)return;ca=Math.cos(yaw);sa=Math.sin(yaw);cp=Math.cos(pitch);sp=Math.sin(pitch);scale=Math.min(W/12.3,H/10.45)*zoom;let tint=[[1,1,1],[1,.83,.64],[.34,.47,.68]][light],list=instances();
if(gl)drawWebGL(list,tint);
else if(ctx){drawCanvasFallback(list,tint)}
if(dirty||motion||drag.size){const anchors=[[-2.65,2.18,-.8],[1.55,3.15,-2.15],[2.5,1.1,.35],[0,1.02,2.9]];
const placed=[];[...pins.children].forEach((b,i)=>{if(b.hidden)return;let p=project([.44,3.05,-2.15]),x=Math.max(52,Math.min(W-52,p[0])),y=Math.max(34,Math.min(H-8,p[1]));for(let j=0;j<8&&placed.some(([px,py])=>Math.abs(px-x)<98&&Math.abs(py-y)<29);j++){y-=30;if(y<32){y=Math.min(H-8,p[1]+30*(j+1));x=Math.max(52,Math.min(W-52,x+(i%2?17:-17)))}}placed.push([x,y]);b.style.left=x+'px';b.style.top=y+'px'});}dirty=false}
function wake(){if(!dead&&visible&&!document.hidden&&!host.hidden&&host.isConnected&&!raf)raf=requestAnimationFrame(frame)}
let renderCost=120;
function frame(t){raf=0;if(dead||!host.isConnected||host.hidden||document.hidden||!visible){last=0;return}let step=gl?33:Math.max(160,Math.min(1250,renderCost*1.35));if(!last||t-last>=step){let dt=last?Math.min(1.0,(t-last)/1000):0;last=t;if(activity)time+=dt;if(motion&&!drag.size)yaw+=dt*.095;if(cycle&&!drag.size){cycleTime+=dt;if(cycleTime>=32){cycleTime=0;replaceScene((scene+1)%4)}}if(lightMode>=3){dayTime+=dt;let hour=lightMode===3?new Date().getHours():Math.floor(dayTime/15)%24,mode=hour>=19||hour<6?2:hour>=17?1:0;if(light!==mode){light=mode;sync()}}let a=Date.now();draw();renderCost=Date.now()-a}if(activity||motion||cycle||lightMode>=3||dirty)wake()}
function resize(){let b=C.getBoundingClientRect();if(!b.width||!b.height)return;W=b.width;H=b.height;let d=Math.min(devicePixelRatio||1,1.5);C.width=Math.round(W*d);C.height=Math.round(H*d);canvasCache=null;if(ctx)ctx.setTransform(d,0,0,d,0,0);dirty=true;wake()}
function sync(){ctrl('motion').textContent=motion?T('自轉：開','Rotate: on','បង្វិល៖ បើក'):T('自轉：關','Rotate: off','បង្វិល៖ បិទ');ctrl('motion').setAttribute('aria-pressed',String(motion));ctrl('light').value=String(lightMode);ctrl('scene').value=String(scene);ctrl('cycle').textContent=cycle?T('輪播：開','Cycle: on','ប្ដូរ៖ បើក'):T('輪播：關','Cycle: off','ប្ដូរ៖ បិទ');ctrl('cycle').setAttribute('aria-pressed',String(cycle));ctrl('layout').value=layout;
ctrl('life').textContent=activity?T('人物：動態','Life: on','ចលនា៖ បើក'):T('人物：靜態','Life: off','ចលនា៖ បិទ');ctrl('life').setAttribute('aria-pressed',String(activity));
ctrl('lamps').hidden=light===0&&lightMode<3;ctrl('lamps').textContent=lamps?T('夜燈：開','Lights: on','ភ្លើង៖ បើក'):T('夜燈：關','Lights: off','ភ្លើង៖ បិទ');ctrl('lamps').setAttribute('aria-pressed',String(lamps));
ctrl('zoom').textContent=Math.round(zoom*100)+'%';q('.view').style.background=['radial-gradient(ellipse at 50% 38%,#fcf8ef 0%,#e9e4d8 62%,#b5bfb5 100%)','radial-gradient(ellipse,#f6dfbc,#b5a6a3)','radial-gradient(ellipse,#40576b,#182b40)'][light];if(!drag.size)try{localStorage.setItem(key,JSON.stringify({motion,lightMode,scene,cycle,lamps,layout,activity}))}catch(_){}q('.note').textContent=T('拖曳旋轉 · 雙指縮放 · '+names[scene][0]+' · '+['日間生活','黃昏休憩','夜間休息'][light],'Drag to orbit · pinch to zoom · '+names[scene][1],'អូសដើម្បីបង្វិល · '+names[scene][2]);dirty=true;wake()}
function select(i){if(layout==='house'&&scene!==i)replaceScene(i);focus=i;if(motion){motion=false;sync()}[...pins.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));q('.sub').hidden=false;q('.sub').replaceChildren();for(let it of groups[i].items){let b=document.createElement('button');b.textContent=it.ic+' '+it.name;b.onclick=()=>open(groups[i].id,it.k);q('.sub').append(b)}[...q('.groups').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}
groups.forEach((g,i)=>{let b=document.createElement('button');b.textContent=g.icon+' '+g.name;b.onclick=()=>select(i);q('.groups').append(b);if(i<8){let p=document.createElement('button');p.textContent=g.short||g.name;p.onclick=()=>select(i);pins.append(p)}});
// Layout preferences do not affect original navigation anchors; the direct buttons bypass category selection.
const direct=q('.direct');for(const g of groups)for(const it of g.items){let b=document.createElement('button');b.textContent=it.ic+' '+it.name;b.onclick=()=>open(g.id,it.k);direct.append(b)}
function applyLayout(){const v=q('.view');pins.hidden=layout!=='house';[...pins.children].forEach((b,i)=>b.hidden=i!==scene);q('.groups').hidden=layout!=='house';direct.hidden=layout==='house'||layout==='scene';if(layout==='above')v.before(direct);if(layout==='below')v.after(direct);q('.sub').hidden=layout!=='house'||focus<0}
function replaceScene(n){if(n===scene)return;let oldMeshes=[staticMesh,trayMesh,waterMesh,lampGlow,...people.values()];if(gl)for(let m of oldMeshes){let b=buffers.get(m);if(b)gl.deleteBuffer(b.buf);buffers.delete(m)}people.clear();scene=n;season=[3,2,0,1][scene];staticMesh=buildGarden();lampGlow=buildLights();wanderRoutes=routes();cycleTime=0;canvasCache=null;reflectionStamp=-100;focus=-1;applyLayout();sync()}
ctrl('scene').onchange=e=>replaceScene(+e.target.value);ctrl('cycle').onclick=()=>{cycle=!cycle;cycleTime=0;sync()};ctrl('layout').onchange=e=>{layout=e.target.value;applyLayout();sync()};ctrl('lamps').onclick=()=>{lamps=!lamps;sync()};ctrl('life').onclick=()=>{activity=!activity;last=0;sync()};
ctrl('motion').onclick=()=>{motion=!motion;last=0;sync()};ctrl('light').onchange=e=>{lightMode=+e.target.value;if(lightMode<3)light=lightMode;else {dayTime=120;let hour=lightMode===3?new Date().getHours():8;light=hour>=19||hour<6?2:hour>=17?1:0}sync()};ctrl('minus').onclick=()=>{zoom=Math.max(.65,zoom-.1);sync()};ctrl('plus').onclick=()=>{zoom=Math.min(2,zoom+.1);sync()};ctrl('reset').onclick=()=>{zoom=1;yaw=.32;pitch=.72;sync()};
C.addEventListener('pointerdown',e=>{drag.set(e.pointerId,[e.clientX,e.clientY]);try{C.setPointerCapture(e.pointerId)}catch(_){}if(drag.size===2){let [a,b]=[...drag.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}wake()});C.addEventListener('pointermove',e=>{if(!drag.has(e.pointerId))return;let a=drag.get(e.pointerId);drag.set(e.pointerId,[e.clientX,e.clientY]);if(drag.size===2){let [u,v]=[...drag.values()],n=Math.hypot(u[0]-v[0],u[1]-v[1]);zoom=Math.max(.65,Math.min(2,zoom*n/Math.max(1,pinch)));pinch=n}else{yaw+=(e.clientX-a[0])*.009;pitch=Math.max(.25,Math.min(1.15,pitch+(e.clientY-a[1])*.006))}sync()});for(let e of ['pointerup','pointercancel','lostpointercapture'])C.addEventListener(e,x=>{drag.delete(x.pointerId);pinch=0;dirty=true;wake()});C.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.65,Math.min(2,zoom*Math.exp(-e.deltaY*.002)));sync()},{passive:false});
const ro=new ResizeObserver(resize);ro.observe(C);const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible){dirty=true;wake()}else{cancelAnimationFrame(raf);raf=0;last=0}});io.observe(host);const vis=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;last=0}else{dirty=true;wake()}};document.addEventListener('visibilitychange',vis);q('.note').textContent=T('拖曳旋轉 · 雙指縮放 · 可選房屋標籤或獨立選單','Drag to orbit · pinch to zoom · choose menu layout','អូសដើម្បីបង្វិល · ជ្រើសរចនាប័ទ្មម៉ឺនុយ');
applyLayout();sync();resize();
return {stop(){dead=true;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();document.removeEventListener('visibilitychange',vis);if(gl){for(let b of buffers.values())gl.deleteBuffer(b.buf);gl.deleteProgram(prog);if(waterProgram)gl.deleteProgram(waterProgram);freeReflection();gl.getExtension('WEBGL_lose_context')?.loseContext()}sh.replaceChildren()},resume(){last=0;dirty=true;resize();wake()}};
}};
})();
// GA EXP integration — the original business modules and card layout remain untouched.
(()=>{'use strict';
const d=document,H=d.documentElement;
if(window.VRTFiberHome||new URLSearchParams(location.search).get('fv')==='off')return;
const KEY='vrt_fiber_home_v2_ga_curtain',lang=()=>{let l=window.GA?.lang||localStorage.getItem('ac_ga_exp_lang')||H.lang||'zh';return l.startsWith('en')?'en':l.startsWith('km')?'km':'zh'},T=(z,e,k)=>lang()==='en'?e:lang()==='km'?k:z;
const defs=[
 ['雪景暖屋','Snow cabin','ផ្ទះព្រិល','🛠',['maintenance.html','facility.html']],
 ['紅楓溫泉','Maple retreat','ផ្ទះស្លឹកក្រហម','📦',['procurement.html','receiving.html']],
 ['田園茅屋','Rustic cottage','ផ្ទះជនបទ','💳',['expense.html','damage.html']],
 ['中式水榭','Pond pavilion','សាលាទឹក','🚐',['fuel.html','trip','etc']]
];
let box,curtain,host,button,sel,title,view=null,grid,closed=false,delay=0,signature='',queued=0,timer=0,fullWasClosed=false;
try{closed=localStorage.getItem(KEY+'_closed')==='1';delay=+localStorage.getItem(KEY)||0}catch(_){}
const storage=(k,v)=>{try{localStorage.setItem(k,String(v))}catch(_){}};
function collect(){const groups=defs.map((a,i)=>({id:String(i),name:T(a[0],a[1],a[2]),short:T(a[0],a[1],a[2]),icon:a[3],items:[]}));
 for(const a of grid.querySelectorAll('a.card[href]')){const href=a.getAttribute('href'),u=new URL(href,location.href),file=u.searchParams.get('tab')||u.pathname.split('/').pop();let i=defs.findIndex(entry=>entry[4].includes(file));if(i<0)i=3;groups[i].items.push({ic:a.querySelector('.card-ico')?.textContent.trim()||'↗',name:a.querySelector('.card-name')?.textContent.trim()||a.textContent.trim(),k:href})}return groups}
function openModule(id,href){const a=[...grid.querySelectorAll('a.card[href]')].find(a=>a.getAttribute('href')===href);if(a){window.VRTMenuFullscreen?.exit?.();a.click()}}
function refresh(){if(!box||closed||!grid)return;const groups=collect(),newSig=JSON.stringify([lang(),groups]);if(view&&newSig===signature){view.resume();return}if(view)view.stop();signature=newSig;
 try{view=window.VRTGaGardenHouse.mount(host,groups,openModule,'ga',T)}catch(e){console.warn('GA EXP courtyard:',e);host.replaceChildren();const p=d.createElement('p');p.textContent=T('3D 無法啟動，請直接使用下方原選單。','3D unavailable. Use the original menu below.','ប្រើម៉ឺនុយខាងក្រោម។');if(host.shadowRoot)host.shadowRoot.replaceChildren(p);else host.append(p);view=null}}
function arm(){clearTimeout(timer);if(!delay||closed||d.hidden||box?.classList.contains('vrt-menu-full'))return;timer=setTimeout(()=>{if(d.querySelector('dialog[open]')||box?.contains(d.activeElement)&&d.activeElement?.matches('select,input,textarea')){arm();return}setCurtain(true,false)},delay*1000)}
function setCurtain(value,persist=false){closed=!!value;if(persist)storage(KEY+'_closed',closed?'1':'0');if(!box)return;box.dataset.vfhCollapsed=closed?'1':'0';curtain.hidden=closed;curtain.inert=closed;curtain.setAttribute('aria-hidden',String(closed));button.setAttribute('aria-expanded',String(!closed));button.textContent=closed?T('展開 ▾','Expand ▾','បើក ▾'):T('收起 ▴','Collapse ▴','បិទ ▴');if(!closed)requestAnimationFrame(refresh);arm()}
window.VRTFiberHome={version:'20270101.courtyard1',setCurtain,setTemporaryCurtain:v=>setCurtain(v,false),fullscreenCurtain(active){if(active){fullWasClosed=closed;if(closed)setCurtain(false,false)}else if(fullWasClosed){fullWasClosed=false;setCurtain(true,false)}}};
function label(){title.textContent=T('GA EXP · 3D 四季房屋','GA EXP · 3D courtyard homes','GA EXP · ផ្ទះ 3D');for(let o of sel.options)o.textContent=+o.value?T(o.value+'秒收起',o.value+'s collapse',o.value+'s'):T('永遠顯示','Always visible','បង្ហាញជានិច្ច');button.textContent=closed?T('展開 ▾','Expand ▾','បើក ▾'):T('收起 ▴','Collapse ▴','បិទ ▴')}
function init(){if(box)return;grid=d.querySelector('.grid');if(!grid)return;
 const css=d.createElement('style');css.textContent='#ga-house-menu{box-sizing:border-box;width:100%;min-width:0;overflow:hidden;border:1px solid #9da9a9;border-radius:15px;background:#172d3d;color:#e8f1ed;padding:9px;margin:9px 0 15px}#ga-house-menu .vfh-top{display:flex;align-items:center;gap:6px;margin:0 0 8px}#ga-house-menu .vfh-top strong{font-size:16px;flex:1;line-height:1.25}#ga-house-menu .vfh-buttons{display:flex;gap:4px}#ga-house-menu .vfh-buttons button,#ga-house-menu select{border:1px solid #92a9af;border-radius:8px;color:#e9f3eb;background:#284858;padding:7px 9px;font-size:12px;font-weight:700;min-height:38px;cursor:pointer}#ga-house-menu[data-vfh-collapsed="1"] .vfh-top{margin:0}#ga-house-menu .vfh-curtain[hidden]{display:none!important}#ga-house-menu .vfh-curtain-inner{min-height:0;display:block}#ga-house-menu.vrt-menu-full .vfh-curtain{display:block!important;flex:1;overflow:auto}#ga-house-menu.vrt-menu-full .vfh-curtain-inner{height:auto!important;display:block!important}#ga-house-menu .vrt-menu-fs-btn{min-width:36px}';d.head.append(css);
 box=d.createElement('section');box.id='ga-house-menu';box.className='vfh';Object.assign(box.dataset,{fx:'off',vt:'off',noswipe:'1',nobrick:'1'});box.innerHTML='<div class="vfh-top"><strong></strong><div class="vfh-buttons"><select class="vfh-curtain-select" aria-label="Auto collapse"><option value="0"></option><option value="30"></option><option value="35"></option><option value="40"></option><option value="60"></option></select><button type="button" aria-controls="vfh-curtain-body"></button></div></div><div id="vfh-curtain-body" class="vfh-curtain"><div class="vfh-curtain-inner"><div id="ga-garden-host" data-noswipe="1"></div></div></div>';
 title=box.querySelector('strong');sel=box.querySelector('select');sel.value=String([0,30,35,40,60].includes(delay)?delay:0);sel.onchange=()=>{delay=+sel.value;storage(KEY,delay);arm()};button=box.querySelector('button[aria-controls="vfh-curtain-body"]');curtain=box.querySelector('.vfh-curtain');host=box.querySelector('#ga-garden-host');button.onclick=()=>{setCurtain(!closed,true);if(closed&&box.classList.contains('vrt-menu-full'))window.VRTMenuFullscreen?.exit?.()};
 (grid.previousElementSibling?.matches('.sec,.sect')?grid.previousElementSibling:grid).before(box);label();setCurtain(closed);
 const schedule=()=>{if(queued)return;queued=requestAnimationFrame(()=>{queued=0;label();if(!closed&&JSON.stringify([lang(),collect()])!==signature)refresh()})};
 new MutationObserver(schedule).observe(grid,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['href']});new MutationObserver(schedule).observe(H,{attributes:true,attributeFilter:['lang']});
 for(const e of ['pointerdown','keydown','wheel','touchstart','scroll'])d.addEventListener(e,arm,{passive:true,capture:true});d.addEventListener('visibilitychange',arm);
 window.VRTMenuFullscreen?.scan?.()
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
