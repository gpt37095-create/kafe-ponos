// движения человечков: шаг, бег, прыжок, сидение, дыхание, моргание, помахать ладошкой, хлопать, танцевать, радоваться
import * as THREE from 'three';
// рука в сторону, ладонь вперёд, локоть сгибается вверх
const MX=(x,y,z)=>new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z)),V=(x,y,z)=>new THREE.Vector3(x,y,z),AZ=V(0,0,1),AY=V(0,1,0);
const QR=MX(V(0,0,1),V(1,0,0),V(0,1,0)),QL=MX(V(0,0,-1),V(-1,0,0),V(0,1,0)),q1=new THREE.Quaternion(),q2=new THREE.Quaternion();
const M1=new THREE.Matrix4(),RT=V(0,0,0),RH=V(0,0,0),RE=V(0,0,0),RD=V(0,0,0),RX=V(0,0,0),q3=new THREE.Quaternion();
const S=Math.sin,C=Math.cos,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=k=>{k=cl(k,0,1);return k*k*(3-2*k)};
export class Rig{
  constructor(root,bends){this.root=root;this.b={};this.bend=bends;root.traverse(o=>{if(['fig','body','head','armL','armR','legL','legR','pony','tailL','tailR','eyeL','eyeR','hat','bee'].includes(o.name)){this.b[o.name]=o;o.userData.p=o.position.clone();}});
    this.t=Math.random()*9;this.ph=0;this.v=0;this.sp=0;this.air=0;this.y=0;this.vy=0;this.sq=0;this.sqv=0;this.wave=0;this.waveT=0;this.sit=0;this.lx=0;this.ly=0;this.tx=0;this.ty=0;this.pz=0;this.px=0;this.pend=0;this.pose='';this.stepCb=null;this.turn=0;this.carry=0;this.ck=0;this.sip=0;this.tray=0;this.tk=0;this.em=null;this.rp=V(0,0,0);this.rw=0;this.lp=V(0,0,0);this.lw=0;this.bow=0;this.bk=0;}
  // движение по кнопке: n = wave, clap, dance, joy
  emote(n){this.em={n,t:0,d:{wave:2.6,clap:2.6,dance:5.2,joy:2.6}[n],w:0};}
  side(R,up,k,fw=.38){const b=this.b[R?'armR':'armL'];q1.setFromAxisAngle(AY,R?fw:-fw);q1.multiply(q2.setFromAxisAngle(AZ,R?-up:up)).multiply(R?QR:QL);b.quaternion.slerp(q1,k);this.bend[R?'armR':'armL'].value.w=(R?-1.5:1.5)*k;}
  jump(){if(this.y>0||this.pend>0||this.sit)return false;this.pend=.07;return true;}
  hello(s=1.7){if(this.waveT<=0)this.waveT=s;}
  // v: скорость в метрах в секунду
  step(dt,v){const B=this.b;this.t+=dt;const T=this.t;this.v+=(v-this.v)*Math.min(1,dt*10);const w=cl(this.v/1.55,0,1),r=cl((this.v-1.7)/1.5,0,1);
    const len=mix(.47,.95,r),p0=this.ph;if(this.y<=0)this.ph+=dt*Math.PI*this.v/len;if(Math.floor(p0/Math.PI)!==Math.floor(this.ph/Math.PI)&&this.stepCb&&w>.3&&this.y<=0)this.stepCb(r);
    // прыжок
    if(this.pend>0){this.sqv-=dt*55;this.pend-=dt;if(this.pend<=0){this.vy=4.05;this.y=.001;this.sq=.10;this.sqv=.6;}}
    if(this.y>0){this.vy-=11.5*dt;this.y+=this.vy*dt;if(this.y<=0){this.y=0;this.sqv=-2.6;this.land&&this.land();this.vy=0;}}
    this.sqv+=(-this.sq*260-this.sqv*17)*dt;this.sq=cl(this.sq+this.sqv*dt,-.24,.2);
    this.air+=((this.y>0?1:0)-this.air)*Math.min(1,dt*16);const A=this.air,G=1-A,up=cl(this.vy/4,-1,1);
    this.waveT-=dt;this.wave+=((this.waveT>0?1:0)-this.wave)*Math.min(1,dt*9);
    const f=this.ph,s=S(f),c=C(f),sit=this.sit,br=S(T*2.1),idle=1-w;
    const la=mix(.50,.80,r)*w*G,kn=mix(.75,1.55,r)*w*G;
    // ноги: вперёд это минус
    let lL=s*la,lR=-s*la,kL=Math.max(0,-c)*kn+r*w*G*.25,kR=Math.max(0,c)*kn+r*w*G*.25;
    lL+=A*(-.50-.10*up);lR+=A*(.15-.15*up);kL+=A*1.0;kR+=A*(.75+.25*up);
    if(sit){const q=S(T*1.3)*.5+.5;lL=-1.42+S(T*2.6)*.05*q;lR=-1.42-S(T*2.6)*.05*q;kL=.28+S(T*2.6)*.16*q;kR=.28-S(T*2.6)*.16*q;}
    B.legL.rotation.x=lL;B.legR.rotation.x=lR;this.bend.legL.value.x=kL;this.bend.legR.value.x=kR;
    // руки
    const aa=mix(.45,.62,r)*w*G,el=mix(.25,1.25,r)*w*G+.12*idle;
    let aL=-s*aa-r*w*G*.10,aR=s*aa-r*w*G*.10,zL=-.06+br*.012*idle-r*w*.05,zR=-zL,eL=-el-Math.max(0,s)*.35*w*G,eR=-el-Math.max(0,-s)*.35*w*G;
    zL+=A*.10;zR-=A*.10;eL-=A*.9;eR-=A*.9;aL-=A*(.35+.25*up);aR-=A*(.35+.25*up);
    if(this.pose==='warm'){const q=idle*G*(1-this.wave);aL=mix(aL,-1.15+S(T*1.7)*.05,q);aR=mix(aR,-1.15-S(T*1.7)*.05,q);eL=mix(eL,-.35+S(T*5)*.05,q);eR=mix(eR,-.35-S(T*5)*.05,q);zL=mix(zL,-.12,q);zR=mix(zR,.12,q);}
    if(sit){const q=1-this.wave;aL=-.85;eL=-.45;zL=-.05;aR=mix(aR,-.85+S(T*1.1)*.04,q);eR=mix(eR,-.45,q);zR=mix(zR,.05,q);}
    this.ck+=(this.carry-this.ck)*Math.min(1,dt*10);const W=this.wave,K=this.ck;this.tk+=(this.tray-this.tk)*Math.min(1,dt*10);
    
    if(this.tk>.01){const q=this.tk;aL=mix(aL,-.55,q);aR=mix(aR,-.55,q);eL=mix(eL,-.85,q);eR=mix(eR,-.85,q);zL=mix(zL,-.16,q);zR=mix(zR,.16,q);}
    const E=this.em;let eb=0,es=0,ey=0;if(E){E.t+=dt;const on=E.t<E.d&&w<.35;if(!on&&E.t<E.d)E.t=E.d;E.w+=((on?1:0)-E.w)*Math.min(1,dt*9);const q=E.w,t=E.t;if(E.t>E.d&&q<.02)this.em=null;
      if(E.n==='clap'){const h=Math.abs(S(t*9));aL=mix(aL,-1.05,q);aR=mix(aR,-1.05,q);eL=mix(eL,-.55,q);eR=mix(eR,-.55,q);zL=mix(zL,-.98+h*.42,q);zR=mix(zR,.98-h*.42,q);}
      if(E.n==='dance'){es=S(t*3.5)*.13*q;ey=S(t*3.5)*.35*q;eb=Math.abs(S(t*7))*.035*q;if(!sit){kL+=q*(.15+.35*Math.max(0,S(t*3.5)));kR+=q*(.15+.35*Math.max(0,-S(t*3.5)));B.legL.rotation.x-=q*(.08+.18*Math.max(0,S(t*3.5)));B.legR.rotation.x-=q*(.08+.18*Math.max(0,-S(t*3.5)));this.bend.legL.value.x=kL;this.bend.legR.value.x=kR;}}
      if(E.n==='joy'&&on&&!sit&&this.y<=0&&this.pend<=0&&t>.15&&t<1.9)this.jump();}
    B.armL.rotation.set(aL,0,zL);B.armR.rotation.set(aR,0,zR);
    this.bend.armL.value.w=this.bend.armR.value.w=0;
    {const wv=Math.max(W,E&&E.n==='wave'?E.w:0),L=this.rw>.3&&this.lw<.3||this.tk>.4;if(wv>.01&&this.tk<.5){const q=ease(wv),o=S(T*10),f=-.34+o*.26,u=.36-o*.14;if(L){this.side(false,u,q,.78);eL=mix(eL,f,q);}else{this.side(true,u,q,.78);eR=mix(eR,f,q);}}
     if(E&&E.n==='joy'&&E.w>.01){const q=ease(E.w),f=-.25+S(T*12)*.16;this.side(true,.50,q,.6);this.side(false,.50,q,.6);eL=mix(eL,f,q);eR=mix(eR,f,q);}
     if(E&&E.n==='dance'&&E.w>.01){const q=ease(E.w),a=S(E.t*7);this.side(true,.15+a*.4,q);this.side(false,.15-a*.4,q);eL=mix(eL,-.75+a*.3,q);eR=mix(eR,-.75-a*.3,q);}}
    this.bend.armL.value.x=eL;this.bend.armR.value.x=eR;
    // туловище
    const bob=Math.abs(c)*w*mix(.030,.075,r)*G;B.body.position.y=B.body.userData.p.y+bob+br*.005*idle;B.body.position.y+=eb*0;B.body.rotation.y=s*.05*w*G+ey;B.body.rotation.z=S(T*.7)*.012*idle+es;
    const hipUp=r*w*Math.abs(c)*.035*G;B.fig.position.y=this.y+hipUp-eb+(sit?.17:0);B.fig.rotation.x=(r*w*.12+w*.02)*G+A*(-.08*up);B.fig.rotation.z=cl(-this.turn*.05*w,-.12,.12);
    this.bk+=(this.bow-this.bk)*Math.min(1,dt*9);B.body.rotation.x=this.bk;
    const q=this.sq;B.fig.scale.set(1-q*.22,1+q*.7,1-q*.22);
    // голова смотрит, куда надо
    this.lx+=(cl(this.tx,-.95,.95)-this.lx)*Math.min(1,dt*6);this.ly+=(cl(this.ty,-.4,.4)-this.ly)*Math.min(1,dt*6);
    B.head.rotation.y=this.lx-B.body.rotation.y*.8;B.head.rotation.x=this.ly-B.fig.rotation.x*.7-this.bk*.55+br*.008+(this.pose==='warm'?.05:0);B.head.rotation.z=c*w*.03+S(T*.8)*.02*idle+W*S(T*5.5)*.05;
    this.reach(eR);this.reach(eL,1);
    // хвостики отстают от движения
    const pzT=S(f-1)*w*mix(.16,.26,r),pxT=cl(-this.vy*.16*A+r*w*(.28+Math.abs(s)*.2)+w*.06,-.45,.75);this.pz+=(pzT-this.pz)*Math.min(1,dt*12);this.px+=(pxT-this.px)*Math.min(1,dt*9);
    if(B.pony){B.pony.rotation.z=this.pz+br*.02;B.pony.rotation.x=this.px;}
    if(B.tailL){B.tailL.rotation.z=this.pz+this.px*.55+br*.03;B.tailR.rotation.z=this.pz-this.px*.55-br*.03;B.tailL.rotation.x=B.tailR.rotation.x=this.px*.4;}
    if(B.bee){const p=B.bee.userData.p;B.bee.position.set(p.x+S(T*2.1)*.02,p.y+Math.abs(S(T*3.3))*.02,p.z);}
    const m=T%3.9,e=m<.16?Math.max(.08,Math.abs(m-.08)/.08):(T%11.7<.16?.3:1);for(const k of['eyeL','eyeR'])if(B[k])B[k].scale.y=e;}
  // правая рука тянется точно в точку rp (в системе человечка): плечо поворачивается, локоть сгибается, он смотрит вниз и в сторону
  hand(el,o,n='armR',sx=-1){const by=this.bend[n].value.y,y=-.36-by,z=.012,c=C(el),s=S(el);return o.set(.115*sx,by+y*c-z*s,y*s+z*c+.055);}
  reach(eR,left){const B=this.b,n=left?'armL':'armR',sx=left?1:-1,a=B[n],rw=left?this.lw:this.rw;a.scale.setScalar(1);if(rw<.002)return;B.fig.updateMatrix();B.body.updateMatrix();
    RT.copy(left?this.lp:this.rp).applyMatrix4(M1.copy(B.fig.matrix).invert()).applyMatrix4(M1.copy(B.body.matrix).invert()).sub(a.position);const d=Math.max(.05,RT.length()),L=this.hand(-.16,RH,n,sx).length(),k=cl(d/L,1,1.3),w=ease(rw);
    let lo=-2.5,hi=-.16;for(let i=0;i<14;i++){const m=(lo+hi)/2;if(this.hand(m,RH,n,sx).length()*k<d)lo=m;else hi=m;}const el=(lo+hi)/2;this.hand(el,RH,n,sx).normalize();RT.normalize();
    q3.setFromUnitVectors(RH,RT);RE.set(.055*sx,this.bend[n].value.y,.02).applyQuaternion(q3);RD.set(.75*sx,-1,-.30);RE.addScaledVector(RT,-RE.dot(RT)).normalize();RD.addScaledVector(RT,-RD.dot(RT)).normalize();
    const an=Math.atan2(RX.crossVectors(RE,RD).dot(RT),RE.dot(RD));q1.setFromAxisAngle(RT,an).multiply(q3);a.quaternion.slerp(q1,w);this.bend[n].value.x=mix(eR,el,w);a.scale.setScalar(mix(1,k,w));}
}
