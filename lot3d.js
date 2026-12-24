/* 자리 주차장 3D 화면. 운전 계산은 index.html이 하고, 여기서는 같은 좌표(px/10)를 3D로 그린다. */
window.makeLot3D=function(api,canvas){
const T=THREE;let Q=api.lay(),th=api.theme(),wn=th.k==='winter',OX=600,OY=390;const W=x=>(x-OX)/10,Z=y=>(y-OY)/10,lin=h=>new T.Color(h).convertSRGBToLinear();
const R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
let ratio=Math.min(1.75,devicePixelRatio||1);
const S=new T.Scene();S.background=lin('#a9c1ea');S.fog=new T.Fog(lin('#b9cdf0'),170,420);
const cam=new T.PerspectiveCamera(32,1.7,1,900),orb=new T.OrbitControls(cam,canvas);
orb.enableDamping=true;orb.dampingFactor=.12;orb.maxPolarAngle=1.45;orb.minDistance=28;orb.maxDistance=300;
const hemi=new T.HemisphereLight(lin('#dfeaff'),lin('#8c9ac0'),.6);S.add(hemi);
const sun=new T.DirectionalLight(lin('#ffe9c8'),.88);sun.position.set(-55,95,45);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-95,right:95,top:75,bottom:-75,near:10,far:260});sun.shadow.bias=-.0006;sun.shadow.normalBias=.25;S.add(sun);
const paintMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.04}),snowMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.95});
/* ---------- 도형 모으기: 여러 도형을 색이 든 메시 하나로 합친다 ---------- */
const G={},geo=(k,f)=>G[k]??=(g=>g.index?g.toNonIndexed():g)(f());
function kit(){const P=[],N=[],C=[],base=new T.Matrix4(),m=new T.Matrix4(),v=new T.Vector3(),nm=new T.Matrix3(),q=new T.Quaternion(),e=new T.Euler();
 const put=(g,c,x=0,y=0,z=0,o={})=>{m.compose(new T.Vector3(x,y,z),q.setFromEuler(e.set(o.rx||0,o.ry||0,o.rz||0)),new T.Vector3(o.sx||1,o.sy||1,o.sz||1));m.premultiply(base);nm.getNormalMatrix(m);
  const p=g.attributes.position,n=g.attributes.normal,k=lin(c);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(k.r,k.g,k.b)}};
 const K={
  at(x=0,y=0,z=0,s=1,ry=0){base.compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(s,s,s));return K},
  /* 모서리가 둥근 상자: x,z는 중심, y는 바닥 */
  box(l,h,w,c,x=0,y=0,z=0,r=.6,o){const b=Math.min(.32,h*.3,w*.3,l*.3);put(geo(`b${l},${h},${w},${r}`,()=>{const a=l/2-b,d=w/2-b,q=Math.min(r,a,d),s=new T.Shape();s.moveTo(-a+q,-d);s.lineTo(a-q,-d);s.quadraticCurveTo(a,-d,a,-d+q);s.lineTo(a,d-q);s.quadraticCurveTo(a,d,a-q,d);s.lineTo(-a+q,d);s.quadraticCurveTo(-a,d,-a,d-q);s.lineTo(-a,-d+q);s.quadraticCurveTo(-a,-d,-a+q,-d);
    const g=new T.ExtrudeGeometry(s,{depth:h-2*b,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.rotateX(-Math.PI/2);g.translate(0,b,0);return g}),c,x,y,z,o);return K},
  /* 옆모습 윤곽을 폭 w로 */
  prof(pts,w,c,x=0,y=0,z=0){put(geo('p'+w+pts.join(),()=>{const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new T.ExtrudeGeometry(s,{depth:w-.8,bevelThickness:.4,bevelSize:.3,bevelSegments:3});g.translate(0,0,-(w-.8)/2);return g}),c,x,y,z);return K},
  cyl(r,h,c,x,y,z,o={}){const t=o.t??r;put(geo(`c${r},${t},${h},${o.n||18}`,()=>new T.CylinderGeometry(t,r,h,o.n||18)),c,x,y,z,o);return K},
  ball(r,c,x,y,z,o){put(geo('s'+r,()=>new T.SphereGeometry(r,16,12)),c,x,y,z,o);return K},
  /* 각진 덩어리: 나뭇잎, 덤불 */
  blob(r,c,x,y,z,o){put(geo('i'+r,()=>new T.IcosahedronGeometry(r,1)),c,x,y,z,o);return K},
  mesh(mat=paintMat){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));const o=new T.Mesh(g,mat);o.castShadow=o.receiveShadow=true;return o}};
 return K}
