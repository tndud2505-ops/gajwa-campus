const body=document.body;
const places=[
 ['gate','정문 광장',[279.7,197.377],[300,187]],
 ['library','중앙도서관',[65.222,124.313],[46.058,121.311]],
 ['museum','박물관 앞',[263.5916,-96.5532],[264.554,-102.037]],
 ['arts','예술관 앞',[201.85,-155],[203.96,-169.844]],
 ['nammyung','남명학관 앞',[66.071,-249.774],[62.172,-244.973]],
 ['field','대운동장 방향',[196.798,201.251],[198.137,208.839]],
 ['sports','스포츠콤플렉스 앞',[585,-109],[594.875,-101.088]],
 ['south','남문 쪽',[14.268,489.357],[29.500,509.180]]
];
const hud=document.createElement('section');hud.id='prologue-toolbar';hud.setAttribute('aria-label','촬영 도구');
hud.innerHTML='<div id="prologue-row"><button type="button" id="prologue-places" title="장소 목록 열기 · H: UI 숨기기" aria-expanded="false" aria-controls="prologue-locations" disabled>장소 이동 <span aria-hidden="true">▾</span></button><button type="button" id="prologue-mode" title="누르거나 V: 보행/자유 전환 · 자유 시점에서 Z: 하강 / Shift+Z: 상승" disabled>자유 시점</button></div><div id="prologue-locations" hidden aria-label="이동할 장소"></div><span id="prologue-status" class="prologue-a11y" aria-live="polite"></span>';
body.append(hud);
const dotSpeedControl=document.createElement('select');
dotSpeedControl.id='prologue-speed';
dotSpeedControl.setAttribute('aria-label','보행 속도');
dotSpeedControl.title='보행 속도 · 1배(기본)~10배(빠른 탐색)';
dotSpeedControl.style.cssText='box-sizing:border-box;min-height:36px;padding:4px 7px;max-width:108px;background:#13272f;color:#fff;border:1px solid #516975;border-radius:8px;font:13px system-ui,sans-serif;';
for(let n=1;n<=10;n++){
 const o=document.createElement('option');
 o.value=String(n);o.textContent=n+'× 속도';dotSpeedControl.append(o);
}
let dotSpeedValue=1;
dotSpeedControl.value='1';dotSpeedControl.disabled=true;
window.__dotCampusSpeed=()=>dotSpeedValue;
hud.querySelector('#prologue-row').append(dotSpeedControl);
dotSpeedControl.addEventListener('change',()=>{
 dotSpeedValue=(value => Number.isInteger(value) && value>=1 && value<=10 ? value : 1)(Number(dotSpeedControl.value));
 dotSpeedControl.value=String(dotSpeedValue);
 say('보행 속도 '+dotSpeedValue+'배');canvasFocus();
});

const $=id=>document.getElementById('prologue-'+id), canvasFocus=()=>canvas?.focus({preventScroll:true});
let ready=false,last=null,canvas=null,record=false,open=false;
const isReady=()=>ready&&window.reviewState?.ready&&!window.reviewState?.error&&!document.hidden;
const isWalking=()=>window.reviewState?.view==='walk';
const say=t=>{$('status').textContent=t;};
const canonNav=()=>typeof window.audit1115==='function'?window.audit1115().current:null;
const margin=[[0,0],[.72,0],[-.72,0],[0,.72],[0,-.72],[.51,.51],[-.51,.51],[.51,-.51],[-.51,-.51]];
function candidate(nav,p){return margin.every(([dx,dz])=>!nav.blocked(p[0]+dx,p[1]+dz)&&Number.isFinite(nav.height(p[0]+dx,p[1]+dz)));}
function resolve(nav,p){
 for(const r of [0,1.5,3,4.5,6])for(let i=0;i<(r?16:1);i++){
  const a=i*Math.PI/8,q=[p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r];if(candidate(nav,q))return {point:q,offset:r};
 }
 return null;
}
function button(label,id){const b=document.createElement('button');b.type='button';b.dataset.place=id;b.textContent=label;b.disabled=true;$('locations').appendChild(b);return b;}
places.push(
  ["route-main", "정문 안쪽 → 민주광장", [447.847, 194.219], [320.335, 171.459]],
  ["route-north", "북문 안쪽 → 기록관", [474.078, -201.817], [464.348, -185.319]],
  ["route-south", "남문 안쪽 → 도서관", [19.628, 496.373], [-14.661, 451.707]],
  ["route-verge", "기록관 옆 숲길", [262.092, -176.76], [217.339, -146.542]],
  ["route-west", "공학2호관 서편 주차로", [-542.563, -138.217], [-547.594, -110.115]]
 );
