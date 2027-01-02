// гости в доме: ведут себя по заказу из игры. Четыре вида: забрал у кассы; сел и ждёт; дождался у кассы и сел; заказал у кассы, сел и ждёт
import * as THREE from 'three';
const K=window.K3,PI=Math.PI,V3=THREE.Vector3,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=k=>k*k*(3-2*k),$=i=>document.getElementById(i),TY=.752*.9;
const DOOR=[1.29,3.25];
// у каждого места свои дорожки: касса, куда повернуться, столики
const WAY={hut:{till:[1.55,-.78],pre:[1.45,.8],face:PI,yard:[[1.33,10.3],[1.5,7.2],[1.29,4.7]],hold:[2.15,7.4],side:[.72,-.74],q2:[.55,1.35],seats:[
  {x:-.64,z:1.55,face:-PI/2,st:[.03,1.42],fromDoor:[[1.29,2.1]],fromTill:[[.45,.5]]},
  {x:-1.64,z:-2.25,face:-PI/2,st:[-1.02,-2.12],fromDoor:[[1.15,.7],[-.45,-.72]],fromTill:[[-.45,-.72]]},
  {x:-2.06,z:1.55,face:PI/2,st:[-2.73,1.64],fromDoor:[[1.29,2.1],[.45,.65],[-1.35,.55],[-2.62,.75]],fromTill:[[.45,.5],[-1.35,.5],[-2.62,.75]]},
  {x:-3.06,z:-2.25,face:PI/2,st:[-3.72,-2.16],fromDoor:[[1.15,.7],[-.45,-.72],[-2.35,-1.15],[-3.55,-1.3]],fromTill:[[-.45,-.72],[-2.35,-1.15],[-3.55,-1.3]]}]},
 pond:{till:[1.04,-.10],pre:[1.16,1.5],face:PI/2,yard:[[1.33,10.3],[1.31,8.9],[1.31,4.7]],hold:[2.15,9.3],side:[1.04,-.98],q2:[.45,1.75],seats:[
  {x:-.74,z:.75,face:-PI/2,st:[-.07,.66],fromDoor:[[1.16,2.1]],fromTill:[[.55,.35]]},
  {x:-.95,z:-3.33,face:0,back:PI/2,st:[-.22,-2.86],fromDoor:[[1.16,2.1],[.62,-.6],[.15,-2.3]],fromTill:[[.55,-.9],[.15,-2.3]]},
  {x:-2.16,z:.75,face:PI/2,st:[-2.83,.84],fromDoor:[[1.0,2.1],[-1.45,1.85],[-2.68,1.6]],fromTill:[[.35,1.5],[-1.45,1.85],[-2.68,1.6]]},
  {x:-.95,z:-1.93,face:PI,st:[-.86,-1.22],fromDoor:[[1.16,2.1],[.55,-.7]],fromTill:[[.45,-.75]]}]}};
let Y=WAY.hut;
const ORDERK=['bring','till','table','carry','table','bring','till','carry'];
function drink(o){let d=null;o.traverse(q=>{if(q.name==='drink')d=q});return d;}
export function level(o,k){const d=drink(o);if(!d)return;d.visible=k>.02;d.scale.set(.80+.20*k,Math.max(.02,k),.80+.20*k);}
function tint(o,hex){const d=drink(o);if(!d||!hex)return;const t=new THREE.Color(hex);d.traverse(m=>{if(!m.isMesh||m.name==='ink')return;const G=m.geometry=m.geometry.clone(),c=G.attributes.color;if(!c)return;const n=c.itemSize,a=new Float32Array(c.count*n);let mx=0;for(let i=0;i<c.count;i++)mx=Math.max(mx,c.getX(i)+c.getY(i)+c.getZ(i));
  for(let i=0;i<c.count;i++){const l=.72+.36*(c.getX(i)+c.getY(i)+c.getZ(i))/mx;a[i*n]=t.r*l;a[i*n+1]=t.g*l;a[i*n+2]=t.b*l;if(n>3)a[i*n+3]=1;}G.setAttribute('color',new THREE.BufferAttribute(a,n));});}
// начинка пирога цветом своего фрукта
function fill(o,hex){if(!hex)return;const t=new THREE.Color(hex);o.traverse(m=>{if(!m.isMesh||m.name==='ink')return;const c0=m.geometry.attributes.color;if(!c0)return;const c=c0.clone();let hit=0;for(let i=0;i<c.count;i++){const r=c.getX(i),g=c.getY(i),b=c.getZ(i);if(r>.12&&g<r*.30&&b<r*.42){const l=cl(r*1.35,.45,1.25);c.setXYZ(i,Math.min(1,t.r*l),Math.min(1,t.g*l),Math.min(1,t.b*l));hit++;}}
  if(hit){const G=new THREE.BufferGeometry();G.index=m.geometry.index;for(const k in m.geometry.attributes)G.setAttribute(k,k==='color'?c:m.geometry.attributes[k]);G.boundingSphere=m.geometry.boundingSphere;m.geometry=G;}});}
/* ---------- еда: как её берут и откуда кусают ----------
   o: середина, h: высота, r: радиус, up: в руке стоит ребром, g: где рука (в сторону, вверх, вперёд) в руке и на столе, n: сколько раз кусают, b: укусы (x,y,z,радиус) */