const H=Math.PI/2,DARK='#20283a',GLASS='#35597f';
/* ---------- 탈것: 앞이 +x, 길이 약 12.6, 폭 약 7.2. 높이를 돌려준다 ---------- */
function vehicle(kind,col){const k=kit(),tint=api.tint,dk=tint(col,-.3),two=f=>{f(-1);f(1)};
 const wheel=(x,z,r=1.35,w=1.1)=>{k.cyl(r,w,DARK,x,r,z,{rx:H});k.cyl(r*.55,w+.12,'#dfe6f0',x,r,z,{rx:H})},wheels=(a,b,z=3.1,r)=>two(s=>{wheel(a,s*z,r);wheel(b,s*z,r)});
 const lamps=(x,y,z,bx=-x)=>two(s=>{k.box(.4,.9,1.4,'#fff7cf',x,y,s*z,.2);k.box(.4,.8,1.2,'#ff3d3d',bx,y,s*z,.2)});
 const rider=(x,y,j,hat)=>{k.ball(1.5,j,x,y+1.3,0,{sy:1.25,sx:.85});two(s=>{k.cyl(.45,3,j,x+1.1,y+1.7,s*1.35,{rz:-1.1,n:8});k.cyl(.5,2.6,'#2b3550',x+.6,y-.6,s*.9,{rz:-.5,n:8})});k.ball(1.35,hat?'#ffd9b8':col,x+.2,y+3.9,0);
  if(hat){two(s=>k.ball(.17,'#20283a',x+1.5,y+4,s*.5));const q=api.theme();
   if(q.k==='winter'){k.cyl(1.45,.6,'#fff',x+.1,y+4.6,0);k.cyl(1.25,2.2,'#e23b3b',x-.35,y+5.8,0,{t:.25,rz:.35});k.ball(.5,'#fff',x-.9,y+7,0)}
   else if(q.k==='summer'){k.cyl(2.3,.25,q.hat,x+.1,y+4.7,0);k.cyl(1.35,1,'#f8e0a6',x+.1,y+5.2,0,{t:1.1});k.cyl(1.4,.35,'#ff5d52',x+.1,y+4.95,0)}
   else{k.ball(1.42,q.hat,x+.05,y+4.35,0,{sy:.75});k.box(1.3,.25,1.9,api.tint(q.hat,-.2),x+1.4,y+4.3,0,.5);k.ball(.35,q.k==='spring'?'#ff8fb5':'#ee7a26',x,y+5.45,0)}}
  else{k.ball(1.1,'#27466a',x+.75,y+3.95,0,{sy:.6});k.box(2,.25,.5,'#fff',x-.3,y+5.1,0,.1)}};
 const sedan=(o={})=>{const n=o.mini?5.6:6.1,h=o.mini?6.1:5.4;wheels(-3.9,3.8,3.05);
  k.prof([[-n,1.1],[-n-.1,2.7],[-n+.6,3.3],[o.mini?3.4:3.6,3.2],[n-.4,2.6],[n,1.9],[n,1.1]],7,col);k.box(n*2+.3,.6,6.6,'#39445c',0,.8,0,.8);
  k.prof(o.mini?[[-4.9,3.2],[-4.2,h],[1,h],[3,3.2]]:[[-4.6,3.2],[-3.1,h],[1,h],[3.1,3.2]],6.1,GLASS);k.box(o.mini?5.4:4.3,.55,6.2,col,o.mini?-1.6:-1.05,h-.05,0,.7);two(s=>k.box(.5,2.2,.25,col,-1.1,3.2,s*3.2,.1));lamps(n,1.9,2.4,-n-.15);two(s=>k.box(.9,.6,.8,dk,2.6,3.3,s*3.75,.2));return h+.5};
 const van=(h,o={})=>{wheels(-3.9,3.9,3.1);k.box(12.6,h-1.2,7.2,col,0,1.2,0,.9);k.box(.5,h*.36,6,GLASS,6.15,h*.52,0,.3);lamps(6.2,1.7,2.6);if(o.win)two(s=>{for(const x of o.win)k.box(2.1,h*.3,.3,GLASS,x,h*.54,s*3.55,.2)});return h};
 const truck=(cab,h)=>{wheels(-3.9,4.2,3.1);k.box(12.4,.8,5.4,'#39445c',0,1.1,0,.3);k.box(3.6,h,7,cab,4.5,1.3,0,.7);k.box(.5,h*.42,5.8,GLASS,6.15,h*.52+1,0,.3);two(s=>k.box(1.7,h*.36,.3,GLASS,4.7,h*.52+1.1,s*3.45,.2));lamps(6.3,1.8,2.5,-6.2)};
 let top=6;
 switch(kind){
 case'경차':top=sedan({mini:1});break;
 case'택시':top=sedan();k.box(1.1,1,2.6,'#fff6c2',-1,5.9,0,.3);top+=1;two(s=>k.box(7,.7,.2,'#20283a',-.6,2.1,s*3.5,.1));break;
 case'경찰차':top=sedan();two(s=>k.box(11,.9,.22,'#1769e0',-.2,1.9,s*3.5,.1));k.box(1.1,.9,2.1,'#ff3b30',-1,5.9,-1.2,.3);k.box(1.1,.9,2.1,'#2f8bff',-1,5.9,1.2,.3);top+=1;break;
 case'스포츠카':wheels(-4,4,3.15,1.4);k.prof([[-6.2,.9],[-6.3,2.7],[-5.2,3],[1.5,2.7],[5.6,1.7],[6.4,1.1],[6.4,.8]],7.4,col);k.prof([[-4.4,2.8],[-2.4,4.2],[-.2,4.2],[3,2.5]],5.6,GLASS);k.box(2.4,.35,5.2,col,-1.3,4.15,0,.5);two(s=>{k.box(1.6,.22,1,'#fff',-1.3,4.45,s*.95,.1);k.box(2,.22,1,'#fff',-5.1,3.12,s*.95,.1);k.box(.5,1.9,.4,DARK,-5.5,3,s*2.7,.1);k.box(1.2,.4,.6,'#fff7cf',5.5,1.9,s*2.5,.1);k.box(1.6,.5,.25,DARK,-1,2,s*3.75,.1)});k.box(1.7,.4,8,dk,-5.7,4.8,0,.2);k.box(.3,.5,5.6,'#ff3d3d',-6.5,2,0,.1);top=5.2;break;
 case'오픈카':wheels(-3.9,3.9,3.05);k.prof([[-6.1,1.1],[-6.2,2.9],[-5.6,3.4],[4.6,3.2],[6.1,2.4],[6.1,1.1]],7,col);k.box(5,.4,5.2,'#7a3b22',-.6,3.3,0,.8);two(s=>k.box(.7,2.2,2.2,'#a65a34',-2.4,3.3,s*1.3,.4));k.box(.25,2,5.8,'#a9d4f2',2.4,3.3,0,.1,{rz:.35});lamps(6.1,1.9,2.4);k.ball(1.1,'#fff',-.8,4.6,-1.3);k.ball(1.1,'#ffd9b8',-.7,6.3,-1.3);k.ball(1.12,'#5b3310',-1,6.6,-1.3);k.box(.3,.45,1.8,DARK,.35,6.2,-1.3,.1);k.cyl(.35,3.4,'#e23b3b',-2.8,5.4,-1.3,{rz:1.3,n:8});k.ball(1.1,'#8a5429',-.8,4.6,1.3);k.ball(1,'#a86a38',-.6,6.2,1.3);k.ball(.4,'#ff2f2f',.6,6.1,1.3);two(s=>k.cyl(.14,1.7,'#6b3f1d',-.9,7.6,1.3+s*.6,{rx:s*.45,n:6}));top=7.4;break;
 case'스쿨버스':top=van(8,{win:[-4.6,-2,.6,3.2]});two(s=>{k.box(12.2,.4,.2,'#33302a',0,3,s*3.6,.1)});k.box(11,.4,6,'#ffd95c',0,7.9,0,.8);two(s=>k.ball(.45,'#ff3b30',5.9,7.5,s*2.6));k.box(.2,1.4,1.4,'#e23b3b',1,2.2,3.8,.5);break;
 case'붕어빵 트럭':truck(col,5.6);k.box(8.4,6,7.2,'#fff3dc',-2.1,1.5,0,.5);k.box(5.4,2.4,.3,'#7a4b2a',-2.1,3.9,3.6,.2);for(let i=0;i<6;i++)two(s=>k.box(1.4,.3,2.2,i%2?'#fff':'#ff5d52',-5.6+i*1.4,6.6,s*4.3,.1,{rx:s*.4}));k.ball(1.7,'#e79a45',-1.8,9,0,{sx:1.7,sz:.7});k.cyl(1.7,1.8,'#c8762b',-5,9,0,{t:.3,rz:-H,sz:.4,n:12});k.ball(.28,'#4a2708',0,9.5,1.05);k.ball(.28,'#4a2708',0,9.5,-1.05);top=10.6;break;
 case'소방차':truck(col,6);k.box(8.6,5,7.2,col,-1.9,1.5,0,.5);two(s=>{k.box(8.4,.6,.2,'#fff',-1.9,3,s*3.6,.1);k.box(2.2,1.8,.2,'#c9d3e2',-3.8,4,s*3.6,.1);k.box(2.2,1.8,.2,'#c9d3e2',-1.2,4,s*3.6,.1);k.ball(.55,'#4fb6ff',4.6,7.5,s*2)});two(s=>k.box(10.5,.35,.35,'#f4f7fb',-1,7.6,s*1.1,.1,{rz:.12}));for(let i=0;i<9;i++)k.box(.3,.25,2.2,'#f4f7fb',-5.4+i*1.1,7.1+i*.13,0,.1);top=8.6;break;
 case'캠핑카':wheels(-3.9,3.9,3.1);k.box(12.4,2.2,7,col,0,1.2,0,.8);k.box(9,5,7.2,'#fff8ea',-1.8,2.6,0,.8);k.box(4,2.4,7.1,'#fff8ea',3.4,5.2,0,.8);k.prof([[2.6,3.2],[2.6,5.3],[4,5.3],[5.6,3.2]],6.2,GLASS);lamps(6.2,1.7,2.5);two(s=>{k.box(12,.6,.2,'#1fae9a',0,2.7,s*3.6,.1);k.box(2.6,1.7,.2,GLASS,-3.6,4.4,s*3.6,.2);k.box(2,1.4,.2,GLASS,3.4,5.7,s*3.55,.2)});k.box(9,.35,1.7,'#ff8f4a',-.8,8.1,1.3,.85);k.box(8.4,.1,.3,'#fff',-.8,8.45,1.3,.05);top=8.6;break;
 case'아이스크림차':truck(col,5.6);k.box(8.4,6,7.2,col,-2.1,1.5,0,.6);two(s=>{k.box(4.6,2.3,.3,'#fff',-2.1,4,s*3.6,.2);for(let i=0;i<7;i++)k.ball(.32,['#ffe25a','#7fd7ff','#ff5d8f','#fff'][i%4],-5.4+i*1.1,2.6+(i%2)*.7,s*3.6)});k.cyl(.25,3.6,'#e79a45',-2.1,9.1,0,{t:1.6});k.ball(1.75,'#fff',-2.1,11.3,0);k.ball(1.4,'#ffb3cf',-2.1,12.9,0);k.ball(.55,'#ff2f45',-2.1,14.3,0);top=14.6;break;
 case'제설차':truck(col,5.8);k.box(8,2.2,6.8,'#39445c',-2.2,1.6,0,.4);for(const[x,z]of[[-4.6,-1.6],[-4.4,1.6],[-2,0],[.2,1.5],[.3,-1.6]])k.ball(1.9,api.theme().load[0],x,4,z,{sy:.8});k.box(.6,3.4,9.2,'#ffd23f',7,.4,0,.2,{rz:-.18});for(let i=-2;i<3;i++)k.box(.3,3.2,.8,DARK,7.35,.5,i*1.9,.1,{rz:-.18});two(s=>k.ball(.55,'#ffb300',4.6,7.3,s*2));top=7.8;break;
 case'덤프트럭':truck(col,5.6);k.box(8,3.8,7.2,'#ffb52e',-2.2,2.2,0,.4);two(s=>{for(let i=0;i<4;i++)k.box(.35,3.2,.3,'#d98d12',-5.2+i*2,2.4,s*3.6,.1)});for(const[x,z,r]of[[-4.4,-1.6,2],[-4.3,1.6,2],[-2,1.4,2.2],[-2,-1.4,2.2],[.2,1.5,1.9],[.2,-1.5,1.9],[-2.2,0,2.4]])k.ball(r,api.theme().load[(z>0)&&api.theme().k!=='winter'?1:0],x,5.8,z,{sy:.85});top=7.8;break;
 case'포크레인':two(s=>{k.box(9.6,2.2,1.9,DARK,-1.2,0,s*2.7,.9);for(let i=0;i<5;i++)k.cyl(.65,2,'#8a95ab',-4.6+i*1.7,1.1,s*2.7,{rx:H,n:12})});k.cyl(2,.7,'#39445c',-1.2,2.4,0);k.box(7.6,2.6,6,col,-2,2.7,0,.7);k.box(2.4,.6,6.05,'#33302a',-5,3.4,0,.3);k.box(3.4,3.6,2.7,GLASS,-.6,5.2,-1.4,.4);k.box(3.6,.45,2.9,col,-.6,8.7,-1.4,.3);
  k.box(6.6,1.1,1.3,col,3,6.1,1.2,.3,{rz:.75});k.box(4.6,.9,1.1,dk,5.4,6.8,1.2,.3,{rz:-1.15});k.cyl(.28,4,'#cfd7e4',2.4,6.9,1.2,{rz:-.7,n:10});k.box(2,2,2.6,'#5a6478',6.2,1.6,1.2,.4,{rz:.3});two(s=>k.box(.9,.4,.5,'#cfd7e4',5.3,1.3,1.2+s*.8,.1));top=9.2;break;
 case'경운기':two(s=>{wheel(-3.4,s*3.5,2.1,1.2);wheel(4.9,s*1.9,1.6,1)});k.box(10,2,7,col,-1.5,2.3,0,.3);two(s=>k.box(10,.35,.2,'#8e5a26',-1.5,3.2,s*3.5,.1));k.box(3,2.4,2.6,'#ee3b30',5,2,0,.5);k.cyl(.3,2,'#39445c',5.6,5.1,.8,{n:8});two(s=>k.cyl(.2,4.6,'#39445c',2.9,4.6,s*1.6,{rz:1.15,n:8}));for(let i=0;i<5;i++)for(let j=-1;j<2;j++)k.ball(1.15,(i+j)%2?'#7ed05c':'#5cb548',-5.2+i*1.75,4.8,j*2.1);for(let i=0;i<4;i++)k.ball(1.1,i%2?'#8edb6b':'#66be4e',-4.4+i*1.7,6.1,(i%2-.5)*1.8);top=7.3;break;
 case'산타 썰매':two(s=>{k.box(9.4,.4,.5,'#ffcf3f',-1.8,.2,s*2.6,.2);k.cyl(.25,2,'#ffcf3f',3.1,1.1,s*2.6,{rz:-.5,n:8});for(const x of[-4.4,.6])k.cyl(.2,1.8,'#ffcf3f',x,1.2,s*2.6,{n:8})});k.prof([[-6.2,1.9],[-6.6,5.4],[-5.4,5.6],[-4.4,3.7],[1,3.7],[2.4,4.9],[2.9,4.4],[1.8,1.9]],6,col);k.box(7.6,.35,6.3,'#ffcf3f',-2,3.6,0,.5);
  for(const[x,z,c]of[[-4.2,-1.4,'#2f9e62'],[-4.1,1.3,'#3f8cf4'],[-2.4,1.5,'#ffcf3f']]){k.box(1.9,1.9,1.9,c,x,3.8,z,.1);k.box(2,2,.35,'#fff',x,3.8,z,.1)}rider(-.9,4.6,'#e23b3b',1);k.ball(.95,'#fff',.7,7.9,0,{sy:.8});
  k.ball(1.4,'#a86a38',5,3.1,0,{sx:1.35});k.cyl(.55,2,'#a86a38',6.3,4.4,0,{rz:-.5,n:10});k.ball(.95,'#b87a44',6.9,5.6,0,{sx:1.2});k.ball(.42,'#ff2020',8,5.6,0);two(s=>{for(const x of[4.1,5.9])k.cyl(.28,2.4,'#6b3f1d',x,1.2,s*.7,{n:8});k.cyl(.14,2.2,'#6b3f1d',6.4,7.1,s*.7,{rx:s*.5,n:6});k.cyl(.12,1.1,'#6b3f1d',6.9,7.4,s*1,{rx:s*.9,rz:-.6,n:6});k.cyl(.08,3,'#6b3f1d',3.3,3.7,s*.9,{rz:H,n:6})});top=10.4;break;
 case'스쿠터':wheel(-3.8,0,1.4,1);wheel(4.6,0,1.4,1);k.box(8.4,.8,2.4,col,-.2,1.6,0,.9);k.box(5,1.9,2.8,col,-2.4,2.1,0,.9);k.box(3.4,.7,2.4,DARK,-1.3,3.9,0,.8);k.box(1,4.2,2.2,col,3.9,1.8,0,.4,{rz:.22});k.ball(.65,'#fff7cf',4.2,5,0);k.cyl(.2,4.2,DARK,3.3,6,0,{rx:H,n:8});k.box(3.8,3.6,4.2,'#ff5d52',-4.5,4.1,0,.4);k.box(3.9,.5,4.3,'#fff',-4.5,6.4,0,.4);rider(-.4,5,col==='#f0483e'?'#3f8cf4':'#2f9e62',1);top=11.8;break;
 case'오토바이':wheel(-4.1,0,1.9,1.2);wheel(4.6,0,1.9,1);k.box(5,2,2.2,'#5a6478',.2,1.5,0,.5);k.ball(1.6,col,1.4,4.2,0,{sx:1.4,sy:.75,sz:.8});k.box(4,.7,2,DARK,-2.2,3.8,0,.7);k.cyl(.25,4.4,'#cfd7e4',4,3.6,0,{rz:.35,n:8});k.ball(.8,'#fff7cf',4.2,4.8,0);k.cyl(.2,4.4,DARK,3,5.7,0,{rx:H,n:8});two(s=>{k.cyl(.35,5,'#cfd7e4',-3.2,1.5,s*1.5,{rz:H,n:10});k.box(2.6,1.8,1.1,'#7a3b22',-4,2.8,s*1.6,.3)});rider(-.9,4.9,'#39445c',0);top=10.6;break;
 case'킥보드':wheel(-4.4,0,.9,.8);wheel(4.8,0,.9,.8);k.box(9.6,.5,2.2,col,0,1.1,0,.9);k.cyl(.25,7,'#cfd7e4',4.3,4.7,0,{rz:.12,n:8});k.cyl(.25,3.8,DARK,3.9,8.1,0,{rx:H,n:8});two(s=>k.cyl(.5,3.4,'#2b3550',-.2,3.2,s*.7,{n:8}));rider(.2,5.4,col==='#f0483e'?'#3f8cf4':'#f0483e',1);k.prof([[-.9,8.2],[-6,5.2],[-5.6,4.4],[-3.6,4.3],[-1,5]],4,'#ffcf3f');top=12.2;break;
 default:top=sedan()}
 return{mesh:k.mesh(),top}}
