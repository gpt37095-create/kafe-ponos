// рисованный вид: тени в три тона, коричневый контур, волокна дерева.
// у каждой группы свои материалы: ими стену или мебель можно сделать прозрачной, а локоть и колено согнуть
import * as THREE from 'three';
const mkRamp=(lo,mid,hi)=>{const n=64,d=new Uint8Array(n*4);for(let i=0;i<n;i++){const x=i/(n-1);const s=(a,b)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
  const v=lo+mid*s(.40,.50)+hi*s(.60,.74);d.set([v*255,v*255,v*255,255],i*4);}
  const t=new THREE.DataTexture(d,n,1);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;};
const ramp=mkRamp(.56,.22,.22),rampW=mkRamp(.80,.10,.10);let GM=ramp;
// белому дому тени светлее
export const setRamp=w=>{GM=w?rampW:ramp;};
function grainTex(){const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,512,256);
  let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<9;i++){const y=r()*256,a=3+r()*7,p=r()*6.28,k=1+Math.floor(r()*2);
    for(const o of [-256,0,256]){g.beginPath();for(let x=0;x<=512;x+=8){const yy=y+o+Math.sin(x/512*6.283*k+p)*a;x?g.lineTo(x,yy):g.moveTo(x,yy);}
      g.strokeStyle=`rgba(110,60,30,${.05+r()*.09})`;g.lineWidth=1+r()*2.6;g.stroke();}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.colorSpace=THREE.SRGBColorSpace;return t;}
const wood=grainTex();
export const line={value:new THREE.Vector2(.0019,.07)};
const BEND=`uniform vec4 uBend;
vec3 tw(vec3 p,float py){float w=smoothstep(-.235,-.30,py),a=uBend.w*w,c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}
vec3 bendP(vec3 p){vec3 c3=vec3(sign(uBend.w)*.112,0.,.045);p=tw(p-c3,p.y)+c3;float w=smoothstep(uBend.y+uBend.z,uBend.y-uBend.z,p.y),a=uBend.x*w,c=cos(a),s=sin(a);float y=p.y-uBend.y;return vec3(p.x,uBend.y+y*c-p.z*s,y*s+p.z*c);}
vec3 bendN(vec3 n,float py){n=tw(n,py);float w=smoothstep(uBend.y+uBend.z,uBend.y-uBend.z,py),a=uBend.x*w,c=cos(a),s=sin(a);return vec3(n.x,n.y*c-n.z*s,n.y*s+n.z*c);}
`;
// снаружи: то, что у дома за проёмом двери, не рисуем, там видна комната
const HOLE='uniform vec4 uHole;varying vec3 vWP;\n',CUT=`if(uHole.w>.5&&vWP.z<uHole.z-.10){vec3 q=mix(cameraPosition,vWP,(uHole.z-cameraPosition.z)/(vWP.z-cameraPosition.z));if(abs(q.x-uHole.x)<.57&&q.y<2.03)discard;}\n`;
function patch(m,u,ink){m.onBeforeCompile=s=>{
    if(u.bend){s.uniforms.uBend=u.bend;s.vertexShader=BEND+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=bendN(objectNormal,position.y);').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=bendP(transformed);');}
    // контур: толщина на экране всегда одна, сам он отодвинут вглубь, поэтому линий внутри предмета нет
    if(ink&&!u.ln){s.fragmentShader=s.fragmentShader.replace('void main() {','void main() {\nif(1.0/gl_FragCoord.w<.5)discard;');}   // вплотную обводка мебели не закрывает вид
    if(ink){s.uniforms.uT=u.ln||line;s.vertexShader='uniform vec2 uT;\n'+s.vertexShader.replace('#include <project_vertex>',
      `vec4 mv0=modelViewMatrix*vec4(transformed,1.);vec3 nv=normalize(normalMatrix*${u.bend?'bendN(normal,position.y)':'normal'});mv0.xyz+=nv*uT.x*max(-mv0.z,1.);vec4 mvPosition=mv0;gl_Position=projectionMatrix*mv0;
 gl_Position.z-=projectionMatrix[3][2]*uT.y/max(-mv0.z,.12);`);}
    // откусанные места: шары, внутри которых еду не рисуем
    if(u.bite){s.uniforms.uBite=u.bite;s.uniforms.uCr=u.bite.cr;if(!ink)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','if(!gl_FrontFacing)outgoingLight=uCr;\n#include <opaque_fragment>');s.vertexShader='varying vec3 vLP;\n'+s.vertexShader.replace(/}\s*$/,'vLP=position;}');s.fragmentShader='uniform vec4 uBite[4];uniform vec3 uCr;varying vec3 vLP;\n'+s.fragmentShader.replace('void main() {','void main() {\nfor(int i=0;i<4;i++)if(distance(vLP,uBite[i].xyz)<uBite[i].w)discard;');}
    if(u.hole){s.uniforms.uHole=u.hole;s.vertexShader=HOLE+s.vertexShader.replace(/}\s*$/,'vWP=(modelMatrix*vec4(transformed,1.)).xyz;}');s.fragmentShader=HOLE+s.fragmentShader.replace('void main() {','void main() {\n'+CUT);}};
  m.customProgramCacheKey=()=>'k'+(ink?1:0)+(u.bend?1:0)+(u.hole?1:0)+(u.bite?1:0)+(ink&&u.ln?1:0);return m;}
export function kit(fade={value:1},bend=null,ln=null,hole=null,bite=null){const ramp=GM,u={fade,bend,ln,hole,bite},S={},mk={
  plain:()=>new THREE.MeshToonMaterial({vertexColors:true,gradientMap:ramp}),wood:()=>new THREE.MeshToonMaterial({vertexColors:true,gradientMap:ramp,map:wood}),
  glass:()=>new THREE.MeshToonMaterial({vertexColors:true,gradientMap:ramp,transparent:true,opacity:.30,depthWrite:false}),soft:()=>new THREE.MeshToonMaterial({vertexColors:true,gradientMap:ramp}),
  glow:()=>new THREE.MeshBasicMaterial({vertexColors:true}),ink:()=>new THREE.MeshBasicMaterial({color:'#6b4130',side:THREE.BackSide})};
  return {fade,bend,all:S,get:k=>{k=mk[k]?k:'plain';return S[k]||(S[k]=patch(Object.assign(mk[k](),bite&&k!=='ink'&&k!=='glass'?{side:THREE.DoubleSide}:{}),u,k==='ink'))}};}
export function dress(root,K,{cast=true,receive=true,ink=true}={}){const L=[];root.traverse(o=>{if(o.isMesh&&o.name!=='ink')L.push(o)});
  for(const o of L){const k=o.userData.kind||(o.userData.kind=o.material.name),Q=typeof K==='function'?K(o):K;o.material=Q.get(k);o.castShadow=cast&&k!=='glow'&&k!=='glass';o.receiveShadow=receive&&k!=='glow';
    if(k==='glass')o.renderOrder=2;
    if(ink&&(k==='plain'||k==='wood')){const e=new THREE.Mesh(o.geometry,Q.get('ink'));e.name='ink';o.add(e);}}
  return root;}
export {ramp};
