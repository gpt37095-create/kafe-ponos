import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {gunzipSync} from 'three/addons/libs/fflate.module.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {dress,kit,ramp,setRamp} from './look.js';
import {Rig} from './rig.js';
import {Guests} from './guests.js';
const K3=window.K3,$=i=>document.getElementById(i),PI=Math.PI,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),V3=THREE.Vector3;
const R=new THREE.WebGLRenderer({antialias:true,stencil:true,powerPreference:'high-performance'});let ratio=Math.min(devicePixelRatio,2,Math.max(1.25,Math.sqrt(2.6e6/(innerWidth*innerHeight))));R.setPixelRatio(ratio);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=false;R.domElement.id='c3';document.body.prepend(R.domElement);
const scene=new THREE.Scene(),CREAM=new THREE.Color('#8a5638'),SKY=new THREE.Color('#cfe8ee');scene.background=CREAM;
const cam=new THREE.PerspectiveCamera(40,1,.08,90);
const hemi=new THREE.HemisphereLight('#fff6ea','#ecd6c6',1.85),sun=new THREE.DirectionalLight('#fff3e2',1.9),back=new THREE.DirectionalLight('#ffe2c0',.0);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=4;sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;scene.add(hemi,sun,sun.target,back,back.target);
let IN,OUT,YARD,GP;const GS=new THREE.Group();scene.add(GS);      // GS: гости, их еда и порог; место как у комнаты

/* ---------- загрузка ---------- */
const FILES=['hero','garn','oven','stove','girl','donut','glass','handglass','lady','milkmaid','postwoman','tray','handtray','handopen','jar','plate','box','ring','piew','mug','mugm','pan','panl','panh','panhl','snow','snow3','snow6','lolly','bapple','gbstar','gbsnow','gbfir','gbman'];
const OWN={hut:['room','hut','till','cabinet','worktable','fireplace','cafetable','chair','minitable','fence','gate','step','pine1','pine2','pine3','fir'],
  pond:['room_p','hut_p','till_p','cabinet_p','worktable_p','cafetable_p','chair_p','minitable_p','fence_p','gate_p','step_p','deckf','deckb','bridge','basin','rug','willow','lily1','lily2','pier','reeds','bush1','bush2','tree','villa1','villa2','planter']};
let place='pond',nFiles=1;const nm=n=>place==='pond'&&A[n+'_p']?n+'_p':n;
const A={},SHD={};let got=0;
async function load(n){const b=(await import(`./m/${n}.js`)).default,u=gunzipSync(Uint8Array.from(atob(b),c=>c.charCodeAt(0)));
  A[n]=(await new GLTFLoader().parseAsync(u.buffer,'')).scene;got++;if(!K3.model)K3.prog(got/nFiles);}
const fetchAll=async L=>{const q=L.filter(n=>!A[n]);await Promise.all([0,1,2,3,4].map(async()=>{while(q.length){const n=q.shift();try{await load(n)}catch(e){await load(n)}}}));};
// лёгкие силуэты: тень считается по ним, а не по подробным моделям
async function loadShades(){const S=(await import('./m/shade.js')).default,un=(b,T)=>{const u=gunzipSync(Uint8Array.from(atob(b),c=>c.charCodeAt(0)));return new T(u.buffer,u.byteOffset,u.byteLength/2)};
  for(const n in S){const[lo,sc,p,f]=S[n],q=un(p,Uint16Array),v=new Float32Array(q.length);for(let i=0;i<q.length;i++)v[i]=lo[i%3]+q[i]*sc[i%3];const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(v,3));g.setIndex(new THREE.BufferAttribute(un(f,Uint16Array),1));SHD[n]=g;}}
let shIn,shOut,shList;const SH=new THREE.Scene(),shCam=new THREE.PerspectiveCamera(1,1,.1,.2),shRT=new THREE.WebGLRenderTarget(1,1);shCam.position.set(0,999,0);shCam.lookAt(0,1999,0);shCam.updateMatrixWorld();
const sun2=new THREE.DirectionalLight();sun2.castShadow=true;sun2.shadow=sun.shadow;SH.add(sun2,sun2.target);
function shadeOf(n,g,where){if(where==='out'&&SHD[n=SHD[nm(n)]?nm(n):n]){g.updateMatrixWorld(true);shList[where].push(SHD[n].clone().applyMatrix4(g.matrixWorld));}}
function shadesDone(){for(const[k,G]of[['out',shOut]]){const m=new THREE.Mesh(mergeGeometries(shList[k]),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));m.castShadow=true;G.add(m);}}
function shadows(){shOut.visible=!inside;sun.shadow.bias=inside?-.0015:-.0022;sun.shadow.normalBias=inside?.03:.05;sun2.position.copy(sun.position);sun2.target.position.copy(sun.target.position);R.shadowMap.needsUpdate=true;const t=R.getRenderTarget();R.setRenderTarget(shRT);R.render(SH,shCam);R.setRenderTarget(t);R.shadowMap.needsUpdate=false;}
// неподвижные вещи склеиваем: одна вещь рисуется за 2-3 раза, а не за 10
function glue(list,parent,K){const by={};parent.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(parent.matrixWorld).invert(),M=new THREE.Matrix4();
  for(const g of list){g.updateMatrixWorld(true);const mv=[];g.traverse(o=>{if(o.isMesh&&o.name!=='ink'){let q=o,stop=false;for(;q&&q!==g;q=q.parent)if(q.name==='fire'||q.name==='leaf')stop=true;if(!stop)mv.push(o);}});
    for(const o of mv){const k=o.userData.kind,n=o.geometry.clone().applyMatrix4(M.multiplyMatrices(inv,o.matrixWorld)),G=new THREE.BufferGeometry(),f32=(a,c)=>{if(a.itemSize===c&&a.array instanceof Float32Array)return a;const v=new Float32Array(a.count*c);for(let i=0;i<a.count;i++)for(let j=0;j<c;j++)v[i*c+j]=a[['getX','getY','getZ'][j]](i);return new THREE.BufferAttribute(v,c)};
      for(const[a,c]of[['position',3],['normal',3],['color',3]])G.setAttribute(a,f32(n.attributes[a],c));if(k==='wood')G.setAttribute('uv',f32(n.attributes.uv,2));G.setIndex(n.index);(by[k]=by[k]||[]).push(G);}
    for(const o of mv){const N=new THREE.Group();N.name=o.name;N.position.copy(o.position);N.quaternion.copy(o.quaternion);N.scale.copy(o.scale);o.parent.add(N);o.parent.remove(o);for(const c of[...o.children])if(c.name!=='ink')N.add(c);}}
  const R0=new THREE.Group();for(const k in by){const m=new THREE.Mesh(mergeGeometries(by[k]),new THREE.MeshBasicMaterial({name:k}));m.userData.kind=k;R0.add(m);}dress(R0,K,{cast:false});parent.add(R0);return R0;}
const copy=n=>{const o=A[nm(n)].clone(true);o.traverse(q=>{if(q.isMesh)q.userData={kind:q.material.name}});return o;};

/* ---------- сцена ---------- */
const cA=new THREE.Color(),cB=new THREE.Color(),cC=new THREE.Color(),cD=new THREE.Color();
let groups;const PS=.86,FS=.90;      // PS: рост людей, FS: размер мебели
let solids;const people=[];
function put(where,n,x,z,ry=0,o={}){const K=kit(),g=copy(n);g.position.set(x,o.y||0,z);g.rotation.y=ry;if(o.s)g.scale.set(...o.s);else if(where===IN||n==='chair'||n==='minitable')g.scale.setScalar(FS);dress(g,K,{receive:true});(o.to||where).add(g);g.updateMatrixWorld(true);
  const b=new THREE.Box3().setFromObject(g);const e={name:n,g,K,box:b,where,lim:o.lim??.14,wall:o.wall,wall2:o.wall2,to:1};if(o.fade!==false)groups.push(e);shadeOf(n,g,where===IN?'in':'out');
  if(o.solid!==false){const m=o.pad||0;solids[where===IN?'in':'out'].push([b.min.x+m,b.max.x-m,b.min.z+m,b.max.z-m]);}return e;}
const W=4.15,D=3.9,H=2.90,KR=.44,D0=3.2,DX=1.29,DO=1.12;
let ord=null;const WIN=[1.175,2.375];let tall,camB,stone,sill,backing,winView,winFir,leaf,roomDoor,hutDoor,fire,halo,yardKits,roomMats,yardGround,sky,portal,water;const uHole={value:new THREE.Vector4(1.12,0,3.2+.06,0)};const spots={};
// у каждого места своя комната, дом и двор; гости, героиня и заказы общие
const PLACES={},CH=1.9,OK=W+D-CH;      // CH: срез углов комнаты у пруда
// плоскости комнаты у пруда: стены и скаты, нормаль наружу
const PV=[[-W+CH,D],[W-CH,D],[W,D-CH],[W,-D+CH],[W-CH,-D],[-W+CH,-D],[-W,-D+CH],[-W,D-CH]],PLANES=[];
PV.forEach((a,i)=>{const b=PV[(i+1)%8],n=new V3(a[1]-b[1],0,b[0]-a[0]).normalize();if(n.x*a[0]+n.z*a[1]<0)n.negate();PLANES.push([n,n.x*a[0]+n.z*a[1]-.20]);
  const A=new V3(a[0],H,a[1]),B=new V3(b[0],H,b[1]),C=new V3(a[0]*.24,4.62,a[1]*.24),m=B.sub(A).cross(C.sub(A)).normalize();if(m.y<0)m.negate();PLANES.push([m,m.dot(A)-.24]);});