/* ---------- 고정된 풍경: 자리 배치가 바뀌면 통째로 다시 만든다 ---------- */
const rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(77);
const BC=['#ff3b3b','#ffd23f','#49c5ff','#5fe07a','#ff7ac8'];
const SN=900,sp=new Float32Array(SN*3);for(let i=0;i<SN;i++){sp[i*3]=(rnd()-.5)*230;sp[i*3+1]=rnd()*80;sp[i*3+2]=(rnd()-.5)*190}
const sg=new T.BufferGeometry(),scol=new Float32Array(SN*3);sg.setAttribute('position',new T.BufferAttribute(sp,3));sg.setAttribute('color',new T.BufferAttribute(scol,3));
const snow=new T.Points(sg,new T.PointsMaterial({size:.75,transparent:true,depthWrite:false,opacity:.95,vertexColors:true}));snow.frustumCulled=false;S.add(snow);
/* 계절마다 날리는 것 */
function falling(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.translate(32,32);g.fillStyle='#fff';g.beginPath();
 if(th.fall==='petal'){g.rotate(.6);g.moveTo(0,-26);g.quadraticCurveTo(26,-4,0,26);g.quadraticCurveTo(-26,-4,0,-26);g.fill()}else if(th.fall==='leaf'){for(let i=0;i<10;i++){const a=i*Math.PI/5,d=i%2?12:29;g.lineTo(Math.sin(a)*d,-Math.cos(a)*d)}g.fill()}
 else if(th.fall==='bubble'){g.arc(0,0,25,0,7);g.fillStyle='#ffffff40';g.fill();g.lineWidth=4;g.strokeStyle='#fff';g.stroke();g.beginPath();g.arc(-9,-9,5,0,7);g.fillStyle='#fff';g.fill()}else{g.arc(0,0,28,0,7);g.fill()}
 const m=snow.material;m.map?.dispose();m.map=new T.CanvasTexture(c);m.size={snow:.8,petal:2.1,leaf:2.5,bubble:2.7}[th.fall];m.needsUpdate=true;sg.setDrawRange(0,{snow:SN,petal:420,leaf:320,bubble:160}[th.fall]);for(let i=0;i<SN;i++){const q=lin(th.col[i%th.col.length]);scol.set([q.r,q.g,q.b],i*3)}sg.attributes.color.needsUpdate=true}