const portals=places.map(([id,label,point,look],i)=>({id,label,point,look,b:button(i<8?(i+1)+' · '+label:label,id)}));
const aerial=button('공중 전경','wide');
const modeButton=()=>{dotSpeedControl.disabled=!isReady()||!isWalking();const w=isWalking();body.classList.toggle('campus-walking',w);const mode=w?(follow?'third':'first'):'free',$mode=$('mode');
 const label=mode==='first'?'1인칭':mode==='third'?'3인칭':'자유 시점';
 const next=mode==='first'?'3인칭':mode==='third'?'자유 시점':'1인칭';
 $mode.textContent=label;$mode.dataset.mode=w?'walk':'free';$mode.dataset.camera=mode;
 $mode.title='현재 '+label+' · 클릭하면 '+next+' · C: 1/3인칭, V: 보행/자유';
 $mode.setAttribute('aria-label','현재 시점: '+label+'. 클릭하면 '+next+'으로 전환');};
function showPlaces(v){open=v;if(v&&typeof refreshCharacterMenu==='function')refreshCharacterMenu();$('locations').hidden=!v;$('places').setAttribute('aria-expanded',String(v));}
function placeHere(q,nav,style){
 const p=q.safe?.point;if(!p||!candidate(nav,p))return null;
 const [x,z]=p,y=nav.height(x,z)+1.7;
 if(!Number.isFinite(y))return null;
 const ret=window.viewBorder811([x,y,z],[q.look[0],y,q.look[1]],style);
 if(!ret||Boolean(ret.walking)!==style)return null;
 return {id:q.id,xz:p.slice(),walk:style};
}
let serial=0,filmFlight=null,filmPrevious=null,safePlace=null;
const heldShift=new Set();
window.prologueRunHeld=()=>ready&&isWalking()&&!filmFlight&&heldShift.size>0&&!document.hidden;
function screenDir(fx,fz){
 const n=Math.hypot(fx,fz);return n>.001?[fx/n,fz/n]:[0,-1];
}
function deriveFrom(q){
 if(!q?.safe)return null;
 const xz=q.safe.point,look=q.look;
 return {xz:xz.slice(),d:screenDir(look[0]-xz[0],look[1]-xz[1]),id:q.id};
}
function standingFrom(nav){
 const st=window.inspectReview?.(), p=st?.camera, k=st?.target;
 if(isWalking()&&p&&k&&Number.isFinite(nav.height(p[0],p[2]))&&candidate(nav,[p[0],p[2]])){
   return {xz:[p[0],p[2]],d:screenDir(k[0]-p[0],k[2]-p[2]),id:'walk-pose'};
 }
 return deriveFrom(safePlace)||deriveFrom(portals[0]);
}
function stopFlight(){
 const f=filmFlight;if(!f)return false;
 filmFlight=null;f.abort?.();heldShift.clear();window.prologueFilmFrame(null);window.prologueFilmStopMotion();return true;
}
const ms=n=>new Promise(r=>setTimeout(r,n));
async function transitionPhase(f,phase,where,duration){
 if(filmFlight!==f||document.hidden)return false;
 let t=0,seen=0,last=performance.now(),distinct=0;
 const expiry=last+9000;
 f.phase=phase;
 const alive=await new Promise(resolve=>{
   f.abort=()=>resolve(false);
   const expose=()=>window.prologueFilmFrame({...where,id:f.serial,phase,t});
   const draw=now=>{
     if(filmFlight!==f||document.hidden||window.reviewState?.error||now>expiry){
       if(now>expiry)f.error='Preview renderer did not complete '+phase;
       f.abort=null;return resolve(false);
     }
     const visual=window.prologueAvatarRenderStatus?.();
     const st=visual?.stats;
     // Keep intermediate steps even on slow machines or the first GPU shader upload.
     if(st?.id===f.serial&&st.phase===phase&&st.count>seen&&Math.abs(visual.t-t)<.00001){
       seen=st.count;distinct++;
       if(t===1){f.abort=null;return resolve(true);}
       t=Math.min(1,t+Math.max(.045,Math.min(.18,(now-last)/duration)));
       last=now;expose();
     }
     requestAnimationFrame(draw);
   };
   expose();requestAnimationFrame(draw);
 });
 if(!alive||filmFlight!==f)return false;
 await ms(85);
 if(filmFlight!==f)return false;
 const v=window.prologueAvatarRenderStatus?.();
 f.phases[phase]=v?.phase===phase?{...v.stats,distinct,shotFallback:v.shotFallback,fxVisible:v.fxVisible,avatarScale:v.avatarScale}:null;
 return true;
}
async function jump(q){
 if(!isReady()||!selected||chooseSheet.open||filmFlight)return;
 const nav=canonNav(),start=standingFrom(nav),end=deriveFrom(q),before=isWalking();
 if(!start||!end||!candidate(nav,q.safe.point)){say('현재 위치 또는 도착 지점의 모델 지면을 확인할 수 없습니다.');return;}
 resetEmote();showPlaces(false);canvasFocus();clearLook();heldShift.clear();window.prologueFilmStopMotion();
 const f={serial:++serial,to:q.id,from:start.id,before,phases:{},done:false};
 filmFlight=f;
 try{
   if(!await transitionPhase(f,'depart',start,740))return;
   if(filmFlight!==f)return;
   const ret=placeHere(q,nav,before);
   if(!ret){say('도착 지점이 막혔습니다. 원래 시점으로 돌아갑니다.');return;}
   last=ret;safePlace=q;
   if(!await transitionPhase(f,'arrive',end,820))return;
   f.done=true;say(q.label+' 순간이동 완료');
 }catch(e){f.error=String(e);say('순간이동 동작을 완료하지 못했습니다.');}
 finally{
   if(filmFlight===f){filmPrevious={...f};stopFlight();modeButton();canvasFocus();}
 }
}
portals.forEach(q=>q.b.onclick=()=>jump(q));
function wide(){
 if(!isReady()||filmFlight)return;
 resetEmote();
 showPlaces(false);window.viewBorder811([233,92,248],[67,-10,110],false);last={id:'wide'};say('공중 전경');modeButton();canvasFocus();
}
aerial.onclick=wide;
function toggleMode(){
 if(!isReady()||filmFlight)return;
 resetEmote();
 showPlaces(false);const desired=!isWalking();
 document.getElementById(desired?'walk-here':'free-view').click();
 const actual=isWalking();
 say(desired&&!actual?'현재 지점은 보행할 수 없습니다. 장소 이동으로 지상 지점을 선택하세요.':(actual?'보행 시점':'자유 시점'));
 modeButton();canvasFocus();
}
$('mode').onclick=()=>{
  if(isWalking()&&!follow)return toggleFollow();
  const returning=!isWalking();
  toggleMode();
  if(returning&&!isWalking()&&isReady()&&!filmFlight&&!chooseSheet.open&&!record){
   const q=safePlace||portals.find(p=>p.id==='route-main'&&p.safe)||portals[0],nav=canonNav();
   const ret=nav&&placeHere(q,nav,true);
   if(ret){last=ret;safePlace=q;if(follow)toggleFollow();else modeButton();say(q.label+'에서 1인칭 보행을 시작합니다.');return;}
  }
  if(returning&&isWalking()&&follow)toggleFollow();
 };