const SC=.9,DRINK=new Set(['glass','mug','mugm']),YX=new V3(1,0,0),YY=new V3(0,1,0);
const FLAT=(r,top)=>({up:1,o:[0,.014,0],r,n:4,top,b:[[-r*.52,.015,-r*.86,r*.50],[r*.42,.015,-r*.80,r*.56],[-r*.15,.015,-r*.18,r*.66]],g:[-r*.62,-r*.52,.012],gt:[-r*.80,.035,0]});
const FOOD={glass:{o:[0,.085,0],h:.180,r:.052,g:[-.060,0,.012],gt:[-.070,.01,0],g2:[.052,-.004,.008]},mug:{o:[0,.06,0],h:.110,r:.052,g:[-.078,-.005,.008],gt:[-.085,.005,0],g2:[.060,-.008,.008]},mugm:{o:[0,.06,0],h:.112,r:.052,g:[-.078,-.005,.008],gt:[-.085,.005,0],g2:[.060,-.008,.008]},
  ring:{...FLAT(.085,.085),o:[0,.027,0],b:[[-.045,.027,-.080,.050],[.045,.027,-.062,.056],[-.060,.027,.0,.052]]},gbstar:FLAT(.075,.080),gbsnow:FLAT(.073,.080),gbfir:FLAT(.070,.092),gbman:FLAT(.071,.082),
  lolly:{up:1,o:[0,.018,-.03],r:.08,top:.125,n:4,b:[[-.055,.018,-.120,.060],[.035,.018,-.085,.066],[.075,.018,-.030,.070]],g:[-.030,-.118,.016],gt:[-.03,.03,.10],gz:1},
  bapple:{o:[0,.045,0],r:.072,top:.095,n:4,b:[[-.030,.090,.055,.046],[.034,.072,.060,.050],[0,.040,.066,.056]],g:[-.085,-.006,.01],gt:[-.085,.02,0],side:1},
  snow:{o:[0,.020,0],r:.047,n:1,g:[-.045,-.018,.012],gt:[-.045,.030,0],side:1},
  panh:{o:[0,.085,-.045],r:.085,top:.172,n:4,b:[[-.045,.165,-.03,.055],[.040,.150,-.03,.062],[0,.085,-.03,.070]],g:[-.100,-.02,.01],gt:[-.100,.01,0]},
  wedge:{o:[0,.032,.078],r:.05,n:2,b:[[0,.04,.018,.052]],g:[-.055,-.026,.03],gt:[-.045,.045,.02],side:1}};FOOD.panhl=FOOD.panh;FOOD.glass2=FOOD.glass;