let St=new T.Group(),gc,gt,floor=()=>{},bm=[],bar=null;
function statics(){S.remove(St);St.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose?.()}o.dispose?.()});St=new T.Group();S.add(St);Q=api.lay();th=api.theme();wn=th.k==='winter';S.background=lin(th.sky);S.fog.color=lin(th.sky);sun.color=lin(th.sun);hemi.groundColor=lin(wn?'#8c9ac0':api.tint(th.bg,-.15));falling();const{SEATS,AIS,ROAD,BL,LW,LH,CX}=Q,DY=ROAD+116;OX=(LW-108)/2;OY=LH/2-10;
const sx=LW/20+30,sy=LH/20+36;Object.assign(sun.shadow.camera,{left:-sx,right:sx,top:sy,bottom:-sy});sun.shadow.camera.updateProjectionMatrix();
/* ---------- 바닥 ---------- */
gc=document.createElement('canvas');gc.width=2048;gc.height=Math.round(2048*(LH+60)/(LW+152));gt=new T.CanvasTexture(gc);gt.encoding=T.sRGBEncoding;gt.anisotropy=8;
const flat=(x,y,w,h,mat,up)=>{const m=new T.Mesh(new T.PlaneGeometry(w/10,h/10),mat);m.rotation.x=-H;m.position.set(W(x+w/2),up,Z(y+h/2));m.receiveShadow=true;St.add(m);return m};
const asp=new T.MeshStandardMaterial({color:lin('#59688e'),roughness:.9});
{const g=flat(-3400,-3000,8000,6800,new T.MeshStandardMaterial({color:lin(wn?'#eef5fd':th.bg),roughness:1}),-.06);g.receiveShadow=true}
flat(-3400,14,8000,82,asp,-.03);flat(-120,-3000,90,3000+ROAD+54,asp,-.02);if(th.k==='summer'){const sea=(o,c,u)=>flat(LW+o,-3000,3400,6800,new T.MeshStandardMaterial({color:lin(c),roughness:.35}),u);sea(150,'#ffffff',-.05);sea(172,'#35bfe2',-.04)}for(const x of AIS)flat(x-46,LH+60,92,2200,asp,-.03);
flat(-150,0,LW+152,LH+60,new T.MeshStandardMaterial({map:gt,transparent:true,roughness:.9}),0);
floor=()=>{const g=gc.getContext('2d'),k=2048/(LW+152);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,2048,gc.height);g.setTransform(k,0,0,k,150*k,0);g.fillStyle='#59688e';g.beginPath();g.rect(-120,0,90,ROAD+54);g.rect(-120,ROAD-54,180,108);g.rect(0,12,LW+2,LH+60);g.rect(-150,14,300,82);g.fill();
 g.lineCap='butt';const path=()=>{g.beginPath();g.moveTo(-75,0);g.lineTo(-75,ROAD-50);g.quadraticCurveTo(-75,ROAD,-25,ROAD);g.lineTo(AIS[AIS.length-1],ROAD);g.stroke()};g.lineWidth=13;g.strokeStyle='#fff';path();g.strokeStyle=th.guide;g.setLineDash([15,15]);path();
 g.lineCap='round';g.lineWidth=9;g.strokeStyle=th.dots;g.setLineDash([1,25]);AIS.forEach((x,i)=>{g.beginPath();g.moveTo(x,ROAD-30);g.lineTo(x,i&&i<AIS.length-1?225:80);g.stroke()});g.setLineDash([]);
 g.fillStyle='#ffffff99';const arr=(x,y,a)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();[[-32,-5],[2,-5],[2,-17],[28,0],[2,17],[2,5],[-32,5]].forEach(p=>g.lineTo(...p));g.fill();g.restore()};AIS.forEach(x=>{if(ROAD>450)arr(x,309,-H);if(ROAD>560)arr(x,ROAD-151,-H)});[LW*.19,CX,LW*.8].forEach(x=>{arr(x,55,0)});
 g.lineJoin='round';SEATS.forEach(s=>{g.fillStyle='#7081a8';g.fillRect(s.x-67,s.y-44,134,88);g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();const o=s.back?[[-67,-44],[-67,44],[67,44],[67,-44]]:s.hop?[[-67,-44],[67,-44],[67,44],[-67,44],[-67,-44]]:s.x>s.ax?[[-67,-44],[67,-44],[67,44],[-67,44]]:[[67,-44],[-67,-44],[-67,44],[67,44]];o.forEach(p=>g.lineTo(s.x+p[0],s.y+p[1]));g.stroke();
  g.save();g.translate(s.x,s.y);if(api.flip())g.rotate(Math.PI);g.fillStyle='#ffffffe0';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffffffd0';g.font='46px Jua,"Malgun Gothic",sans-serif';g.fillText(api.floor(s),0,4);g.restore()});BL.forEach((b,i)=>{g.save();g.translate(b.x+b.w*67,ROAD-36);if(api.flip())g.rotate(Math.PI);g.fillStyle='#fff';g.beginPath();g.arc(-37,0,20,H,-H);g.arc(37,0,20,-H,H);g.fill();g.fillStyle='#17233f';g.font='30px Jua,"Malgun Gothic",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(`${i+1}분단`,0,2);g.restore()});gt.needsUpdate=true};
/* ---------- 풍경 ---------- */
const bulbs=[[],[]];let bi=0;const bulb=(x,y,z,r=.42)=>bulbs[bi%2].push([x,y,z,r,BC[bi++%5]]);
const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#ffe9a8');r.addColorStop(.3,'#ffd97a88');r.addColorStop(1,'#ffd97a00');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const glow=(x,y,z,s)=>{const p=new T.Sprite(new T.SpriteMaterial({map:glowT,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false,opacity:.42}));p.position.set(x,y,z);p.scale.set(s*.85,s*.85,1);St.add(p)};
function fir(k,x,y,h,lit){if(!wn)return leafy(k,x,y,h,lit);const X=W(x),z=Z(y);k.at(X,0,z,h/100,rnd()*6);k.cyl(.7,2,'#7a4b2a',0,1,0,{n:8});for(let i=0;i<4;i++){const r=3.7-i*.8,b=1.6+i*1.9;k.cyl(r,3.2,['#1f7a50','#238757','#28945f','#2ea268'][i],0,b+1.6,0,{t:.15,n:11});k.cyl(r*.72,2.25,'#fff',0,b+2.2,0,{t:.12,n:11});
  if(lit)for(let j=0;j<6;j++){const a=j*1.047+i*.5;bulb(X+Math.cos(a)*r*h/100*.97,(b+.25)*h/100,z+Math.sin(a)*r*h/100*.97,h*.0042)}}
 if(lit){k.ball(.75,'#ffd23f',0,10.7,0);for(let i=0;i<5;i++)k.cyl(.35,1.1,'#ffd23f',Math.sin(i*1.257)*.9,10.7+Math.cos(i*1.257)*.9,0,{t:.02,rz:-i*1.257,n:6});glow(X,h*.107,z,h*.06)}k.at()}
function leafy(k,x,y,h,lit){if(th.k==='summer'&&x>LW+120)return;k.at(W(x),0,Z(y),h/100,rnd()*6);
 if(th.k==='summer'){for(let i=0;i<5;i++)k.cyl(.62-i*.05,1.75,i%2?'#a9764a':'#b98656',i*i*.07,.85+i*1.6,0,{t:.7-i*.05,n:8,rz:-i*.07});const X=1.3,Y=8.4;
  for(let i=0;i<8;i++){const a=i*.785,c=['#1f8f52','#2aa862','#43c178'][i%3],seg=(t,l,x0,y0,z0,r,q)=>{const dx=Math.sin(t)*Math.cos(a),dz=-Math.sin(t)*Math.sin(a),dy=Math.cos(t);k.cyl(r,l,c,x0+dx*l/2,y0+dy*l/2,z0+dz*l/2,{t:q,ry:a,rz:-t,sx:.22,n:6});return[x0+dx*l,y0+dy*l,z0+dz*l]};const p=seg(1.15+i%2*.2,2.6,X,Y,0,.45,.95);seg(1.95+i%2*.25,2.8,...p,.95,.06)}
  if(lit)for(const[a,b]of[[.6,.4],[-.5,.5],[.1,-.6]])k.ball(.55,'#6b4023',X+a,Y-.5,b)}
 else{const c=th.k==='spring'?(lit?['#f08fb2','#f9a9c6','#ffd3e2']:['#f7b4cd','#ffcfe0','#fff0f6']):(lit?['#c9442a','#e4603a','#f58a52']:['#dd8f1c','#f2ae34','#ffcf66']);k.cyl(.75,4.6,'#7d5233',0,2.3,0,{t:.5,n:8});for(const t of[-1,1])k.cyl(.3,2.6,'#7d5233',t*.8,4.9,0,{rz:-t*.7,n:6});
  [[0,7.300,0,2.900,1],[2,6,.6,2.200,0],[-1.900,6.100,-.8,2.200,0],[.4,5.900,-2,2.100,0],[-.3,5.900,2,2.100,1],[.1,9.300,.2,1.900,2]].forEach(b=>k.blob(b[3],c[b[4]],b[0],b[1],b[2]))}
 k.at()}
function man(k,x,y,s=1){if(wn)return snowman(k,x,y,s);k.at(W(x),0,Z(y),s,-H+rnd()*.5-.25);
 if(th.k==='spring'){k.ball(1.9,'#fff',0,1.8,0,{sy:1.1});k.ball(1.2,'#ffe3ed',.85,1.7,0,{sx:.9});k.ball(1.6,'#fff',0,4.9,0);for(const t of[-1,1]){k.ball(.55,'#fff',-.1,7.5,t*.7,{sy:3.200,sx:.7});k.ball(.34,'#ffb3cc',.18,7.5,t*.7,{sy:3.600,sx:.7});k.ball(.2,'#3a2b35',1.45,5.2,t*.6);k.ball(.3,'#ffc6da',1.35,4.5,t*.95);k.ball(.6,'#fff',1.3,2.8,t*.9)}k.ball(.25,'#ff7fa8',1.6,4.75,0);k.ball(.5,'#ffd23f',2,3,0);for(let i=0;i<5;i++)k.ball(.36,'#ff8fb5',2,3+Math.cos(i*1.257)*.6,Math.sin(i*1.257)*.6);k.ball(.7,'#fff',-1.8,1.4,0)}
 else if(th.k==='summer'){k.cyl(.18,9,'#f4f4ee',0,4.5,0,{n:8});for(let i=0;i<8;i++){const a=i*.785;k.cyl(.05,4.700,i%2?'#fff':'#ff5d52',Math.cos(a)*2.050,8.250,-Math.sin(a)*2.050,{t:.05,n:4,ry:a,rz:-1.150});k.cyl(2.050,4.400,i%2?'#fff':'#ff5d52',Math.cos(a)*2,8.300,-Math.sin(a)*2,{t:.05,n:3,ry:a,rz:1.990,sx:.1})}k.ball(.35,'#ffd23f',0,9.4,0);k.ball(1.2,'#fff',2.6,1.2,2);k.ball(1.215,'#1fb2d6',2.6,1.2,2,{sx:.5});k.ball(1.21,'#ffd23f',2.6,1.2,2,{sz:.35});k.box(4.6,.3,2.2,'#8fd9f0',.4,.05,-2.2,.3);k.box(.7,.34,2.2,'#fff',1.4,.05,-2.2,.1)}
 else{k.cyl(.28,6,'#8a5a34',0,3,0,{n:8});k.cyl(.24,7,'#8a5a34',0,5,0,{rx:H,n:8});k.box(1.700,3,2.600,'#c9482c',0,2.8,0,.4);for(const t of[-1,1]){k.box(1.300,1.200,2.200,'#c9482c',0,4.4,t*2,.3);for(let i=0;i<4;i++)k.cyl(.09,1.400,'#f0c04a',(i-1.5)*.25,5,t*3.700,{rx:H+(i-1.5)*.2,n:5})}k.box(1.740,.3,2.640,'#ffd98a',0,3.8,0,.2);k.ball(1.250,'#f6dba4',0,6.8,0);for(const t of[-1,1])k.ball(.16,'#3d2006',1.150,7,t*.45);k.cyl(2,.25,'#b57a2a',0,7.6,0);k.cyl(1.200,1.900,'#b57a2a',0,8.6,0,{t:.2});k.cyl(1.220,.35,'#ee7a26',0,7.9,0)}
 k.at()}
function gift(k,x,y,s,c,r){if(wn)return present(k,x,y,s,c,r);k.at(W(x),0,Z(y),s,rnd()*1.5);
 if(th.k==='spring')[[0,0,3.200,c],[1,.6,2.500,'#ffd23f'],[-.9,.7,2.600,'#ff7fae'],[.2,-1,2.400,'#c08bff']].forEach(([a,b,h,q])=>{k.cyl(.13,h,'#3f9a4d',a,h/2,b,{n:6});k.cyl(.35,1,q,a,h+.3,b,{t:.62,n:6});k.ball(.2,'#5fb84b',a+.35,h*.4,b,{sy:3.500,sx:.6})});
 else if(th.k==='summer'){k.ball(1.450,'#3da24a',0,1.350,0,{sx:1.150});for(let i=0;i<5;i++)k.cyl(1.480,.2,'#1f6d33',0,1.350,0,{rx:i*.628,sx:1.150,n:20});k.cyl(1.300,.5,'#ff5560',2.200,.9,.8,{rz:.5,n:3})}
 else{for(let i=0;i<7;i++){const a=i*.898;k.ball(.95,i%2?'#f5923a':'#e8741c',Math.cos(a)*.75,.95,Math.sin(a)*.75,{sy:1.050})}k.cyl(.25,1,'#5f7a2c',0,2.1,0,{t:.15,rz:.3,n:6})}
 k.at()}
function snowman(k,x,y,s=1){k.at(W(x),0,Z(y),s,-H+rnd()*.6-.3);k.ball(2.1,'#fff',0,1.8,0);k.ball(1.5,'#fff',0,4.7,0);k.ball(1.1,'#fff',0,6.8,0);k.cyl(1.25,.5,'#e23b3b',0,5.9,0);k.box(.4,1.8,.7,'#c92c2c',1.35,4.2,.5,.1);k.cyl(.2,1.3,'#ff8a2b',1.5,6.8,0,{t:.02,rz:-H,n:8});for(const t of[-1,1]){k.ball(.15,'#20283a',1,7.15,t*.4);k.cyl(.13,2.8,'#7a4b2a',0,5.3,t*2.3,{rx:t*1.1,n:6})}k.cyl(1.4,.25,'#2b3550',0,7.7,0);k.cyl(.95,1.5,'#2b3550',0,8.5,0);k.cyl(.99,.35,'#e23b3b',0,8,0);for(const v of[4.3,5])k.ball(.16,'#20283a',1.48,v,0);k.at()}
function present(k,x,y,s,c,r){k.at(W(x),0,Z(y),s,rnd()*1.5);k.box(2,2,2,c,0,0,0,.1);k.box(2.1,2.05,.4,r,0,0,0,.1);k.box(.4,2.05,2.1,r,0,0,0,.1);for(const t of[-1,1])k.ball(.45,r,t*.45,2.4,0,{sy:.7});k.at()}
{const k=kit(),n=kit();let pet=null;
 BL.forEach((a,i)=>{const x=a.x+4,w=a.w*134-8,m=x+w/2,bk=67*Q.back+12,c=i%2;
  if(!Q.back||x+w<CX-bk||x>CX+bk){n.box(w/10,1.3,9.2,th.bed[0],W(m),0,Z(158),2.2);if(w<200)fir(k,m,156,90,!c);else{fir(k,x+w*.15,158,86,c);man(k,x+w*.37,164,.95);fir(k,x+w*.62,156,96,!c);gift(k,x+w*.8,180,1.1,'#e23b3b','#ffd23f');gift(k,x+w*.9,150,.9,'#2f9e62','#fff')}}
  if(x+w<CX-190||x>CX+190){const y=ROAD+135;n.box(w/10,1.3,11,th.bed[0],W(m),0,Z(y),2.2);if(w<200)fir(k,m,y,92,!c);else{fir(k,x+w*.18,y,96,!i);fir(k,x+w*.83,y,90,i>0);if(i){man(k,x+w*.4,y+4);gift(k,x+w*.62,y+13,1.2,'#e23b3b','#fff')}else pet=[m,y+11]}}});
 /* 고양이 */if(pet){k.at(W(pet[0]),1.2,Z(pet[1]),1,-.7);k.ball(1.5,'#f7b25c',0,.9,0,{sx:1.5,sy:.8});k.ball(1.15,'#f7b25c',2,1.4,.2);for(const t of[-1,1])k.cyl(.35,.8,'#d9822b',2,2.4,.2+t*.6,{t:.02,n:6});k.cyl(.3,2.6,'#d9822b',-2.2,.5,.9,{rx:H,n:8});for(const x of[-1,0,1])k.box(.3,.3,2,'#d9822b',x,1.85,0,.1);if(wn){k.cyl(.9,1.5,'#e23b3b',1.9,3,.2,{t:.1,rz:.4});k.ball(.32,'#fff',1.5,3.8,.2)}else if(th.k==='spring'){k.ball(.35,'#ffd23f',2,2.7,.2);for(let i=0;i<5;i++)k.ball(.33,'#ff8fb5',2+Math.cos(i*1.257)*.55,2.65,.2+Math.sin(i*1.257)*.55)}else if(th.k==='summer'){k.cyl(1.7,.2,'#e9c46f',2,2.5,.2);k.cyl(.95,.9,'#f4d78f',2,3,.2)}else k.cyl(.75,.15,'#e4572e',2,2.65,.2,{n:5,rz:.3});k.at()}
 /* 둘레 나무와 눈사람 */
 for(const[x,y,h,l]of[[-176,300,120],[-210,460,140,1],[-245,740,112],[LW+70,250,130,1],[LW+112,430,150],[LW+70,690,135,1],[-290,360,150],[-340,620,140,1],[LW+192,300,150],[LW+212,620,150,1]])fir(k,x,y,h,l);man(k,-176,190,1.3);man(k,LW+64,540,1.3);
 for(let i=0;i<60;i++){const a=rnd()*6.283,d=1050+rnd()*1300,x=CX+Math.cos(a)*(d+(LW-1308)/2)*1.25,y=LH/2+Math.sin(a)*(d+(LH-800)/2);if((y>-40&&y<140)||(x>-190&&x<20)||(y>LH&&x>-20&&x<LW+22)||(y<-150&&y>-620&&x>CX-714&&x<CX+726)||(y>0&&y<LH&&x>-190&&x<LW+60))continue;fir(k,x,y,120+rnd()*110,i%5===0)}
 for(let i=0;i<14;i++){const a=i/14*6.283+.2;n.ball(30,th.hill[i%2],Math.cos(a)*250,-12,Math.sin(a)*230,{sx:2,sy:1+rnd()*.5})}
 /* 길가 눈, 덤불 */if(wn){for(let y=110;y<ROAD-36;y+=46)n.ball(2.4,'#fff',W(-14),0,Z(y),{sy:.55,sz:1.3});for(let y=120;y<LH+60;y+=46)n.ball(2.6,'#fff',W(LW+18),0,Z(y),{sy:.55,sz:1.3});for(let x=20;x<LW+12;x+=48)n.ball(2.2,'#fff',W(x),0,Z(2),{sy:.5,sz:.8,sx:1.3});}else{for(let y=110;y<ROAD-36;y+=46)n.blob(2.4,th.bush[y%4>1?1:0],W(-14),0,Z(y),{sy:.55,sz:1.3});for(let y=120;y<LH+60;y+=46)n.blob(2.6,th.bush[y%4>1?1:0],W(LW+18),0,Z(y),{sy:.55,sz:1.3});for(let x=20;x<LW+12;x+=48)n.blob(2.2,th.bush[x%32>12?1:0],W(x),0,Z(2),{sy:.5,sz:.8,sx:1.3});}
 /* 교탁 */k.at(W(CX),0,Z(DY));k.box(21,6,5.4,'#a9682f',0,0,0,.4);k.box(23.4,1.1,7.2,'#dca060',0,6,0,.5);for(let i=0;i<13;i++)for(const s of[-1,1])bulb(W(CX)-10.200+i*1.7,4.9-Math.abs(Math.sin(i*H*.5))*1,Z(DY)+s*3,.36);k.at();gift(k,CX-82,DY,.9,'#e23b3b','#ffd23f');gift(k,CX+84,DY,.85,'#2f9e62','#fff');
 /* 가로등 */for(const x of[CX-178,CX+178]){k.at(W(x),0,Z(DY+8));k.cyl(1,.8,'#2c3a58',0,.4,0);k.cyl(.32,13,'#2c3a58',0,6.5,0,{n:10});k.cyl(1,2.2,'#ffe9a3',0,14,0,{t:1.35,n:6});k.cyl(1.8,1,th.cap,0,15.500,0,{t:.4});k.cyl(.7,.5,th.rib,0,10,0);k.at();glow(W(x),14,Z(DY+8),13);const l=new T.PointLight(lin('#ffcf7a'),.9,42,1.6);l.position.set(W(x),13,Z(DY+8));St.add(l)}
 /* 전구줄 */for(let i=0;i<=6;i++){const st=(LW-18)/6,x=W(10+i*st),z=Z(-6);k.cyl(.28,11,'#2c3a58',x,5.5,z,{n:8});k.ball(.6,'#fff',x,11.2,z);if(i<6)for(let j=1;j<11;j++){const t=j/11;if(th.flags)k.cyl(.04,1.900,th.flags[(i*10+j)%5],x+st/10*t,9.700-Math.sin(t*Math.PI)*2.4,z,{t:.85,n:4,sz:.12,ry:0});else bulb(x+st/10*t,10.6-Math.sin(t*Math.PI)*2.4,z,.5)}}
 /* 관리실 */k.at(W(2),0,Z(ROAD-96));k.box(5.2,6,5.2,'#b3202b',0,0,0,.3);for(const t of[-1,1]){k.box(3.2,2.2,.3,'#ffe9a3',0,2.8,t*2.6,.1);k.box(.3,2.2,3.2,'#ffe9a3',t*2.6,2.8,0,.1)}k.cyl(4.6,3.4,th.roof,0,7.5,0,{t:.4,n:4,ry:.785});k.cyl(.6,2.6,'#8f5526',1.4,8.4,1,{n:6});k.at();
 /* 학교 */k.at(W(CX),0,Z(-340));k.box(122,24,18,'#e9b98a',0,0,0,.4);k.box(28,32,20,'#d99c68',0,0,0,.4);k.at();n.at(W(CX),24,Z(-340));n.box(125,2,21,th.sroof,0,0,0,1);n.at(W(CX),32,Z(-340));n.box(31,2.4,23,th.sroof,0,0,0,1);n.at();k.at(W(CX),0,Z(-340));for(const t of[-1,1])for(let f=0;f<3;f++)for(let i=0;i<7;i++)k.box(4,4,.5,(i*3+f*5+t)%4?'#ffe49a':'#7f9cc4',t*(20+i*6.200),3+f*7,9,.2);k.box(8,9,.6,'#7a3b22',0,0,10,.3);k.cyl(4,.8,'#fff',0,25,10,{rx:H,n:28});k.box(.5,3,.3,DARK,0,25,10.500,.1);k.box(2.2,.5,.3,DARK,.9,24.800,10.500,.1);k.at();
 const a=k.mesh(),c=n.mesh(snowMat);St.add(a,c)}
const bg=new T.SphereGeometry(1,8,6);bm=bulbs.map(l=>{const m=new T.InstancedMesh(bg,new T.MeshBasicMaterial({color:0xffffff}),l.length),d=new T.Object3D();l.forEach((b,i)=>{d.position.set(b[0],b[1],b[2]);d.scale.setScalar(b[3]);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,lin(b[4]))});St.add(m);return m});
/* 차단기 */
bar=(()=>{const k=kit();for(let i=0;i<7;i++)k.box(.7,.7,1.65,i%2?'#ee3344':'#fff',0,0,.8+i*1.6,.1);const m=k.mesh();m.position.set(W(2),3.4,Z(ROAD-56));St.add(m);return m})();
}
statics();
/* ---------- 글자판 ---------- */
/* 이름 글꼴은 글자별로 나뉘어 오므로, 명단이 바뀌면 그 이름들을 미리 받아 둔다 */
const NF='"Do Hyeon","Malgun Gothic",sans-serif';let nameSet='';
function nameFont(){const k=[...api.cars().keys()].map(api.name).join('');if(k===nameSet)return;nameSet=k;document.fonts?.load?.('60px "Do Hyeon"',k||'가').then(()=>{fontOK++}).catch(()=>{})}
let fontOK=0;document.fonts?.load?.('60px Jua','가나다학생교탁분단뒤-0123456789').then(()=>{fontOK++;desk();floor()}).catch(()=>{});
function sign(text,o={}){const c=document.createElement('canvas'),g=c.getContext('2d'),f=`${o.z||76}px ${o.f||'Jua,"Malgun Gothic",sans-serif'}`;g.font=f;const w=Math.max(o.min||0,g.measureText(text).width+54);c.width=w;c.height=128;g.font=f;g.textAlign='center';g.textBaseline='middle';
 if(o.bg){g.fillStyle=o.bg;g.strokeStyle=o.line;g.lineWidth=9;const r=34,a=5,b=9,W2=w-10,h=104;g.beginPath();g.moveTo(a+r,b);g.arcTo(a+W2,b,a+W2,b+h,r);g.arcTo(a+W2,b+h,a,b+h,r);g.arcTo(a,b+h,a,b,r);g.arcTo(a,b,a+W2,b,r);g.closePath();g.fill();g.stroke()}
 g.fillStyle=o.ink||'#1d2433';g.fillText(text,w/2,o.f?68:65);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.minFilter=T.LinearFilter;t.generateMipmaps=false;return{t,w:w/128}}