$('places').onclick=()=>showPlaces(!open);
document.addEventListener('pointerdown',e=>{if(open&&!hud.contains(e.target))showPlaces(false);},true);
function film(){resetEmote();record=!record;showPlaces(false);body.classList.toggle('prologue-recording',record);say(record?'UI 숨김':'촬영 UI 복구');canvasFocus();}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch(_){say('브라우저 F11로 전체 화면을 열 수 있습니다.');}canvasFocus();}
const lookKeys={KeyI:[0,.065],KeyK:[0,-.065],KeyJ:[-.065,0],KeyL:[.065,0]};
window.addEventListener('keydown',e=>{
 if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.target?.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName))return;
 const k=e.code;
 if(k==='Escape'){if(record)film();else if(open){showPlaces(false);$('places').focus();}return;}
 if(k==='KeyH'&&!e.repeat){e.preventDefault();film();return;}
 if(k==='KeyV'&&!e.repeat){e.preventDefault();toggleMode();return;}
 if(k==='KeyF'&&!e.repeat){e.preventDefault();fullscreen();return;}
 if(lookKeys[k]&&isReady()){e.preventDefault();window.prologueAim(...lookKeys[k]);}
});
let pointer=null, frame=0,dx=0,dy=0,swallowClick=false;
function clearLook(){
 const held=pointer;pointer=null;dx=dy=0;swallowClick=false;
 if(frame){cancelAnimationFrame(frame);frame=0;}
 if(held&&canvas?.hasPointerCapture(held.id))canvas.releasePointerCapture(held.id);
}
window.addEventListener('blur',clearLook);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearLook();});
function bindLook(c){
 c.addEventListener('pointerdown',e=>{
  if(filmFlight||!isReady()||!isWalking()||e.button!==0||pointer)return;
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY};swallowClick=false;
  c.setPointerCapture(e.pointerId);canvasFocus();e.preventDefault();e.stopImmediatePropagation();
 },true);
 c.addEventListener('pointermove',e=>{
  if(pointer?.id!==e.pointerId)return;
  const x=e.clientX-pointer.x,y=e.clientY-pointer.y;pointer.x=e.clientX;pointer.y=e.clientY;
  if(Math.abs(x)+Math.abs(y)>1)swallowClick=true;
  dx+=x;dy+=y;
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(isReady()&&isWalking())window.prologueAim(dx*.004,-dy*.004);dx=dy=0;});
  e.stopImmediatePropagation();
 },true);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(type,e=>{if(pointer?.id===e.pointerId)pointer=null;},true);
 c.addEventListener('click',e=>{if(swallowClick){swallowClick=false;e.stopImmediatePropagation();}},true);
}
const characters={
 jinu:{name:'지누',preview:'메인캐릭터',image:'./reference/jinu.png',css:'blue'},
 'yellow-sub':{name:'누누',preview:'서브캐릭터',image:'./reference/nunu.png',css:'yellow'}
};
const choiceKey='gajwa-prologue-character-1269-v5-lite';
const zones={
 gate:{glyph:'👋',label:'인사',radius:15}, library:{glyph:'🙂',label:'미소',radius:15},
 museum:{glyph:'😯',label:'감탄',radius:15}, arts:{glyph:'👏',label:'박수',radius:15},
 nammyung:{glyph:'🙂',label:'미소',radius:15}, field:{glyph:'🙌',label:'응원',radius:15},
 sports:{glyph:'🙌',label:'응원',radius:15}, south:{glyph:'👋',label:'인사',radius:15}
};
const chooseSheet=document.createElement('dialog');
chooseSheet.id='character-picker';chooseSheet.setAttribute('aria-labelledby','character-title');
chooseSheet.innerHTML='<div class="character-topline">가좌 캠퍼스 · 허가 전 내부 검토</div><h1 id="character-title">함께 걸을 캐릭터</h1><p class="character-description">메인 지누와 서브 누누 중 하나를 골라요.</p><div id="character-options"></div><p class="character-note">선택 화면의 이미지는 학교 참고 자료예요. 보행에는 별도로 만든 비공식 3D 모델을 사용해요. 학교 허가 전에는 외부에 배포하지 마세요.</p><button id="character-cancel" type="button" hidden>되돌아가기</button>';
body.append(chooseSheet);
const emote=document.createElement('div');emote.id='character-emote';emote.hidden=true;
emote.setAttribute('role','status');body.append(emote);
let selected=null,follow=true,emoteEvent=null,emoteTimer=0,canGesture=false;
function readChoice(){
 try{const k=localStorage.getItem(choiceKey);return Object.hasOwn(characters,k)?k:null;}catch(_){return null;}
}
function publishAvatar(){if(typeof window.prologueAvatarSet==='function')window.prologueAvatarSet(selected,follow);}
function resetEmote(clear=true){
 window.dotAvatarGestureStop?.();clearTimeout(emoteTimer);emoteTimer=0;emote.hidden=true;emote.replaceChildren();
 if(clear)emoteEvent=null;
}
function dotSafeStart(){
 if(last?.id!=='wide')return false;
 const q=portals.find(p=>p.id==='route-main'&&p.safe)||portals[0],nav=canonNav();
 if(!nav)return false;
 const ret=placeHere(q,nav,true);
 if(!ret)return false;
 last=ret;safePlace=q;modeButton();canvasFocus();return true;
}
function confirmChoice(k){
 if(!Object.hasOwn(characters,k))return;
 selected=k;try{localStorage.setItem(choiceKey,k);}catch(_){}
 resetEmote();publishAvatar();chooseSheet.close();dotSafeStart();refreshCharacterMenu();canvasFocus();
 say(characters[k].name+' 선택. 장소 메뉴 또는 C로 3인칭 보행, G로 구역 감정표현.');
}
function selectSheet(){
 showPlaces(false);resetEmote();
 chooseSheet.querySelector('#character-cancel').hidden=!selected;
 if(!chooseSheet.open)chooseSheet.showModal();
}
chooseSheet.addEventListener('cancel',e=>{
 if(!selected){e.preventDefault();return;}setTimeout(canvasFocus,0);
});
chooseSheet.querySelector('#character-cancel').onclick=()=>{chooseSheet.close();canvasFocus();};
for(const [id,x] of Object.entries(characters)){
 const b=document.createElement('button');b.type='button';b.dataset.character=id;b.className='character-card '+x.css;
 b.innerHTML='<span class="official-art-thumb" aria-hidden="true"><img src="'+x.image+'" alt=""></span><strong>'+x.name+'</strong><small>'+x.preview+'</small>';
 b.addEventListener('click',()=>confirmChoice(id));chooseSheet.querySelector('#character-options').append(b);
}
const menu=document.createElement('div');menu.className='character-menu';
menu.innerHTML='<h2>캐릭터</h2><button type="button" id="character-change">다시 선택</button><button type="button" id="character-follow" aria-pressed="false">3인칭 보행 <kbd>C</kbd></button><button type="button" id="character-gesture" disabled>구역 감정표현 <kbd>G</kbd></button><p id="character-zone"></p><button type="button" id="character-quality" aria-pressed="true">가벼운 화질 <kbd>P</kbd></button>';
$('locations').append(menu);
 const keyGuide=document.createElement('details');keyGuide.id='gajwa-key-guide';
 keyGuide.style.cssText='grid-column:1/-1;padding:6px;color:inherit;font:13px/1.5 system-ui;';
 keyGuide.innerHTML='<summary>조작법</summary><p>W A S D 이동 · 마우스 드래그로 둘러보기 · Space 점프<br>C 1/3인칭 · V 보행/자유 · H UI 숨기기<br>가까운 친구에게 E로 인사</p>';
 $('locations').append(keyGuide);