const CRUMB={ring:'#f2d08c',lolly:0,bapple:'#f3dca4',panh:'#f5d995',panhl:'#f5d995',piew:'#e2b06a'};
const TW=new Set(['jar','box','tray']);          // это не едят за столом
const SPOT=[[[0,0]],[[-.078,0],[.078,0]],[[-.085,-.045],[.085,-.045],[0,.085]],[[-.082,-.075],[.082,-.075],[-.082,.080],[.082,.080]]];
const BALLS=[[0,0,0],[.056,0,.032],[-.056,0,.032],[0,0,-.062],[.004,.072,.006],[.10,0,-.045]];
const PSH=.86,V3a=new V3(),V3b=new V3(),V3c=new V3(),QT=new THREE.Quaternion(),V0=new V3(),V1=new V3(),V2=new V3(),VC=new V3(),VH=new V3(),VM=new V3(),VG=new V3(),Q0=new THREE.Quaternion(),Q1=new THREE.Quaternion(),Q2=new THREE.Quaternion(),QY=new THREE.Quaternion(),QH=new THREE.Quaternion();
// из системы человека (вбок, высота, вперёд) в комнату
function loc(p,x,y,z,o){const c=Math.cos(p.face),n=Math.sin(p.face);return o.set(p.x+x*c+z*n,y,p.z-x*n+z*c);}
function rootOf(p,w,o){const dx=w.x-p.x,dz=w.z-p.z,c=Math.cos(p.face),n=Math.sin(p.face);return o.set((dx*c-dz*n)/p.ps,(w.y-(p.up||0))/p.ps,(dx*n+dz*c)/p.ps);}
function mouth(p,o){o.set(0,.122,.368);const b=p.rig.b;for(const q of[b.head,b.body,b.fig]){q.updateMatrix();o.applyMatrix4(q.matrix);}o.multiplyScalar(p.ps);return loc(p,o.x,o.y+(p.up||0),o.z,o);}
export class Guests{
  constructor(c){Object.assign(this,c);this.acts=[];this.lnN=0;Y=WAY[c.pl()];this.cur=null;this.door=0;this.t=0;this.n=0;this.sig='';this.hk=0;
    const h=(n,w)=>{const o=this.copy(n);this.dress(o,this.kit({value:1},null,{value:new THREE.Vector2(.00042,.012)}),{cast:false,receive:false});o.visible=false;const g=new THREE.Group();g.add(o);this.cam.add(g);g.visible=false;o.visible=true;return Object.assign(g,{o});};
    this.hGlass=h('handglass');this.hTray=h('handtray');this.hands=[h('handopen'),h('handopen')];this.scene.add(this.cam);
    this.mGlass=null;const mt=this.mTray=new THREE.Group(),t=this.copy('tray');this.dress(t,this.kit(),{cast:false,receive:false});mt.add(t);mt.visible=false;this.scene.add(mt);
    for(const m of[this.hTray,mt]){m.it=new THREE.Group();m.add(m.it);}
    K.acts={on:o=>this.acts.some(a=>a.o===o),here:o=>this.acts.some(a=>a.o===o&&a.arr),busy:()=>this.acts.map(a=>K.GID.find(i=>this.guests[i]===a.p)),free:()=>this.acts.filter(a=>!a.exit).length<4&&(!!this.seat()||!this.acts.some(a=>this.bound(a))),come:(o,g,r)=>this.come(o,g,r),served:(o,l)=>this.served(o,l)};}
  mk(d,thin){const g=this.copy(d.m);if(d.gl)g.add(this.copy('garn'));const ln=thin===true?{value:new THREE.Vector2(.0008,.012)}:null,B={value:[0,1,2,3].map(()=>new THREE.Vector4(0,0,0,0)),cr:{value:new THREE.Color(CRUMB[d.m]??d.c??'#c98a4a')}};if(d.m==='lolly')B.cr.value.set(d.c).multiplyScalar(.8);if(DRINK.has(d.m)||TW.has(d.m)||d.m==='plate'||d.m==='snow')thin=thin||1;
    for(const k of['ice','lines'])if(k==='ice'?d.f===0:d.d===0)g.traverse(q=>{if(q.name===k)q.visible=false});
    this.dress(g,this.kit({value:1},null,ln,null,thin?null:B),{cast:false,receive:false});g.userData.bite=B;g.userData.mats=new Set();g.traverse(q=>{if(q.isMesh)g.userData.mats.add(q.material)});
    if(d.m==='piew')fill(g,d.c);else if(d.c)tint(g,d.c);else if(d.m==='ring'){const q=drink(g);if(q)q.visible=false;}
    if(DRINK.has(d.m))level(g,d.l??1);return g;}
  // одно блюдо из игры может быть кучкой: снежки, несколько петушков
  dish(d){if(d.m!=='snow'&&!(d.n>1))return this.mk(d);const g=new THREE.Group(),n=Math.min(6,d.n||1);g.userData.mats=new Set();g.userData.parts=[];
    for(let i=0;i<n;i++){const q=this.mk(d),b=d.m==='snow'?(n===1?[0,0,0]:BALLS[i]):[(i-(n-1)/2)*.05,i*.028,0];q.position.set(...b);if(d.m!=='snow')q.rotation.y=(i-(n-1)/2)*.35;g.add(q);g.userData.parts.push(q);q.userData.mats.forEach(m=>g.userData.mats.add(m));}return g;}
  seat(){return Y.seats.find(s=>!this.acts.some(a=>a.s===s));}
  // кому ещё нужна касса: идёт к ней, стоит в очереди или говорит заказ
  bound(a){return!a.left&&(a.tl||a.q.some(e=>e.line));}
  path(...p){return p.map(q=>({go:q}));}
  /* ---------- приход ---------- */
  come(o,g,again){Y=WAY[this.pl()];const p=this.guests[g.id];if(!p)return;const it=o.items&&o.items.length?o.items:[o],one=it.length===1&&!it[0].box,jar=it.every(e=>e.type==='varenye'||e.type==='jam'),dr=one&&/^(juice|spritzer|tea|cocoa|glint)$/.test(it[0].type);
    let s=this.seat(),k=ORDERK[this.n++%ORDERK.length];if(jar)k='till';else if(!dr&&(k==='till'||k==='carry'))k=this.n%2?'table':'bring';if(s&&k!=='table'&&!jar&&this.acts.some(a=>this.bound(a)))k='table';if(!s)k='till';if(k==='till')s=null;
    const keep=it.some(e=>e.box||e.type==='varenye'||e.type==='jam');if(keep){k='till';s=null;}const P=(...a)=>this.path(...a),at=[...P(Y.pre),{line:1},...P(Y.till),{face:Y.face},{ask:1}],sit=s&&[...P(s.st),{sit:s}];
    const q={till:()=>[...at,{get:1},{stay:2.6},{bye:1},...this.out(Y.till)],carry:()=>[...at,{get:1},...P(...s.fromTill),...sit,{put:s},{drink:s},{bye:1},...this.out(s)],
      bring:()=>[...at,...P(...s.fromTill),...sit,{get:1},{drink:s},{bye:1},...this.out(s)],table:()=>[...P(...s.fromDoor),...sit,{ask:1},{get:1},{drink:s},{bye:1},...this.out(s)]}[k]();
    Object.assign(p,{off:false,x:1.33,z:11.5+1.1*this.acts.filter(a=>a.p.z>10.6).length,face:PI,sit:0,up:0});p.rig.sit=0;p.rig.rw=p.rig.tray=p.rig.bow=0;p.mats0=p.mats0||new Set(p.mats);
    const c={o,g,k,p,s,q:[...P(Y.yard[0],Y.hold),{inn:1},...P(...Y.yard.slice(1)),{open:1},...P([1.29,4.4],DOOR),...q],t:0,items:[],hand:k==='till'||k==='carry',arr:false,got:0,put:k==='carry'?0:1};this.acts.push(c);this.cur=c;if(!again&&(k==='table'||k==='bring'))K.longer(1.25,o);}
  out(w){const s=w===Y.till?null:w,P=(...a)=>this.path(...a);return[...(s?[{wait:1},{up:s},...P(...[...s.fromDoor].reverse())]:[...P(Y.pre),{wait:1}]),...P(DOOR),{open:1},...P(...[...Y.yard].reverse(),[1.33,11.6]),{gone:1}];}
  served(o,list){const c=this.acts.find(a=>a.o===o);if(!c)return;c.got=1;c.from=this.handPos();c.ft=0;c.s0=this.eyes()?.35:SC;
    const box=!c.s&&list.length>1;if(box)list=[{m:'box'}];          // с собой: всё складывают в коробку
    c.multi=list.length>1;c.both=!c.s&&(box||['box','piew','pan','panl','snow','bapple'].includes(list[0].m)&&!(list[0].m==='snow'&&list[0].n===1));
    const add=m=>{this.IN.add(m);(m.userData.mats||[]).forEach(q=>c.p.mats.add(q));c.p.sq=-1;return m;};c.add=add;
    const L=SPOT[Math.min(4,list.length)-1];
    list.forEach((d,i)=>{const m=add(this.dish(d)),q=L[i%4];m.scale.setScalar(SC);c.items.push({m,d,off:[q[0],0,q[1]],ry:d.m==='mug'||d.m==='mugm'?-.35:0});});
    if(c.multi){const t=this.copy('tray');this.dress(t,this.kit(),{cast:false,receive:false});t.userData.mats=new Set();t.traverse(q=>{if(q.isMesh)t.userData.mats.add(q.material)});c.tr=add(t);t.scale.setScalar(SC);c.base=.012;}
    else if(c.s&&!DRINK.has(list[0].m)){c.tr=add(this.mk({m:'plate'}));c.tr.scale.setScalar(SC);c.base=.011;}else c.base=0;
    this.sig='?';}
  handPos(){const v=new V3();if(this.eyes()&&this.inside()){const h=this.hTray.visible?this.hTray:this.hGlass;h.updateWorldMatrix(true,false);h.getWorldPosition(v);}else{const h=this.hero;v.set(h.x+Math.sin(h.face)*.3,.58,h.z+Math.cos(h.face)*.3);}return v;}
  // сменили кафе: кто ел, уже ушёл, кто ждёт заказ, входит заново
  moved(){const L=[...this.acts];this.acts=[];this.cur=null;Y=WAY[this.pl()];for(const c of L){const p=c.p,r=p.rig;p.off=true;p.sit=0;p.up=0;r.sit=r.carry=r.rw=r.lw=r.tray=r.bow=0;c.items.forEach(i=>this.IN.remove(i.m));if(c.tr)this.IN.remove(c.tr);(c.sub||[]).forEach(m=>this.IN.remove(m));p.mats=new Set(p.mats0);p.sq=-1;if(!c.got&&!c.left&&K.has(c.o))this.come(c.o,c.g,true);}}
  next(c){c.q.shift();c.t=0;}
  // игра решила, что гость уходит: не дождался или заказ отменили
  leave(c){c.left=true;const a=c.q[0],s=c.p.sit?c.s:null;let q;if(a.open||a.go&&!c.arr&&c.p.z>2.6)q=Y===WAY.hut?[...this.path([.42,4.95]),{gone:1}]:[...this.path(...[...Y.yard].reverse().filter(a=>a[1]>c.p.z+.2),[1.33,11.6]),{gone:1}];else q=s?this.out(s):this.out(Y.till);if(a.sit||a.up){c.q.splice(1,99,...this.out(c.s));return;}c.q=[{stay:1.6},...q];c.t=0;c.tl=0;c.inn=0;if(c.p.z>3)c.exit=1;}
  step(dt){this.t+=dt;this.door=0;this.gate=0;const hero={x:this.hx(),z:this.hz()};
    if(K.restore){const L=K.restore;K.restore=null;for(const r of L)if(K.has(r.o)){if(this.guests[r.g.id])this.come(r.o,r.g,true);else(K.restore=K.restore||[]).push(r);}}
    for(const c of[...this.acts]){const p=c.p,a=c.q[0],r=p.rig;c.t+=dt;let v=0,want=p.face;
      if(!c.left&&!c.got&&!a.gone&&(c.o.gone||!K.has(c.o)))  {this.leave(c);continue;}
      if(!c.arr)K.hold(c.o);
      if(a.open||Math.abs(p.x-DOOR[0])<.5&&p.z>3.0&&p.z<4.55)this.door=1;if(Math.abs(p.z-10.3)<1.25)this.gate=1;
      const coming=p.z>4;
      if(a.open){want=coming?2.2:0;if(this.doorK()>.75&&!this.busy()&&!(coming&&c.t<4&&Math.hypot(hero.x-DOOR[0],hero.z-DOOR[1])<.8))this.next(c);}
      else if(a.wait){c.tl=0;if(!this.acts.some(q=>q!==c&&(q.inn||q.exit&&q.p.z<4.6&&q.p.z>c.p.z))){c.exit=1;this.next(c);}}      // у двери не толкаемся: сначала входят, потом выходят
      else if(a.inn){if(!this.acts.some(q=>q!==c&&(q.exit&&q.p.z<9.4||q.inn&&q.p.z>5.5))){c.inn=1;this.next(c);}}
      // очередь к кассе: первый ждёт у кассы, второй чуть в стороне
      else if(a.line){const L=this.acts.filter(q=>q!==c&&q.ln&&q.ln<(c.ln||1e9)).length;if(!c.ln)c.ln=++this.lnN;if(!L&&!this.acts.some(q=>q!==c&&q.tl)){c.tl=1;c.ln=0;this.next(c);}else if(L&&!c.q2&&Math.hypot(p.x-Y.pre[0],p.z-Y.pre[1])<.1){c.q2=1;c.q.unshift({go:Y.q2});}else want=Math.atan2(Y.till[0]-p.x,Y.till[1]-p.z);}
      else if(a.stay){want=p.sit?p.face:Math.atan2(hero.x-p.x,hero.z-p.z);if(c.t>a.stay)this.next(c);}
      else if(a.go){const ex=a.go[0]-p.x,ez=a.go[1]-p.z,l=Math.hypot(ex,ez);want=Math.atan2(ex,ez);
        if(l<.07||l<.5&&a.go!==Y.till&&c.q[1]&&c.q[1].go&&c.side>0)this.next(c);else{let vx=ex/l,vz=ez/l;const hx=hero.x-p.x,hz=hero.z-p.z,hl=Math.hypot(hx,hz);let sp=1.25;
          if(hl<.75&&(hx*vx+hz*vz)>.1){c.bl=(c.bl||0)+dt;if(c.bl<1.1)sp=0;else if(hl<.5)sp=.7;}else c.bl=0;
          // другой гость на пути: пропускаем или обходим справа
          let lat=0;for(const q of this.acts){if(q===c||q.p.off||q.p.sit||q.q[0].sit||q.q[0].up)continue;const gx=q.p.x-p.x,gz=q.p.z-p.z,f=gx*vx+gz*vz,sd=-gx*vz+gz*vx,gl=Math.hypot(gx,gz);if(f>-.1&&gl<1.25&&Math.abs(sd)<.56){const same=q.q[0].go&&Math.cos(q.p.face-Math.atan2(vx,vz))>.3;if(same){if(gl<.85)sp=Math.min(sp,.55);if(gl<.55)sp=0;}else{lat=Math.max(lat,(1-gl/1.25)*1.3);if(gl<.62)sp=Math.min(sp,.5);}}}
          if(lat){const q=vx;vx-=vz*lat;vz+=q*lat;const n=Math.hypot(vx,vz);vx/=n;vz/=n;c.side=.3;}
          v=sp;if(lat)want=Math.atan2(vx,vz);if(Math.abs(this.ang(p.face,want))<1.2){const s=Math.min(sp*dt,l);p.x+=vx*s;p.z+=vz*s;}else v=.5;}}
      else if('face'in a){want=a.face;if(Math.abs(this.ang(p.face,want))<.15)this.next(c);}
      else if(a.sit||a.up){c.tl=0;const s=a.sit||a.up,k=ease(cl(c.t/.6,0,1)),A=a.sit?s.st:[s.x,s.z],B=a.sit?[s.x,s.z]:s.st;
        p.x=A[0]+(B[0]-A[0])*k;p.z=A[1]+(B[1]-A[1])*k;want=a.sit?s.face:s.back??-s.face;const on=a.sit?k>.5:k<.5;if(a.sit)p.face+=this.ang(p.face,s.face)*Math.min(1,dt*12);r.sit=on?1:0;p.sit=on?1:0;
        const h=(.86-p.ps)*.47;p.up=Math.sin(k*PI)*.10+(on?h:0);if(c.t>=.6)this.next(c);}
      else if(a.ask){c.arr=true;c.asks=true;if(K.took(c.o)||c.got){c.asks=false;r.hello(1.1);this.next(c);}}
      else if(a.get){if(c.tl&&!c.got&&c.t>.6&&!this.acts.some(q=>q!==c&&q.sd&&!q.exit)&&this.acts.some(q=>q!==c&&q.ln)){c.tl=0;c.sd=1;c.q.unshift({go:Y.side},{face:Y.face});c.t=0;}else if(c.got&&c.ft>=.45){if(!c.s)r.hello(1);this.next(c);}}
      else if(a.put){c.tl=0;c.put=cl(c.t/.6,0,1);if(c.t>.9){c.hand=false;this.next(c);}}
      else if(a.drink){if(!c.un)this.units(c);if(!c.un.length&&c.t>.5)this.next(c);}
      else if(a.bye){if(c.t<dt*1.5)r.hello(1.3);want=p.sit?p.face:Math.atan2(hero.x-p.x,hero.z-p.z);if(c.t>1.35)this.next(c);}
      else if(a.gone){p.off=true;r.carry=0;this.acts.splice(this.acts.indexOf(c),1);if(this.cur===c)this.cur=null;c.items.forEach(i=>this.IN.remove(i.m));if(c.tr)this.IN.remove(c.tr);(c.sub||[]).forEach(m=>this.IN.remove(m));r.rw=r.lw=r.tray=r.bow=0;p.mats=new Set(p.mats0);p.sq=-1;continue;}
      if(p.z>4)p.up=this.lift(p);else if(a.go&&!p.sit)p.up=0;
      if(c.side>0)c.side-=dt;if(c.inn&&p.z<2.7)c.inn=0;if(!p.sit)p.face+=this.ang(p.face,want)*Math.min(1,dt*9);
      const to=Math.atan2(hero.x-p.x,hero.z-p.z),rel=this.ang(p.face,to),d=Math.hypot(hero.x-p.x,hero.z-p.z),see=d<3.4&&Math.abs(rel)<1.5&&!v;r.tx=see?rel:0;r.ty=(c.mk||0)>.3?-.06:c.un&&c.un.length?.10:see?.02:0;if(c.un&&c.un.length)r.tx*=.25;
      this.food(c,dt,a);r.step(dt,v/p.ps);this.place(p);}
  }
  // что стоит перед гостем, становится очередью: один предмет за другим
  units(c){c.un=[];c.sub=[];const sub=(m,it,o)=>{c.add(m);c.sub.push(m);m.visible=false;return Object.assign({m,it,t:0,n:0,off:[0,0,0],ry:0},o);};
    for(const it of c.items){const d=it.d;if(TW.has(d.m))continue;
      if(DRINK.has(d.m))c.un.push({m:it.m,it,f:FOOD[d.m],l:d.l??1,t:0,n:0,drink:1,off:[0,0,0],ry:0});
      else if(it.m.userData.parts)[...it.m.userData.parts].reverse().forEach(q=>c.un.push({m:q,it,f:FOOD[d.m],t:0,n:0,off:q.position.toArray().map(x=>x*SC),ry:q.rotation.y,part:1}));
      else if(d.m==='piew')for(let i=0;i<6;i++){let w=null;it.m.traverse(q=>{if(q.name==='w'+i)w=q});if(!w)continue;const C=new THREE.Box3();w.traverse(q=>{if(q.isMesh&&q.name!=='ink'){q.geometry.computeBoundingBox();C.union(q.geometry.boundingBox);}});const a=Math.atan2(C.min.x+C.max.x,C.min.z+C.max.z);c.un.push({m:w,it,f:FOOD.wedge,t:0,n:0,off:[0,0,0],ry:0,part:1,wa:a});}
      else if(d.m==='pan'||d.m==='panl')for(const k of[0,1])c.un.push(sub(this.mk({m:d.m==='panl'&&!k?'panhl':'panh'}),it,{f:FOOD.panh,ry:k*PI,half:1}));
      else c.un.push({m:it.m,it,f:FOOD[d.m]||FOOD.ring,t:0,n:0,off:[0,0,0],ry:0});}
    c.un.forEach(u=>{if(!u.part&&!u.drink)u.m.scale.setScalar(SC);});
    // за столом сидят не дольше двадцати секунд: едят быстрее, а от двух пирогов остаются куски
    const need=u=>1.3+(u.drink?3*2.35:u.f.n*1.93),sum=()=>c.un.reduce((a,u)=>a+need(u),0);while(sum()>38){let i=-1;c.un.forEach((u,k)=>{if(u.wa!==undefined)i=k});if(i<0)break;c.un.splice(i,1);}c.sp=cl(sum()/20,1,2);}
  // где стоит всё вместе: на подносе или тарелке (руки → стол)
  food(c,dt,a){if(!c.got){c.p.rig.rw=Math.max(0,c.p.rig.rw-dt*5);c.p.rig.lw=0;return;}const p=c.p,r=p.rig,up=p.up||0;c.ft+=dt;const fk=ease(cl(c.ft/.45,0,1)),s=c.s,seat=s&&{x:s.x,z:s.z,face:s.face,ps:p.ps};
    const first=c.items[0],F=FOOD[first.d.m],one=!c.multi&&!c.both&&!!F,toHand=c.put<1;
    // место на столе и в руках
    const T=V0.set(0,0,0);if(s)loc(seat,c.multi?0:-.02,TY+.006,c.multi?.44:DRINK.has(first.d.m)?.36:.385,T);const H=loc(p,0,up+(c.both&&!c.multi?.44:.43)+r.y*p.ps,.335,V1);
    const A=V2;if(toHand)A.copy(H).lerp(T,ease(c.put));else A.copy(s?T:H);if(s&&toHand&&c.put>0)A.y+=Math.sin(c.put*PI)*.05;if(fk<1){A.lerp(c.from,1-fk);A.y+=Math.sin(fk*PI)*.05;}
    const face=s&&!toHand?s.face:p.face;QY.setFromAxisAngle(YY,face+PI);const sc=c.s0+(SC-c.s0)*fk;
    r.tray=!one&&(toHand||!s)?(c.put>.9?0:1):0;
    if(c.tr){c.tr.position.copy(A);c.tr.quaternion.copy(QY);c.tr.scale.setScalar(sc);}
    const base=c.base*SC,home=(it,off,ry,o,q)=>{o.set(it.off[0]+off[0],base+(it.off[1]||0)+off[1],it.off[2]+off[2]).applyQuaternion(QY).add(A);q.setFromAxisAngle(YY,face+PI+(it.ry||0)+ry);};
    for(const it of c.items){home(it,[0,0,0],0,it.m.position,it.m.quaternion);it.m.scale.setScalar(sc);}
    let w=0,bow=0;c.mk=0;
    if(one&&(toHand||!s)){const k=toHand&&s?1-ease(cl((c.put-.1)/.8,0,1)):1,it=first;this.pose(c,{f:F,m:it.m,n:0,off:[0,0,0],ry:0},it,k,0,0,home);if(fk<1){it.m.position.lerp(c.from,1-fk);it.m.scale.setScalar(sc);}w=fk*(c.put>=1&&s?0:1);}
    else if(c.un&&c.un.length){const u=c.un[0],R=this.eat(c,u,dt*c.sp);if(R.done)c.un.shift();else{const it=u.it;if(u.half&&it.m.visible){it.m.visible=false;c.un.forEach(q=>{if(q.it===it)q.m.visible=true});}
        for(const q of c.un)if(q!==u&&q.half&&q.it===it){home(it,[0,0,0],q.ry,q.m.position,q.m.quaternion);}
        if(u.part&&u.m.parent!==this.IN){this.IN.add(u.m);c.sub.push(u.m);u.m.scale.setScalar(SC);c.p.sq=-1;}
        this.pose(c,u,it,R.l,R.k,R.tilt,home);w=R.w;bow=.10*R.w+.10*R.k;c.mk=R.k;}}
    r.lw=c.lh===undefined?0:Math.max(0,r.lw+Math.min(dt*6,Math.max(-dt*6,(DRINK.has(c.hd)?c.lh:0)*(w>.5?1:0)-r.lw)));r.bow=bow;const go=w>r.rw?dt*5:dt*4.5;r.rw=w===1?Math.min(1,r.rw+go*2):w===0?Math.max(0,r.rw-go):w;}
  // этапы одного предмета: рука берёт, поднимает, ко рту, обратно. Так три глотка или несколько укусов
  eat(c,u,dt){u.t+=dt;const d=u.drink,N=d?3:u.f.n,act=d?.95:.28,rest=d?.55:.80,L=.42,up=.45,dn=.40,cyc=up+act+dn+rest,E=(x,a,b)=>ease(cl((x-a)/(b-a),0,1)),R={w:1,l:0,k:0,tilt:0,done:false};
    if(u.t<.38){R.w=u.t/.38;return R;}let t=u.t-.38;const first=L*.7;if(t<first){R.l=E(t,0,first);return R;}t-=first;R.l=1;const n=Math.floor(t/cyc),q=t-n*cyc;
    if(n<N&&!(n===N-1&&!d&&q>up+act*.5)){R.k=E(q,0,up)-E(q,up+act,up+act+dn);if(d){const e=(n+E(q,up+.1,up+act))/N;if(e>(u.e||0)){u.e=e;level(u.m,u.l*(1-e));}R.tilt=(.45+.75*(u.e||0))*E(q,up*.5,up+.15)*(1-E(q,up+act,up+act+dn*.8));}
      else if(q>up+act*.45&&u.n<=n){u.n=n+1;this.bite(u,n);}return R;}
    if(!d){u.m.visible=false;u.end=(u.end||0)+dt;R.k=1-E(u.end,0,.3);R.w=1-E(u.end,.05,.35);R.done=u.end>.55;return R;}
    u.end=(u.end||0)+dt;R.l=1-E(u.end,0,.45);R.w=u.end<.5?1:1-E(u.end,.5,.8);R.done=u.end>.95;return R;}
  bite(u,n){const b=u.f.b&&u.f.b[n];if(!b)return;const q=u.m.userData.bite||u.it.m.userData.bite;if(!q)return;
    if(u.wa!==undefined){const a=u.wa,v=q.value[n];v.set(b[2]*Math.sin(a),b[1],b[2]*Math.cos(a),b[3]);if(!u.own){u.own=1;}u.bw=v.clone();this.own(u,v);}else q.value[n].set(...b);}
  // у куска пирога свои материалы, чтобы надкус не появился на соседних
  own(u,v){const B={value:[v.clone(),...[1,2,3].map(()=>new THREE.Vector4())],cr:u.it.m.userData.bite.cr};u.it.m.userData.bite.value[0].set(0,0,0,0);u.m.traverse(o=>{if(o.isMesh&&o.name!=='ink')o.userData.kind=o.userData.kind||o.material.name});const K0=this.kit({value:1},null,null,null,B);u.m.traverse(o=>{if(!o.isMesh)return;o.material=K0.get(o.name==='ink'?'ink':o.userData.kind);u.it.c=0;});const c=this.acts.find(a=>a.un&&a.un.includes(u));if(c){u.m.traverse(o=>o.isMesh&&c.p.mats.add(o.material));c.p.sq=-1;}}
  // l: 0 на столе, 1 в руке; k: 1 у рта
  pose(c,u,it,l,k,tilt,home){const p=c.p,f=u.f,m=u.m,S=SC,sit=p.sit,up=(p.up||0);home(it,u.off,u.ry,VH,Q0);
    // в руке: еда стоит ребром или прямо, верхом ко мне
    const flip=!sit&&f.up;QH.setFromAxisAngle(YY,p.face+(flip?0:PI));if(u.wa!==undefined)QH.multiply(Q2.setFromAxisAngle(YY,PI-u.wa));else if(u.ry&&!f.up)QH.multiply(Q2.setFromAxisAngle(YY,u.ry));
    if(f.up)QH.multiply(Q2.setFromAxisAngle(YX,flip?PI/2-.15:PI/2+.12));
    const mug=!f.up&&DRINK.has(it.d.m);if(mug&&f.h<.15)QH.multiply(Q2.setFromAxisAngle(YY,.25));
    VC.set(...f.o);if(u.wa!==undefined)VC.set(f.o[2]*Math.sin(u.wa),f.o[1],f.o[2]*Math.cos(u.wa));VC.multiplyScalar(S);
    const hx=f.up?.005:-.02,hy=sit?TY+(f.up?.145:f.h?.155:.13)-up:.50+(f.up?.05:f.h?0:0),hz=sit?.325:.285;loc(p,hx,hy+up+p.rig.y*p.ps,hz,V3a);         // середина в руке
    V3b.copy(VC).applyQuaternion(Q0).add(VH);                                     // середина на столе
    Q1.copy(Q0).slerp(QH,l);const C=V3c.copy(V3b).lerp(V3a,l);C.y+=Math.sin(l*PI)*.02;
    if(k>0){mouth(p,VM);Q2.copy(QH);if(tilt)Q2.multiply(QT.setFromAxisAngle(YX,tilt));
      // точка, которой касаются губы
      if(f.h)VG.set(0,f.h,f.r*.92);else if(f.up)VG.set(0,f.o[1],-(f.top)*(1-.50*Math.min(u.n,3)/3));else if(u.wa!==undefined)VG.set(Math.sin(u.wa)*(.012+.045*u.n),.034,Math.cos(u.wa)*(.012+.045*u.n));else if(f.top)VG.set(0,f.top*(f.side?.72:1)*(1-.22*u.n),f.side?f.r*(1-.25*u.n):-.03);else VG.set(0,f.o[1],f.r*.7);
      VG.multiplyScalar(S).sub(VC).applyQuaternion(Q2);VM.sub(VG);loc(p,0,0,.012,V3a).sub(V3b.set(p.x,0,p.z));VM.add(V3a);C.lerp(VM,k);Q1.slerp(Q2,k);}
    m.quaternion.copy(Q1);m.position.copy(VC).applyQuaternion(Q1).negate().add(C);
    // рука держит сбоку
    const g=f.g,h=f.gt;V3a.set(h[0]+(g[0]-h[0])*l,h[1]+(g[1]-h[1])*l,h[2]+(g[2]-h[2])*l);if(f.gz&&l<1)V3a.z*=-1+l;if(tilt)V3a.applyAxisAngle(YX,-tilt*.35);loc(p,V3a.x,V3a.y,V3a.z,V3b);V3b.x+=C.x-p.x;V3b.z+=C.z-p.z;V3b.y+=C.y;rootOf(p,V3b,p.rig.rp);c.hd=it.d.m;c.lh=l;if(f.g2&&l>.02){const q=f.g2;V3a.set(q[0],q[1],q[2]);if(tilt)V3a.applyAxisAngle(YX,-tilt*.35);loc(p,V3a.x,V3a.y,V3a.z,V3b);V3b.x+=C.x-p.x;V3b.z+=C.z-p.z;V3b.y+=C.y;rootOf(p,V3b,p.rig.lp);}}
  /* ---------- что у меня в руках ---------- */
  mine(dt){const L=K.tray(),sg=JSON.stringify(L);if(sg!==this.sig){this.sig=sg;this.hk=0;this.list=L;
      if(this.mGlass)this.scene.remove(this.mGlass);this.mGlass=null;this.one=L.length===1&&L[0].m==='glass';
      if(this.one){tint(this.hGlass.o,L[0].c);level(this.hGlass.o,L[0].l);this.mGlass=this.mk(L[0]);this.mGlass.scale.setScalar(.9);this.scene.add(this.mGlass);}
      else for(const T of[this.hTray,this.mTray]){T.it.clear();const n=L.length;L.forEach((d,i)=>{const m=d.m==='snow'||d.n>1?this.dish(d):this.mk(d,T===this.hTray),q=n===1?0:n<4?.078:.095,an=n===2?i*PI:n===3?PI/2+i*PI*2/3:PI/4+i*PI/2;m.position.set(Math.cos(an)*q,.0155,Math.sin(an)*q*.9);m.scale.setScalar(n===1?.9:n<4?.74:.6);T.it.add(m);});}}
    const has=this.list.length>0,eyes=this.eyes(),H=this.hero,C=this.cam,e=H.rig.em,em=eyes&&e&&e.w>.02;this.hk+=((has&&!em?1:0)-this.hk)*Math.min(1,dt*9);
    const hg=has&&this.one&&!em;H.rig.rw+=((hg?1:0)-H.rig.rw)*Math.min(1,dt*9);H.rig.rp.set(-.135,.655+H.rig.y/PSH,.352);H.rig.tray=has&&!this.one?1:0;
    const d=.30,hh=d*Math.tan(C.fov*PI/360),hw=hh*C.aspect,ph=H.rig.ph,w=Math.min(1,H.rig.v/2),bx=Math.sin(ph)*.004*w,by=Math.abs(Math.cos(ph))*.004*w-(1-this.hk)*.17;
    const G=this.hGlass,T=this.hTray;G.visible=eyes&&this.one&&this.hk>.03;T.visible=eyes&&!this.one&&has&&this.hk>.03;
    if(G.visible){G.scale.setScalar(Math.min(.62,hw*3.2));G.position.set((hw<hh?-hw*.20:Math.min(hw*.16,.05))+bx,-hh*.90+by,-d);G.rotation.set(.10,-.75,Math.sin(ph)*.02*w);}
    if(T.visible){T.scale.setScalar(Math.min(.50,hw*1.55));T.position.set(bx,-hh*.80+by,-d-.02);T.rotation.set(.30,0,Math.sin(ph)*.015*w);}
    if(this.mGlass){this.mGlass.visible=!eyes&&H.g.visible;if(this.mGlass.visible){const c=Math.cos(H.face),n=Math.sin(H.face),x=-.050*PSH,z=.338*PSH;this.mGlass.position.set(H.x+x*c+z*n,.565*PSH+H.rig.y-.002,H.z-x*n+z*c);this.mGlass.rotation.y=H.face;}}
    const M=this.mTray;M.visible=has&&!this.one&&!eyes&&H.g.visible;if(M.visible){H.g.updateMatrixWorld(true);M.position.set(0,.53,.40);H.g.localToWorld(M.position);M.position.y+=H.rig.y;M.rotation.y=H.face;M.scale.setScalar(.86);}
    // ладони из глаз: помахать, похлопать
    const[R,Q]=this.hands,t=this.t,k=em?e.w:0;R.visible=Q.visible=false;if(k){const s=Math.min(.52,hw*2.6),n=e.n,two=n!=='wave';R.visible=true;Q.visible=two;R.scale.setScalar(s);Q.scale.set(-s,s,s);
      const low=-(1-ease(k))*hh*1.6;
      if(n==='wave'){const a=Math.sin(t*9.5);R.position.set(hw*.42+a*.008,-hh*.52+low,-d);R.rotation.set(0,0,-.10-a*.30);}
      else if(n==='clap'){const a=Math.abs(Math.sin(t*9)),x=.016+a*.040;R.position.set(x,-hh*.62+low,-d);Q.position.set(-x,-hh*.62+low,-d);R.rotation.set(-.2,-1.25,.12);Q.rotation.set(-.2,1.25,-.12);}
      else if(n==='dance'){const a=Math.sin(t*7),b=Math.sin(t*3.5);R.position.set(hw*.48+b*.02,-hh*.50+a*.022+low,-d);Q.position.set(-hw*.48+b*.02,-hh*.50-a*.022+low,-d);R.rotation.set(0,0,-.2-b*.3);Q.rotation.set(0,0,.2-b*.3);}
      else{const a=Math.abs(Math.sin(t*6));R.position.set(hw*.5,-hh*.42+a*.025+low,-d);Q.position.set(-hw*.5,-hh*.42+a*.025+low,-d);R.rotation.set(0,0,-.35+a*.15);Q.rotation.set(0,0,.35-a*.15);}}}
  /* ---------- облачко, «…» и слова ---------- */
  scr(x,y,z){const v=new V3(x,y,z).applyMatrix4(this.cam.matrixWorldInverse),f=v.z>-.05;const q=v.clone();v.applyMatrix4(this.cam.projectionMatrix);return{x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight,back:f,side:q.x};}
  labels(){const S=K.say,host=$('bubbleHost'),b=host.firstChild,inn=this.inside(),top=c=>{const p=c.p,at=this.scr(p.x,p.top+(p.up||0)+(p.sit?.17*p.ps:0)+.05,p.z);if(at.back){at.x=at.side>0?innerWidth:0;at.y=innerHeight*.42;}return at;};
    if(!this.asks){const A=$('ask3');this.asks=[A];for(let i=0;i<3;i++){const q=A.cloneNode(true);A.after(q);this.asks.push(q);}this.asks.forEach((A,i)=>A.addEventListener('click',()=>{const c=A.act;if(c&&this.acts.includes(c))this.touch(c);}));}
    // «…» у каждого, кто ждёт, пока к нему подойдут
    const sp=b&&K.spo,L=inn?this.acts.filter(c=>!c.left&&!c.got&&c.o!==sp&&(c.asks&&!K.took(c.o)||c.q[0].get&&K.took(c.o)&&!b&&this.list.length>0&&K.giveN<2&&K.fits(c.o))):[];
    this.asks.forEach((A,i)=>{const c=L[i],on=!!c;A.act=c;if(A.hidden===on)A.hidden=!on;if(!on)return;const give=!c.asks,at=top(c),t=A.lastElementChild,hint=give||K.tapN<2;if(t.hidden===hint)t.hidden=!hint;A.firstElementChild.style.display=give?'none':'';const w=A.offsetWidth,h=A.offsetHeight;A.style.transform=`translate(${cl(at.x-w/2,10,innerWidth-w-10)}px,${cl(at.y-h-22,96,innerHeight-h-170)}px)`;});
    const c=b&&this.acts.find(a=>a.o===K.spo),at=c&&inn?top(c):null;
    if(b){const s=window.K3S(),x=at?(at.x-s.x)/s.k:704,y=at?(at.y-s.y)/s.k-28:300,W=b.offsetWidth,H=b.offsetHeight,many=document.body.classList.contains('many'),Y=cl(y,H+(many?112:14),Math.max(H+20,690)),eb=$('emo3').getBoundingClientRect(),under=(Y-H)*s.k+s.y<eb.bottom+6,hb=$('dayBar2').getBoundingClientRect(),hud=(Y-H-26)*s.k+s.y<hb.bottom+6?(hb.left-14-s.x)/s.k-22:1380,X=cl(x,W/2+(under?Math.max(16,(eb.right+12-s.x)/s.k):16),Math.max(W/2+20,hud-W/2));S.style.left=X+'px';S.style.top=Y+'px';b.style.setProperty('--tx',cl(x-X,-W/2+40,W/2-40)+'px');S.classList.toggle('off',!at||at.back||Math.abs(x-X)>W/2+40||Y-y>60);}
    S.style.visibility=at||!c?'':'hidden';
    for(const[id,key]of[['tagT3','table'],['tagP3','plate']]){const e=$(id),T=this.spots[key],h=this.hero,d=Math.hypot(h.x-T.px,h.z-T.pz),s=inn&&d<1.3&&K.canOpen(key)?this.scr(T.x,T.y,T.z):null,v=!!s&&!s.back&&s.x>20&&s.x<innerWidth-20&&s.y>0&&s.y<innerHeight;if(e.hidden===v)e.hidden=!v;if(v)e.style.transform=`translate(${cl(s.x-e.offsetWidth/2,10,innerWidth-e.offsetWidth-10)}px,${cl(s.y-e.offsetHeight,90,innerHeight-60)}px)`;}}
  /* ---------- нажатия ---------- */
  tap(ray){const h=this.hero,best=[],q=new V3(),hit=(x,y,z,r,f)=>{q.set(x,y,z);const d=ray.distanceToPoint(q)/r;if(d<1&&q.clone().sub(ray.origin).dot(ray.direction)>0)best.push([q.distanceTo(ray.origin)+d*.3,f]);};
    for(const c of this.acts){const p=c.p;if(p.off)continue;const y=(p.sit?.15:0),f=()=>this.touch(c);hit(p.x,.45+y,p.z,.34,f);hit(p.x,.9+y,p.z,.36,f);if(p.sit){loc({x:c.s.x,z:c.s.z,face:c.s.face},0,.78,.42,q);hit(q.x,q.y,q.z,.2,f);}}
    for(const k in this.spots){const s=this.spots[k];if(Math.hypot(h.x-s.px,h.z-s.pz)<2.0)for(const b of s.b)if(ray.intersectBox(b,q))best.push([q.distanceTo(ray.origin)+.25,()=>this.station(k)]);}
    if(!best.length)return false;best.sort((a,b)=>a[0]-b[0]);best[0][1]();return true;}
  station(k){this.still();K.open(k);}
  touch(c){const near=Math.hypot(this.hero.x-c.p.x,this.hero.z-c.p.z)<2.7;let r='';if(K.has(c.o)&&!c.left&&c.arr)r=K.tap(near,c.o);if(r!=='give')c.p.rig.hello(1.2);}
  get s(){return{acts:this.acts.map(c=>({k:c.k,who:c.g.id,step:Object.keys(c.q[0])[0],arr:c.arr,got:c.got,left:!!c.left,x:c.p.x,z:c.p.z,sit:c.p.sit})),tray:this.list}}
}