const spr=(q,h,ord)=>{const p=new T.Sprite(new T.SpriteMaterial({map:q.t,transparent:true,depthTest:false,depthWrite:false,fog:false}));p.scale.set(h*q.w,h,1);p.renderOrder=ord;return p};
const kill=o=>{if(!o)return;o.parent?.remove(o);o.material?.map?.dispose();if(o.isSprite)o.material.dispose();else o.geometry?.dispose()};
let dt=[];function desk(){dt.forEach(kill);dt=[];const q=sign('교 탁',{ink:'#4a2708'});const mk=(h,pos,rx,ry)=>{const m=new T.Mesh(new T.PlaneGeometry(h*q.w,h),new T.MeshBasicMaterial({map:q.t,transparent:true}));m.rotation.set(rx,ry,0,'YXZ');m.position.set(...pos);S.add(m);dt.push(m)};mk(5,[W(Q.CX),7.18,Z(Q.ROAD+116)],-H,api.flip()?Math.PI:0);}
desk();floor();
/* ---------- 자동차 맞추기 ---------- */
const M=new Map();
function sync(t){nameFont();const live=api.cars();for(const[id,o]of M)if(live.get(id)!==o.c){kill(o.mesh);kill(o.tag);kill(o.bub);S.remove(o.g);M.delete(id)}
 live.forEach((c,id)=>{let o=M.get(id);if(!o){o={c,g:new T.Group()};S.add(o.g);M.set(id,o)}
  const on=c.el.classList.contains('on'),look=c.kind+c.col+th.k,name=api.name(id)+on+fontOK;
  if(o.look!==look){o.look=look;kill(o.mesh);const v=vehicle(c.kind,api.color(c));o.mesh=v.mesh;o.top=v.top;o.g.add(v.mesh);o.name=''}
  if(o.name!==name){o.name=name;kill(o.tag);o.tag=spr(sign(api.name(id),{f:NF,z:86,bg:on?'#ffd21f':'#fff',ink:'#141b2e',line:api.tint(api.color(c),-.12),min:170}),4.3,5);S.add(o.tag)}
  const mv=api.moving(c),x=W(c.x),z=Z(c.y);o.g.position.set(x,mv?Math.abs(Math.sin(t/45+id))*.16+(c.h||0)/10:0,z);o.g.rotation.y=-c.a;
  {const f=Math.max(.36,Math.min(1.25,cam.position.distanceTo(o.g.position)/120))*4.1,h=o.tag.material.map.image;o.tag.scale.set(f*h.width/h.height,f,1);o.tag.position.set(x,Math.min(o.top,8.5)+.4+f*.35+(c.h||0)/10,z)}o.g.visible=o.tag.visible=c.y>-900;
  if(o.say!==c.bub){o.say=c.bub;kill(o.bub);o.bub=c.bub?spr(sign(c.bub,{bg:'#ffe25a',line:'#1d2433'}),5.6,8):null;if(o.bub)S.add(o.bub)}if(o.bub){const f=o.tag.scale.y,h=o.bub.material.map.image;o.bub.scale.set(f*1.4*h.width/h.height,f*1.4,1);o.bub.position.set(x,Math.min(o.top,8.5)+.4+f*1.75,z)}})}