const csel=id=>menu.querySelector('#character-'+id);
function activeZone(){
 if(filmFlight||!isReady()||!isWalking()||!selected||chooseSheet.open||typeof window.inspectReview!=='function')return null;
 const c=window.inspectReview()?.camera;
 if(!Array.isArray(c)||!Number.isFinite(c[0])||!Number.isFinite(c[2]))return null;
 return portals.flatMap(p=>{
   if(!p.safe)return [];
   const z=zones[p.id],d=Math.hypot(c[0]-p.safe.point[0],c[2]-p.safe.point[1]);
   return z && d<=z.radius?[{...z,id:p.id,place:p.label,d}]:[];
 }).sort((a,b)=>a.d-b.d)[0]||null;
}
function flipQuality(){
 if(!isReady()||chooseSheet.open||filmFlight)return;
 const v=window.prologueQualityStatus?.().mode==='lite'?'standard':'lite';
 if(!window.prologueSetQuality?.(v))return;
 refreshCharacterMenu();say(v==='lite'?'가벼운 화질':'기존 화질');showPlaces(false);canvasFocus();
}
function refreshCharacterMenu(){
 const lite=window.prologueQualityStatus?.().mode!=='standard';
 csel('quality').setAttribute('aria-pressed',String(lite));
 csel('quality').firstChild.textContent=lite?'가벼운 화질 ':'기존 화질 ';

 const z=activeZone();
 canGesture=!!z;
 csel('gesture').disabled=!z;
 csel('zone').textContent=z?z.place+' · '+z.label:'보행으로 구역에 들어가면 감정표현을 할 수 있어요.';
 csel('change').textContent=selected?'캐릭터 변경 · '+characters[selected].name:'캐릭터 선택';
 csel('follow').setAttribute('aria-pressed',String(follow));
}
function toggleFollow(){
 if(filmFlight||!isReady()||!selected||chooseSheet.open)return;
 if(!isWalking()){
   say('먼저 지상 장소를 고르고 보행 시점으로 바꿔 주세요.');
   return;
 }
 follow=!follow;publishAvatar();refreshCharacterMenu();modeButton();
 say(follow?'3인칭 보행 켜짐':'1인칭 보행으로 복귀');showPlaces(false);canvasFocus();
}
function triggerEmote(){
 const z=activeZone();
 if(!z){resetEmote();say('보행 중 지정 구역에서만 감정표현을 할 수 있어요.');refreshCharacterMenu();return false;}
 resetEmote();showPlaces(false);canvasFocus();
 const icon=document.createElement('span');icon.setAttribute('aria-hidden','true');icon.textContent=z.glyph;
 const title=document.createElement('strong');title.textContent=z.label;
 const caption=document.createElement('small');caption.textContent=z.place+' · '+characters[selected].name;
 emote.append(icon,title,caption);emote.hidden=false;
 emoteEvent={zone:z.id,label:z.label,character:selected};
 window.dotAvatarGesture?.(z.id);emoteTimer=setTimeout(()=>resetEmote(false),1500);say(z.place+'에서 '+z.label);return true;
}
csel('change').onclick=selectSheet;
csel('follow').onclick=toggleFollow;
csel('gesture').onclick=triggerEmote;
csel('quality').onclick=flipQuality;
window.addEventListener('keydown',e=>{
 if(filmFlight){
   if(e.code==='Escape'){stopFlight();e.stopImmediatePropagation();e.preventDefault();return;}
   if(e.code==='KeyH'||e.code==='KeyF')return;
   e.stopImmediatePropagation();e.preventDefault();return;
 }
 if(chooseSheet.open){
   if(['Escape','Tab','Enter','Space'].includes(e.code))return;
   e.stopImmediatePropagation();e.preventDefault();return;
 }
 if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.target?.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName)||e.repeat)return;
 if((e.code==='ShiftLeft'||e.code==='ShiftRight')&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
   if(isReady()&&isWalking())heldShift.add(e.code);return;
 }
 const num=/^(?:Digit|Numpad)([1-8])$/.exec(e.code);
 if(num&&isReady()&&selected){e.preventDefault();void jump(portals[Number(num[1])-1]);return;}
 if(e.code==='KeyP'){e.preventDefault();flipQuality();return;}
 if(e.code==='KeyC'){e.preventDefault();toggleFollow();}
 if(e.code==='KeyG'){e.preventDefault();triggerEmote();}
},true);
window.addEventListener('keyup',e=>heldShift.delete(e.code),true);
window.addEventListener('blur',()=>{heldShift.clear();stopFlight();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopFlight();heldShift.clear();}});
document.addEventListener('focusin',e=>{if(e.target!==canvas)heldShift.clear();});
window.addEventListener('pointerdown',e=>{if(filmFlight&&e.target===canvas){e.preventDefault();e.stopImmediatePropagation();}},true);
window.addEventListener('wheel',e=>{if(filmFlight&&e.target===canvas){e.preventDefault();e.stopImmediatePropagation();}},{capture:true,passive:false});
window.prologueTeleportStatus=()=>({busy:!!filmFlight,phase:filmFlight?.phase??null,from:filmFlight?.from??null,to:filmFlight?.to??null,last:filmPrevious,runner:window.prologueRunHeld(),render:window.prologueAvatarRenderStatus?.()});
let lifecycle=null;
function characterBoot(){
 selected=readChoice()||"jinu";publishAvatar();dotSafeStart();refreshCharacterMenu();
 document.getElementById('campus-loading').hidden=true;
 lifecycle=setInterval(()=>{
   if(!emote.hidden&&(!isWalking()||activeZone()?.id!==emoteEvent?.zone))resetEmote();
   if(open)refreshCharacterMenu();
 },165);
}
window.prologueCharacterStatus=()=>({selected,follow,picker:chooseSheet.open,render:window.prologueAvatarRenderStatus?.(),zone:activeZone(),toast:emote.hidden?null:emoteEvent,canGesture});

