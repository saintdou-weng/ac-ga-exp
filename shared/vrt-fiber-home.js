(()=>{'use strict';
if(window.VRTGaGardenHouse)return;
window.VRTGaGardenHouse={mount(host,groups,open,platform,T){
const title=T('四季連通島 · 3D 房屋','Four gardens · 3D island','សួនបុរាណ · ផ្ទះ 3D');
const sh=host.shadowRoot||host.attachShadow({mode:'open'});
sh.innerHTML='<style>:host{display:block;min-width:0}:host([hidden]){display:none!important}*{box-sizing:border-box}.shell{border:1px solid #9fae9f;border-radius:13px;overflow:hidden;background:#e5e8de;color:#2d413a;font:13px system-ui,sans-serif}.bar,.links{display:flex;gap:5px;flex-wrap:wrap;align-items:center;padding:8px;background:#f5f4ec}.bar strong{font-size:15px;margin-right:auto}.bar button,.bar select,.links button{min-height:40px;font:inherit;border:1px solid #aabbb2;border-radius:7px;padding:7px 9px;background:#fff;color:#304c43;cursor:pointer}.bar button[aria-pressed=true],.links button[aria-pressed=true]{background:#35675d;color:white}.view{position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 40%,#faf8ef,#c9d3c5)}.view canvas{display:block;width:100%;height:clamp(385px,108vw,655px);touch-action:none}.pins{position:absolute;inset:0;pointer-events:none}.pins button{position:absolute;transform:translate(-50%,-100%);pointer-events:auto;max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:1px solid #e9f2e7;background:#203d37e9;color:white;border-radius:8px;padding:7px 9px;font:700 12px system-ui;cursor:pointer}.note{padding:6px 9px;font-size:11px;background:#f5f4ec}.sub{border-top:1px solid #cbd0c6}.sub[hidden],.direct[hidden],.groups[hidden],.pins[hidden],.bar button[hidden]{display:none!important}.direct{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))} .bar select[data-a=scene]{flex:1;min-width:135px;font-weight:700}.direct button{min-height:44px;font-weight:650}.bar select{max-width:100%}@media(max-width:520px){.direct{grid-template-columns:repeat(2,minmax(0,1fr))}}.groups,.sub{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}.sub button{background:#e9f1e6;font-weight:700}.groups button{min-height:44px}.pins button[hidden]{display:none!important}.pins button[aria-pressed=true]{background:#a44d2e;border-color:#fff3d5}@media(max-width:520px){.groups,.sub{grid-template-columns:repeat(2,minmax(0,1fr))}.bar strong{width:100%;margin-bottom:2px}.pins button{font-size:11px;max-width:112px;padding:6px 7px}}:host-context(.vrt-menu-full) .view canvas{height:clamp(300px,67dvh,850px)}</style><div class="shell"><div class="bar"><strong></strong><button data-a="motion"></button><button data-a="life"></button><select data-a="scene" aria-label="House"><option value="-1"></option><option value="0"></option><option value="1"></option><option value="2"></option><option value="3"></option></select><button data-a="cycle"></button><select data-a="season" aria-label="Season"><option value="4"></option><option value="0"></option><option value="1"></option><option value="2"></option><option value="3"></option><option value="5"></option></select><select data-a="light"><option value="0"></option><option value="1"></option><option value="2"></option><option value="3"></option><option value="4"></option></select><button data-a="lamps" hidden></button><select data-a="layout" aria-label="Menu layout"><option value="house"></option><option value="above"></option><option value="below"></option><option value="scene"></option></select><button data-a="minus">−</button><span data-a="zoom">100%</span><button data-a="plus">＋</button><button data-a="reset">1:1</button></div><div class="links direct" hidden></div><div class="view" data-noswipe="1"><canvas data-noswipe="1"></canvas><div class="pins"></div></div><div class="links groups"></div><div class="links sub" hidden></div><div class="note"></div></div>';
const q=s=>sh.querySelector(s),ctrl=n=>q('[data-a="'+n+'"]'),pins=q('.pins');let C=q('canvas');q('strong').textContent=title;C.setAttribute('aria-label',title);
[['日景','Day','ថ្ងៃ'],['夕陽','Dusk','ល្ងាច'],['夜景','Night','យប់'],['本地時間','Local time','ម៉ោងក្នុងស្រុក'],['日夜循環','Day/night cycle','វដ្តថ្ងៃយប់']].forEach((v,i)=>ctrl('light').options[i].textContent=T(...v));
const names=[['雪景暖屋','Snow cabin','ផ្ទះព្រិល'],['紅楓溫泉','Maple retreat','ផ្ទះស្លឹកក្រហម'],['田園茅屋','Rustic cottage','ផ្ទះជនបទ'],['中式水榭','Pond pavilion','សាលាទឹក']];const allName=['全島總覽','Entire island','កោះទាំងមូល'];[allName,...names].forEach((v,i)=>ctrl('scene').options[i].textContent=T(...v));[['各區原景','District climate','ទេសភាពដើម'],['春季','Spring','និទាឃរដូវ'],['夏季','Summer','រដូវក្តៅ'],['秋季','Autumn','រដូវស្លឹកឈើជ្រុះ'],['冬季','Winter','រដូវរងា'],['季節輪替','Season cycle','រដូវប្ដូរ']].forEach((v,i)=>ctrl('season').options[i].textContent=T(...v));
[['房屋標籤','House labels','ស្លាកផ្ទះ'],['選單在上方','Menu above','ម៉ឺនុយខាងលើ'],['選單在下方','Menu below','ម៉ឺនុយខាងក្រោម'],['純庭園','Garden only','សួនតែប៉ុណ្ណោះ']].forEach((v,i)=>ctrl('layout').options[i].textContent=T(...v));
const key='gaexp_connected_island_v2';let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch(_){}
let scene=-1,seasonMode=[0,1,2,3,4,5].includes(saved.seasonMode)?saved.seasonMode:4,season=seasonMode===5?0:seasonMode,seasonTime=0,cycle=saved.cycle===true,lamps=saved.lamps!==false,layout=["house","above","below","scene"].includes(saved.layout)?saved.layout:"below",activity=saved.activity!==false&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
let yaw=.37,pitch=.80,zoom=1,lookX=0,lookZ=0,lightMode=[0,1,2,3,4].includes(saved.lightMode)?saved.lightMode:0,light=lightMode<3?lightMode:0,motion=saved.motion===true&&!matchMedia('(prefers-reduced-motion: reduce)').matches,dead=false,visible=true,raf=0,last=0,time=0,cycleTime=0,dayTime=0,W=1,H=1,scale=1,focus=-1,dirty=true,drag=new Map(),pinch=0;
let trayMesh=[],material=0,pondBoundaries=[];
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255),minus=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{let l=Math.hypot(...a)||1;return a.map(v=>v/l)},dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
let mesh=[];function tri(a,b,c,k){mesh.push({a,b,c,n:unit(cross(minus(b,a),minus(c,a))),k:rgb(k),m:material})}function quad(a,b,c,d,k){tri(a,b,c,k);tri(a,c,d,k)}
function box(x,y,z,w,h,d,k){let p=[[-w/2,-h/2,-d/2],[w/2,-h/2,-d/2],[w/2,-h/2,d/2],[-w/2,-h/2,d/2],[-w/2,h/2,-d/2],[w/2,h/2,-d/2],[w/2,h/2,d/2],[-w/2,h/2,d/2]].map(a=>[a[0]+x,a[1]+y,a[2]+z]);for(let f of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])quad(...f.map(i=>p[i]),k)}
function ell(x,y,z,rx,ry,rz,k,n=9,m=5){if(lowDetail){n=Math.min(n,7);m=Math.min(m,3)}let p=(a,b)=>[x+rx*Math.sin(b)*Math.cos(a),y+ry*Math.cos(b),z+rz*Math.sin(b)*Math.sin(a)],N=P=>unit([(P[0]-x)/(rx*rx),(P[1]-y)/(ry*ry),(P[2]-z)/(rz*rz)]);for(let j=0;j<m;j++)for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,t=j*Math.PI/m,u=(j+1)*Math.PI/m,A=p(a,t),B=p(b,t),C=p(b,u),D=p(a,u);tri(A,B,C,k);mesh[mesh.length-1].ns=[N(A),N(B),N(C)];tri(A,C,D,k);mesh[mesh.length-1].ns=[N(A),N(C),N(D)]}}
function cyl(x,y,z,r,h,k,r2=r,n=9){for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,p=[x+r*Math.cos(a),y-h/2,z+r*Math.sin(a)],q=[x+r*Math.cos(b),y-h/2,z+r*Math.sin(b)],u=[x+r2*Math.cos(a),y+h/2,z+r2*Math.sin(a)],v=[x+r2*Math.cos(b),y+h/2,z+r2*Math.sin(b)];quad(p,u,v,q,k);tri([x,y+h/2,z],v,u,k);tri([x,y-h/2,z],p,q,k)}}
let gl=null,ctx=null,prog=null,uniforms={},buffers=new Map(),renderer='2D',waterMesh=[],pondBoundary=[],waterProgram=null,waterUniforms={},reflection=null,reflectionStamp=-100;const WATER_Y=-.116;
try{gl=C.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});if(gl){const compile=(type,src)=>{let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};prog=gl.createProgram();gl.attachShader(prog,compile(gl.VERTEX_SHADER,`attribute vec3 p,n,k;attribute float m;uniform mediump vec2 cam;uniform vec2 fit,shift,rot,origin;uniform float elev;uniform mediump float level;uniform mediump float mirror;varying mediump vec3 col,world,norm;varying mediump float rawHeight,mat;void main(){vec3 a=vec3(p.x*rot.x-p.z*rot.y,p.y,p.x*rot.y+p.z*rot.x)+vec3(shift.x,elev,shift.y);world=a;rawHeight=a.y;if(mirror>.5)a.y=-.232-a.y;vec3 nn=vec3(n.x*rot.x-n.z*rot.y,n.y,n.x*rot.y+n.z*rot.x);norm=nn;vec2 pp=a.xz-origin;float u=pp.x*cam.x-pp.y*cam.y,v=pp.x*cam.y+pp.y*cam.x;float sy=(a.y-1.15)*cos(level)-v*sin(level);float depth=v*cos(level)+(a.y-1.15)*sin(level);gl_Position=vec4(u*fit.x,sy*fit.y,-depth/50.,1.);col=k;mat=m;}`));gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying mediump vec3 col,world,norm;varying mediump float rawHeight,mat;uniform vec3 tint,sun,sunU,sunV;uniform mediump vec2 cam;uniform mediump float level;uniform mediump float mirror;uniform sampler2D shadowMap;uniform float lampOn,day,emit;
float hash(vec3 p){return fract(sin(dot(p,vec3(37.13,57.71,17.23)))*4373.1);}
float shadeTex(vec3 p,vec3 n){float h=hash(floor(p*47.)),c=hash(floor(p*6.5)),a=abs(n.y)>.55?p.x:(abs(n.x)>.6?p.z:p.x),b=abs(n.y)>.55?p.z:p.y;
if(mat<.5)return .945+.07*h;
if(mat<1.5)return .88+.09*(sin(a*59.+sin(b*6.+a*3.)*1.9)+.55*sin(a*151.+sin(b*3.8)*.9))+.07*h+.05*c;
if(mat<2.5)return .83+.19*h+.10*c+.05*sin(p.x*13.+p.z*16.+p.y*20.);
if(mat<3.5)return .77+.22*c+.20*h+.06*sin(p.x*21.+p.y*17.+p.z*19.);
if(mat<4.5)return .94+.065*h+.045*c;
if(mat<5.5)return .80+.20*c+.15*h+.04*sin(p.x*7.+p.z*11.);
if(mat<6.5)return .78+.22*h+.11*c+.10*sin(p.x*169.+p.z*21.+p.y*24.);
if(mat<7.5)return .89+.10*h+.10*pow(max(0.,sin(p.x*38.+p.z*19.)),5.);
if(mat<8.5)return .94+.10*sin(a*8.+b*5.)+.05*h;
if(mat<9.5)return .90+.12*sin((a+b)*45.)+.06*h;
if(mat>11.5)return .77+.17*h+.15*c+.08*sin(p.y*33.+p.x*6.+p.z*7.);
return .93+.07*h;}
float shadowDepth(vec2 uv){vec2 f=texture2D(shadowMap,uv).rg;return (f.r*65280.+f.g*255.)/65535.*40.-20.;}
void main(){if(mirror>.5&&rawHeight<.10)discard;vec3 v=normalize(vec3(cam.y*cos(level),sin(level),cam.x*cos(level))),n=normalize(norm);if(dot(n,v)<0.)n=-n;float s=.52+.48*max(0.,dot(n,sun));
vec2 uv=vec2(dot(world,sunU),dot(world,sunV))/24.+.5;float d=dot(world,sun)+.095,shadow=1.;
if(mirror<.5&&day<1.5&&uv.x>.01&&uv.x<.99&&uv.y>.01&&uv.y<.99){float px=1./384.;shadow=1.-.115*(step(d,shadowDepth(uv))+step(d,shadowDepth(uv+vec2(px,0.)))+step(d,shadowDepth(uv+vec2(0.,-px)))+step(d,shadowDepth(uv+vec2(-px,px))));}
float spec=mat>6.5&&mat<9.5?pow(max(0.,dot(n,normalize(v+sun))),mat>7.5?16.:26.)*.11:0.;
float w=0.;if(day>1.5&&lampOn>.5){vec2 h=vec2(world.x<0.?-5.2:5.,world.z<0.?-5.:3.9);vec3 L=world-vec3(h.x,1.35,h.y);w=.76/(1.+dot(L,L)*1.4);}
vec3 color=emit>.5?col*tint:col*(tint*s*shadow*shadeTex(world,n)+vec3(1.,.62,.23)*w)+spec*tint;gl_FragColor=vec4(clamp(color,0.,1.),1.);}`));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);for(let k of ['cam','fit','shift','rot','elev','level','tint','mirror','origin','sun','sunU','sunV','shadowMap','lampOn','day','emit'])uniforms[k]=gl.getUniformLocation(prog,k);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);renderer='WebGL'}}
catch(e){gl=null;let nc=C.cloneNode();C.replaceWith(nc);C=nc}
if(!gl)ctx=C.getContext('2d');
const lowDetail=!gl;
// One continuous quadrilateral island, four distinct biomes. All coordinates shared by scenery and walkers.
const zoneCenters=[[-4.35,-4.35],[4.35,-4.35],[-4.35,4.35],[4.35,4.35]];
const poolSpecs=[{x:-5.25,z:-2.70,rx:1.82,rz:1.36,kind:0},{x:4.73,z:-2.79,rx:1.98,rz:1.32,kind:1},{x:-2.58,z:6.13,rx:.96,rz:1.44,kind:2},{x:5.03,z:6.13,rx:2.15,rz:1.40,kind:3}];
const houseAnchors=[[-5.2,3.05,-6.14],[4.8,3.25,-6.08],[-5.25,3.64,2.94],[5.1,3.55,2.94]];
const lampsAt=[[-2.75,-4.55],[-7.2,-4.57],[2.9,-4.55],[6.95,-4.5],[-2.75,4.55],[-7.12,4.52],[2.73,4.50],[7.21,4.53],[-.74,-.74],[.74,.74]];
const poolRadius=(p,a)=>{let f=1+.065*Math.sin(a*3+p.kind*1.4)+.042*Math.cos(a*5);if(p.kind===1)f*=1-.21*Math.exp(-Math.pow(Math.atan2(Math.sin(a+.8),Math.cos(a+.8))/.51,2));if(p.kind===2)f*=1+.13*Math.sin(a*2+.8);return f};
function buildGarden(){
let seed=45871;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},pick=a=>a[Math.floor(rnd()*a.length)],M=(n,fn)=>{let old=material;material=n;fn();material=old};
const wood=(...p)=>M(1,()=>box(...p)),stone=(...p)=>M(2,()=>box(...p)),snow=(...p)=>M(4,()=>ell(...p)),fol=(...p)=>M(3,()=>ell(...p)),metal=(...p)=>M(9,()=>box(...p)),glass=(...p)=>M(8,()=>box(...p));
const warm = season===4 ? 2 : season;
// Stone base and soil strata with rounded beveled edges.
const n=64,edge=[],mid=[],foot=[];for(let i=0;i<n;i++){let a=i*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a),u=Math.sign(c)*Math.pow(Math.abs(c),.035),v=Math.sign(s)*Math.pow(Math.abs(s),.035);edge.push([u*8.02,.10,v*8.02]);mid.push([u*8.23,-.29,v*8.23]);foot.push([u*7.94,-.72,v*7.94])}
trayMesh=buildMesh(()=>{M(12,()=>{for(let i=0;i<n;i++){let j=(i+1)%n;quad(edge[i],mid[i],mid[j],edge[j],i%3?'806e57':'9d876b');quad(mid[i],foot[i],foot[j],mid[j],i%4?'75614f':'8d755d');tri([0,-.72,0],foot[i],foot[j],'695846')}});M(2,()=>{for(let i=0;i<n;i++){let j=(i+1)%n;quad([edge[i][0],.10,edge[i][2]],[mid[i][0],-.02,mid[i][2]],[mid[j][0],-.02,mid[j][2]],[edge[j][0],.10,edge[j][2]],'b6ab94')}})});
function beam(a,b,r1,r2,k,n=7){if(lowDetail)n=Math.min(n,4);let axis=unit(minus(b,a)),u=unit(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),v=unit(cross(axis,u));let at=(p,r,i)=>p.map((x,j)=>x+r*(u[j]*Math.cos(i*2*Math.PI/n)+v[j]*Math.sin(i*2*Math.PI/n)));for(let i=0;i<n;i++)quad(at(a,r1,i),at(a,r1,i+1),at(b,r2,i+1),at(b,r2,i),k)}
function rock(x,z,s=.32,y=.11,white=false){let k=pick(['797c72','a39e8e','b0ad9f','8c9189','6c746f']),a=rnd()*6.28,rx=s*(.7+rnd()*.5),rz=s*(.68+rnd()*.42),ry=s*(.36+rnd()*.64),p=[],q=[],r=[],N=7;for(let i=0;i<N;i++){let t=a+i*6.28/N,f=.85+rnd()*.22;p.push([x+Math.cos(t)*rx*f,y-ry*.20,z+Math.sin(t)*rz*f]);q.push([x+Math.cos(t)*rx*f,y+ry*.43,z+Math.sin(t)*rz*f]);r.push([x+Math.cos(t)*rx*.5,y+ry*(.72+rnd()*.20),z+Math.sin(t)*rz*.52])}
 M(2,()=>{for(let i=0;i<N;i++){let j=(i+1)%N;quad(p[i],p[j],q[j],q[i],k);quad(q[i],q[j],r[j],r[i],k);tri(r[i],r[j],[x,y+ry,z],k)}});if(white)snow(x,y+ry*.85,z,rx*.79,ry*.24,rz*.77,'ecf2ef',9,5)}
// Continuous soil between each pool and the enclosing quadrant. Corner angles ensure exact joins.
let waterParts=[],allPonds=[];for(let p of poolSpecs){let i=p.kind,minX=p.x<0?-8:-.69,maxX=p.x<0?-.69:8,minZ=p.z<0?-8:.69,maxZ=p.z<0?-.69:8;
 let angles=Array.from({length:54},(_,i)=>i*Math.PI*2/54);for(let X of [minX,maxX])for(let Z of [minZ,maxZ])angles.push((Math.atan2(Z-p.z,X-p.x)+Math.PI*2)%(Math.PI*2));angles.sort((a,b)=>a-b);
 let boundary=[],outer=[];for(let a of angles){let c=Math.cos(a),s=Math.sin(a),f=poolRadius(p,a),t=Math.min(c>0?(maxX-p.x)/c:(minX-p.x)/Math.min(-.0000001,c),s>0?(maxZ-p.z)/s:(minZ-p.z)/Math.min(-.0000001,s));boundary.push([p.x+p.rx*c*f,WATER_Y,p.z+p.rz*s*f]);outer.push([p.x+t*c,.105,p.z+t*s])}
 const colors=i===0?['dce6e4','c8d8d6','e2ebe7']:i===1?['827e61','85896a','938c67']:i===2?['879867','8f9c62','98a46a']:['718c64','7c936b','839970'];
 let col=season===3&&i!==0?'c3d0c4':season===1&&i===0?'c7d5ce':colors[0];
 M(i===0?4:5,()=>{for(let j=0;j<angles.length;j++){let k=(j+1)%angles.length,a=boundary[j],b=boundary[k],ap=[a[0],.105,a[2]],bp=[b[0],.105,b[2]];quad(ap,bp,outer[k],outer[j],col)}});
 M(2,()=>{for(let j=0;j<angles.length;j++){let k=(j+1)%angles.length,a=boundary[j],b=boundary[k];quad(a,b,[b[0],.105,b[2]],[a[0],.105,a[2]],i===0?'aab8b6':'858b78')}});
 allPonds.push(boundary);waterParts.push(...buildMesh(()=>M(10,()=>{for(let j=0;j<angles.length;j++)tri([p.x,WATER_Y,p.z],boundary[(j+1)%angles.length],boundary[j],['78c4d4','68aaa3','559eab','387e77'][i])})));
 for(let j=0;j<angles.length;j+=i===1?3:2){let a=boundary[j],ang=angles[j],s=i===3?.20+rnd()*.26:i===0?.19+rnd()*.30:i===2?.14+rnd()*.14:.22+rnd()*.12;rock(a[0]+Math.cos(ang)*.06,a[2]+Math.sin(ang)*.06,s,.10,i===0||season===3&&rnd()<.45)}
}
pondBoundaries=allPonds;waterMesh=waterParts;
function pathTile(x,z,w,d,style=0,y=.139){let pal=style===1?['b3a28c','c3b299','b8a790','cbbda6']:style===2?['9e8060','ad8869','bb9a72']:['b4b6ae','c8c6b7','d4cbb8','b4afa1'];stone(x,y,z,w-.025,.065,d-.025,pick(pal))}
function routePath(x1,z1,x2,z2,style=0,width=.65){let dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),N=Math.max(1,Math.ceil(len/.43));if(Math.abs(dx)>Math.abs(dz)){for(let i=0;i<N;i++){let x=x1+dx*(i+.5)/N;pathTile(x,z1,Math.abs(dx)/N,width,style)}}else for(let i=0;i<N;i++)pathTile(x1,z1+dz*(i+.5)/N,width,Math.abs(dz)/N,style)}
// Main cross is a walkable stone boulevard with individually staggered slabs.
M(2,()=>{box(0,.102,0,1.39,.05,16,'a4a497');box(0,.103,0,16,.05,1.39,'a4a497')});
for(let i=-19;i<=19;i++){let s=i*.40;for(let side of [-1,1]){pathTile(side*.34,s,.66,.39,0);if(Math.abs(s)>.83)pathTile(s,side*.34,.39,.66,0)}}
for(let Z of [-4.55,4.55])for(let side of [-1,1])routePath(side*.65,Z,side*7.37,Z,side>0?1:0,.75);
routePath(-2.78,-4.55,-2.78,-1.13,0,.58);routePath(2.76,-4.55,2.76,-1.22,1,.58);
routePath(-4.88,4.55,-4.88,7.43,2,.52);routePath(-1.22,4.55,-1.22,7.6,2,.52);routePath(2.63,4.55,2.63,6.20,1,.65);routePath(2.63,6.20,3.00,6.20,1,.65);routePath(7.24,4.55,7.24,6.20,1,.65);
for(let i=0;i<4;i++){let a=i*Math.PI/2;stone(Math.cos(a)*.64,.16,Math.sin(a)*.64,.36,.15,.36,'b9b3a4')}
// Layered vegetation: individual branchlets, foliage clumps, leaves and needles; no giant geometric crowns.
function tree(x,z,h,kind){let base=[x,.13,z],mid=[x-.09*h,h*.45,z+.015*h],top=[x+.055*h,h*.92,z];M(1,()=>{beam(base,mid,.10*h,.045*h,'75604a',8);beam(mid,top,.045*h,.013*h,'78624a',7)});
 if(kind==='fir'){let snowCover=season===3||season===4||x<0&&z<0;for(let j=0;j<(lowDetail?4:5);j++){let y=h*(.28+j*(lowDetail?.18:.137)),r=h*(.31-j*(lowDetail?.069:.053));for(let k=0;k<(lowDetail?4:6);k++){let a=k*(lowDetail?1.571:1.047)+j*.5,xx=x+Math.cos(a)*r*.43,zz=z+Math.sin(a)*r*.43;fol(xx,y,zz,r*.66,r*.43,r*.59,pick(['3c6251','476e59','567c62','668c70']),9,5);if(snowCover)snow(xx,y+r*.22,zz,r*.53,r*.16,r*.48,pick(['dce8e4','edf2ef','c9d8d6']),9,4)}}fol(x,h*.94,z,.15*h,.18*h,.13*h,'597d65',9,5);if(snowCover)snow(x,h*1.01,z,.12*h,.07*h,.10*h,'eaf2ef',9,4);return}
 let pal=kind==='maple'?(season===0?['9a6243','b77c56','dfac91','d58265']:season===1?['57764b','74925e','8aa266','acb777']:season===3?['88644a','a87857','bd9873','d8bda3']:['a33d2b','bf4b2e','d96136','ec8f46','efaa54']):kind==='pine'?['315b45','47754f','587d54','75956b']:season===2?['a6753e','c29345','9f683d','d9aa66']:['547a47','6b9a58','85a75c','a3bd74'];
 let count=lowDetail?5:kind==='pine'?6:8;for(let i=0;i<count;i++){let a=i*2.4+.25,rr=h*(kind==='pine'?.33:.26),end=[x+Math.cos(a)*rr,h*(.43+i/count*.43),z+Math.sin(a)*rr*.86];M(1,()=>beam([mid[0],mid[1]+i*.03,mid[2]],end,h*.020,h*.006,'795d43',6));for(let k=0;k<(lowDetail?3:5);k++){let rad=h*(.075+rnd()*.033),ang=k*2.4;fol(end[0]+Math.cos(ang)*h*.112,end[1]+rnd()*.13*h,end[2]+Math.sin(ang)*h*.091,rad,rad*(kind==='pine'?.46:.66),rad*.87,pick(pal),8,4)}}
 for(let j=0;j<(lowDetail?4:6);j++){let a=j*2.4,r=h*.115;fol(top[0]+Math.cos(a)*r,top[1]+rnd()*.13*h,top[2]+Math.sin(a)*r,r,r*.54,r,pick(pal),8,4)}
}
function shrub(x,z,s,col='668b51'){for(let j=0;j<4;j++){let a=j*2.4;fol(x+Math.cos(a)*s*.36,.12+s*.42,z+Math.sin(a)*s*.36,s*.62,s*.49,s*.61,j%2?col:'96aa6b',7,4)}}
function grass(x,z,s=.20,flower=false){M(3,()=>{for(let j=0;j<5;j++){let a=j*2.399,k=s*(.7+rnd()*.7),xx=x+Math.cos(a)*s*.16,zz=z+Math.sin(a)*s*.16;tri([xx-.018,.115,zz],[xx+.018,.115,zz],[xx+Math.cos(a)*k*.38,.115+k,zz+Math.sin(a)*k*.38],pick(['5e8245','819b55','99ad68','667f47']));if(flower&&j%2===0)ell(xx+.025,.115+k,zz,.052,.025,.052,pick(['e9ba80','cd8594','f2d5bc']),6,3)}})}
function deck(x,z,w,d,y=.27,pal=['b78e65','a67b53','c29a70','a98158']){wood(x,y-.075,z,w,.15,d,'77573d');let N=Math.ceil(w/.19);M(1,()=>{for(let i=0;i<N;i++)box(x-w/2+w*(i+.5)/N,y+.011,z,w/N-.018,.035,d,pal[i%pal.length])})}
function stool(x,z,y=.22,back=false){wood(x,y+.17,z,.36,.07,.36,'876747');for(let d of [-1,1])for(let e of [-1,1])wood(x+d*.12,y+.075,z+e*.12,.052,.16,.052,'76593d');if(back)wood(x,y+.32,z-.15,.36,.28,.055,'9b7750')}
function dining(x,z,y=.22,low=false){let h=low?.23:.40;M(1,()=>{cyl(x,y+h,z,.38,.064,'b48654',.38,16);cyl(x,y+h*.5,z,.075,h,'705036',.075,8)});M(9,()=>{for(let i=0;i<2;i++){cyl(x-.15+i*.30,y+h+.035,z,.09,.023,'eee3ca',.09,12);cyl(x-.15+i*.30,y+h+.06,z,.05,.07,'d8c7a5',.056,10);cyl(x-.15+i*.30,y+h+.096,z,.043,.008,'82603a',.043,10)}})}
function bed(x,z,y,color){wood(x,y+.11,z,.87,.20,1.34,'7e6346');M(11,()=>{box(x,y+.25,z,.83,.12,1.26,'dfd4bc');ell(x,y+.34,z-.43,.34,.09,.17,'f2e9db',9,4);box(x,y+.33,z+.14,.79,.13,.82,color)});wood(x,y+.26,z-.67,.91,.43,.09,'71563d')}
function windowSide(x,z,y,w,h,side){let k='695443';if(side){wood(x,y,z,.11,h+.12,w+.10,k);glass(x+side*.065,y,z,.025,h,w,'8dabae');for(let j=-1;j<=1;j++)wood(x+side*.081,y,z+j*w/3,.04,h,.035,'c5b18e');wood(x+side*.081,y,z,.04,.045,w,'c5b18e')}}
function lamp(x,z,y=.11){stone(x,y+.10,z,.20,.20,.20,'8b887b');metal(x,y+.25,z,.065,.32,.065,'545952');wood(x,y+.47,z,.26,.07,.26,'6e5842');box(x,y+.58,z,.19,.18,.19,'c6ae80');metal(x,y+.71,z,.30,.08,.30,'4c5554')}
for(let [x,z] of lampsAt)lamp(x,z);
// Northwest: modern plaster-and-glass snow lodge; snow drifts, spruce forest, frozen-looking mineral pool.
{
 let x=-5.20,z=-6.10,w=3.27,d=2.18,y=.30,h=1.77,top=y+h,front=z+d/2;
 stone(x,.18,z,w+.35,.23,d+.30,'9a9e95');deck(x,z,w+.10,d+.13,y,['b3a48c','c0b09a','a5977e']);deck(x,front+.26,w+.15,.60,y,['c2b39a','b2a086']);
 M(0,()=>{box(x,y+h*.5,z-d/2,w,h,.17,'e9e4d8');for(let side of [-1,1]){box(x+side*w/2,y+h*.5,z-d*.20,.16,h,d*.57,'e4e0d3');box(x+side*w/2,y+.21,z,.18,.4,d,'eae5d9');box(x+side*w/2,top-.15,z,.18,.26,d,'dddcd4');box(x+side*w*.31,top-.07,front,w*.36,.14,.15,'deded6')}});for(let side of [-1,1]){metal(x+side*w*.49,y+h*.5,front,.09,h,.09,'59636a');windowSide(x+side*w*.50,z+.42,y+1.04,1.02,1.04,side);wood(x+side*w*.20,y+.52,z-d*.36,.48,.94,.30,'b69a75')}
 // Grey metal roof, raised white roof block with snow layer, fascia details.
 metal(x,top+.08,z,w+.55,.20,d+.56,'56646e');M(0,()=>box(x,top+.29,z-.16,w*.84,.32,d*.73,'ece9df'));
 M(4,()=>{box(x,top+.46,z-.16,w*.88,.13,d*.77,'f0f4f0');box(x,top+.205,z,w+.58,.11,d+.58,'edf4ef')});for(let i=0;i<10;i++)snow(x-w*.56+i*(w*1.12/9),top+.20,front+.26,.23,.09,.10,'e9f2ed',9,4);
 bed(x-.68,z-.23,y+.06,'8ca7b3');dining(x+.72,z+.15,y+.04,true);stool(x+.72,z+.60,y+.04);M(11,()=>box(x+.62,y+.06,z+.01,1.18,.035,1.16,'bd8b68'));stone(x+.72,y+.43,z-.78,.63,.70,.47,'858c89');metal(x+.72,y+.42,z-.528,.39,.32,.035,'3a4145');box(x+.72,y+.42,z-.505,.23,.12,.02,'bf8752');
 for(let i=0;i<3;i++)stone(x,.19-i*.036,front+.53+i*.12,1.50,.09,.22,'c0c4ba');
 tree(-7.14,-6.3,2.65,'fir');tree(-7.20,-2.0,2.03,'fir');tree(-2.06,-6.65,2.35,'fir');tree(-6.95,-3.64,1.45,'fir');for(let i=0;i<22;i++){let X=-7.65+rnd()*5.7,Z=-7.65+rnd()*6.8;if(Z>-5.1&&Z<-4.0||(X>-6.96&&X<-3.55&&Z<-5.0)||(Math.hypot((X+5.25)/1.95,(Z+2.7)/1.48)<1.12)||Math.abs(X+2.78)<.5)continue;rock(X,Z,.15+rnd()*.26,.10,true);snow(X+.12,.13,Z,.25,.095,.20,'f5f5ee',8,4)}
 stool(-3.00,-3.47,.15,true);
}
// Northeast: Japanese red-maple onsen. Warmer, richly layered timber, sliding paper screens, raised stone bath.
{
 let x=4.80,z=-6.02,w=3.60,d=2.23,y=.34,h=1.76,top=y+h,front=z+d/2;
 stone(x,.22,z,w+.38,.27,d+.39,'a39a86');deck(x,z,w+.08,d+.1,y);deck(x,front+.25,w+.22,.65,y);
 wood(x,y+h/2,z-d/2,w,h,.15,'96704d');for(let side of [-1,1]){wood(x+side*w/2,y+h/2,z,.14,h,d,'ad8057');for(let j=0;j<8;j++)wood(x+side*(w/2+.015),y+.13+j*.215,z,.026,.036,d,'735137');for(let zz of [-1,1])wood(x+side*(w/2-.06),y+h/2,z+zz*(d/2-.04),.16,h,.16,'614633')}
 // Wide shoji door with a visibly open centre and paper grids.
 for(let side of [-1,1]){let X=x+side*w*.33;M(0,()=>box(X,y+h*.5,front,.88,h*.94,.065,'e2d5b3'));for(let j=0;j<4;j++)wood(X-.38+j*.25,y+h*.5,front+.04,.042,h*.95,.055,'72583f');for(let j=0;j<6;j++)wood(X,y+.12+j*.30,front+.045,.87,.040,.055,'72583f')}
 wood(x,top-.07,front,w+.16,.18,.16,'6e4b30');
 // Terracotta-brown tile gable with narrow repeated courses and layered fascia, not a flat box.
 let ww=w+.63,dd=d+.74,rise=.85;for(let side of [-1,1]){for(let j=0;j<12;j++){let t=j/12,u=(j+1)/12,A=[x-ww/2,top+.035+rise*t,z+side*dd/2*(1-t)],B=[x+ww/2,A[1],A[2]],D=[x-ww/2,top+.035+rise*u,z+side*dd/2*(1-u)],C=[x+ww/2,D[1],D[2]];M(7,()=>{quad(A,B,C,D,'866747');beam([A[0],A[1]+.035,A[2]],[B[0],B[1]+.035,B[2]],.035,.035,pick(['a38158','79583d','986e49']),5);for(let k=0;k<17;k++){let X=x-ww/2+ww*(k+.5)/17;beam([X,A[1]+.043,A[2]],[X,D[1]+.043,D[2]],.016,.020,'6b5039',4)}})}tri([x+side*w/2,top,z-dd/2],[x+side*w/2,top+rise,z],[x+side*w/2,top,z+dd/2],'765236')}
 M(7,()=>beam([x-ww/2,top+rise+.075,z],[x+ww/2,top+rise+.075,z],.082,.082,'79583b',10));
 bed(x-.74,z-.23,y+.04,'ad815b');M(11,()=>{for(let j=0;j<3;j++)box(x+.68,y+.043,z-.30+j*.45,1.15,.03,.40,'c4b58b');box(x+.53,y+.09,z+.43,.41,.105,.39,'b0715c')});dining(x+.64,z+.03,y+.04,true);
 for(let i=0;i<3;i++)stone(x,.20-i*.037,front+.53+i*.13,1.43,.10,.22,'b1a58d');
 // Stone coping follows the organic tub edge, stacked into a raised hot spring.
 let p=poolSpecs[1];for(let j=0;j<35;j++){let a=j*2*Math.PI/35,f=poolRadius(p,a);rock(p.x+p.rx*Math.cos(a)*f,p.z+p.rz*Math.sin(a)*f,.23,.11);if(j%2===0)rock(p.x+(p.rx+.10)*Math.cos(a)*f,p.z+(p.rz+.10)*Math.sin(a)*f,.25,.19)}
 tree(2.04,-6.36,2.85,'maple');tree(7.13,-5.49,2.47,'maple');tree(6.77,-1.33,1.60,'maple');dining(6.75,-3.89,.16,true);stool(7.11,-3.89,.16);stool(6.42,-3.89,.16);
 for(let i=0;i<40;i++){let X=1.2+rnd()*6.2,Z=-4.08+rnd()*2.95;if(Math.hypot((X-p.x)/2.13,(Z-p.z)/1.48)<1.05||Math.abs(X-2.76)<.39)continue;M(3,()=>{let col=season===1?'89a45d':pick(['ac5533','d4713d','e3a154','cc8051']);quad([X-.10,.124,Z],[X,.148,Z-.075],[X+.09,.126,Z],[X,.14,Z+.085],col)});if(i%8===0)grass(X,Z,.19)}
}
// Southwest: stone foundations and a genuinely rough thatched farmhouse, vegetable beds, log pile and stream.
{
 let x=-5.25,z=2.78,w=3.24,d=2.24,y=.33,h=1.75,top=y+h,front=z+d/2;
 stone(x,.18,z,w+.23,.23,d+.24,'9b9582');deck(x,z,w+.02,d+.04,y,['aa855d','9e7952','b99266']);deck(x,front+.21,w+.14,.54,y,['a48054','98744e']);
 wood(x,y+h*.5,z-d/2,w,h,.14,'8a6849');for(let side of [-1,1]){wood(x+side*w/2,y+h*.5,z,.13,h,d,'976d44');for(let j=0;j<12;j++)wood(x+side*(w/2+.022),y+h*.5,z-d*.47+j*d*.083,.037,h,.035,'75543b');windowSide(x+side*w*.5,z,y+1.13,.75,.77,side);for(let zz of [-1,1])wood(x+side*w*.47,y+h*.5,z+zz*d*.47,.15,h,.15,'644b34')}
 for(let side of [-1,1]){wood(x+side*w*.35,y+h/2,front,.16,h,.16,'715132');wood(x+side*w*.44,y+h/2,front,.30,h,.13,'a17b56')}wood(x,top-.04,front,w+.18,.14,.15,'785535');
 let W=w+.80,D=d+.76,rise=1.19;for(let side of [-1,1]){let edgeY=top-.04,K=lowDetail?9:12,F=lowDetail?20:31;for(let j=0;j<K;j++){let t=j/K,u=(j+1)/K,A=[x-W/2,edgeY+rise*Math.pow(t,.91),z+side*D/2*(1-t)],B=[x+W/2,A[1],A[2]],D0=[x-W/2,edgeY+rise*Math.pow(u,.91),z+side*D/2*(1-u)],C=[x+W/2,D0[1],D0[2]];M(6,()=>{quad(A,B,C,D0,'aa8b55');for(let k=0;k<F;k++){let X=x-W/2+(k+.5)*W/F,jit=(rnd()-.5)*.045;beam([X,A[1]+.029,A[2]],[X+jit,D0[1]+.040,D0[2]],.015+rnd()*.019,.011,pick(['bda06b','a38a56','cfb27b','8c754c']),4)}})}
 M(6,()=>{for(let k=0;k<34;k++){let X=x-W/2+(k+.5)*W/34;beam([X,edgeY+.03,z+side*D/2],[X+(rnd()-.5)*.06,edgeY-.13-rnd()*.06,z+side*(D/2+.10)],.027,.012,pick(['bfa470','a99161','ceaf74']),4)}});tri([x+side*w/2,top,z-d/2],[x+side*w/2,top+rise,z],[x+side*w/2,top,z+d/2],'865f3e')}
 M(6,()=>beam([x-W/2,top+rise+.06,z],[x+W/2,top+rise+.06,z],.125,.125,'c2a775',12));
 for(let j=0;j<7;j++)stone(x+1.02,top+.29+j*.17,z-.44,.51,.17,.48,j%2?'77776b':'a29884');stone(x+1.02,top+1.48,z-.44,.61,.13,.57,'a6a08c');
 bed(x-.68,z-.25,y+.05,'af8766');dining(x+.72,z+.08,y+.05,false);stool(x+.72,z+.52,y+.05);stool(x+.22,z+.08,y+.05);wood(x+.85,y+.32,z-.74,.48,.61,.34,'785836');for(let j=0;j<3;j++)M(9,()=>cyl(x+.72+j*.12,y+.65,z-.74,.055,.13,'c3b89d',.065,8));
 for(let i=0;i<3;i++)stone(x,.18-i*.031,front+.48+i*.11,1.4,.09,.22,'aba38e');
 // Raised planting beds with rows of cabbage and flowers, separated by actual walkways.
 for(let row=0;row<2;row++){let X=-7.01+row*1.10,Z=6.35;M(12,()=>box(X,.17,Z,.90,.16,2.03,'7b6044'));for(let side of [-1,1]){wood(X+side*.48,.23,Z,.08,.24,2.1,'8e6b45');wood(X,.23,Z+side*1.05,1.02,.24,.08,'8e6b45')}for(let j=0;j<5;j++){for(let k=0;k<2;k++){let xx=X-.23+k*.46,zz=Z-.78+j*.39;for(let a=0;a<4;a++){let ang=a*1.57;fol(xx+.06*Math.cos(ang),.31,zz+.06*Math.sin(ang),.116,.055,.103,['729d54','8fb36a','adc87b','6e9858'][a],8,4)}fol(xx,.35,zz,.10,.075,.10,'bed08b',7,4)}}}
 // Rough log store, picnic table, pots on a stone hearth.
 for(let j=0;j<3;j++)for(let k=0;k<4-j;k++){let X=-7.24+k*.22, Y=.19+j*.19;M(1,()=>{beam([X,Y,3.45],[X,Y,3.97],.103,.103,'8e6d47',8);M(2,()=>beam([X,Y,3.976],[X,Y,3.988],.079,.079,'ceba85',8))})}
 dining(-4.05,6.20,.17,false);stool(-4.47,6.20,.17);stool(-4.05,6.77,.17);
 tree(-7.06,2.16,2.48,'maple');tree(-2.14,2.30,2.09,'broad');tree(-7.31,7.18,1.58,'broad');for(let i=0;i<16;i++){let X=-7.65+rnd()*6.2,Z=5.0+rnd()*2.63;if(X<-5.3||Math.abs(X+4.88)<.38||Math.hypot((X+2.58)/1.25,(Z-6.13)/1.63)<1.12||Math.abs(X+1.22)<.38)continue;grass(X,Z,.20,true)}
 // Narrow waterwheel built from radial wooden slats beside the stream.
 let wx=-3.78,wz=6.95,wy=.73,r=.60;M(1,()=>{for(let i=0;i<16;i++){let a=i*Math.PI/8,b=(i+1)*Math.PI/8,A=[wx+r*Math.cos(a),wy+r*Math.sin(a),wz],B=[wx+r*Math.cos(b),wy+r*Math.sin(b),wz];beam(A,B,.05,.05,'856242',5);beam([wx,wy,wz],A,.037,.037,'937047',5);box(A[0],A[1],wz,.13,.13,.32,'ab8459')}beam([wx,wy,wz-.28],[wx,wy,wz+.28],.073,.073,'614b38',8)});
}
// Southeast: elegant Chinese water pavilion, blue-black ceramic tiles, Taihu formations, arched stone bridge and lotus pond.
{
 let x=5.11,z=2.86,w=3.15,d=2.26,y=.45,h=1.88,top=y+h;
 stone(x,.22,z,w+.50,.34,d+.48,'a7a18f');deck(x,z,w+.10,d+.11,y,['b79a70','a98a60','bda57b']);
 for(let side of [-1,1])for(let s of [-1,1]){stone(x+side*w*.43,y+.08,z+s*d*.43,.32,.16,.32,'a9a79a');wood(x+side*w*.43,y+h/2,z+s*d*.43,.20,h,.20,'76503c');wood(x+side*w*.43,top-.09,z+s*d*.43,.29,.20,.29,'9c714f')}
 for(let side of [-1,1]){wood(x,top-.12,z+side*d*.43,w+.12,.25,.17,'76533b');wood(x+side*w*.43,top-.12,z,.17,.25,d+.18,'76533b');for(let i=0;i<9;i++){let X=x-w*.42+i*w*.105;wood(X,y+.42,z+side*d*.43,.055,.48,.065,'846343')}if(side<0)wood(x,y+.65,z+side*d*.43,w*.86,.08,.10,'926f4b')}
 for(let i=0;i<4;i++)stone(x,.28-i*.047,z+d/2+.18+i*.15,1.48,.105,.22,'b0aa99');
 dining(x+.3,z-.15,y+.04,true);stool(x+.3,z+.38,y+.04);stool(x-.14,z-.15,y+.04);bed(x-.71,z-.54,y+.045,'b0ae84');
 // Hipped roof curved upwards at all four eaves; repeated rounded barrel tile channels.
 let W=w+.78,D=d+.78,half=W/2,dep=D/2,ridge=W*.24,rise=1.10,N=lowDetail?14:18,J=lowDetail?6:8;
 let front=(side,u,t)=>[x+(half+(ridge-half)*t)*u,top+.07+rise*Math.pow(t,1.52)+.32*Math.pow(Math.abs(u),5)*Math.pow(1-t,2),z+side*dep*(1-t)];
 let hip=(side,u,t)=>[x+side*(half+(ridge-half)*t),top+.07+rise*Math.pow(t,1.52)+.32*Math.pow(Math.abs(u),5)*Math.pow(1-t,2),z+dep*(1-t)*u];
 M(7,()=>{for(let side of [-1,1])for(let fn of [front,hip]){let steps=fn===front?N:lowDetail?9:12;for(let j=0;j<J;j++)for(let i=0;i<steps;i++){let u=-1+2*i/steps,v=-1+2*(i+1)/steps,t=j/J,T=(j+1)/J,A=fn(side,u,t),B=fn(side,v,t),C=fn(side,v,T),D0=fn(side,u,T);quad(A,B,C,D0,['3e4a4e','46565a','39484c','4d5b5b'][i%4]);let R=fn(side,(u+v)/2,t),S=fn(side,(u+v)/2,T);R[1]+=.043;S[1]+=.043;beam(R,S,.035,.035,'647173',5)}for(let i=0;i<steps;i++){let A=fn(side,-1+2*i/steps,0),B=fn(side,-1+2*(i+1)/steps,0);beam(A,B,.057,.057,'2d3e43',6)}}
 beam([x-ridge-.18,top+rise+.13,z],[x+ridge+.18,top+rise+.13,z],.09,.09,'35474c',9);for(let side of [-1,1]){beam([x+side*ridge,top+rise+.12,z],[x+side*(ridge+.24),top+rise+.37,z],.07,.024,'35474c',7);for(let s of [-1,1]){let a=front(s,side,0),b=[a[0]+side*.18,a[1]+.22,a[2]+s*.11];beam(a,b,.06,.022,'354348',7)}}});
 // Stone bridge crosses the water; continuous arch and stone railing posts.
 let bx=5.03,bz=6.20,BW=4.25,bd=.72,pt=t=>.19+.66*Math.cos(t*Math.PI/2),N2=22;
 M(2,()=>{for(let i=0;i<N2;i++){let t=-1+2*i/N2,T=-1+2*(i+1)/N2,X=bx+BW*t/2,X1=bx+BW*T/2,Y=pt(t),Y1=pt(T);quad([X,Y,bz-bd/2],[X,Y,bz+bd/2],[X1,Y1,bz+bd/2],[X1,Y1,bz-bd/2],i%2?'c2baaa':'b4ac9a');for(let s of [-1,1]){quad([X,Y-.23,bz+s*bd/2],[X1,Y1-.23,bz+s*bd/2],[X1,Y1,bz+s*bd/2],[X,Y,bz+s*bd/2],'a4a091');beam([X,Y+.30,bz+s*bd/2],[X1,Y1+.30,bz+s*bd/2],.045,.045,'a6a194',6)}}for(let i=0;i<=9;i++){let t=-1+i*2/9,X=bx+BW*t/2,Y=pt(t);for(let s of [-1,1]){box(X,Y+.15,bz+s*bd/2,.105,.29,.10,'cbc5b3');box(X,Y+.30,bz+s*bd/2,.15,.07,.15,'aca599')}}});
 // Tall, irregular perforation-like rock arrangement and layered pine bonsai. Lotus pads are above the water surface.
 for(let i=0;i<7;i++)rock(7.22+(rnd()-.5)*.26,3.50+(rnd()-.5)*.38,.49-i*.045,.11+i*.19);tree(7.13,3.42,2.53,'pine');tree(2.12,1.66,2.30,'pine');tree(7.3,7.06,1.53,'pine');tree(2.12,7.12,1.41,'pine');
 for(let i=0;i<9;i++){let a=i*2.4,xx=5.03+1.55*Math.cos(a),zz=6.13+.92*Math.sin(a);if(Math.abs(zz-6.2)<.48)continue;M(3,()=>{cyl(xx,WATER_Y+.011,zz,.13,.021,'678b4d',.15,12);if(i%3===0){for(let j=0;j<5;j++){let t=j*1.256;ell(xx+Math.cos(t)*.062,WATER_Y+.065,zz+Math.sin(t)*.062,.068,.047,.04,'dca6ad',7,4)}ell(xx,WATER_Y+.078,zz,.043,.035,.043,'eecf8f',7,4)}})}
 for(let i=0;i<20;i++){let X=1.2+rnd()*6.6,Z=1.2+rnd()*6.3;if(Z<4.25&&X>3.3&&X<7||Math.abs(Z-4.55)<.55||Math.abs(X-2.63)<.42||Math.hypot((X-5.03)/2.4,(Z-6.13)/1.75)<1.1)continue;shrub(X,Z,.17+rnd()*.15);if(i%3===0)rock(X+.15,Z,.22,.11)}
}
// Four districts share a grassy outer edge, seasonal flower beds, pebble strips and inset stone edging.
for(let i=0;i<22;i++){let X=-7.70+i*.73;if(Math.abs(X)<1)continue;for(let Z of [-7.70,7.70]){if(Z<0&&X<0){if(i%2===0)snow(X,.155,Z,.30,.12,.23,'eaf3ef',8,4)}else{if(i%2===0)shrub(X,Z,.19);else grass(X,Z,.18,season===0)}}}
for(let i=0;i<14;i++){let z=-7.5+i*1.12;if(Math.abs(z)<1)continue;for(let x of [-7.72,7.72]){if(x<0&&z<0)rock(x,z,.23,.11,true);else grass(x,z,.20,season===0||season===1)}}
if(season===3){for(let i=0;i<30;i++){let side=i%2?-1:1,z=-7.45+rnd()*14.9,x=side*(7.57-rnd()*.15);snow(x,.12,z,.24+rnd()*.18,.055+rnd()*.055,.19,'e4eae4',8,4)}}
const result=mesh;mesh=[];return result;
}

let staticMesh=buildGarden();
let ca=1,sa=0,cp=1,sp=0;function project(a){let x=a[0]-lookX,z=a[2]-lookZ,u=x*ca-z*sa,v=x*sa+z*ca,sy=(a[1]-1.15)*cp-v*sp;return [W/2+u*scale,H/2-sy*scale,v*cp+(a[1]-1.15)*sp]}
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
 for(let [x,z] of lampsAt){box(x,.69,z,.198,.184,.198,'ffdc91')}
 for(let [x,z,y] of [[-5.20,-6.10,.32],[4.80,-6.02,.36],[-5.25,2.78,.35],[5.11,2.86,.47]]){for(let xx of [-.95,.95]){ell(x+xx,y+1.54,z+1.13,.119,.16,.119,'ffcc81',10,5);box(x+xx,y+1.70,z+1.13,.045,.15,.055,'e6b87a')}
  // Soft amber panels inside, above the interior furniture and below the roof.
  if(x<0||z<0){box(x,y+1.07,z-1.005,.75,.56,.025,'a87743');box(x,y+1.08,z-.988,.61,.44,.020,'edb879');}
 }
})}
const hold=(x,z,y,dwell,pose='view',face=0)=>({x,z,y,dwell,pose,face}),moveTo=(x,z,y=.188)=>hold(x,z,y,0);
const plaza=moveTo(0,0),NW=moveTo(0,-4.55),SW=moveTo(0,4.55);
// Entrances, bridges and destinations are explicit connected waypoints on the stone walking routes.
function routes(){
 const snow=[NW,moveTo(-2.78,-4.55),moveTo(-2.78,-3.43),hold(-2.78,-2.03,.188,4.5,'view',1.57),moveTo(-2.78,-4.55),moveTo(-5.2,-4.55),moveTo(-5.2,-4.92,.29),hold(-5.2,-5.37,.34,4,'view',0)];
 const maple=[NW,moveTo(2.76,-4.55),moveTo(4.8,-4.55),moveTo(4.8,-4.91,.34),hold(4.8,-5.30,.38,4,'view',0),moveTo(4.8,-4.55),moveTo(2.76,-4.55),hold(2.76,-2.04,.188,4,'feed',-1.57)];
 const rustic=[SW,moveTo(-4.88,4.55),hold(-4.88,6.75,.188,5,'play',0),moveTo(-4.88,4.55),moveTo(-5.25,4.55),moveTo(-5.25,4.10,.32),hold(-5.25,3.65,.37,4,'view',Math.PI)];
 const br=[2.905,3.35,3.82,4.28,4.75,5.21,5.67,6.14,6.60,7.155].map(X=>moveTo(X,6.20,.19+.66*Math.cos((X-5.03)/2.125*Math.PI/2)));
 const pavilion=[SW,moveTo(2.63,4.55),moveTo(2.63,6.20),...br,hold(7.24,6.2,.19,4,'view',1.57),moveTo(7.24,4.55),moveTo(5.11,4.55),moveTo(5.11,4.12,.44),hold(5.11,3.78,.49,4,'view',0)];
 // Bidirectional connected graph; one complete route visits two or more different districts before returning.
 const via=(a,b)=>[...a.slice().reverse(),a[0],plaza,b[0],...b.slice(1)];
 return [via(snow,maple),via(maple,pavilion),via(rustic,snow),via(pavilion,rustic),
 [hold(-5.2,-5.34,.34,3,'view',0),moveTo(-5.2,-4.55),NW,plaza,SW,moveTo(2.63,4.55),moveTo(2.63,6.2),...br,hold(7.24,6.2,.19,4,'view',1.57)]]
}
function sampleRoute(route,t,speed=.44){
 let timeline=[],duration=0;const addHold=p=>{if(p.dwell>0){timeline.push({start:duration,end:duration+p.dwell,p,q:p,rest:true});duration+=p.dwell}};
 const addMove=(p,q)=>{let dt=Math.max(.1,Math.hypot(q.x-p.x,q.z-p.z,q.y-p.y)/speed);timeline.push({start:duration,end:duration+dt,p,q,rest:false});duration+=dt};
 addHold(route[0]);for(let i=1;i<route.length;i++){addMove(route[i-1],route[i]);addHold(route[i])}for(let i=route.length-1;i>0;i--)addMove(route[i],route[i-1]);
 const cycle=Math.floor(t/duration),clock=t%duration,leg=timeline.find(v=>clock>=v.start&&clock<v.end)||timeline[0],u=leg.rest?0:(clock-leg.start)/(leg.end-leg.start);const p=leg.p,q=leg.q;
 return {x:p.x+(q.x-p.x)*u,z:p.z+(q.z-p.z)*u,y:p.y+(q.y-p.y)*u,face:leg.rest?p.face:Math.atan2(-(q.x-p.x),q.z-p.z),pose:leg.rest?p.pose:'walk',cycle};
}
const sleepMesh=buildMesh(()=>{ell(0,.12,0,.19,.10,.40,'c0b4a0',9,5);ell(0,.13,-.31,.105,.095,.102,'dcb998',8,4);ell(0,.17,-.35,.11,.051,.085,'4b3b32',8,4);box(0,.14,.06,.34,.13,.55,'bcb9a2')});
const seatedDay=[[-4.48,-5.56,.36,'read',Math.PI],[-4.80,-3.65,.17,'view',-1.57],[5.44,-5.58,.39,'tea',Math.PI],[7.10,-3.89,.24,'tea',1.57],[-4.53,3.30,.38,'meal',Math.PI],[-4.46,6.20,.24,'meal',-1.57],[5.41,3.24,.50,'read',Math.PI],[5.02,6.20,.85,'view',0]];
const beds=[[-5.88,-6.33,.70],[4.06,-6.25,.73],[-5.93,2.53,.72],[4.40,2.32,.84]];
function instances(){
 let list=[[staticMesh,0,0,0,0]],t=time,frame=Math.floor(t*6)%4;
 if((light===1||light===2)&&lamps)list.push([lampGlow,0,0,0,0,[1.1,.94,.75]]);
 if(light!==2){
  for(let i=0;i<wanderRoutes.length;i++){let p=sampleRoute(wanderRoutes[i],t+i*9.2,.87+(i%3)*.07);let pose=i%3===1&&p.pose==='walk'?'carry':p.pose;list.push([person((i+p.cycle)%8,pose,frame),p.x,p.z,p.y+(p.pose==='walk'?Math.abs(Math.sin(t*9))*.018:0),p.face])}
  let turn=Math.floor(t/33);for(let i=0;i<seatedDay.length;i++){let [x,z,y,pose,face]=seatedDay[i];if(i===1){x=-2.78;z=-3.28}if(i===7){x=2.63;z=6.17;y=.19;pose='feed';face=-1.57}if(i===5&&turn%2)pose='tea';list.push([person((i+turn+3)%8,pose,frame),x,z,y,face])}
  list.push([person(2,'feed',frame),-2.77,-2.12,.19,1.57],[person(5,'play',frame),-4.88,7.04,.19,0],[turtle,6.89,5.13,.16,-.4+Math.sin(t*.19)*.2]);
 }else{
  for(let [x,z,y] of beds)list.push([sleepMesh,x,z,y,0]);
  list.push([person(6,'fishbridge',0),5.03,6.20,.85,0],[person(2,'fish',0),2.76,-2.04,.19,-1.57]);
 }
 for(let p of poolSpecs){let n=p.kind===0?3:p.kind===1?0:p.kind===2?2:6;for(let i=0;i<n;i++){let a=t*(light===2?.13:.27)+i*2.399,rx=p.rx*(.35+(i%3)*.12),rz=p.rz*(.30+(i%2)*.15),x=p.x+rx*Math.cos(a),z=p.z+rz*Math.sin(a);if(p.kind===3&&Math.abs(z-6.20)<.28)z+=.22*Math.sign(Math.sin(a));list.push([fishMeshes[(i+p.kind)%6][frame],x,z,WATER_Y+.037,Math.atan2(rx*Math.sin(a),rz*Math.cos(a)),light===2?[.60,.72,.88]:undefined])}}
 return list
}
lampGlow=buildLights();wanderRoutes=routes();

// Separate pond surface: a low-resolution reflected scene, wave normals, depth tint and shore caustics.
// Meshes are reused; the extra reflection pass is throttled and the render target is capped for phones.
const WATER_VERTEX=`attribute vec3 p;
uniform mediump vec2 cam;uniform vec2 fit,origin;uniform mediump float level;varying mediump vec3 world;
void main(){world=p;vec2 q=p.xz-origin;float u=q.x*cam.x-q.y*cam.y,v=q.x*cam.y+q.y*cam.x;
float sy=(p.y-1.15)*cos(level)-v*sin(level),depth=v*cos(level)+(p.y-1.15)*sin(level);
gl_Position=vec4(u*fit.x,sy*fit.y,-depth/50.,1.);}`;
const WATER_FRAGMENT=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying mediump vec3 world;uniform vec2 viewport;uniform mediump vec2 cam;uniform mediump float level;uniform float clock,season,day,reflectOK;uniform sampler2D reflected;
float sd(vec2 p,vec2 c,vec2 r){return (length((p-c)/r)-1.)*min(r.x,r.y);}
float noise(vec2 p){return fract(sin(dot(p,vec2(37.13,57.71)))*437.3);}
void main(){
 vec2 p=world.xz;float t=clock;
 vec2 pc=p.x<0.?(p.y<0.?vec2(-5.25,-2.70):vec2(-2.58,6.13)):(p.y<0.?vec2(4.73,-2.79):vec2(5.03,6.13));vec2 pr=p.x<0.?(p.y<0.?vec2(1.82,1.36):vec2(.96,1.44)):(p.y<0.?vec2(1.98,1.32):vec2(2.15,1.40));float shore=-sd(p,pc,pr);
 float deep=smoothstep(.02,1.22,shore);
 float w1=sin(dot(p,vec2(8.2,13.7))+t*1.75),w2=sin(dot(p,vec2(19.0,-9.1))-t*1.05),w3=sin(dot(p,vec2(-4.4,23.3))+t*1.2);
 float swell=sin(dot(p,vec2(2.6,3.2))-t*.7);
 vec3 N=normalize(vec3(.09*w1+.045*w2+.025*swell,1.,.09*w3+.065*w1));
 vec3 V=normalize(vec3(cam.y*cos(level),sin(level),cam.x*cos(level)));
 float fres=.10+.65*pow(1.-clamp(dot(N,V),0.,1.),3.);
 vec3 shallow=vec3(.37,.74,.65),abyss=vec3(.035,.38,.43);
 if(season>1.5&&season<2.5){shallow=vec3(.43,.65,.55);abyss=vec3(.045,.34,.38);}
 if(p.x<0.&&p.y<0.){shallow=vec3(.52,.77,.86);abyss=vec3(.12,.41,.60);}if(p.x>0.&&p.y>0.){shallow=vec3(.30,.58,.47);abyss=vec3(.03,.27,.30);}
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
 for(let k of ['cam','fit','level','viewport','clock','season','day','reflectOK','reflected','origin'])waterUniforms[k]=gl.getUniformLocation(wp,k);return true
 }catch(e){waterProgram=false;console.warn('Water shader unavailable:',e);return false}
}
function freeReflection(){if(!reflection)return;gl.deleteFramebuffer(reflection.fb);gl.deleteTexture(reflection.tex);gl.deleteRenderbuffer(reflection.rb);reflection=null}
function getReflection(){let ratio=Math.min(.60,800/Math.max(C.width,C.height));let w=Math.max(32,Math.round(C.width*ratio)),h=Math.max(32,Math.round(C.height*ratio));if(reflection&&reflection.w===w&&reflection.h===h)return reflection;freeReflection();let fb=gl.createFramebuffer(),tex=gl.createTexture(),rb=gl.createRenderbuffer();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);let ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);reflectionStamp=-100;return reflection={fb,tex,rb,w,h,ok}}
function meshBuffer(m){let b=buffers.get(m);if(!b){let data=new Float32Array(m.length*30),o=0;for(let f of m)for(let [i,p] of [f.a,f.b,f.c].entries()){data.set(p,o);data.set(f.ns?f.ns[i]:f.n,o+3);data.set(f.k,o+6);data[o+9]=f.m||0;o+=10}b={buf:gl.createBuffer(),n:data.length/10};gl.bindBuffer(gl.ARRAY_BUFFER,b.buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);buffers.set(m,b)}return b}
function drawMeshes(list,tint,mirrored){gl.useProgram(prog);gl.uniform2f(uniforms.cam,ca,sa);gl.uniform2f(uniforms.fit,2*scale/W,2*scale/H);gl.uniform2f(uniforms.origin,lookX,lookZ);gl.uniform1f(uniforms.level,pitch);gl.uniform1f(uniforms.mirror,mirrored?1:0);gl.uniform3fv(uniforms.sun,sun);gl.uniform3fv(uniforms.sunU,sunU);gl.uniform3fv(uniforms.sunV,sunV);gl.uniform1f(uniforms.lampOn,lamps?1:0);gl.uniform1f(uniforms.day,light);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,shadowTex);gl.uniform1i(uniforms.shadowMap,1);
 for(let [m,x,z,y,r,override] of list){if(mirrored&&y<-.07)continue;gl.uniform3fv(uniforms.tint,override||tint);gl.uniform1f(uniforms.emit,override?1:0);let b=meshBuffer(m);gl.bindBuffer(gl.ARRAY_BUFFER,b.buf);for(let [i,n] of ['p','n','k','m'].entries()){let loc=gl.getAttribLocation(prog,n);if(loc<0)continue;gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,i===3?1:3,gl.FLOAT,false,40,i*12)}gl.uniform2f(uniforms.shift,x,z);gl.uniform2f(uniforms.rot,Math.cos(r),Math.sin(r));gl.uniform1f(uniforms.elev,y);gl.drawArrays(gl.TRIANGLES,0,b.n)}}
function drawWebGL(list,tint){
 if(!shadow)buildShadow();
 if(!initWater()){gl.viewport(0,0,C.width,C.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);drawMeshes([[trayMesh,0,0,0,0],...list,[waterMesh,0,0,0,0]],tint,false);return}
 let r=getReflection(),now=performance.now();
 if(r.ok&&(dirty||drag.size||now-reflectionStamp>125)){gl.bindFramebuffer(gl.FRAMEBUFFER,r.fb);gl.viewport(0,0,r.w,r.h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);drawMeshes(list,tint,true);gl.bindFramebuffer(gl.FRAMEBUFFER,null);reflectionStamp=now}
 gl.viewport(0,0,C.width,C.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);drawMeshes([[trayMesh,0,0,0,0],...list],tint,false);
 gl.useProgram(waterProgram);let u=waterUniforms;gl.uniform2f(u.cam,ca,sa);gl.uniform2f(u.fit,2*scale/W,2*scale/H);gl.uniform2f(u.origin,lookX,lookZ);gl.uniform1f(u.level,pitch);gl.uniform2f(u.viewport,C.width,C.height);gl.uniform1f(u.clock,time%600);gl.uniform1f(u.season,season);gl.uniform1f(u.day,light);gl.uniform1f(u.reflectOK,r.ok?1:0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,r.tex);gl.uniform1i(u.reflected,0);
 let b=meshBuffer(waterMesh);gl.bindBuffer(gl.ARRAY_BUFFER,b.buf);let loc=gl.getAttribLocation(waterProgram,'p');for(let name of ['p','n','k','m']){let a=gl.getAttribLocation(prog,name);if(a>=0&&a!==loc)gl.disableVertexAttribArray(a)}gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,40,0);gl.drawArrays(gl.TRIANGLES,0,b.n);
}
// Shared real depth-buffer and material rendering. Fallback software rasterizer uses the same geometry,
// not a flat sprite; each fragment gets a surface pattern, normal, and the static sun shadow map.
const sun=unit([-.50,.88,.53]),sunU=unit(cross([0,1,0],sun)),sunV=cross(sun,sunU);
let shadow=null,shadowTex=null;
const SH=384,SHSPAN=24;
function shadowProject(p){return [(dot(p,sunU)/SHSPAN+.5)*SH,(dot(p,sunV)/SHSPAN+.5)*SH,dot(p,sun)]}
function rasterTriangle(a,b,c,w,h,cb){
 let area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(Math.abs(area)<.015)return;
 let lx=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])-.5)),rx=Math.min(w-1,Math.floor(Math.max(a[0],b[0],c[0])-.5)),ly=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])-.5)),ry=Math.min(h-1,Math.floor(Math.max(a[1],b[1],c[1])-.5));if(lx>rx||ly>ry)return;
 let du=(c[1]-a[1])/area,dv=-(b[1]-a[1])/area,uy=-(c[0]-a[0])/area,vy=(b[0]-a[0])/area,baseU=(lx+.5-a[0])*du+(ly+.5-a[1])*uy,baseV=(lx+.5-a[0])*dv+(ly+.5-a[1])*vy,dd1=b[2]-a[2],dd2=c[2]-a[2];
 for(let y=ly;y<=ry;y++){let u=baseU+(y-ly)*uy,v=baseV+(y-ly)*vy,idx=y*w+lx;for(let x=lx;x<=rx;x++,idx++,u+=du,v+=dv)if(u>=-.0003&&v>=-.0003&&u+v<=1.0003)cb(idx,a[2]+u*dd1+v*dd2,u,v,x,y)}
}
function buildShadow(){
 let dep=new Float32Array(SH*SH);dep.fill(-1e4);for(let f of staticMesh){let a=shadowProject(f.a),b=shadowProject(f.b),c=shadowProject(f.c);rasterTriangle(a,b,c,SH,SH,(id,z)=>{if(z>dep[id])dep[id]=z})}
 shadow=dep;
 if(gl){if(shadowTex)gl.deleteTexture(shadowTex);shadowTex=gl.createTexture();let data=new Uint8Array(SH*SH*4);for(let i=0;i<dep.length;i++){let d=Math.max(0,Math.min(65535,Math.round((dep[i]+20)/40*65535)));data[i*4]=d>>8;data[i*4+1]=d&255;data[i*4+3]=255}gl.bindTexture(gl.TEXTURE_2D,shadowTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,SH,SH,0,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
}
function shadowAt(x,y,z){if(!shadow||light===2)return 1;let u=Math.floor((x*sunU[0]+y*sunU[1]+z*sunU[2])/SHSPAN*SH+SH/2),v=Math.floor((x*sunV[0]+y*sunV[1]+z*sunV[2])/SHSPAN*SH+SH/2);if(u<1||u>=SH-1||v<1||v>=SH-1)return 1;let d=x*sun[0]+y*sun[1]+z*sun[2]+.095,i=v*SH+u;return 1-.46*((shadow[i]>d)+(shadow[i+1]>d)+(shadow[i-SH]>d)+(shadow[i-1+SH]>d))*.25}
function hash3(a,b,c){let h=Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791);h=Math.imul(h^(h>>>13),1274126177);return (h>>>8&65535)/65535}
function surface(m,x,y,z,nx,ny,nz){
 let noise=hash3(Math.floor(x*47),Math.floor(y*47),Math.floor(z*47)),coarse=hash3(Math.floor(x*6.5),Math.floor(y*6.5),Math.floor(z*6.5));let a=Math.abs(ny)>.55?x:(Math.abs(nx)>.6?z:x),b=Math.abs(ny)>.55?z:y;
 if(m===1){let g=Math.sin(a*59+Math.sin(b*6+a*3)*1.9)+.55*Math.sin(a*151+Math.sin(b*3.8)*.9);return .88+.09*g+.07*noise+.05*coarse}
 if(m===2) return .83+.19*noise+.10*coarse+.05*Math.sin(x*13+z*16+y*20);
 if(m===3)return .77+.22*coarse+.20*noise+.06*Math.sin(x*21+y*17+z*19);
 if(m===4)return .94+.065*noise+.045*coarse;
 if(m===5)return .80+.20*coarse+.15*noise+.04*Math.sin(x*7+z*11);
 if(m===6)return .78+.22*noise+.11*coarse+.10*Math.sin(x*169+z*21+y*24);
 if(m===7)return .89+.10*noise+.10*Math.pow(Math.max(0,Math.sin(x*38+z*19)),5);
 if(m===8)return .94+.10*Math.sin(a*8+b*5)+.05*noise;
 if(m===9)return .90+.12*Math.sin((a+b)*45)+.06*noise;
 if(m===11)return .91+.09*noise+.03*Math.sin(x*120+z*84);
 if(m===12)return .77+.17*noise+.15*coarse+.08*Math.sin(y*33+x*6+z*7);
 return .945+.07*noise;
}
function waterColor(x,z,rr,gg,bb,alpha,t){
 let p=poolSpecs[(x<0?0:1)+(z>0?2:0)],rad=Math.hypot((x-p.x)/p.rx,(z-p.z)/p.rz),deep=Math.max(0,Math.min(1,(1-rad)*1.65)),shallow=[[117,197,207],[113,165,142],[83,163,155],[83,153,133]][p.kind],sink=[[33,117,157],[37,104,99],[25,109,120],[22,81,88]][p.kind];
 let w1=Math.sin(x*11+z*13+t*.9),w2=Math.sin(x*24-z*9-t*.74),w3=Math.sin(z*23+x*4+t*.51),caustic=Math.pow(Math.max(0,Math.cos(x*22+Math.sin(z*12)*1.8)*Math.sin(z*21+Math.sin(x*11))),5),spark=Math.pow(Math.max(0,w1*.5+w2*.3+w3*.3),8),ripple=(.94+.045*w1+.03*w2+.02*w3),fres=.21+.20*(1-sp),a=alpha?fres:0;
 let color=[0,1,2].map((i)=>((shallow[i]*(1-deep)+sink[i]*deep)*ripple+(1-deep)*caustic*(i===2?20:24)+spark*31)*(1-a)+[rr,gg,bb][i]*a);
 if(light===2)color=[color[0]*.37,color[1]*.45,color[2]*.64];else if(light===1)color=[color[0]*1.03,color[1]*.88,color[2]*.75];return color
}
let canvasCache=null;
function drawCanvasFallback(list,tint){
 if(!shadow)buildShadow();
 const w=C.width,h=C.height,dpr=w/W,key=[w,h,yaw.toFixed(5),pitch.toFixed(5),zoom.toFixed(4),lookX.toFixed(4),lookZ.toFixed(4),light,season,lamps].join(':');
 const V=[sa*cp,sp,ca*cp],half=unit([sun[0]+V[0],sun[1]+V[1],sun[2]+V[2]]),nPix=w*h;
 function raster(items,rgba,dep,mode,reflect,waterMask,wx,wz){
  for(let [m,shiftX,shiftZ,shiftY,angle,override] of items){let co=Math.cos(angle),si=Math.sin(angle),lt=override||tint,em=!!override;
   for(let f of m){let mat=f.m||0;if(mode===1&&(mat===5||mat===4&&Math.max(f.a[1],f.b[1],f.c[1])<.25||mat===10||mat===12))continue;
    let a=[f.a[0]*co-f.a[2]*si+shiftX,f.a[1]+shiftY,f.a[0]*si+f.a[2]*co+shiftZ],b=[f.b[0]*co-f.b[2]*si+shiftX,f.b[1]+shiftY,f.b[0]*si+f.b[2]*co+shiftZ],c=[f.c[0]*co-f.c[2]*si+shiftX,f.c[1]+shiftY,f.c[0]*si+f.c[2]*co+shiftZ];
    if(mode===1&&Math.max(a[1],b[1],c[1])<.12)continue;
    const pp=P=>{let q=project(mode===1?[P[0],2*WATER_Y-P[1],P[2]]:P);return [q[0]*dpr,q[1]*dpr,q[2]]};
    let A=pp(a),B=pp(b),D=pp(c),nx=f.n[0]*co-f.n[2]*si,ny=f.n[1],nz=f.n[0]*si+f.n[2]*co;
    if(nx*V[0]+ny*V[1]+nz*V[2]<0){nx=-nx;ny=-ny;nz=-nz}
    let shade=.52+.48*Math.max(0,nx*sun[0]+ny*sun[1]+nz*sun[2]),base=f.k,ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2],fx=c[0]-a[0],fy=c[1]-a[1],fz=c[2]-a[2],smooth=f.ns;
    let warm=0;if(light===2&&lamps&&!em&&mode!==1){let X=(a[0]+b[0]+c[0])/3,Y=(a[1]+b[1]+c[1])/3,Z=(a[2]+b[2]+c[2])/3;for(let [lx,lz] of lampsAt){let dis=(X-lx)**2+(Z-lz)**2+(Y-.70)**2;warm=Math.max(warm,.64/(1+dis*2.8))}for(let [lx,ly,lz] of houseAnchors){let dis=(X-lx)**2+(Z-lz-1.0)**2+(Y-1.35)**2;warm=Math.max(warm,.78/(1+dis*1.4))}}
    rasterTriangle(A,B,D,w,h,(idx,d,u,v,px,py)=>{
     if(d<=dep[idx])return;
     let X=a[0]+u*ex+v*fx,Y=a[1]+u*ey+v*fy,Z=a[2]+u*ez+v*fz,ii=idx*4;
     if(mat===10&&mode!==1){let ref=reflect?reflect.subarray(ii,ii+4):[0,0,0,0],col=waterColor(X,Z,ref[0],ref[1],ref[2],ref[3],0);rgba[ii]=col[0];rgba[ii+1]=col[1];rgba[ii+2]=col[2];rgba[ii+3]=255;if(waterMask){waterMask[idx]=1;wx[idx]=X;wz[idx]=Z}dep[idx]=d;return}
     if(waterMask)waterMask[idx]=0;
     let sh=shade;if(smooth){let k=1-u-v,N=smooth[0],P=smooth[1],Q=smooth[2],mx=N[0]*k+P[0]*u+Q[0]*v,my=N[1]*k+P[1]*u+Q[1]*v,mz=N[2]*k+P[2]*u+Q[2]*v,sx=mx*co-mz*si,sz=mx*si+mz*co,den=Math.hypot(sx,my,sz)||1;sh=.52+.48*Math.max(0,(sx*sun[0]+my*sun[1]+sz*sun[2])/den)}
     let tex=mode===1?.96:surface(mat,X,Y,Z,nx,ny,nz),sunShade=em?1:mode===1?.88:shadowAt(X,Y,Z),brightness=(em?.94:sh*sunShade)*tex,gloss=0;
     if(mat===7||mat===8||mat===9){gloss=Math.pow(Math.max(0,nx*half[0]+ny*half[1]+nz*half[2]),mat===8?16:26)*(mat===8?.24:.10)}
     for(let k=0;k<3;k++){let c0=base[k]*(brightness*lt[k]+warm*[1,.62,.23][k])+gloss*lt[k];rgba[ii+k]=Math.round(Math.min(1,c0)*255)}rgba[ii+3]=255;dep[idx]=d;
    });
   }
  }
 }
 if(!canvasCache||canvasCache.key!==key){let dep=new Float32Array(nPix);dep.fill(-1e5);let rgba=new Uint8ClampedArray(nPix*4),waterMask=new Uint8Array(nPix),wx=new Float32Array(nPix),wz=new Float32Array(nPix),rd=new Float32Array(nPix);rd.fill(-1e5);let reflect=new Uint8ClampedArray(nPix*4);
  raster((light!==0&&lamps)?[list[0],list[1]]:[list[0]],reflect,rd,1,null,null,null,null);raster([[trayMesh,0,0,0,0],list[0],[waterMesh,0,0,0,0]],rgba,dep,0,reflect,waterMask,wx,wz);
  let indexes=[];for(let i=0;i<nPix;i++)if(waterMask[i])indexes.push(i);
  canvasCache={key,dep,rgba,indexes,wx,wz,reflect}
 }
 let p=canvasCache,rgba=new Uint8ClampedArray(p.rgba),dep=new Float32Array(p.dep);
 for(let i of p.indexes){let ii=i*4,x=p.wx[i],z=p.wz[i],a=Math.sin(x*12+z*17+time*1.45),b=Math.sin(x*21-z*10-time*1.1),glint=Math.pow(Math.max(0,a*.64+b*.40),9)*24*(light===2?.35:1);rgba[ii]=Math.min(255,rgba[ii]+glint);rgba[ii+1]=Math.min(255,rgba[ii+1]+glint);rgba[ii+2]=Math.min(255,rgba[ii+2]+glint)}
 raster(list.slice(1),rgba,dep,0,null,null,null,null);let image=ctx.createImageData(w,h);image.data.set(rgba);ctx.putImageData(image,0,0);
}

function draw(){if(!W||!H)return;ca=Math.cos(yaw);sa=Math.sin(yaw);cp=Math.cos(pitch);sp=Math.sin(pitch);scale=Math.min(W/23.2,H/19.2)*zoom;let tint=[[1,1,1],[1,.86,.71],[.49,.58,.75]][light],list=instances();
if(gl)drawWebGL(list,tint);
else if(ctx){drawCanvasFallback(list,tint)}
if(dirty||motion||drag.size){const anchors=[[-2.65,2.18,-.8],[1.55,3.15,-2.15],[2.5,1.1,.35],[0,1.02,2.9]];
const placed=[];[...pins.children].forEach((b,i)=>{if(b.hidden)return;let p=project(houseAnchors[i]),x=Math.max(52,Math.min(W-52,p[0])),y=Math.max(34,Math.min(H-8,p[1]));for(let j=0;j<8&&placed.some(([px,py])=>Math.abs(px-x)<98&&Math.abs(py-y)<29);j++){y-=30;if(y<32){y=Math.min(H-8,p[1]+30*(j+1));x=Math.max(52,Math.min(W-52,x+(i%2?17:-17)))}}placed.push([x,y]);b.style.left=x+'px';b.style.top=y+'px'});}dirty=false}
function wake(){if(!dead&&visible&&!document.hidden&&!host.hidden&&host.isConnected&&!raf)raf=requestAnimationFrame(frame)}
let renderCost=120;
function frame(t){raf=0;if(dead||!host.isConnected||host.hidden||document.hidden||!visible){last=0;return}let step=gl?33:Math.max(80,Math.min(1000,renderCost*1.30));if(!last||t-last>=step){let dt=last?Math.min(1.0,(t-last)/1000):0;last=t;if(activity)time+=dt;if(motion&&!drag.size)yaw+=dt*.095;if(cycle&&!drag.size){cycleTime+=dt;if(cycleTime>=32){cycleTime=0;replaceScene(scene>=3?-1:scene+1)}}if(seasonMode===5){seasonTime+=dt;if(seasonTime>=90){seasonTime=0;replaceSeason((season+1)%4)}}if(lightMode>=3){dayTime+=dt;let hour=lightMode===3?new Date().getHours():Math.floor(dayTime/15)%24,mode=hour>=19||hour<6?2:hour>=17?1:0;if(light!==mode){light=mode;sync()}}let a=Date.now();draw();renderCost=Date.now()-a}if(activity||motion||cycle||seasonMode===5||lightMode>=3||dirty)wake()}
function resize(){let b=C.getBoundingClientRect();if(!b.width||!b.height)return;W=b.width;H=b.height;let d=gl?Math.min(devicePixelRatio||1,1.5,1500/Math.max(W,H)):Math.min(1.25,750/Math.max(W,H));C.width=Math.round(W*d);C.height=Math.round(H*d);canvasCache=null;if(ctx)ctx.setTransform(d,0,0,d,0,0);dirty=true;wake()}
function sync(){ctrl('motion').textContent=motion?T('自轉：開','Rotate: on','បង្វិល៖ បើក'):T('自轉：關','Rotate: off','បង្វិល៖ បិទ');ctrl('motion').setAttribute('aria-pressed',String(motion));ctrl('light').value=String(lightMode);ctrl('scene').value=String(scene);ctrl('season').value=String(seasonMode);ctrl('cycle').textContent=cycle?T('巡遊：開','Cycle: on','ប្ដូរ៖ បើក'):T('巡遊：關','Cycle: off','ប្ដូរ៖ បិទ');ctrl('cycle').setAttribute('aria-pressed',String(cycle));ctrl('layout').value=layout;
ctrl('life').textContent=activity?T('人物：動態','Life: on','ចលនា៖ បើក'):T('人物：靜態','Life: off','ចលនា៖ បិទ');ctrl('life').setAttribute('aria-pressed',String(activity));
ctrl('lamps').hidden=light===0&&lightMode<3;ctrl('lamps').textContent=lamps?T('夜燈：開','Lights: on','ភ្លើង៖ បើក'):T('夜燈：關','Lights: off','ភ្លើង៖ បិទ');ctrl('lamps').setAttribute('aria-pressed',String(lamps));
ctrl('zoom').textContent=Math.round(zoom*100)+'%';q('.view').style.background=['radial-gradient(ellipse at 50% 38%,#fcf8ef 0%,#e9e4d8 62%,#b5bfb5 100%)','radial-gradient(ellipse,#f6dfbc,#b5a6a3)','radial-gradient(ellipse,#40576b,#182b40)'][light];if(!drag.size)try{localStorage.setItem(key,JSON.stringify({motion,lightMode,seasonMode,cycle,lamps,layout,activity}))}catch(_){}q('.note').textContent=T('拖曳旋轉 · 雙指縮放 · '+(scene<0?allName[0]:names[scene][0])+' · '+['日間生活','黃昏休憩','夜間休息'][light],'Drag to orbit · pinch to zoom · '+(scene<0?allName[1]:names[scene][1]),'អូសដើម្បីបង្វិល · '+(scene<0?allName[2]:names[scene][2]));dirty=true;wake()}
function select(i){focus=i;if(motion){motion=false;sync()}[...pins.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));q('.sub').hidden=false;q('.sub').replaceChildren();for(let it of groups[i].items){let b=document.createElement('button');b.textContent=it.ic+' '+it.name;b.onclick=()=>open(groups[i].id,it.k);q('.sub').append(b)}[...q('.groups').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}
groups.forEach((g,i)=>{let b=document.createElement('button');b.textContent=g.icon+' '+g.name;b.onclick=()=>select(i);q('.groups').append(b);if(i<8){let p=document.createElement('button');p.textContent=g.short||g.name;p.onclick=()=>select(i);pins.append(p)}});
// Layout preferences do not affect original navigation anchors; the direct buttons bypass category selection.
const direct=q('.direct');for(const g of groups)for(const it of g.items){let b=document.createElement('button');b.textContent=it.ic+' '+it.name;b.onclick=()=>open(g.id,it.k);direct.append(b)}
function applyLayout(){const v=q('.view');pins.hidden=layout!=='house';[...pins.children].forEach((b,i)=>b.hidden=scene>=0&&i!==scene);q('.groups').hidden=layout!=='house';direct.hidden=layout==='house'||layout==='scene';if(layout==='above')v.before(direct);if(layout==='below')v.after(direct);q('.sub').hidden=layout!=='house'||focus<0}
function replaceScene(n){if(n===scene)return;scene=n;lookX=n<0?0:zoneCenters[n][0];lookZ=n<0?0:zoneCenters[n][1];zoom=n<0?1:2.10;cycleTime=0;canvasCache=null;reflectionStamp=-100;focus=-1;applyLayout();sync()}
function replaceSeason(n){if(n===season)return;let oldMeshes=[staticMesh,trayMesh,waterMesh,lampGlow,...people.values()];if(gl)for(let m of oldMeshes){let b=buffers.get(m);if(b)gl.deleteBuffer(b.buf);buffers.delete(m)}people.clear();season=n;staticMesh=buildGarden();lampGlow=buildLights();canvasCache=null;shadow=null;reflectionStamp=-100;sync()}
ctrl('scene').onchange=e=>replaceScene(+e.target.value);ctrl('season').onchange=e=>{seasonMode=+e.target.value;seasonTime=0;replaceSeason(seasonMode===5?0:seasonMode);sync()};ctrl('cycle').onclick=()=>{cycle=!cycle;cycleTime=0;sync()};ctrl('layout').onchange=e=>{layout=e.target.value;applyLayout();sync()};ctrl('lamps').onclick=()=>{lamps=!lamps;sync()};ctrl('life').onclick=()=>{activity=!activity;last=0;sync()};
ctrl('motion').onclick=()=>{motion=!motion;last=0;sync()};ctrl('light').onchange=e=>{lightMode=+e.target.value;if(lightMode<3)light=lightMode;else {dayTime=120;let hour=lightMode===3?new Date().getHours():8;light=hour>=19||hour<6?2:hour>=17?1:0}sync()};ctrl('minus').onclick=()=>{zoom=Math.max(.65,zoom-.1);sync()};ctrl('plus').onclick=()=>{zoom=Math.min(3.8,zoom+.1);sync()};ctrl('reset').onclick=()=>{scene=-1;lookX=0;lookZ=0;zoom=1;yaw=.37;pitch=.80;applyLayout();sync()};
C.addEventListener('pointerdown',e=>{drag.set(e.pointerId,[e.clientX,e.clientY]);try{C.setPointerCapture(e.pointerId)}catch(_){}if(drag.size===2){let [a,b]=[...drag.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}wake()});C.addEventListener('pointermove',e=>{if(!drag.has(e.pointerId))return;let a=drag.get(e.pointerId);drag.set(e.pointerId,[e.clientX,e.clientY]);if(drag.size===2){let [u,v]=[...drag.values()],n=Math.hypot(u[0]-v[0],u[1]-v[1]);zoom=Math.max(.65,Math.min(3.8,zoom*n/Math.max(1,pinch)));pinch=n}else{yaw+=(e.clientX-a[0])*.009;pitch=Math.max(.25,Math.min(1.15,pitch+(e.clientY-a[1])*.006))}sync()});for(let e of ['pointerup','pointercancel','lostpointercapture'])C.addEventListener(e,x=>{drag.delete(x.pointerId);pinch=0;dirty=true;wake()});C.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.65,Math.min(3.8,zoom*Math.exp(-e.deltaY*.002)));sync()},{passive:false});
const ro=new ResizeObserver(resize);ro.observe(C);const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible){dirty=true;wake()}else{cancelAnimationFrame(raf);raf=0;last=0}});io.observe(host);const vis=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;last=0}else{dirty=true;wake()}};document.addEventListener('visibilitychange',vis);q('.note').textContent=T('拖曳旋轉 · 雙指縮放 · 可選房屋標籤或獨立選單','Drag to orbit · pinch to zoom · choose menu layout','អូសដើម្បីបង្វិល · ជ្រើសរចនាប័ទ្មម៉ឺនុយ');
applyLayout();sync();resize();
return {stop(){dead=true;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();document.removeEventListener('visibilitychange',vis);if(gl){for(let b of buffers.values())gl.deleteBuffer(b.buf);gl.deleteProgram(prog);if(waterProgram)gl.deleteProgram(waterProgram);if(shadowTex)gl.deleteTexture(shadowTex);freeReflection();gl.getExtension('WEBGL_lose_context')?.loseContext()}sh.replaceChildren()},resume(){last=0;dirty=true;resize();wake()}};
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
window.VRTFiberHome={version:'20270101.connected2',setCurtain,setTemporaryCurtain:v=>setCurtain(v,false),fullscreenCurtain(active){if(active){fullWasClosed=closed;if(closed)setCurtain(false,false)}else if(fullWasClosed){fullWasClosed=false;setCurtain(true,false)}}};
function label(){title.textContent=T('GA EXP · 3D 四季連通島','GA EXP · 3D courtyard homes','GA EXP · ផ្ទះ 3D');for(let o of sel.options)o.textContent=+o.value?T(o.value+'秒收起',o.value+'s collapse',o.value+'s'):T('永遠顯示','Always visible','បង្ហាញជានិច្ច');button.textContent=closed?T('展開 ▾','Expand ▾','បើក ▾'):T('收起 ▴','Collapse ▴','បិទ ▴')}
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
