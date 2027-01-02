// мост: после игры. Игра сама ведёт заказы, поднос, монеты, день и терпение, дом только показывает гостя
{const K=window.K3,GID=['g_kidgirl','g_girl','g_milkmaid','g_postwoman'];
K.GID=GID;K.n=0;
// гости, чьи модели догружаются следом: [кто в игре, модель, рост]
K.LATE=[['g_guy','guy',.85],['grandma','granny',.80],['g_boy','boy',.74],['g_librarian','librarian',.81],['g_painter','painter',.83],['g_tractor','tractor',.85],['g_teen','teen',.83],['g_forester','forester',.86],['g_doctor','doctor',.84],['g_beekeeper','beekeeper',.82]].filter(e=>GUESTS.some(g=>g.id===e[0]));
K.late=id=>{if(!GID.includes(id))GID.push(id);const g=GUESTS.find(x=>x.id===id);if(g)g.special=false;};const ALLID=[...GID,...K.LATE.map(e=>e[0])],KNOWN=id=>ALLID.includes(id);K.acts={busy:()=>[],come(){},served(){},free:()=>true};
GUESTS.forEach(g=>{if(!GID.includes(g.id))g.special=true;});varyaDue=()=>0;qGuestDue=()=>false;
const host=$('bubbleHost'),say=document.createElement('div');say.id='say3';$('stage').appendChild(say);say.appendChild(host);K.say=say;
/* ---------- несколько гостей сразу ----------
   Игра знает одного гостя: order, waiting, guest. Здесь таких наборов несколько, и в игре всегда стоит тот, с кем сейчас имеют дело.
   as(c, f) делает дело от имени гостя c: отложенные шаги игры (поблагодарил, ушёл) тоже выполнятся от его имени */
const GS=K.all=[],AW=$('guest').classList,MAXG=3;let cur=null,run=null,late=false,gapT=0;
const put=()=>{if(cur){cur.o=order;cur.w=waiting;cur.g=guest;cur.away=AW.contains('away');cur.free=guestFree;}},
 get=c=>{cur=c;if(c){order=c.o;waiting=c.w;guest=c.g;AW.toggle('away',c.away);guestFree=c.free;}else{order=null;waiting=false;AW.add('away');guestFree=true;}},
 live=c=>c&&c.o&&!c.o.served&&!c.o.gone,drop=c=>{const i=GS.indexOf(c);if(i>=0)GS.splice(i,1);};
const as=(c,f,bg)=>{const p=cur,r=run,l=late,st=window.setTimeout;if(p!==c){put();get(c);}run=c;late=!!bg;
  window.setTimeout=(h,t,...a)=>typeof h==='function'?st(()=>as(c,()=>h(...a),true),t):st(h,t);
  try{return f();}finally{window.setTimeout=st;run=r;late=l;put();if(c&&!c.o)drop(c);if(p!==c)get(p&&GS.includes(p)?p:null);else if(c&&!c.o)get(null);if(!cur&&!run)pick();}};
// кто сейчас главный: кому уже обещали, потом тот, кто ждёт у кассы
const pick=()=>{if(live(cur)&&(cur.w||!GS.some(c=>live(c)&&c.w)))return;put();const n=GS.find(c=>live(c)&&c.w)||GS.find(live)||cur&&GS.includes(cur)&&cur||GS[0]||null;if(n!==cur)turn(n);};
const turn=c=>{if(c===cur)return;put();get(c);ticket();if(atWork)try{drawBoxStack();drawGauge();}catch(e){}};
const of=o=>GS.find(c=>(c===cur?order:c.o)===o);
K.has=o=>!!of(o);K.took=o=>{const c=of(o);return!!c&&(c===cur?waiting:c.w);};
K.clear=()=>{put();GS.length=0;get(null);K.spo=null;b0('');saveWip();};
const wrap=n=>{const f=window[n];window[n]=function(...a){const c=cur;return c?as(c,()=>f.apply(this,a),late&&run===c):f.apply(this,a);};};
// гость молчит, пока на него не нажали. Облачко одно: чужое «спасибо» не перебивает разговор
K.spo=null;const b0=bubble;bubble=function(t,b){const c=cur,mine=!K.spo||c&&c.o===K.spo;
  if(t&&b&&b.length===1&&b[0][1]===takeOrder&&c&&!c.tap){c.pend=[t,b];if(mine)b0('');return;}
  if(!t){if(mine||!run){b0('');K.spo=null;}return;}
  if(late&&b&&b[0][1]===takeOrder&&waiting)return;
  if(late&&!mine&&host.querySelector('.actions'))return;
  if(c)c.pend=null;K.spo=c?c.o:null;b0(t,b&&b.map(q=>[q[0],()=>{if(c&&GS.includes(c)){turn(c);as(c,()=>q[1]());}else q[1]();}]));
  // крестик: убрать облачко, заказ при этом никуда не девается
  const e=host.firstChild;if(b&&e){const x=document.createElement('button');x.className='x3';x.setAttribute('aria-label','Закрыть');x.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg>';x.onclick=K.shut;e.appendChild(x);}};
K.shut=()=>{if(!host.firstChild)return false;const c=of(K.spo),o=K.spo;if(c&&o&&!K.took(o)&&!o.gone&&!o.served){c.tap=false;c.pend=null;}b0('');K.spo=null;K.beep();return true;};
K.asking=()=>!!host.querySelector('.x3');
for(const n of['giveTray','kickGuest','kickAsk','reAsk','guestLeaves','spiltLeave','refuse','takeOrder'])wrap(n);
// новый гость
const ng=newGuest,pic=$('guest').querySelector('img');pic.decode=()=>({then:f=>f()});
const room=()=>K.acts.free()&&!(atWork&&S.served<2)&&GID.some(i=>!K.acts.busy().includes(i));
newGuest=function(){if(!room()){nextIn=.4;return;}const busy=K.acts.busy(),off=GUESTS.filter(g=>busy.includes(g.id)&&!g.special),n=GS.filter(live).length;
  put();const c={o:null,w:false,g:guest,away:true,free:true,tap:false,pend:null};GS.push(c);off.forEach(g=>g.special=true);
  try{as(c,()=>{ng();if(!S.k3n&&order){order.type='juice';order.fruit='apple';order.items=[{type:'juice',fruit:'apple'}];order.piece=undefined;}S.k3n=(S.k3n||0)+1;
    // чем больше гостей уже ждёт, тем терпеливее новый
    if(n&&order&&order.patMax)K.longer(1+.55*n,order);K.acts.come(order,guest,false);});}finally{off.forEach(g=>g.special=false);}
  gapT=14+guestGap()*3;pick();saveWip();};
const ga=giveAll;giveAll=function(p){K.acts.served(order,p.map(q=>K.look(q[0])));return ga.apply(this,arguments);};
/* ---------- поднос: на нём могут стоять блюда для разных гостей ---------- */
// что на подносе подходит гостю
const match=(o,l)=>{const w=oItems(o).slice(),ok=[],no=[];for(const g of l){const i=w.findIndex(e=>!isWrongDish(g,e));if(i<0)no.push(g);else{w.splice(i,1);ok.push(g);}}return{ok,no,w};};
K.fits=o=>match(o,otray).ok.length>0;
const sn=serveNow;serveNow=function(it){if(!order||order.chal||order.tut)return sn(it);put();
  const need=c=>live(c)&&c.w&&match(c.o,otray).w.some(e=>!isWrongDish(it,e)||it.donut&&!it.box&&e.box);
  if(!need(cur)){const n=GS.find(need);if(n)turn(n);}
  const m=match(order,otray);if(!m.no.length||otray.length>=OT_MAX||!GS.some(c=>c!==cur&&live(c)&&c.w))return sn(it);
  otray=m.ok;try{return sn(it);}finally{otray=[...otray,...m.no];drawOtray();saveWip();}};
/* ---------- терпение остальных и приход следующих ---------- */
let t0=performance.now();setInterval(()=>{const now=performance.now(),dt=Math.min(.5,(now-t0)/1000);t0=now;put();
  for(const c of[...GS])if(!c.o||c.o.gone&&(c.gt=(c.gt||0)+.2)>6){drop(c);if(c===cur)get(null);}
  // игра сама закончила день или открыла новый
  if(GS.length&&!order&&!isDay())K.clear();
  pick();chips();
  if(!K.on||!isDay()||paused||document.hidden||!$('receipt').hidden||tutOn()||NY.hold()||(window.hrOpen&&hrOpen())||S.day.chal)return;
  for(const c of GS)if(live(c)&&typeof c.o.pat==='number'){if(K.acts.here(c.o))c.hp=null;else{if(c.hp==null)c.hp=c.o.pat;c.o.pat=c.hp;c.o.pre=c.o.preMax;}}
  for(const c of[...GS])if(c!==cur&&live(c))as(c,()=>{if(!guestWaits())return;if(!waiting){order.pre-=dt;if(order.pre<=0)guestLeaves();}else{order.pat-=dt;if(S.day.t>=DAY_LEN&&order.pat<-60)guestLeaves();}});
  // первые два гостя приходят по одному, дальше до трёх сразу
  const n=GS.filter(live).length;if(n&&n<MAXG&&S.served>=2&&S.day.t<DAY_LEN-20){gapT-=dt;if(gapT<=0)newGuest();}},200);
$('admEnd')?.addEventListener('click',()=>{if(S.day.t>=DAY_LEN-1)K.clear();});
// всё, что ждёт, сохраняется вместе с игрой
const sw=saveWip;saveWip=function(){put();S.k3all=GS.filter(live).map(c=>({o:c.o,w:!!c.w,g:c.g&&c.g.id,t:!!c.tap}));sw();};
K.again=()=>{const L=(S.k3all||[]).filter(e=>e.o&&!e.o.served&&!e.o.gone&&!e.o.chal&&KNOWN(e.g));if(order&&order.chal)return;
  if(!L.length&&order&&!order.served&&guest&&KNOWN(guest.id))L.push({o:order,w:waiting,g:guest.id,t:waiting});
  order=null;waiting=false;guestFree=true;AW.add('away');b0('');K.restore=[];
  for(const e of L.slice(0,4)){const g=GUESTS.find(x=>x.id===e.g),o=e.o;if(GS.some(c=>c.g===g))continue;if(typeof o.pat!=='number'){o.patMax=orderPat(o);o.pat=o.patMax;}if(typeof o.pre!=='number')o.preMax=o.pre=PRE_WAIT;
    GS.push({o,w:e.w,g,away:false,free:false,tap:e.w,pend:null});K.restore.push({o,g});}
  K.LATE.sort((a,b)=>GS.some(c=>c.g.id===b[0])-GS.some(c=>c.g.id===a[0]));gapT=20;pick();saveWip();};
/* ---------- кто ждёт: портреты рядом с песочными часами, когда гостей двое и больше ---------- */
const css=document.createElement('style');css.textContent=`#who3{position:absolute;z-index:9;right:226px;top:6px;margin-top:calc(-1*var(--lift));display:flex;gap:10px}
#who3[hidden]{display:none}#who3 button{position:relative;width:78px;height:78px;border-radius:50%;padding:0;border:4px solid #c9a884;background:#fff6e3;box-shadow:0 3px 0 rgba(90,51,38,.3)}
#who3 button::before{content:"";position:absolute;inset:-5px}#who3 button.on{border-color:#ef8f3c}
#who3 i{position:absolute;inset:0;border-radius:50%;background:no-repeat 50% 4%/112% auto}
#who3 img{position:absolute;right:-9px;bottom:-9px;width:36px;height:36px}
#who3 b{position:absolute;left:50%;bottom:-10px;translate:-50% 0;display:flex;gap:4px;background:#fff6e3;border:3px solid #9a6040;border-radius:20px;padding:5px 7px}#who3 b s{width:6px;height:6px;border-radius:50%;background:#9a6040}
body.k3.many #hglass .hmood{display:none}`;document.head.appendChild(css);
const who=document.createElement('div');who.id='who3';who.hidden=true;$('hud').appendChild(who);
// портреты сняты с самих 3D-гостей, все в одной полоске
const FACE=["g_kidgirl","g_girl","g_milkmaid","g_postwoman","g_guy","grandma","g_boy","g_librarian","g_painter","g_tractor","g_teen","g_forester","g_doctor","g_beekeeper"],FURL=document.currentScript.src.replace(/[^/]*$/,'faces.webp'),face=id=>`background:url(${FURL}) ${-70*Math.max(0,FACE.indexOf(id))}px 0/${70*FACE.length}px 70px`;let wsig='';
const chips=()=>{const on=S.day.phase==='day'&&document.body.classList.contains('k3go'),L=on?GS.filter(c=>live(c)&&K.acts.here(c.o)):[],many=L.length>1;who.hidden=!many;document.body.classList.toggle('many',many);if(!many){wsig='';return;}
  const md=c=>moodOf(c.w?Math.max(0,c.o.pat)/c.o.patMax:Math.max(0,c.o.pre)/c.o.preMax),sg=L.map(c=>c.g.id+c.w+md(c)+(c===cur)).join();if(sg===wsig)return;wsig=sg;who.innerHTML='';
  for(const c of L){const b=document.createElement('button');b.className=c===cur?'on':'';b.setAttribute('aria-label',c.g.name);b.innerHTML=`<i style="${face(c.g.id)}"></i>`+(c.w?`<img src="assets/mood${md(c)}.webp" alt="">`:'<b><s></s><s></s><s></s></b>');
    b.onclick=e=>{e.stopPropagation();if(!live(c))return;K.beep();if(!c.w){if(atWork)toast('Гость ещё не сказал заказ');return;}turn(c);wsig='';chips();toast(`${c.g.name}: ${orderName(c.o)}`);};who.appendChild(b);}};
const g0=go;go=function(w){if(w)pick();g0(w);K.work=!!w;fit();K.onWork&&K.onWork(!!w);};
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
K.hold=o=>{if(o&&typeof o.pat==='number'){o.pre=o.preMax;if(!K.took(o))o.pat=o.patMax;}};
K.longer=(k,o)=>{if(o&&o.patMax){o.patMax*=k;o.pat=o.patMax;o.preMax=o.pre=o.preMax*1.5;}};
window.K3S=()=>({x:offX,y:offY,k:scale});K.sfx=k=>sfx(k);K.save=()=>save();K.beep=()=>beep([600],.04,'triangle',.04);
K.canOpen=g=>isDay()&&pagesOpen(g).length>0;
// время дня для солнца: 0 восход, 1 закат, 1.2 вечер до нового дня
K.sunK=()=>{const p=S.day.phase;return p==='day'?Math.min(1,S.day.t/DAY_LEN):p==='closed'||S.day.n>1?1.2:0;};
let winK=-9;K.open=g=>{const o=pagesOpen(g);if(!isDay()||!o.length||atWork)return;if(K.shot&&Math.abs(K.sunK()-winK)>.06)try{winK=K.sunK();$('work').style.setProperty('--win','url('+K.shot()+')');}catch(e){}if(groupOf(tab)!==g){setStation(o.includes(lastPage[g])?lastPage[g]:o[0]);if(tab==='juice'){pantryCat='fruit';drawPantry();}}go(true);};
// нажатие на гостя: сначала он говорит заказ, потом берёт поднос или отвечает
K.tap=(near,o)=>{const c=of(o);if(!c||S.day.phase!=='day')return'';if(c!==cur){if(host.firstChild){b0('');K.spo=null;}turn(c);}if(!guestWaits())return'';
  return as(c,()=>{if(!waiting){if(!c.tap){c.tap=true;S.k3tap=(S.k3tap||0)+1;save();}const p=c.pend||[order.line||orderName(order),[['Хорошо',takeOrder],['Отменить заказ',kickAsk]]];c.pend=null;K.beep();bubble(p[0],p[1]);return'ask';}
    if(otray.length){if(!near)return'';
      // блюда других гостей остаются на подносе, этому отдаём только его
      const others=GS.filter(q=>q!==c&&live(q)&&q.w),m=match(order,otray),keep=m.no.filter(g=>others.some(q=>match(q.o,[g]).ok.length));
      if(keep.length&&keep.length===otray.length){bubble(order.line||orderName(order));setTimeout(()=>{if(K.spo===o)bubble('');},3500);return'menu';}
      const n=otray.length;otray=otray.filter(g=>!keep.includes(g));const k=otray.length;giveTray();const gave=otray.length<k;if(keep.length){otray=[...otray,...keep];drawOtray();saveWip();}
      if(gave){S.k3give=(S.k3give||0)+1;save();}return'give';}
    guestMenu();return'menu';});};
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
  if(!S.k3&&S.day.n>1&&S.tut!==0){S.k3=2;S.k3own=1;S.k3all=[];order=null;waiting=false;guestFree=true;saveWip();save();}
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
  S.feat.chal=S.feat.fest=false;document.body.classList.add('k3go');
  // заказ с прошлого раза: гость заходит снова, заказ тот же
  K.again();K.spot();};
{const g0=bootGo;let first=true;bootGo=function(){if(first){first=false;K.setup();}g0();};}
/* ---------- «Кафе» в телефоне: кафе у пруда или избушка. В 3D обычное кафе всегда у пруда ---------- */
K.spot=()=>{const p=hrOn()?'hut':'pond';document.body.classList.toggle('k3pond',p==='pond');if(K.place!==p){K.place=p;winK=-9;K.setPlace&&K.setPlace(p);}};
{const a0=applyCafe;applyCafe=function(){a0.apply(this,arguments);K.spot();};
 const h0=hrPhone;hrPhone=function(){const t=S.fame.t,p=PLACE_OF[t],n=FAME[t].place;PLACE_OF[t]=5;FAME[t].place='Кафе у пруда';try{h0.apply(this,arguments);}finally{PLACE_OF[t]=p;FAME[t].place=n;}};}
K.spot();
// карточки игры поверх дома: прячем кнопки ходьбы
setInterval(()=>{const on=!['shade','shop','receipt','boot','famePath','recBook','mayor','pack','carBook','exGift','pauseShade','admin','netAdm','hrRoom','passLast'].every(i=>{const e=$(i);return!e||e.hidden;});document.body.classList.toggle('k3ui',on);K.ui=on;const g=!(S.day.phase==='morning'&&!atWork&&!on&&K.on);if(go3.hidden!==g)go3.hidden=g;},150);
}