function boot(){
 if(window.reviewState?.error){document.getElementById('campus-loading').dataset.phase='error';
 document.getElementById('campus-loading').textContent='3D 모델을 불러오지 못했습니다. 실행 창을 열어 둔 채 새로고침해 주세요.';$('places').textContent='모델 로딩 실패';say('창을 닫고 다시 시작하세요.');return;}
 const load=document.getElementById('campus-loading');
 if(window.reviewState?.ready&&load&&!load.hidden&&load.dataset.phase!=='controls'){
  load.dataset.phase='controls';
  load.textContent='캠퍼스를 열었습니다. 시작 위치와 조작을 준비하는 중입니다.';
 }
 if(!window.reviewState?.ready||typeof window.prologueAim!=='function'||!canonNav())return setTimeout(boot,120);
 canvas=document.querySelector('canvas');if(!canvas)return setTimeout(boot,120);canvas.tabIndex=0;bindLook(canvas);
 const nav=canonNav();
 for(const p of portals){p.safe=resolve(nav,p.point);p.b.disabled=!p.safe;if(!p.safe)p.b.title='인근 모델 외부 보행 시작점 확인 실패';}
 ready=true;$('places').disabled=$('mode').disabled=aerial.disabled=false;wide();characterBoot();
}
window.prologueStatus=()=>({ready,record,open,walking:isWalking(),last,places:portals.map(z=>({id:z.id,point:z.safe?.point,offset:z.safe?.offset,enabled:!z.b.disabled}))});
boot();