function build(pl){place=pl;const pond=pl==='pond';IN=new THREE.Group();OUT=new THREE.Group();YARD=new THREE.Group();GP=new THREE.Group();shIn=new THREE.Group();shOut=new THREE.Group();shList={in:[],out:[]};groups=[];solids={in:[],out:[]};tall=[];camB=[];fire=[];halo=water=null;yardKits=[];roomMats=[];scene.add(IN,OUT,YARD);GS.add(GP);SH.add(shIn,shOut);
  setRamp(pond);const room=copy('room');dress(room,kit(),{cast:false,ink:false});IN.add(room);roomDoor=room.getObjectByName('door');
  // кухня у задней стены, касса лицом к двери
  // одной линией от стены до стены, без щелей
  if(pond)pondRoom();else{const zb=-D+.13,row=(n,x,o={})=>{const e=put(IN,n,0,0,0,{solid:false,...o}),b=e.box,w=b.max.x-b.min.x;e.g.position.set(x-b.min.x,0,zb-b.min.z);e.g.updateMatrixWorld(true);e.box.setFromObject(e.g);solids.in.push([e.box.min.x,e.box.max.x,-D,e.box.max.z]);return e;};
    // всё у правой стены, плитка стоит на духовке
    let x=W-.13;const add=(n,o)=>{const e=row(n,0,o),w=e.box.max.x-e.box.min.x;e.g.position.x+=x-w-e.box.min.x;e.g.updateMatrixWorld(true);e.box.setFromObject(e.g);const s=solids.in[solids.in.length-1];s[0]=e.box.min.x;s[1]=e.box.max.x;x=e.box.min.x-.01;return e;};
    tall.push(add('cabinet').box);const WT=add('worktable'),wt=WT.box;const o=add('oven'),sv=put(IN,'stove',(o.box.min.x+o.box.max.x)/2,zb+.33,0,{y:o.box.max.y-.01,solid:false});
    const mid=b=>(b.min.x+b.max.x)/2;spots.table={x:mid(wt),z:wt.max.z,px:mid(wt),pz:wt.max.z+.5,y:wt.max.y+.30,b:[wt]};spots.plate={x:mid(o.box),z:o.box.max.z,px:mid(o.box),pz:o.box.max.z+.5,y:sv.box.max.y+.22,b:[o.box,sv.box]};}
  // прилавок прямой: по куску стола с обеих сторон кассы, правым концом вплотную к стене
  if(!pond){const till=put(IN,'till',2.60,-1.60);till.g.getObjectByName('register').rotation.y=PI;put(IN,'donut',.95,-1.60,.3,{y:.884*FS,solid:false});}

  if(!pond){tall.push(put(IN,'fireplace',-W+.80,D-.43,PI).box);tall.push(put(IN,'fir',W-.78,D-.80,.4,{s:[1.12,1.12,1.12],pad:.16}).box);}
  if(!pond)for(const[x,z]of[[-1.35,1.55],[-2.35,-2.25]]){put(IN,'cafetable',x,z,0,{pad:.10});put(IN,'chair',x-.77,z,PI/2,{pad:.02});put(IN,'chair',x+.77,z,-PI/2,{pad:.02});}
  {const of=(...n)=>groups.filter(e=>e.where===IN&&e.g&&n.includes(e.name)).map(e=>e.g),tb=of('cafetable','chair');glue(of('cabinet','worktable','oven','stove'),IN,kit());glue(of('till','donut'),IN,kit());glue(tb.slice(0,3),IN,kit());glue(tb.slice(3),IN,kit());for(const n of['fireplace','fir','planter','basin','rug'])if(of(n).length)glue(of(n),IN,kit());}
  IN.traverse(o=>{if(o.name==='fire')fire.push(o)});
  // тёплый свет от камина на полу
  if(!pond){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,4,64,64,64);q.addColorStop(0,'rgba(255,170,70,.75)');q.addColorStop(.5,'rgba(255,160,70,.28)');q.addColorStop(1,'rgba(255,160,70,0)');g.fillStyle=q;g.fillRect(0,0,128,128);
  halo=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));halo.rotation.x=-PI/2;halo.position.set(-W+.80,.012,2.55);IN.add(halo);}
  // окна изнутри: сквозь них виден двор
  const hole=(x0,x1,y0,y1,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,y1-y0),new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false,stencilWrite:true,stencilRef:1,stencilFunc:THREE.AlwaysStencilFunc,stencilZPass:THREE.ReplaceStencilOp}));m.position.set((x0+x1)/2,(y0+y1)/2,z);m.rotation.y=ry;m.renderOrder=-10;IN.add(m);};
  hole(.78,1.80,.07,1.98,D,PI);if(pond)pondHoles();else{hole(-2.45,-.10,.72,2.14,D,PI);hole(WIN[0],WIN[1],1.16,2.16,-D,0);}

  // порог на стыке пола и улицы; ступенька видна и изнутри
  {const g=copy('step');dress(g,kit(),{cast:false});g.position.set(DX,0,D);GP.add(g);stone=g.getObjectByName('stone');sill=g;}
  // за досками всегда тёмное дерево: щели между ними не светятся, когда смотришь с улицы
  {const m=new THREE.Mesh(new THREE.BoxGeometry(14,12,14),new THREE.MeshBasicMaterial({color:CREAM,side:THREE.BackSide,depthWrite:false}));m.renderOrder=-9;m.position.y=3;backing=m;IN.add(m);
    const G=new THREE.PlaneGeometry(1.5,1.3,1,12),c=new Float32Array(G.attributes.position.count*3);G.setAttribute('color',new THREE.BufferAttribute(c,3));winView=new THREE.Mesh(G,new THREE.MeshBasicMaterial({vertexColors:true}));winView.position.set((WIN[0]+WIN[1])/2-.15,2.0,-D-4.4);winView.scale.set(5,4.4,1);if(pond){const q=new THREE.CylinderGeometry(6.6,6.6,1.3,40,12,true);q.setAttribute('color',new THREE.BufferAttribute(new Float32Array(q.attributes.position.count*3),3));winView.geometry=q;winView.material.side=THREE.DoubleSide;winView.position.set(0,2,0);winView.scale.set(1,4.4,1);}IN.add(winView);
    winFir=new THREE.Group();const K=kit();for(const[x,z,i,q]of pond?[[2.4,-D-2.2,'willow',.9],[.2,-D-2.3,'bush1',.9],[-2.2,-D-1.6,'bush2',.9]]:[[.9,-D-2.6,'pine1',1.05],[2.45,-D-3.4,'pine3',1.15]]){const f=copy(i);f.position.set(x,-.1,z);f.scale.setScalar(q);dress(f,K,{cast:false,receive:false});winFir.add(f);}IN.add(winFir);}

  /* двор */
  const hk=kit({value:1},null,null,uHole);const hut=copy('hut');dress(hut,hk);OUT.add(hut);shadeOf('hut',hut,'out');hutDoor=hut.getObjectByName('door');
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(1.14,2.04),new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false,stencilWrite:true,stencilRef:2,stencilFunc:THREE.AlwaysStencilFunc,stencilZPass:THREE.ReplaceStencilOp}));m.position.set(DO,1.015,D0+.06);m.renderOrder=-10;m.visible=false;OUT.add(m);portal=m;}
  if(pond){const c=(x,z,q=.10)=>solids.out.push([x-q,x+q,z-q,z+q]);solids.out.push([-2.05,2.05,-9,3.30],[-2.56,PR.x-.60,4.05,4.14],[PR.x+.60,.44,4.05,4.14]);c(-2.56,4.10);c(2.56,4.10);c(.44,4.10);c(1.84,4.10);c(PR.x+.60,4.10,.06);
    for(const q of[-1,1])solids.out.push([BR.x+q*.60-.045,BR.x+q*.60+.045,BR.z0+.06,BR.z1]);camB.push(new THREE.Box3(new V3(-2.1,-1,-4),new V3(2.1,5.4,3.3)),new THREE.Box3(new V3(-4.0,2.42,-4),new V3(4.0,5.4,4.45)),new THREE.Box3(new V3(-4.0,-1,-4),new V3(4.0,5.4,2.6)));}
  else{solids.out.push([-3.9,3.9,-9,3.36],[-2.95,-.15,3,4.02]);camB.push(HB,AB);}
  if(pond){put(OUT,'minitable',5.5,6.2,0,{pad:.05});put(OUT,'chair',6.24,6.2,-PI/2,{pad:.02});put(OUT,'chair',4.76,6.2,PI/2,{pad:.02});}else{put(OUT,'minitable',2.52,4.02,0,{pad:.05});put(OUT,'chair',3.28,4.02,-PI/2,{pad:.02});}
  yardGround=new THREE.Group();YARD.add(yardGround);const sh=(r,y,col,z=0,x=0)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,72),new THREE.MeshToonMaterial({color:col,gradientMap:ramp}));m.rotation.x=-PI/2;m.position.set(x,y,z);m.receiveShadow=true;yardGround.add(m);yardKits.push(m.material);return m;};
  // трава, к горизонту светлеет и уходит в небо
  {const G=new THREE.CircleGeometry(60,96),n=new THREE.RingGeometry(0,60,96,40),p=n.attributes.position,col=new Float32Array(p.count*3),a=new THREE.Color('#a6cd88'),b=new THREE.Color('#d3e8cf'),t=new THREE.Color();
    for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getY(i));t.copy(a).lerp(b,cl((r-13)/34,0,1)**.8);col.set([t.r,t.g,t.b],i*3);}n.setAttribute('color',new THREE.BufferAttribute(col,3));G.dispose();
    const m=new THREE.Mesh(n,new THREE.MeshToonMaterial({vertexColors:true,gradientMap:ramp}));m.rotation.x=-PI/2;m.receiveShadow=true;yardGround.add(m);yardKits.push(m.material);}
  {const m=new THREE.Mesh(new THREE.SphereGeometry(75,32,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{cT:{value:cA},cH:{value:cD},cG:{value:cC},cS:{value:new THREE.Color()},uS:{value:new V3(0,1,0)},uUp:{value:1},uLow:{value:0}},
    vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform vec3 cT,cH,cG,cS,uS;uniform float uUp,uLow;varying vec3 vD;
void main(){vec3 d=normalize(vD);float y=d.y;vec3 c=mix(mix(cG,cH,smoothstep(0.,.07,y)),cT,smoothstep(.04,.60,y));
 float a=acos(clamp(dot(d,uS),-1.,1.)),w=max(fwidth(a)*1.2,.0012);
 c=mix(c,cS,(exp(-a*a*16.)*.34+exp(-a*5.5)*.30)*uUp);
 c=mix(c,mix(cS,vec3(1.,.99,.94),.42),(1.-smoothstep(.070-w,.070+w,a))*uUp*smoothstep(-.02,.01,y));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;}`}));m.renderOrder=-5;sky=m;YARD.add(m);yardKits.push(m.material);}
  // дорожка из земли от двери к калитке
  {const pts=[];for(let i=0;i<=90;i++){const t=i/90;pts.push(pond?[BR.x+.19*t+Math.sin(t*PI)*.05,BR.z1-.12+t*1.95]:[1.12+Math.sin(t*PI)*.28,3.55+t*6.6]);}const v=[],ix=[];pts.forEach(([x,z],i)=>{for(const s of[-1,1]){const w=.47+.045*Math.sin(i*.33+s*2)+.03*Math.sin(i*.71+s);v.push(x+s*w,.006,z);}if(i<90){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3);}});
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(v,3));G.setIndex(ix);G.computeVertexNormals();const m=new THREE.Mesh(G,new THREE.MeshToonMaterial({color:'#e6cb9c',gradientMap:ramp,side:THREE.DoubleSide}));m.receiveShadow=true;yardGround.add(m);yardKits.push(m.material);}
  // травинки
  {const G=new THREE.BufferGeometry(),v=[],n=[];for(let k=0;k<4;k++){const a=k*1.7,x=Math.cos(a)*.035,z=Math.sin(a)*.035,h=.08+.035*(k%3),c=Math.cos(a+.6)*.014,s=Math.sin(a+.6)*.014;v.push(x-c,0,z-s,x+c,0,z+s,x*2.1,h,z*2.1,x+c,0,z+s,x-c,0,z-s,x*2.1,h,z*2.1);for(let i=0;i<6;i++)n.push(0,1,0);}
    G.setAttribute('position',new THREE.Float32BufferAttribute(v,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));const N=420,I=new THREE.InstancedMesh(G,new THREE.MeshToonMaterial({color:'#7fbb62',gradientMap:ramp}),N),m=new THREE.Matrix4();let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
    for(let i=0;i<N;){const x=-12+r()*24,z=-4+r()*19;if(Math.abs(x)<(pond?4.9:4.2)&&z<4.5||Math.abs(x-1.25)<.85&&z<10.4||pond&&(inPond(x,z,.15)<1||z<-6))continue;m.makeRotationY(r()*6.3).scale(new V3(1,1,1).multiplyScalar(.8+r()*.7)).setPosition(x,0,z);I.setMatrixAt(i++,m);}YARD.add(I);yardKits.push(I.material);}
  // забор с калиткой
  const fences=[],FK=kit();const X0=-7.48,X1=7.72,Z1=9.6,Zb=2.9,fen=(list,n='fence')=>{const K=kit();const box=new THREE.Box3();for(const[x,z,a,s]of list){const g=copy(n);g.position.set(x,0,z);g.rotation.y=a;g.scale.x=s;dress(g,K);YARD.add(g);g.updateMatrixWorld(true);box.expandByObject(g);shadeOf(n,g,'out');fences.push(g);}groups.push({K,box,where:YARD,lim:.16,to:1});Object.values(K.all).forEach(m=>yardKits.push(m));};
  fen([0,1,2,3].map(i=>[X0+i*2,Z1,0,1]));fen([[.52,Z1,0,1]],'gate');fen([0,1,2].map(i=>[1.72+i*2,Z1,0,1]));const k=(Z1-Zb)/6;
  fen([0,1,2].map(i=>[X0,Zb+i*k*2,-PI/2,k]));fen([0,1,2].map(i=>[X1,Z1-i*k*2,PI/2,k]));if(pond){fen([0,1].map(i=>[-4.06-i*1.71,Zb,PI,.855]));fen([0,1].map(i=>[X1-i*1.83,Zb,PI,.915]));}else{fen([0,1].map(i=>[-3.80-i*1.84,Zb,PI,.92]));fen([0,1].map(i=>[X1-i*1.96,Zb,PI,.98]));}
  setRamp(false);
  // ёлки вокруг
  if(pond)pondYard();else{const F=[[-9.6,10.8,1,1.25],[-6.3,13.2,2,1.15],[-2.6,12.4,3,1.2],[4.9,12.9,1,1.3],[8.2,11.6,2,1.1],[10.4,7.6,3,1.35],[9.9,3.2,1,1.3],[-10.2,6.4,3,1.4],[-9.5,2.2,2,1.15],[-5.9,-.6,1,1.45],[-7.9,-4.2,2,1.4],[6.0,-1.2,2,1.2],[8.3,-3.6,1,1.5],[-2.6,-7.2,1,1.5],[1.7,-6.6,3,1.3],[4.6,-7.8,2,1.3],[-14.5,14,2,1.6],[1.6,17.5,2,1.5],[14.8,15,1,1.7],[-12.5,-3,1,1.7],[13.5,-1.5,2,1.5],[-5.4,7.9,3,.95],[6.3,7.6,3,1.0]];
  for(const[x,z,i,s]of F){const e=put(YARD,'pine'+i,x,z,x*3.1,{s:[s,s*(.94+(x*x%1)*.14),s],lim:.16,solid:false});e.z0=z;Object.values(e.K.all).forEach(m=>yardKits.push(m));if(z>3&&z<9&&Math.abs(x)<7)solids.out.push([x-.26,x+.26,z-.26,z+.26]);}}
  {const g=glue(fences,YARD,FK);g.userData.still=1;Object.values(FK.all).forEach(m=>yardKits.push(m));}
  leaf=[];YARD.traverse(o=>{if(o.name==='leaf')leaf.push(o)});leaf=leaf[0];
  setRamp(pond);glue(groups.filter(e=>e.where===OUT&&e.g).map(e=>e.g),OUT,kit());shadesDone();setRamp(false);
  for(const m of yardKits){m.stencilRef=1;m.stencilFunc=THREE.EqualStencilFunc;}
  roomMats.length=0;PLACES[pl]={IN,OUT,YARD,GP,shIn,shOut,groups,solids,tall,camB,stone,sill,backing,winView,winFir,leaf,roomDoor,hutDoor,fire,halo,yardKits,roomMats,yardGround,sky,portal,water};}
function usePlace(pl){for(const k in PLACES){const P=PLACES[k],v=k===pl;for(const g of[P.IN,P.OUT,P.YARD,P.GP,P.shIn,P.shOut])g.visible=v;if(!v){scene.remove(P.IN,P.OUT,P.YARD);GS.remove(P.GP);SH.remove(P.shIn,P.shOut);}else{scene.add(P.IN,P.OUT,P.YARD);GS.add(P.GP);SH.add(P.shIn,P.shOut);}}
  place=pl;({IN,OUT,YARD,GP,shIn,shOut,groups,solids,tall,camB,stone,sill,backing,winView,winFir,leaf,roomDoor,hutDoor,fire,halo,yardKits,roomMats,yardGround,sky,portal,water}=PLACES[pl]);step.q=null;step.r=0;litK=-9;}
/* ---------- комната у пруда: кухня у правой стены, касса островом ---------- */
const TILLP={x:1.88,z:-.10};
function pondRoom(){const ry=-PI/2,xb=W-.13;let z=D-CH-.03;const add=(n)=>{const e=put(IN,n,0,0,ry,{solid:false}),b=e.box;e.g.position.set(xb-b.max.x,0,z-b.max.z);e.g.updateMatrixWorld(true);e.box.setFromObject(e.g);z=e.box.min.z-.01;solids.in.push([e.box.min.x,W,e.box.min.z,e.box.max.z]);return e;};
  tall.push(add('cabinet').box);const wt=add('worktable').box,o=add('oven'),mid=b=>(b.min.z+b.max.z)/2,sv=put(IN,'stove',xb-.33,mid(o.box),ry,{y:o.box.max.y-.01,solid:false});solids.in[solids.in.length-1][2]-=.0;
  spots.table={x:wt.min.x,z:mid(wt),px:wt.min.x-.5,pz:mid(wt),y:wt.max.y+.30,b:[wt]};spots.plate={x:o.box.min.x,z:mid(o.box),px:o.box.min.x-.5,pz:mid(o.box),y:sv.box.max.y+.22,b:[o.box,sv.box]};
  const till=put(IN,'till',TILLP.x,TILLP.z,ry);till.g.getObjectByName('register').rotation.y=PI;put(IN,'donut',TILLP.x-.05,TILLP.z-1.55,.3,{y:.884*FS,solid:false});
  tall.push(put(IN,'planter',-2.78,2.62,.4,{s:[.95,.95,.95],pad:.22}).box);put(IN,'basin',-2.95,-2.30,0,{s:[1,1,1],pad:.10});put(IN,'rug',-1.45,.75,0,{s:[1,1,1],solid:false});
  solids.in.push([-2.02,2.02,-D,-D+.70]);
  const ch=(x,z,a)=>put(IN,'chair',x,z,a,{pad:.02});put(IN,'cafetable',-1.45,.75,0,{pad:.10});ch(-2.22,.75,PI/2);ch(-.68,.75,-PI/2);put(IN,'cafetable',-.95,-2.62,0,{pad:.10});ch(-.95,-1.87,PI);}
// окна: [стена, середина, ширина, низ, пята, подъём]; стены считаем от двери по часовой, если смотреть изнутри
function pondHoles(){const wl={F:[[W-CH,D],[-W+CH,D]],FR:[[W,D-CH],[W-CH,D]],R:[[W,-D+CH],[W,D-CH]],B:[[-W+CH,-D],[W-CH,-D]],BL:[[-W,-D+CH],[-W+CH,-D]],L:[[-W,D-CH],[-W,-D+CH]],FL:[[-W+CH,D],[-W,D-CH]]};
  for(const[k,c,w,z0,zs,ri]of[['F',.98,2.05,.66,1.78,.52],['FR',0,1.55,.66,1.78,.52],['R',-.27,1.16,1.13,1.80,.40],['B',-1.45,1.30,.78,1.80,.55],['B',0,1.30,.78,1.80,.55],['B',1.45,1.30,.78,1.80,.55],['BL',0,1.55,.66,1.78,.52],['L',-.95,1.45,.66,1.78,.52],['L',.95,1.45,.66,1.78,.52],['FL',0,1.75,.66,1.78,.52]]){
    const[a,b]=wl[k],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,v=[mx+ux*c,zs,mz+uz*c],ix=[],P=[[c-w/2,z0]];for(let i=0;i<=20;i++){const t=i/20*PI;P.push([c-w/2*Math.cos(t),zs+ri*Math.sin(t)]);}P.push([c+w/2,z0]);
    P.forEach(([u,y],i)=>{v.push(mx+ux*u,y,mz+uz*u);ix.push(0,i+1,(i+1)%P.length+1);});const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(v,3));G.setIndex(ix);
    const m=new THREE.Mesh(G,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,colorWrite:false,depthWrite:false,depthTest:false,stencilWrite:true,stencilRef:1,stencilFunc:THREE.AlwaysStencilFunc,stencilZPass:THREE.ReplaceStencilOp}));m.renderOrder=-10;IN.add(m);}}
/* ---------- пруд ---------- */
const PD={x:-2.2,z:6.3,rx:4.9,rz:2.4},PR={x:-1.95,z0:4.20,z1:6.97,w:.38},BR={x:1.14,z0:4.25,z1:8.35,w:.36},LF={x:0,z:-15.2,rx:20,rz:8},bend=z=>{const t=(z-BR.z0)/(BR.z1-BR.z0);return t<0||t>1?0:.05*(1-t)+.34*Math.sin(PI*t);},deckAt=(x,z)=>z<4.28&&Math.abs(x)+z<6.92?.05:0,
  // высота под ногами: веранда, пирс, мостик
  upAt=(x,z)=>place!=='pond'?0:Math.abs(x-BR.x)<.56&&z>=BR.z0&&z<=BR.z1?bend(z):Math.abs(x-PR.x)<.52&&z>4.24&&z<PR.z1+.3?.128:deckAt(x,z),
  inPond=(x,z,m=0)=>((x-PD.x)/(PD.rx+m))**2+((z-PD.z)/(PD.rz+m))**2;
const uT={value:0};
function waterMat(){const m=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:ramp});m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='varying vec2 vXZ;\n'+s.vertexShader.replace(/}\s*$/,'vXZ=(modelMatrix*vec4(transformed,1.)).xz;}');
  s.fragmentShader=`uniform float uT;varying vec2 vXZ;
float rip(vec2 p,vec2 c,float o){float f=fract(uT*.085+o),d=length(p-c),r=.15+f*1.5,w=.018+fwidth(d);return(1.-smoothstep(w*.5,w*1.5,abs(d-r)))*(1.-f)*smoothstep(0.,.12,f);}
float dash(vec2 p){vec2 q=vec2(p.x*.62+sin(p.y*1.7)*.5,p.y*2.3),i=floor(q),f=fract(q);float h=fract(sin(dot(i,vec2(12.99,78.23)))*43758.5),l=.10+.22*h,y=f.y-.5-sin((p.x+h*6.)*2.4+uT*.5)*.07,w=.030+fwidth(q.y)*.8;
 return h>.45?0.:(1.-smoothstep(w*.5,w*1.4,abs(y)))*(1.-smoothstep(l,l+.06,abs(f.x-.5)))*(.55+.45*sin(uT*.6+h*40.));}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
vec2 pw=vXZ;float k=max(max(rip(pw,vec2(-3.4,6.9),0.),rip(pw,vec2(-5.3,5.9),.37)),rip(pw,vec2(-.3,7.2),.7))*.8;k=max(k,dash(pw)*.55);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.95,.97),k);`);};m.customProgramCacheKey=()=>'water';return m;}
function pool(x,z,rx,rz,to,far){const G=new THREE.RingGeometry(0,1,80,12),P=G.attributes.position,c=new Float32Array(P.count*3),a=new THREE.Color('#a9d9e4'),b=new THREE.Color('#7fbccd'),e=new THREE.Color('#68a6b8'),t=new THREE.Color();
  for(let i=0;i<P.count;i++){const r=Math.hypot(P.getX(i),P.getY(i));t.copy(a).lerp(b,cl(r*1.25,0,1)).lerp(e,cl((r-.86)/.14,0,1));c.set([t.r,t.g,t.b],i*3);}G.setAttribute('color',new THREE.BufferAttribute(c,3));
  const m=new THREE.Mesh(G,waterMat());m.rotation.x=-PI/2;m.scale.set(rx,rz,1);m.position.set(x,.016,z);m.receiveShadow=!far;to.add(m);yardKits.push(m.material);water=m.material;
  // берег: кромка земли и трава за ней
  const pts=[];for(let i=0;i<72;i++){const q=i/72*PI*2;pts.push(new V3(Math.cos(q)*(rx+.03),0,Math.sin(q)*(rz+.03)));}const C=new THREE.CatmullRomCurve3(pts,true);
  for(const[r,y,col,o]of[[.085,.012,'#b8936a',0],[.13,.0,'#98c47c',.13]]){const q=C.clone();q.points=pts.map(p=>p.clone().multiply(new V3(1+o/rx,1,1+o/rz)));const T=new THREE.Mesh(new THREE.TubeGeometry(q,140,r,8,true),new THREE.MeshToonMaterial({color:col,gradientMap:ramp}));{const p=T.geometry.attributes.position;for(let i=0;i<p.count;i++)if(place==='pond'&&(deckAt(p.getX(i)+x,p.getZ(i)+z)||Math.abs(p.getX(i)+x-BR.x)<.60&&z===PD.z))p.setY(i,-1);}T.scale.y=.55;T.position.set(x,y,z);T.receiveShadow=!far;to.add(T);yardKits.push(T.material);}}
// далёкое без обводки: её там не видно, а рисовать вдвое дольше
const noInk=g=>{const L=[];g.traverse(o=>{if(o.name==='ink')L.push(o)});L.forEach(o=>o.parent.remove(o));return g;};
function pondYard(){const kits=[],tie=(list,to=YARD)=>{const K=kit();kits.push(K);return glue(list,to,K);},add=(n,x,z,ry=0,s=1,o={})=>{const e=put(YARD,n,x,z,ry,{s:[s,s,s],solid:false,lim:.16,...o});Object.values(e.K.all).forEach(m=>yardKits.push(m));return e;},drop=L=>{groups=groups.filter(e=>!L.includes(e));return L.map(e=>e.g);};
  pool(PD.x,PD.z,PD.rx,PD.rz,yardGround);
  const near=[add('pier',PR.x,PR.z0),add('bridge',BR.x,BR.z0),add('deckf',0,0)];
  for(const[x,z,a,s,i]of[[-3.6,6.0,.3,1,1],[-4.3,7.4,2.2,.9,1],[-5.6,6.6,1.1,.95,1],[-.5,6.6,4,.8,1],[-3.0,7.7,5.1,.75,2],[-6.0,5.6,3,.8,2],[-.9,5.4,.7,.8,2],[.1,7.6,2.6,.75,2],[-4.9,5.3,1.7,.8,1],[1.75+.35,6.1,1.2,.7,2]])near.push(add('lily'+i,x,z,a,s,{y:.022}));
  for(const[x,z,a,s]of[[-7.0,6.9,.4,1],[-6.0,8.35,2,1.05],[-4.9,4.3,1,.95],[-2.9,8.85,.2,.95],[2.75,5.5,2.4,.9],[2.55,7.35,.9,.8]])near.push(add('reeds',x,z,a,s));
  tie(drop(near));
  const big=(n,x,z,a,s)=>{const e=add(n,x,z,a,s);e.z0=z;e.base=z;return e;};
  {const g=tie(drop([add('deckb',0,0)]));groups.push({name:'far',g,K:kits[kits.length-1],where:YARD,z0:-4,base:0,far:1,box:new THREE.Box3()});}
  big('willow',-3.6,11.9,.15,1.32);
  for(const[n,x,z,s]of[['bush1',-8.6,5.0,1.1],['bush2',-8.9,2.9,1.3],['tree',-10.2,7.0,1.25],['bush2',-7.6,11.9,1.15],['bush1',-6.0,12.6,1.2],['bush1',-.6,11.6,1.0],['bush1',9.1,8.9,1.15],['tree',9.6,6.2,1.3],['bush2',-8.4,-1.2,1.2],['tree',-10.6,.9,1.4],['bush2',4.6,11.9,1.1],['bush1',7.3,11.3,1.2]])big(n,x,z,x*2.3,s);
  // дальний берег: кусты и крыши деревни
  const far=[],FB=[];for(let i=0;i<15;i++){const x=-25+i*3.6,z=20+5*Math.cos(i*1.7)+(i%3);FB.push(add(i%4===1?'tree':i%2?'bush1':'bush2',x,z,i*1.9,(i%4===1?1.25:1.7)+.4*((i*7)%3)));}
  FB.push(add('villa1',-12,26,.35+PI,1.25),add('villa2',-7.4,28.5,PI-.1,1.2),add('villa1',5.5,27.5,PI-.25,1.25),add('villa2',13,25,PI-.4,1.2));const f1=noInk(tie(drop(FB)));groups.push({name:'far',g:f1,K:kits[kits.length-1],where:YARD,z0:14,base:0,far:1,box:new THREE.Box3()});
  // за домом пруд продолжается: его видно из окна кухни
  const B=new THREE.Group();YARD.add(B);pool(LF.x,LF.z,LF.rx,LF.rz,B,true);water.userData.far=1;const bk=[];
  for(const[x,z,a,s]of[[.5,-9.2,.3,1.1],[2.9,-10.6,2.2,1.15],[-2.5,-9.6,1.1,1.1],[-1.0,-12.0,3.1,1.3],[-5.6,-10.6,.4,1.2],[-8.5,-12.4,1.9,1.2]])bk.push(add('lily1',x,z,a,s,{y:.022}));for(const[x,z,s]of[[-4.3,-7.6,1.0],[3.6,-7.5,1.05],[-9.4,-8.3,1.1]])bk.push(add('reeds',x,z,x,s));
  for(let i=0;i<10;i++)bk.push(add(i%4===2?'tree':i%2?'bush1':'bush2',-20+i*4.4,-24.5-1.5*Math.sin(i*2.1),i*1.3,1.8+.5*((i*5)%3)));for(const[n,x,z,s]of[['tree',-12.5,-5.0,1.5],['bush1',6.4,-6.9,1.2]])bk.push(add(n,x,z,x,s));bk.push(add('villa2',-9,-29,.2,1.3),add('villa1',9.5,-28,-.2,1.25));
  noInk(tie(drop(bk),B));groups.push({name:'far',g:B,K:kits[kits.length-1],where:YARD,z0:-9,base:0,far:1,box:new THREE.Box3()});
  // справа ещё один залив: его видно из окна кухни
  const E=new THREE.Group();YARD.add(E);pool(15.2,-.6,6.6,6.2,E,true);const ek=[];for(const[x,z,a,s]of[[10.4,.2,.3,1.1],[11.8,-1.6,2.2,1.1],[12.6,1.4,1.1,1.1]])ek.push(add('lily1',x,z,a,s,{y:.022}));ek.push(add('reeds',8.6,-2.9,1,1.0),add('reeds',8.9,2.6,2,.95));
  for(let i=0;i<7;i++)ek.push(add(i%3===1?'tree':i%2?'bush1':'bush2',23.5+1.2*Math.sin(i*2.1),-10.5+i*3.4,i*1.7,1.7+.4*((i*5)%3)));ek.push(add('villa1',27,-3.5,-PI/2-.2,1.25));noInk(tie(drop(ek),E));groups.push({name:'far',g:E,K:kits[kits.length-1],where:YARD,z0:-1,base:0,far:2,box:new THREE.Box3()});
  for(const K of kits)Object.values(K.all).forEach(m=>yardKits.push(m));}

// комната, которую видно снаружи через проём двери
function roomStencil(){const S=new Set();IN.traverse(o=>{if(o.isMesh&&o.renderOrder!==-10)S.add(o.material);});for(const m of S)if(!m.userData.r3){m.userData.r3=1;roomMats.push(m);}for(const m of roomMats){m.stencilRef=2;m.stencilFunc=THREE.EqualStencilFunc;m.stencilWrite=!inside;}
  IN.traverse(o=>{if(!o.isMesh)return;if(o.renderOrder===-10){o.visible=inside;return;}if(o.userData.rs===undefined)o.userData.rs=o.receiveShadow;o.receiveShadow=inside&&o.userData.rs;});}
// кружок тени под ногами
const shTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,6,32,32,32);q.addColorStop(0,'rgba(90,51,38,.42)');q.addColorStop(.6,'rgba(90,51,38,.30)');q.addColorStop(1,'rgba(90,51,38,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
function person(n,x,z,face,o={}){const g=copy(n),B={};for(const k of['armL','armR','legL','legR'])B[k]={value:k[0]==='a'?new THREE.Vector4(0,-.105,.050,0):new THREE.Vector4(0,-.155,.055,0)};
  const fade={value:1},K=kit(fade),L={};for(const k in B)L[k]=kit(fade,B[k]);dress(g,o_=>{for(let q=o_;q;q=q.parent)if(L[q.name])return L[q.name];return K},{cast:false,receive:false});
  const sd=new THREE.Mesh(new THREE.PlaneGeometry(.92,.92),new THREE.MeshBasicMaterial({map:shTex,transparent:true,depthWrite:false}));sd.rotation.x=-PI/2;sd.renderOrder=1;
  g.scale.setScalar(o.ps||PS);if(o.cust)o.top=new THREE.Box3().setFromObject(A[n]).max.y*(o.ps||PS);const p={n,g,rig:new Rig(g,B),sd,x,z,face,K:{fade},...o};(o.where||GS).add(g,sd);p.mats=new Set();for(const q of[g,sd])q.traverse(e=>{if(e.isMesh)p.mats.add(e.material)});if(o.sit){p.rig.sit=1;}people.push(p);return p;}
/* пыль из-под ног */
const DN=18,dust=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),new THREE.MeshBasicMaterial({color:'#fff3dd',transparent:true,opacity:.55,depthWrite:false}),DN),dq=Array.from({length:DN},()=>({t:9}));dust.frustumCulled=false;dust.renderOrder=3;scene.add(dust);let di=0;
function puff(x,z,n,s,v){for(let i=0;i<n;i++){const a=i/n*6.283+Math.random(),d=dq[di++%DN];Object.assign(d,{t:0,x:x+Math.cos(a)*.15,y:.04,z:z+Math.sin(a)*.15,vx:Math.cos(a)*v,vz:Math.sin(a)*v,s:s*(.8+Math.random()*.5),l:.42+Math.random()*.15});}}
const M4=new THREE.Matrix4();function dustStep(dt){dq.forEach((d,i)=>{d.t+=dt;const k=d.t/(d.l||1);if(k<1){d.x+=d.vx*dt*(1-k);d.z+=d.vz*dt*(1-k);d.y+=dt*.22*(1-k);const s=d.s*Math.sin(Math.min(1,k*1.25+.15)*PI)**.7*.999;M4.makeScale(s||0,s||0,s||0).setPosition(d.x,d.y,d.z);}else M4.makeScale(0,0,0);dust.setMatrixAt(i,M4);});dust.instanceMatrix.needsUpdate=true;}

/* ---------- управление ---------- */
let yaw=.25,pitch=.24,dist=4.9,eyes=false,jid=null,jx=0,jy=0,ox=0,oy=0,run=false,pinch=0,intro=0,tap=null;const joy=$('joy3'),fingers=new Map(),el=R.domElement,keys={};
const portrait=()=>innerWidth<innerHeight;
function home(){if(jid!==null)return;ox=Math.max(84,innerWidth*.20);if(ox>130)ox=112;oy=innerHeight-104;joy.style.left=ox+'px';joy.style.top=oy+'px';joy.firstChild.style.transform='';joy.className='';}
let szW=0,szH=0;function size(){if(szW!==innerWidth||szH!==innerHeight){szW=innerWidth;szH=innerHeight;R.setSize(szW,szH);}cam.aspect=innerWidth/innerHeight;cam.fov=eyes?(portrait()?78:66):inside?(portrait()?64:52):(portrait()?54:42);cam.updateProjectionMatrix();home();}
addEventListener('resize',size);addEventListener('orientationchange',()=>setTimeout(size,250));
// пустое место экрана игры тоже водит камеру
const free=e=>!K3.work&&!K3.ui&&K3.on&&(e.target===el||e.target===document.body||['stage','client','say3','bubbleHost'].includes(e.target.id));
addEventListener('pointerdown',e=>{if(!free(e))return;e.preventDefault();hideEmo();intro=Math.max(intro,.999);try{el.setPointerCapture(e.pointerId)}catch(_){}
  tap={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};
  if(jid===null&&e.clientX<innerWidth*.48&&e.clientY>innerHeight*.42){jid=e.pointerId;ox=cl(e.clientX,60,innerWidth);oy=cl(e.clientY,0,innerHeight-60);joy.style.left=ox+'px';joy.style.top=oy+'px';joy.className='on';stick(e);}
  else{fingers.set(e.pointerId,[e.clientX,e.clientY]);pinch=0;}});
function stick(e){let dx=e.clientX-ox,dy=e.clientY-oy;const l=Math.hypot(dx,dy),m=46;const k=Math.min(1,l/m);if(l>m){dx*=m/l;dy*=m/l;}jx=l?dx/m:0;jy=l?dy/m:0;if(k<.16)jx=jy=0;joy.firstChild.style.transform=`translate(${dx}px,${dy}px)`;}
addEventListener('pointermove',e=>{if(tap&&tap.id===e.pointerId&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>9)tap=null;if(e.pointerId===jid){stick(e);return;}const p=fingers.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(fingers.size===1){yaw-=dx*.0085;pitch=cl(pitch+dy*.0055,eyes?-1.1:-.06,eyes?1.1:.95);}else{const[a,b]=[...fingers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch&&!eyes)zoom(pinch/d);pinch=d;}});
function up(e){if(e.pointerId===jid){jid=null;jx=jy=0;home();}fingers.delete(e.pointerId);pinch=0;if(tap&&tap.id===e.pointerId&&e.type==='pointerup'&&performance.now()-tap.t<350)poke(e.clientX,e.clientY);if(tap&&tap.id===e.pointerId)tap=null;}
addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('blur',()=>{for(const k in keys)keys[k]=0;jid=null;jx=jy=0;fingers.clear();home();});
addEventListener('wheel',e=>{if(!eyes&&free(e))zoom(1+e.deltaY*.001)},{passive:true});
const zoom=k=>{dist=cl(dist*k,inside?2.6:3.4,inside?3.9:6.2)};
const rb=$('run3'),vb=$('view3'),press=(b,f)=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();intro=Math.max(intro,.999);f();});
press(rb,()=>{run=!run;rb.classList.toggle('on',run);});
function setEyes(v){eyes=v;vb.classList.toggle('on',v);pitch=v?.02:inside?.30:.24;size();snap=true;camD=99;}
press(vb,()=>{if(!trans)setEyes(!eyes);});
const eb=$('emo3'),em=$('emos3');function hideEmo(){em.hidden=true;eb.classList.remove('on');}
press(eb,()=>{em.hidden=!em.hidden;eb.classList.toggle('on',!em.hidden);});
function emote(n){hideEmo();if(moveLock)return;hero.rig.emote(n);for(const k in guests){const g=guests[k];if(g.off||!g.g.visible||Math.hypot(g.x-roomX(),g.z-roomZ())>3.6)continue;const a=Math.atan2(roomX()-g.x,roomZ()-g.z),busy=ord.acts.some(c=>c.p===g&&(c.ck>.1||c.q[0].go));if(busy||g.sit&&Math.abs(angTo(g.face,a))>1.7)continue;setTimeout(()=>g.rig.hello(1.6),350+Math.random()*250);}}
for(const b of em.children)press(b,()=>emote(b.dataset.e));

$('tagT3').addEventListener('click',()=>ord.station('table'));$('tagP3').addEventListener('click',()=>ord.station('plate'));
const jb=$('jump3');jb.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();jb.classList.add('on');intro=Math.max(intro,.999);hero&&!moveLock&&hero.rig.jump();});for(const t of['pointerup','pointercancel','pointerleave'])jb.addEventListener(t,()=>jb.classList.remove('on'));
addEventListener('keydown',e=>{if(K3.work||K3.ui||/INPUT|TEXTAREA/.test(e.target.tagName||''))return;keys[e.code]=1;if(e.code==='Space'){e.preventDefault();hero&&!moveLock&&hero.rig.jump();}});addEventListener('keyup',e=>keys[e.code]=0);
const ray=new THREE.Raycaster();function poke(x,y){ray.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);if(inside&&!trans&&ord&&ord.tap(ray.ray))return;if(K3.asking()&&K3.shut())return;let b=null,bd=.36;for(const p of people){if(!p.g.visible)continue;const c=new V3(p.x,.66+(p.sit?.15:0),p.z);if(p.n!=='hero')c.add(GS.position);const d=ray.ray.distanceToPoint(c);if(d<bd){bd=d;b=p;}}
  if(!b)return;if(b.n==='hero')b.rig.emote('wave');else b.rig.hello();}

/* ---------- ход ---------- */
let inside=false,hero,guests={},moveLock=0,door=0,doorTo=0,trans=null,T=0;const look=new V3(),seg=new THREE.Ray(),tmp=new V3(),tmp2=new V3();
function enter(v){inside=v;size();IN.visible=v;OUT.visible=!v;IN.position.set(v?0:DO-DX,0,v?0:D0-D);GS.position.copy(IN.position);stone.visible=v;backing.visible=winView.visible=winFir.visible=!v;roomStencil();portal.visible=false;K3.enter(v);scene.background=v?CREAM:SKY;for(const m of yardKits){m.stencilWrite=true;m.stencilRef=v?1:2;m.stencilFunc=v?THREE.EqualStencilFunc:THREE.NotEqualStencilFunc;}step.q=null;yardGround.position.y=v?-.06:0;YARD.position.set(v?DX-DO:0,0,v?D-D0:0);for(const g of groups)if(g.where===YARD&&g.g&&g.z0<-3){const b=g.base??g.z0;g.g.position.z=v?b-(place==='pond'?1.2:4.2):b;}
  back.intensity=v?.55:.35;back.position.set(1.5,3,-4);const s=sun.shadow.camera;
  if(v)Object.assign(s,{left:-5.9,right:5.9,top:5.9,bottom:-5.9,near:1,far:24});else Object.assign(s,{left:-13,right:13,top:13,bottom:-12,near:2,far:48});s.updateProjectionMatrix();light(true);
  hero.K.fade.value=1;hero.sd.visible=true;}
/* ---------- солнце: от восхода до заката, потом вечер ---------- */
const col=h=>new THREE.Color(h),KEYS=[
  // время, солнце, небо сверху, небо у земли, свет солнца, сила, свет вокруг, сила
  [0,'#ffcf9a','#a7cdec','#ffe0c2','#ffcb9c',1.55,'#fff0e2',1.62],[.14,'#fff0c4','#a9d8ee','#eaf5f0','#ffeed8',1.85,'#fff6ea',1.9],[.66,'#fff3c9','#a9d8ee','#e8f4f1','#fff3e2',1.9,'#fff6ea',1.9],
  [.86,'#ffdc96','#a6c6e8','#ffe3b6','#ffd9a8',1.85,'#fff0dc',1.72],[1,'#ff9a5c','#93a3d8','#ffb584','#ffab72',1.6,'#ffe2cf',1.42],[1.2,'#ff8a5c','#4f5f9c','#c793ac','#a9b4ee',.72,'#d8d3f4',1.22]].map(k=>k.map((v,i)=>typeof v==='string'?col(v):v));
let dayK=-1,litK=-9;const SD=new V3();
let lDt=0,shT=0,shK=-9;function light(force){const want=K3.sunK?K3.sunK():.4;if(dayK<0||want<dayK-.02||force==='jump')dayK=want;else{const d=want-dayK;dayK+=Math.min(d*Math.min(1,lDt*2),lDt*.10);}const k=dayK;shT+=lDt;if(!force&&Math.abs(k-litK)<1e-6)return;litK=k;
  let i=0;while(i<KEYS.length-2&&k>KEYS[i+1][0])i++;const a=KEYS[i],b=KEYS[i+1],t=cl((k-a[0])/(b[0]-a[0]),0,1),m=(o,n)=>o.copy(a[n]).lerp(b[n],t),f=n=>a[n]+(b[n]-a[n])*t;
  m(sun.color,4);sun.intensity=f(5)*(inside?.78:1);m(hemi.color,6);hemi.intensity=f(7)*(inside?1.06:1);hemi.groundColor.set(inside&&place==='pond'?'#fffaf2':'#ecd6c6').lerp(hemi.color,.25);
  // солнце встаёт слева от дома, днём стоит над двором, садится справа
  const s=cl(k,0,1),az=(-1+2*s)*1.22,el=.20+Math.sin(s*PI)*.78;SD.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
  const e2=Math.max(el,inside?.72:.42),L=inside?9.5:21;tmp.set(Math.sin(az)*Math.cos(e2),Math.sin(e2),Math.cos(az)*Math.cos(e2));sun.target.position.set(0,0,inside?0:4);sun.position.copy(sun.target.position).addScaledVector(tmp,L);if(force||shT>.1&&Math.abs(k-shK)>1e-5){shT=0;shK=k;shadows();}
  const up=k>1?cl(1-(k-1)/.12,0,1):1,U=sky.material.uniforms;U.uS.value.copy(SD);U.uS.value.y-=(1-up)*.34;U.uS.value.normalize();U.uUp.value=Math.min(1,up*1.6);m(U.cS.value,1);
  m(cA,2);m(cB,3);const g=ground(tmp.y);cC.set('#d3e8cf').multiply(g);cD.copy(cB);SKY.copy(cD);
  const w=winView.geometry.attributes.color;for(let q=0;q<w.count;q++){const y=winView.geometry.attributes.position.getY(q);cA0.copy(y<-.22?cC:cD).lerp(cA,cl((y+.1)/1.6,0,1)*(y<-.22?0:1));w.setXYZ(q,cA0.r,cA0.g,cA0.b);}w.needsUpdate=true;
  K3.night=cl((k-1)/.2,0,1);}
// во сколько раз трава сейчас темнее, чем днём: этим же цветом небо встречается с землёй
const cA0=col('#fff'),cE=col('#fff'),cG=col('#fff');function ramp1(x){const s=(a,b)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};return .56+.22*s(.40,.50)+.22*s(.60,.74);}
function ground(y){const r=ramp1(y*.5+.5),n=ramp1(.5+.5*Math.sin(.98)),h=hemi.intensity/(inside?1.06:1),u=sun.intensity/(inside?.78:1)*r,D=KEYS[2],q=c=>(h*hemi.color[c]+u*sun.color[c])/(D[7]*D[6][c]+D[5]*D[4][c]*n);return cG.setRGB(q('r'),q('g'),q('b'));}
function collide(p,r){const S=solids[inside?'in':'out'];for(let k=0;k<2;k++)for(const b of S){const nx=cl(p.x,b[0],b[1]),nz=cl(p.z,b[2],b[3]),dx=p.x-nx,dz=p.z-nz,d=Math.hypot(dx,dz);if(d>=r)continue;
    if(d>1e-5){p.x=nx+dx/d*r;p.z=nz+dz/d*r;}else{const q=[p.x-b[0],b[1]-p.x,p.z-b[2],b[3]-p.z],i=q.indexOf(Math.min(...q));if(i===0)p.x=b[0]-r;if(i===1)p.x=b[1]+r;if(i===2)p.z=b[2]-r;if(i===3)p.z=b[3]+r;}}
  if(!inside&&place==='pond'&&p.z>4.26){const k=inPond(p.x,p.z,r);if(k<1&&!(Math.abs(p.x-BR.x)<.6&&p.z<BR.z1)){if(Math.abs(p.x-PR.x)<PR.w+.14&&p.z<PR.z1+.3){p.x=cl(p.x,PR.x-PR.w,PR.x+PR.w);p.z=Math.min(p.z,PR.z1);}
    else if(inPond(p.x,4.26,r)<1&&p.z<4.5)p.z=4.26;else{const q=1/Math.sqrt(Math.max(k,1e-4));p.x=PD.x+(p.x-PD.x)*q;p.z=PD.z+(p.z-PD.z)*q;}}}
  if(inside){p.x=cl(p.x,-W+.33,W-.33);p.z=cl(p.z,-D+.33,D-.33);if(place==='pond'){const q=Math.abs(p.x)+Math.abs(p.z)-(OK-.47);if(q>0){p.x-=Math.sign(p.x)*q/2;p.z-=Math.sign(p.z)*q/2;}}}else{p.x=cl(p.x,-7.1,7.34);p.z=cl(p.z,3.1,9.2);}}
// проём: пока дверь открыта, по нему можно идти насквозь
function gate(p,ox,oz){const dx=inside?DX:DO,z0=inside?D:D0;if(door<.45)return false;if(Math.abs(p.x-dx)>.40||Math.abs(p.z-(z0+(inside?0:.12)))>.56)return false;if(inside?p.z<D-.34:p.z>D0+.50)return false;p.x=cl(p.x,dx-.26,dx+.26);if(!eyes)p.z=inside?Math.min(p.z,D-.06):Math.max(p.z,D0+.22);return true;}
const roomX=()=>hero.x+(inside?0:DX-DO),roomZ=()=>hero.z+(inside?0:D-D0);
const angTo=(a,b)=>{const d=b-a;return Math.atan2(Math.sin(d),Math.cos(d))};
// вид сзади: героиня вбегает в дверь, камера едет за ней через проём
const clear3=v=>roomDoor.traverse(o=>{if(o.isMesh&&o.userData.kind==='glass')o.visible=v;});      // стекло двери не мутит вид, когда камера едет сквозь проём
function go(out){if(trans)return;clear3(false);trans={t:0,out};moveLock=1;}
const nearDoor=()=>inside?Math.hypot(hero.x-DX,hero.z-D)<1.25:Math.hypot(hero.x-DO,hero.z-D0)<(door>.5?1.45:1.35);
function swap(v){const px=v?DX-DO:DO-DX,pz=v?D-D0:D0-D;hero.x+=px;hero.z+=pz;look.x+=px;look.z+=pz;enter(v);}
function transStep(dt){const t=trans;t.t+=dt;const c=cam.position.z;if(t.out?inside&&c>D-.16:!inside&&c<D0+.16)swap(!t.out);
  const z=inside?hero.z-D:hero.z-D0;t.far=t.out?z>2.6:z<-2.7;if(t.far&&(t.out?!inside:inside)||t.t>5){if(t.t>5&&inside===t.out)swap(!t.out);trans=null;clear3(true);moveLock=0;dist=t.out?4.6:3.4;}}
let snap=true;
function control(dt){let x=jx+(keys.ArrowRight||keys.KeyD||0)-(keys.ArrowLeft||keys.KeyA||0),y=jy+(keys.ArrowDown||keys.KeyS||0)-(keys.ArrowUp||keys.KeyW||0),m=Math.min(1,Math.hypot(x,y)),rn=run||keys.ShiftLeft;let sp=m*(rn?3.5:1.6),a=Math.atan2(x,y)+yaw;
  if(moveLock){if(trans){const o=trans.out;m=1;sp=trans.far?0:2.5*Math.min(1,trans.t*3);a=o?0:PI;hero.x+=((inside?DX:DO)-hero.x)*Math.min(1,dt*8);}else m=sp=0;}
  if(m>.02){const d=angTo(hero.face,a);hero.rig.turn=cl(d*3,-2,2);hero.face+=d*Math.min(1,dt*(rn?10:12));hero.x+=Math.sin(a)*sp*dt;hero.z+=Math.cos(a)*sp*dt;}else{sp=0;hero.rig.turn*=.8;}
  // у открытой двери чуть подправляем к середине проёма
  if(!trans&&m>.2&&door>.3){const dx=(inside?DX:DO)-hero.x,dz=inside?D-hero.z:hero.z-D0;if(Math.abs(dx)<.8&&dz<1.15&&Math.cos(a)*(inside?1:-1)>.45)hero.x+=dx*Math.min(1,dt*4);}
  const ax=hero.x,az=hero.z;if(!trans){if(!gate(hero))collide(hero,.22);for(const k in guests){const g=guests[k];if(g.sit||g.off||!inside&&g.z<D-.1)continue;const dx=roomX()-g.x,dz=roomZ()-g.z,d=Math.hypot(dx,dz)||1e-3;if(d<.46){hero.x+=dx/d*(.46-d);hero.z+=dz/d*(.46-d);if(!gate(hero))collide(hero,.22);}}
    if(Math.hypot(ax-hero.x,az-hero.z)>sp*dt*.75)sp*=.35;
    if(eyes){if(Math.abs(hero.x-(inside?DX:DO))<.62)if(inside&&hero.z>D+.16)swap(false);else if(!inside&&hero.z<D0+.06)swap(true);}
    else if(Math.abs(hero.x-(inside?DX:DO))<.42&&m>.2&&door>.45){if(inside&&hero.z>D-.40&&Math.cos(a)>.35)go(true);if(!inside&&hero.z<D0+.52&&Math.cos(a)<-.35)go(false);}}
  return sp;}
function putP(p){p.g.position.set(p.x,p.up||0,p.z);p.g.rotation.y=p.face;const s=1/(1+p.rig.y*.9);p.sd.position.set(p.x,.016+(!p.sit&&p.up||0),p.z);p.sd.scale.setScalar(s*.84);p.sd.material.opacity=s*s;}
const HB=new THREE.Box3(new V3(-3.95,-1,-3.6),new V3(3.95,5.4,3.5)),AB=new THREE.Box3(new V3(-3.1,-1,3),new V3(0,2.75,4.55));
const seg2=new THREE.Ray();
function camera(dt){if(trans&&!eyes){const w=trans.out?PI:0,k=Math.min(1,dt*7);yaw+=angTo(yaw,w)*k;pitch+=(.17-pitch)*k;dist+=(2.5-dist)*k;}const inn=inside,top=eyes?1.30:.90;tmp.set(hero.x,top*PS/.86+hero.rig.y*(eyes?.8:.36)+(hero.up||0),hero.z);if(snap){look.copy(tmp);snap=false;}else look.lerp(tmp,1-Math.exp(-dt*(eyes?22:12)));
  let d=dist,p=pitch;const y=yaw;sky.position.y=0;
  if(eyes){look.x=hero.x;look.z=hero.z;cam.position.copy(look);cam.position.y+=Math.abs(Math.cos(hero.rig.ph))*.018*Math.min(1,hero.rig.v/2);cam.lookAt(tmp2.set(look.x-Math.sin(y)*Math.cos(p),cam.position.y-Math.sin(p),look.z-Math.cos(y)*Math.cos(p)));sky.position.x=look.x;sky.position.z=look.z;camD=0;return;}
  const sx=Math.sin(y)*Math.cos(p),sz=Math.cos(y)*Math.cos(p),sy=Math.sin(p),q=.20;let hard=99;
  if(inn){if(sx)hard=Math.min(hard,((sx>0?W-q:-W+q)-look.x)/sx);if(sz)hard=Math.min(hard,((sz>0?D-q:-D+q)-look.z)/sz);if(place==='pond')for(const[n,q]of PLANES){const k=n.x*sx+n.y*sy+n.z*sz;if(k>1e-4)hard=Math.min(hard,(q-n.dot(look))/k);}else{const t=H+W*KR-.38-look.y;for(const s of[-1,1]){const k=sy+s*sx*KR;if(k>1e-4)hard=Math.min(hard,(t-s*look.x*KR)/k);}}hard=Math.max(.12,hard);}
  seg.origin.copy(look);seg.direction.set(sx,sy,sz);for(const b of trans?[]:inn?tall:camB)if(!b.containsPoint(look)){const h=seg.intersectBox(b,tmp2);if(h)hard=Math.min(hard,Math.max(.3,h.distanceTo(look)-.15));}
  if(intro<1){intro=Math.min(1,intro+dt/(intro>=.999?.01:2.6));const k=1-(1-intro)**3;d=d+(1-k)*(portrait()?15:7);p=p+(1-k)*.06;}else if(!trans)d=Math.min(d,hard);
  if(intro<1||camD>60)camD=d;else if(d<camD)camD=d;else camD+=(d-camD)*Math.min(1,dt*4);
  cam.position.set(look.x+Math.sin(y)*Math.cos(p)*camD,Math.max(.16,look.y+Math.sin(p)*camD),look.z+Math.cos(y)*Math.cos(p)*camD);cam.lookAt(tmp2.set(look.x,look.y+cl(1.1-camD,0,.8)*.3,look.z));sky.position.x=cam.position.x;sky.position.z=cam.position.z;}
let camD=99,workT=0;
const box2=new THREE.Box3();
const fwd=new V3();
function fades(){cam.getWorldDirection(fwd);const P=cam.position;
  for(const g of groups){if(!g.g||g.where!==YARD)continue;const z=g.z0;if(z===undefined)continue;if(g.far){g.g.visible=g.far===2?fwd.x>-.55:z>0?fwd.z>-.55:fwd.z<.55;continue;}if(inside&&place==='pond'){const q=g.g.position,dx=q.x-P.x,dz=q.z-P.z;g.g.visible=dx*fwd.x+dz*fwd.z>.25*Math.hypot(dx,dz);continue;}g.g.visible=inside?!(z>-3&&z<4)&&(z>0?fwd.z>-.35:fwd.z<.35):!(intro<1&&z>10)&&tmp.set(g.g.position.x,P.y,z).distanceTo(P)>1.5;}
  for(const g of Object.values(guests)){const o=!inside&&g.z>D-.28,v=!g.off&&(inside||o||door>.01)&&tmp.set(g.x,.9,g.z).add(GS.position).distanceTo(P)>(eyes?.3:1.25);g.g.visible=g.sd.visible=v;
    // кто внутри, виден снаружи только в проёме; кто вышел, виден целиком
    const q=inside?0:o?1:2;if(g.sq!==q){g.sq=q;for(const m of g.mats){m.stencilRef=2;m.stencilFunc=THREE.EqualStencilFunc;m.stencilWrite=q===2;}}}
  hero.g.visible=hero.sd.visible=camD>.85;}
let gateK=0;const doorUp=()=>!!trans||nearDoor()||!!(ord&&ord.door);
function step(dt){T+=dt;if(trans)transStep(dt);const sp=control(dt);door+=(Math.max(trans||nearDoor()?1:0,ord?ord.door:0)-door)*Math.min(1,dt*(doorUp()?8:13));{const v=!inside&&door>.01;portal.visible=IN.visible=v||inside;hutDoor.visible=!v;uHole.value.w=v?1:0;if(!inside&&v&&!step.r){step.r=1;roomStencil();}if(!v)step.r=0;}roomDoor.rotation.y=hutDoor.rotation.y=door*1.75;
  hero.rig.tx=Math.sin(T*.5)>.55?Math.sin(T*1.1)*.5:0;for(const k in guests){const g=guests[k];if(g.off||!g.g.visible)continue;const dx=g.x-roomX(),dz=g.z-roomZ();if(Math.hypot(dx,dz)<1.8){const a=angTo(hero.face,Math.atan2(dx,dz));if(Math.abs(a)<1.3)hero.rig.tx=a;}}
  if(eyes&&!trans)hero.face=yaw+PI;hero.rig.step(dt,sp/PS);{const u=inside?0:upAt(hero.x,hero.z);hero.up=(hero.up||0)+(u-(hero.up||0))*Math.min(1,dt*14);}putP(hero);if(!K3.frozen)ord.step(dt);ord.mine(dt);ord.labels();dustStep(dt);lDt=dt;light();uT.value=T%4000;
  {const w=ord.gate?1:0;gateK+=(w-gateK)*Math.min(1,dt*5);leaf.rotation.y=-gateK*1.5;}
  for(const f of fire){f.scale.y=1+Math.sin(T*9)*.06+Math.sin(T*14)*.04;f.scale.x=1+Math.sin(T*7)*.04;}if(halo)halo.material.opacity=.62+Math.sin(T*8)*.06+Math.sin(T*13)*.05;
  camera(dt);threshold();fades();R.render(scene,cam);}
const NEAR=.30;function threshold(){const q=!inside?THREE.NotEqualStencilFunc:cam.position.z>D-.17?THREE.AlwaysStencilFunc:THREE.EqualStencilFunc;if(step.q!==q){step.q=q;for(const m of yardKits)m.stencilFunc=q;}
  if(!portal.visible)return;const z=D0+.06,d=cam.position.z-z,P=portal.position;if(d>=NEAR){P.set(DO,1.015,z);portal.scale.set(1,1,1);return;}
  const k=NEAR/Math.max(d,.004);P.set(cam.position.x+(DO-cam.position.x)*k,cam.position.y+(1.015-cam.position.y)*k,cam.position.z-NEAR);portal.scale.set(k,k,1);}
function warm(){const old=[];scene.traverse(o=>{if(o.isMesh||o.isInstancedMesh){old.push([o,o.frustumCulled]);o.frustumCulled=false;}});const T=new THREE.WebGLRenderTarget(64,64,{stencilBuffer:true}),vis=[];
  const all=()=>{scene.traverse(o=>{if(!o.visible){vis.push(o);o.visible=true;}});};R.compile(scene,cam);
  for(const v of[true,false]){enter(v);all();R.setRenderTarget(T);R.render(scene,cam);R.setRenderTarget(null);R.render(scene,cam);vis.splice(0).forEach(o=>o.visible=false);}
  // блюда, которых ещё нет на сцене: их форма тоже уходит в видеокарту заранее
  const box=new THREE.Group();for(const n of['glass','plate','ring','piew','mug','mugm','pan','panl','panh','panhl','snow','snow3','snow6','lolly','bapple','gbstar','gbsnow','gbfir','gbman','box','jar']){const g=copy(n);dress(g,kit(),{cast:false,receive:false});g.traverse(o=>o.frustumCulled=false);box.add(g);}scene.add(box);R.render(scene,cam);scene.remove(box);
  T.dispose();old.forEach(([o,f])=>o.frustumCulled=f);}
function shot(){const c=document.createElement('canvas'),n=Math.min(560,R.domElement.width,R.domElement.height)&~3,pr=R.getPixelRatio();c.width=c.height=n;const C=new THREE.PerspectiveCamera(46,1,.1,90),was=inside;
  const hid=[];for(const o of[hero.g,hero.sd,dust,OUT,IN,GS])if(o.visible){hid.push(o);o.visible=false;}cam.visible=false;const q=[];for(const m of yardKits){q.push([m.stencilWrite]);m.stencilWrite=false;}const yv=[];for(const g of groups)if(g.g&&g.where===YARD){yv.push([g.g,g.g.visible]);g.g.visible=true;}
  if(place==='pond'){C.fov=52;C.updateProjectionMatrix();C.position.set(4.3,1.75,-.2).add(YARD.position);C.lookAt(tmp2.set(15,1.95,.1).add(YARD.position));for(const g of groups)if(g.g&&g.far)g.g.visible=g.far===2;}else{C.position.set(0,1.35,5);C.lookAt(-1.6,1.75,14);}const sp=sky.position.clone();sky.position.set(0,0,5);R.setViewport(0,0,n/pr,n/pr);R.setScissor(0,0,n/pr,n/pr);R.setScissorTest(true);const bg=scene.background;scene.background=SKY;R.render(scene,C);
  if(place==='pond'){c.height=n/2;c.getContext('2d').drawImage(R.domElement,0,R.domElement.height-n*.75,n,n/2,0,0,n,n/2);}else c.getContext('2d').drawImage(R.domElement,0,R.domElement.height-n,n,n,0,0,n,n);R.setScissorTest(false);R.setViewport(0,0,szW,szH);scene.background=bg;sky.position.copy(sp);yardKits.forEach((m,i)=>m.stencilWrite=q[i][0]);yv.forEach(([o,v])=>o.visible=v);hid.forEach(o=>o.visible=true);cam.visible=true;R.render(scene,cam);return c.toDataURL('image/jpeg',.9);}
async function setPlace(pl){if(pl===place||setPlace.b||!hero)return;setPlace.b=1;const w=$('wait3');if(!PLACES[pl])w.hidden=false;try{await fetchAll(OWN[pl]);await new Promise(r=>setTimeout(r,60));const v=inside;trans=null;moveLock=0;door=0;const fresh=!PLACES[pl];if(fresh)build(pl);usePlace(pl);if(fresh){enter(true);warm();}enter(v);ord.moved();if(v)collide(hero,.22);light('jump');snap=true;camD=99;if(!v)collide(hero,.22);cam.updateMatrixWorld();step(.001);}catch(e){console.warn(e);}w.hidden=true;setPlace.b=0;if(K3.place!==place)setPlace(K3.place);}
async function start(){size();place=K3.place||'pond';nFiles=FILES.length+OWN[place].length;try{loadShades.p=loadShades();await fetchAll([...FILES,...OWN[place]]);await loadShades.p;}
  catch(e){console.warn(e);$('err3').hidden=false;$('err3').onclick=()=>location.reload();return;}
  build(place);usePlace(place);K3.setPlace=setPlace;hero=person('hero',place==='pond'?1.2:1.7,place==='pond'?8.9:6.9,.35,{where:scene});hero.rig.stepCb=r=>{if(r>.45)puff(hero.x-Math.sin(hero.face)*.12,hero.z-Math.cos(hero.face)*.12,2,.055,.35);};hero.rig.land=()=>puff(hero.x,hero.z,7,.065,1.0);
  guests={g_kidgirl:person('girl',1.29,4.7,PI,{off:true,cust:true,ps:.76}),g_girl:person('lady',1.29,4.7,PI,{off:true,cust:true,ps:.84}),g_milkmaid:person('milkmaid',1.29,4.7,PI,{off:true,cust:true,ps:.84}),g_postwoman:person('postwoman',1.29,4.7,PI,{off:true,cust:true,ps:.85})};
  for(const id in guests)guests[id].off=true;
  ord=new Guests({scene,IN:GS,cam,hx:roomX,hz:roomZ,copy,dress,kit,guests,hero,place:putP,ang:angTo,spots,inside:()=>inside,eyes:()=>eyes,busy:()=>!!trans,doorK:()=>door,pl:()=>place,lift:p=>upAt(p.x+DO-DX,p.z+D0-D),
    still:()=>{for(const k in keys)keys[k]=0;jid=null;jx=jy=0;fingers.clear();home();}});
  enter(true);for(const g of Object.values(guests))putP(g);putP(hero);warm();enter(false);light('jump');yaw=.12;setEyes(true);intro=1;cam.updateMatrixWorld();step(.016);K3.shot=shot;K3.onWork=w=>{for(const k in keys)keys[k]=0;jid=null;jx=jy=0;fingers.clear();home();hideEmo();if(w)workT=performance.now();};K3.model=true;K3.ready();
  // остальные гости догружаются, пока идёт игра
  (async()=>{while(K3.LATE.length){const[id,n,ps]=K3.LATE.shift();if(guests[id])continue;try{await load(n);}catch(e){await new Promise(r=>setTimeout(r,4000));try{await load(n);}catch(e){K3.LATE.push([id,n,ps]);await new Promise(r=>setTimeout(r,15000));continue;}}const g=guests[id]=person(n,1.29,4.7,PI,{off:true,cust:true,ps});putP(g);R.compile(g.g,cam,scene);K3.late(id);await new Promise(r=>setTimeout(r,window.hold?0:700));}})();
  let last=performance.now(),slow=0,n=0,skip=false;R.setAnimationLoop(t=>{const raw=(t-last)/1000,dt=Math.min(.05,raw);last=t;if(window.hold||K3.work&&t-workT>200)return;if(K3.ui&&K3.on&&(skip=!skip)){last=t-raw*1000;return;}K3.frozen=K3.paused;step(K3.ui&&K3.on?Math.min(dt,.05):dt);
    // если телефону тяжело, чуть снижаем чёткость
    if(raw<.5){slow=slow*.97+raw*.03;if(++n>90&&slow>.026&&ratio>1.25&&!window.noAuto){ratio=Math.max(1.25,ratio-.25);R.setPixelRatio(ratio);n=0;}}});
  window.ready=true;}
window.dbg={step,R,cam,bg:CREAM,get groups(){return groups},get place(){return place},get s(){return{inside,x:hero.x,z:hero.z,y:hero.rig.y,face:hero.face,yaw,pitch,dist,camD,eyes,run,v:hero.rig.v,door,trans:!!trans,ratio,em:hero.rig.em&&hero.rig.em.n}},set(o){if('inside'in o&&o.inside!==inside)enter(o.inside);if('x'in o){hero.x=o.x;hero.z=o.z;snap=true;camD=99;}if('face'in o)hero.face=o.face;if('yaw'in o)yaw=o.yaw;if('pitch'in o)pitch=o.pitch;if('dist'in o)dist=o.dist;if('eyes'in o)setEyes(o.eyes);intro=1;},guests:()=>guests,ord:()=>ord,swap,emote,spots,K3,hero:()=>hero,joy:(a,b,r)=>{jx=a;jy=b;run=!!r;rb.classList.toggle('on',run)}};
start();