/* ---------- 눈, 색종이, 쿵 ---------- */
const CN=160,cf=new T.InstancedMesh(new T.BoxGeometry(1.1,.08,1.8),new T.MeshBasicMaterial(),CN),cd=[];for(let i=0;i<CN;i++){cd.push({x:0,y:-9,z:0,r:rnd()*6,s:0});cf.setColorAt(i,lin(BC[i%5]))}cf.visible=false;cf.frustumCulled=false;S.add(cf);let cfT=0;
const o3=new T.Object3D();
const star=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.translate(128,128);g.beginPath();for(let i=0;i<24;i++){const r=i%2?68:118,a=i*Math.PI/12;g.lineTo(r*Math.cos(a),r*Math.sin(a))}g.closePath();g.fillStyle='#ffd21f';g.strokeStyle='#e8322a';g.lineWidth=10;g.fill();g.stroke();g.fillStyle='#d92a20';g.font='68px Jua,"Malgun Gothic",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('쿵!',0,4);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;const p=spr({t,w:1},20,9);p.visible=false;S.add(p);return p})();
/* ---------- 카메라 ---------- */
let mode='all',fly=null,ca=0,who=null;const foc=new T.Vector3();const tgt=new T.Vector3(),pos=new T.Vector3(),look=new T.Vector3();
function home(top){const s=api.flip()?-1:1,el=top?1.5:.93,dir=new T.Vector3(0,Math.sin(el),Math.cos(el)*s),c=new T.Vector3(W((Q.LW-124)/2),0,Z(Q.LH/2));let d=60;const [ht,hb]=api.inset(),lim=1-(ht+hb)/(canvas.clientHeight||700);cam.clearViewOffset();cam.updateProjectionMatrix();const a=cam.position.clone(),q=cam.quaternion.clone(),v=new T.Vector3();
 /* 주차장 전체가 들어오는 거리 */
 for(;d<420;d+=3){cam.position.copy(c).addScaledVector(dir,d);cam.lookAt(c);cam.updateMatrixWorld();let ok=true;for(const x of[-125,Q.LW+7])for(const y of[20,Q.LH-10])for(const u of[0,9]){v.set(W(x),u,Z(y)).project(cam);if(Math.abs(v.x)>.97||Math.abs(v.y)>lim)ok=false}if(ok)break}
 {const w=canvas.clientWidth,h=canvas.clientHeight;cam.setViewOffset(w,h,0,(hb-ht)/2,w,h)}const p=cam.position.clone();cam.position.copy(a);cam.quaternion.copy(q);return{p,c}}
