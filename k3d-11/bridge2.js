// мост: после игры. Игра сама ведёт заказы, поднос, монеты, день и терпение, дом только показывает гостя
{const K=window.K3,GID=['g_kidgirl','g_girl','g_milkmaid','g_postwoman'];
K.GID=GID;K.pend=null;K.tapped=false;K.n=0;K.gave=null;K.acts={busy:()=>[],come(){},served(){}};
GUESTS.forEach(g=>{if(!GID.includes(g.id))g.special=true;});varyaDue=()=>0;qGuestDue=()=>false;
const host=$('bubbleHost'),say=document.createElement('div');say.id='say3';$('stage').appendChild(say);say.appendChild(host);K.say=say;
// гость молчит, пока на него не нажали
const b0=bubble;bubble=function(t,b){if(t&&b&&b.length===1&&b[0][1]===takeOrder&&!K.tapped){K.pend=[t,b];b0('');return;}if(t)K.pend=null;b0(t,b);
  // крестик: убрать облачко, заказ при этом никуда не девается
  const e=host.firstChild;if(t&&b&&e){const x=document.createElement('button');x.className='x3';x.setAttribute('aria-label','Закрыть');x.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg>';x.onclick=K.shut;e.appendChild(x);}};
K.shut=()=>{if(!host.firstChild)return false;const o=order;if(o&&!waiting&&!o.gone&&!o.served){K.tapped=false;K.pend=null;}b0('');K.beep();return true;};
K.asking=()=>!!host.querySelector('.x3');
const ng=newGuest;newGuest=function(){const busy=K.acts.busy();if(atWork&&S.served<2||!K.acts.free()){nextIn=.4;return;}
  const off=GUESTS.filter(g=>busy.includes(g.id)&&!g.special);if(off.length>=GID.length){nextIn=1;return;}
  off.forEach(g=>g.special=true);K.tapped=false;K.pend=null;try{ng();}finally{off.forEach(g=>g.special=false);}
  if(!S.k3n&&order){order.type='juice';order.fruit='apple';order.items=[{type:'juice',fruit:'apple'}];order.piece=undefined;}S.k3n=(S.k3n||0)+1;K.acts.come(order,guest,false);};
const ga=giveAll;giveAll=function(p){K.acts.served(order,p.map(q=>K.look(q[0])));return ga.apply(this,arguments);};
const g0=go;go=function(w){g0(w);K.work=!!w;fit();K.onWork&&K.onWork(!!w);};
const mix=(a,b,k)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=h(a),y=h(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')};
// как блюдо из игры выглядит в доме
const GC={mandarin:'#FF9A2E',milk:'#FFF6EC',apple:'#EBD9A6',orange:'#F2A35A',banana:'#F3E3A0',strawberry:'#F4A3AE',cherry:'#9E2236'},LC={gold:'#f4b32e',red:'#dc2f35',orange:'#f58a22'};
K.look=g=>{if(g.box)return{m:'box'};if(g.jar)return{m:'jar',c:mix(FRUITS[g.fruit]?.color||'#e94b5b','#5a1a10',.22)};if(g.pie)return{m:'piew',c:FRUITS[g.fruit||g.jam]?.color};
  if(g.cocoa)return g.marsh?{m:'mugm',l:g.lvl||1}:{m:'mug',c:'#8a5836',l:g.lvl||1};
  if(g.tea)return g.gl?{m:'mug',c:'#a81c34',l:1,gl:1}:{m:'mug',c:g.sp>1.5?'#7d3312':'#b5651e',l:g.lvl||1};
  if(g.panet)return{m:(g.piece?'panh':'pan')+(g.top==='lemon'?'l':'')};if(g.snow)return{m:'snow',n:g.n||1};if(g.lolly)return{m:'lolly',c:LC[g.c]||LC.gold,n:g.n||1};
  if(g.ginger)return g.ap?{m:'bapple'}:{m:'gb'+({star:'star',snow:'snow',fir:'fir',man:'man'}[g.s]||'star'),f:g.f?1:0,d:g.d?1:0};
  if(g.donut)return{m:'ring',c:GC[g.glaze]||null};
  if(g.f&&FRUITS[g.f]){const j=g.j||0,w=g.w||0;return{m:'glass',c:mix(FRUITS[g.f].color,'#eaf6fb',w/(j+w||1)*.55),l:Math.min(1,j+w)};}return{m:'ring'};};
K.tray=()=>otray.map(K.look);
Object.defineProperties(K,{order:{get:()=>order},waiting:{get:()=>waiting},guest:{get:()=>guest},paused:{get:()=>paused||!$('receipt').hidden},served:{get:()=>S.served||0},tapN:{get:()=>S.k3tap||0},giveN:{get:()=>S.k3give||0}});
K.hold=()=>{if(order&&typeof order.pat==='number'){order.pre=order.preMax;order.pat=order.patMax;}};
K.longer=k=>{if(order&&order.patMax){order.patMax*=k;order.pat=order.patMax;order.preMax=order.pre=order.preMax*1.5;}};
window.K3S=()=>({x:offX,y:offY,k:scale});K.sfx=k=>sfx(k);K.save=()=>save();K.beep=()=>beep([600],.04,'triangle',.04);
K.canOpen=g=>isDay()&&pagesOpen(g).length>0;
// время дня для солнца: 0 восход, 1 закат, 1.2 вечер до нового дня
K.sunK=()=>{const p=S.day.phase;return p==='day'?Math.min(1,S.day.t/DAY_LEN):p==='closed'||S.day.n>1?1.2:0;};
let winK=-9;K.open=g=>{const o=pagesOpen(g);if(!isDay()||!o.length||atWork)return;if(K.shot&&Math.abs(K.sunK()-winK)>.06)try{winK=K.sunK();$('work').style.setProperty('--win','url('+K.shot()+')');}catch(e){}if(groupOf(tab)!==g){setStation(o.includes(lastPage[g])?lastPage[g]:o[0]);if(tab==='juice'){pantryCat='fruit';drawPantry();}}go(true);};
// нажатие на гостя: сначала он говорит заказ, потом берёт поднос или отвечает
K.tap=near=>{if(!guestWaits()||S.day.phase!=='day')return'';
  if(!waiting){if(!K.tapped){K.tapped=true;S.k3tap=(S.k3tap||0)+1;save();}const p=K.pend||[order.line||orderName(order),[['Хорошо',takeOrder],['Отменить заказ',kickAsk]]];K.pend=null;K.beep();bubble(p[0],p[1]);return'ask';}
  if(otray.length){if(!near)return'';const n=otray.length;giveTray();if(otray.length<n){S.k3give=(S.k3give||0)+1;save();}return'give';}
  guestMenu();return'menu';};
K.enter=v=>{K.inside=v;if(!K.on)return;};
// «Начать день»
const go3=$('go3');go3.addEventListener('click',()=>{if(S.day.phase!=='morning'||atWork)return;const n=S.day.n;$('openBtn').onclick();if(!$('newDay')){$('stage').insertAdjacentHTML('beforeend','<div id="newDay">День '+n+'</div>');setTimeout(()=>$('newDay')?.remove(),1700);}});
// поля по краям экрана, в единицах сцены игры. На кухне сцена стоит у нижнего края: ящики внизу, стена и окно выше
const bars=()=>{const s=$('stage').style,f=v=>Math.max(0,Math.ceil(v/scale)+1)+'px',low=Math.max(0,(fitH-768*scale))-offY;s.setProperty('--bx',f(offX));s.setProperty('--bt',offY>1?f(offY):'0px');s.setProperty('--bb',low>1?f(low):'0px');s.setProperty('--lift',Math.max(0,offY/scale-4)+'px');$('stage').classList.toggle('sides',offX>12);};
{const f0=fit;fit=function(){f0();if(atWork&&offY>0){offY=fitH-768*scale;$('stage').style.transform=`translate(${offX}px, ${offY}px) scale(${scale})`;}bars();};addEventListener('resize',()=>fit());fit();}
// сначала меню игры: аккаунт, продолжить, выйти. В дом пускает кнопка «Играть»
K.begin=()=>bootMenu();
K.setup=()=>{
  // перенесённый прогресс (код из «Теста» или аккаунт сайта): монеты, день, рецепты остаются как были
  if(!S.k3&&S.day.n>1&&S.tut!==0){S.k3=2;S.k3own=1;order=null;waiting=false;guestFree=true;saveWip();save();}
  if(!S.k3){const t0=toast;toast=()=>{};S.k3=1;S.tut=1;S.pname=S.pname||'Повар';S.feat.chal=S.feat.fest=false;
    try{admSet({t:3,s:1,coins:600,rep:60,day:1});}catch(e){console.warn(e);}
    S.own=['juice:apple','juice:orange','juice:banana','juice:strawberry','juice:cherry','spritzer:apple','spritzer:orange','spritzer:cherry','varenye:strawberry','varenye:cherry','pie:apple','pie:cherry'].filter(k=>REC_KEYS.includes(k));
    S.lessons=S.lessons||{};Object.keys(LESSONS).forEach(k=>S.lessons[k]=1);S.lessons.tray=S.lessons.box=S.lessons.over=1;
    STOCK_IDS.forEach(id=>{if(itemOpen(id)&&ITEMS[id].max)S.stock[id]=Math.max(S.stock[id]||0,Math.round(ITEMS[id].max*.8));});
    ACH.forEach(a=>{try{if(a.val()>=a.goal)S.ach[a.id]=true;}catch(e){}});S.day.n=1;S.day.phase='morning';S.day.t=0;S.day.offer=null;order=null;waiting=false;guestFree=true;save();saveWip();applyLocks();drawPantry();drawStock();drawDayBar();showCoins();toast=t0;$('toast')?.remove();}
  if(!(S.k3>=2)){const t0=toast;toast=()=>{};S.k3=2;      // зимние блюда, которые остаются после зимы
    REC_KEYS.forEach(k=>{if((/^(tea|cocoa|glint|panettone|snowball|lolly|ginger|bapple):/.test(k)||/^(juice|spritzer|varenye|pie):mandarin$/.test(k))&&!S.own.includes(k))S.own.push(k);});
    S.addon=Object.assign(S.addon||{},{lemon:true,honey:true,marsh:true});S.xm.own.sugarbowl=true;S.gb.v=2;for(const a of['star','snow','fir','man'])for(const b of['f','d'])S.gb.up[a+b]=1;
    Object.keys(ITEMS).forEach(id=>{const t=ITEMS[id];try{if(t.price>0&&t.max&&itemOpen(id)&&!(S.stock[id]>0))S.stock[id]=Math.max(1,Math.round(t.max*.8));}catch(e){}});
    ACH.forEach(a=>{try{if(a.val()>=a.goal)S.ach[a.id]=true;}catch(e){}});save();applyLocks();drawPantry();drawStock();if(typeof drawTea==='function')try{drawTea();}catch(e){}toast=t0;$('toast')?.remove();}
  if(!(S.k3>=3)){S.k3=3;S.hut.pl=Math.max(S.hut.pl||0,HUT_PL);S.hut.nl=Math.max(S.hut.nl||0,HUT_NL);S.hut.skip=true;S.hut.at=S.hut.at||Date.now();S.hut.comp=-1;S.hr.met=1;HR_K.forEach(k=>{if(!S.hr.put[k]){S.hr.put[k]=3;S.hr.own[k]=3;}});S.hr.done=1;save();}
  S.feat.chal=S.feat.fest=false;K.tapped=false;document.body.classList.add('k3go');
  // заказ с прошлого раза: гость заходит снова, заказ тот же
  if(order&&!order.chal&&!order.served&&guest)K.restore={o:order,g:guest};K.spot();};
{const g0=bootGo;let first=true;bootGo=function(){if(first){first=false;K.setup();}g0();};}
/* ---------- «Кафе» в телефоне: кафе у пруда или избушка. В 3D обычное кафе всегда у пруда ---------- */
K.spot=()=>{const p=hrOn()?'hut':'pond';document.body.classList.toggle('k3pond',p==='pond');if(K.place!==p){K.place=p;winK=-9;K.setPlace&&K.setPlace(p);}};
{const a0=applyCafe;applyCafe=function(){a0.apply(this,arguments);K.spot();};
 const h0=hrPhone;hrPhone=function(){const t=S.fame.t,p=PLACE_OF[t],n=FAME[t].place;PLACE_OF[t]=5;FAME[t].place='Кафе у пруда';try{h0.apply(this,arguments);}finally{PLACE_OF[t]=p;FAME[t].place=n;}};}
K.spot();
// карточки игры поверх дома: прячем кнопки ходьбы
setInterval(()=>{const on=!['shade','shop','receipt','boot','famePath','recBook','mayor','pack','carBook','exGift','pauseShade','admin','netAdm','hrRoom','passLast'].every(i=>{const e=$(i);return!e||e.hidden;});document.body.classList.toggle('k3ui',on);K.ui=on;const g=!(S.day.phase==='morning'&&!atWork&&!on&&K.on);if(go3.hidden!==g)go3.hidden=g;},150);
}