function go(m,snap){mode=m;const h=home(m==='top');orb.maxDistance=Math.max(300,h.p.length()*1.3);if(snap){cam.position.copy(h.p);orb.target.copy(h.c);fly=null;orb.update()}else fly=h}
canvas.addEventListener('pointerdown',()=>{fly=null});canvas.addEventListener('wheel',()=>{fly=null},{passive:true});
let sz='',first=true,chased=false,slow=0,tier=0,frames=0,twk=0;
function frame(t,dt){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;if(sz!==w+'x'+h+ratio){sz=w+'x'+h+ratio;R.setPixelRatio(ratio);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(first||mode!=='chase'){go(mode==='chase'?'chase':mode,true)}first=false}
 if(!api.busy()&&++frames%2)return;
 /* 느린 컴퓨터에서는 화질을 스스로 낮춘다 */
 if(api.busy()&&dt>0){slow=slow*.97+dt*.03;if(slow>.045&&tier<3){tier++;slow=.02;if(tier===1)ratio=1;if(tier===2){R.shadowMap.enabled=false;S.traverse(o=>{if(o.material)o.material.needsUpdate=true})}if(tier===3)ratio=.75}}
 sync(t);
 const up=api.barUp()?-1.25:0;bar.rotation.x+=(up-bar.rotation.x)*Math.min(1,dt*9);
 for(let i=0;i<SN;i++){const v=th.fall==='bubble'?-3-i%3:wn?5+i%5:3.500+i%3;sp[i*3+1]-=dt*v;sp[i*3]+=Math.sin(t/900+i)*dt*(wn?1.200:4);if(sp[i*3+1]<0)sp[i*3+1]=80;else if(sp[i*3+1]>81)sp[i*3+1]=0}sg.attributes.position.needsUpdate=true;
 if(t-twk>90){twk=t;bm.forEach((m,i)=>m.material.color.setScalar(.62+.38*Math.sin(t/420+i*Math.PI)))}
 if(cf.visible){cfT+=dt;cd.forEach((c,i)=>{c.y-=c.s*dt;o3.position.set(c.x+Math.sin(t/300+i)*1.5,c.y,c.z);o3.rotation.set(t/200+c.r,c.r,t/260);o3.updateMatrix();cf.setMatrixAt(i,o3.matrix)});cf.instanceMatrix.needsUpdate=true;if(cfT>6)cf.visible=false}
 const b=api.boom();star.visible=!!b;if(b)star.position.set(W(b.x),9,Z(b.y));
 const L=api.lead(),k=1-Math.exp(-dt*3.6);
 if(mode==='chase'&&L&&api.busy()&&api.rate()<9){
  /* 차 뒤쪽 위에서 부드럽게 따라간다. 방향은 천천히 돌려 어지럽지 않게 */
  const q=Math.min(api.rate(),3),cx=W(L.x),cz=Z(L.y);if(!chased){chased=true;ca=L.a;foc.copy(orb.target);who=null}
  if(who!==L){who=L;ca=L.a}
  let da=(L.a-ca)%6.28319;if(da>Math.PI)da-=6.28319;if(da<-Math.PI)da+=6.28319;ca+=da*(1-Math.exp(-dt*2.2*q));
  fly=null;const dx=Math.cos(ca),dz=Math.sin(ca),near=b?.8:1;tgt.set(cx+dx*6,5+(L.h||0)/14,cz+dz*6);foc.lerp(tgt,1-Math.exp(-dt*5*q));pos.set(cx-dx*37*near,23*near,cz-dz*37*near);cam.position.lerp(pos,1-Math.exp(-dt*3.4*q));
  orb.target.copy(foc);cam.lookAt(foc)}
 else{if(chased){chased=false;fly=home(false)}if(fly){cam.position.lerp(fly.p,k);orb.target.lerp(fly.c,k);if(cam.position.distanceTo(fly.p)<.15)fly=null}orb.update()}
 if(b){cam.position.x+=Math.sin(t/17)*.5;cam.position.y+=Math.cos(t/13)*.4}
 {const d=cam.position.length();S.fog.near=d+60;S.fog.far=d+330}
 R.render(S,cam)}
/* ---------- 차고 미리보기: 따로 찍어서 캔버스로 돌려준다 ---------- */
const PS=new T.Scene(),pc=new T.PerspectiveCamera(26,1.5,1,200),RT={};PS.add(new T.HemisphereLight(lin('#ffffff'),lin('#9fb0d0'),.75));{const l=new T.DirectionalLight(lin('#fff1dc'),.95);l.position.set(-14,26,20);PS.add(l)}
let pm=null,pk='';
function shoot(kind,col,ang,w,h,out){const big=!!out,q=RT[w]??={t:new T.WebGLRenderTarget(w,h,{encoding:T.sRGBEncoding}),b:new Uint8Array(w*h*4),c:document.createElement('canvas'),i:new ImageData(w,h)};
 if(pk!==kind+col+th.k){kill(pm);pk=kind+col+th.k;const v=vehicle(kind,col);pm=v.mesh;pm.castShadow=pm.receiveShadow=false;pm.userData.top=v.top;PS.add(pm)}
 const top=pm.userData.top;pm.rotation.y=big?-ang:-.6;pc.aspect=w/h;pc.position.set(0,15+top*.3,34+Math.max(0,top-8)*2.2);pc.lookAt(0,top*.44,0);pc.updateProjectionMatrix();
 const oc=R.getClearColor(new T.Color()),oa=R.getClearAlpha();R.setClearColor(0,0);R.setRenderTarget(q.t);R.clear();R.render(PS,pc);R.readRenderTargetPixels(q.t,0,0,w,h,q.b);R.setRenderTarget(null);R.setClearColor(oc,oa);
 q.i.data.set(q.b);q.c.width=w;q.c.height=h;q.c.getContext('2d').putImageData(q.i,0,0);
 const c=out||document.createElement('canvas');if(!big){c.width=w/2;c.height=h/2}const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);
 g.imageSmoothingQuality='high';if(big){g.fillStyle='#17233f26';g.beginPath();g.ellipse(w/2,h*.71,w*.3,h*.1,0,0,7);g.fill()}g.translate(0,c.height);g.scale(1,-1);g.drawImage(q.c,0,0,c.width,c.height);return c}
const ray=new T.Raycaster();
return{frame,go,shoot,build(){statics();desk();floor();go(mode,true)},mode:()=>mode,floor:()=>{desk();floor()},flip(){desk();floor();go(mode)},
 party(){cfT=0;cf.visible=true;cd.forEach(c=>{c.x=(rnd()-.5)*140;c.z=(rnd()-.5)*80;c.y=45+rnd()*45;c.s=14+rnd()*12})},
 pick(ex,ey){const r=canvas.getBoundingClientRect();ray.setFromCamera({x:(ex-r.left)/r.width*2-1,y:1-(ey-r.top)/r.height*2},cam);const p=new T.Vector3();return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-3.5),p)?{x:p.x*10+OX,y:p.z*10+OY}:null},info:()=>({tier,calls:R.info.render.calls,tris:R.info.render.triangles})}};
