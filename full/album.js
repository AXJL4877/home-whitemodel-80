const $=id=>document.getElementById(id);
const {names,views,photo}=guide;
const descriptions=['壁炉与长桌','椭圆地毯与休闲椅','望向餐厅','石英岩岛台','餐桌望向中厨','临窗床榻','弧形木格栅','开放挂衣区','梯下庭景','台盆与收纳','独立淋浴区','望向起居区','点选房间进入','全屋透视'];
const labels=['餐厅','客厅 Ⅰ','客厅 Ⅱ','中厨','餐厨','长辈房','玄关','鞋帽间','楼梯间','盥洗区','卫生间','过道','俯视','鸟瞰'];
const pins=[[0,10.98,5.65],[1,7,6.4],[3,11.03,1.95],[5,2.86,6.86],[6,2.22,3.26],[7,2.57,1.12],[8,7.14,1.82],[9,4.97,3.25],[10,4.88,1.1],[11,3,4.78]];
let comparing=false,i=0,room=0,mode='photo',prior='photo',modelLoad,renderNo=0;
const loadScript=src=>new Promise((ok,fail)=>{let s=document.createElement('script');s.onload=ok;s.onerror=fail;s.src=src;document.head.append(s)});
const pad=n=>('0'+n).slice(-2);
const hero=(n,kind)=>'images/'+(kind==='photo'&&photo.includes(n)?(innerWidth*devicePixelRatio<1450&&!comparing&&!document.fullscreenElement?'s':'p'):'v')+n+'.webp?v=plan3';
names.forEach((name,n)=>{
 const el=document.createElement('button');el.dataset.id=n;
 el.innerHTML='<img alt="" fetchpriority="low" draggable="false" src="images/t'+n+'.webp?v=plan3"><span>'+labels[n]+'</span>';
 el.onclick=()=>go(n,mode==='plan'?prior:mode);$('rail').append(el)
});
for(const [n,x,y] of pins){
 const el=document.createElement('button');el.className='pin';
 el.textContent=n===1?'客厅':names[n];
 el.style.left=(50+100*(x-6.95)/16.75)+'%';el.style.top=(50+160*(y-4.08)/16.75)+'%';
 el.onclick=()=>go(n,prior);$('pins').append(el)
}
function refresh(){
 if(mode!=='walk'||!window.tour)return;
 const {roof,furn,cut,baked}=tour.state();
 for(let key of ['roof','furn','cut']) $(key).classList.toggle('on',({roof,furn,cut})[key]);
 $('eyebrow').textContent='3D   /   '+(baked?'烘焙光照':'实时照明');
 $('subtitle').textContent=i>=12?'拖动旋转 · 滚轮缩放':matchMedia('(pointer:coarse)').matches?'滑动环视 · 点地面走过去':'点击画面锁定鼠标 · 按住 WASD 行走 · Esc 退出';
 $('aerial').textContent=i>=12?'进室内':'看全屋'
}
async function go(n,kind){
 const seq=++renderNo;
 if(mode==='walk'&&window.tour)tour.leave();
 if(mode!=='plan')prior=mode;
 if(n<12)room=n;
 if(kind==='plan'&&n<12)n=12;
 if(n>=12&&kind==='photo')kind='raw';
 if(kind!==mode)comparing=false;mode=kind;i=n;
 const walk=mode==='walk',plan=mode==='plan';
 const over=n>=12;
 if(walk||plan||over||!photo.includes(i))comparing=false;
 $('compare').hidden=walk||plan||over||!photo.includes(i);
 $('compare').setAttribute('aria-pressed',String(comparing));
 $('blend').hidden=!comparing;
 if(comparing)$('leftImage').src=hero(i,'raw');
 document.body.classList.toggle('over',over);document.body.dataset.mode=mode;
 document.body.dataset.index=i;document.body.dataset.ready='0';
 $('loading').hidden=true;$('pins').hidden=!(plan&&i===12);
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.mode===mode));
 const buttons=[...$('rail').children];
 buttons.forEach((el,j)=>{el.hidden=j>=12&&mode==='photo';el.classList.toggle('on',j===n)});
 buttons[i].scrollIntoView({block:'nearest',inline:'nearest'});
 $('title').textContent=labels[i];$('subtitle').textContent=descriptions[i];
 $('eyebrow').textContent=plan?'PLAN   /   80':pad(i+1)+'    /    '+pad(mode==='photo'?12:14)+'      ·      '+(mode==='photo'&&photo.includes(i)?'AI 摄影精修':'BLENDER 原始渲染');
 $('stick').hidden=!(walk&&!over&&matchMedia('(pointer:coarse)').matches);
 $('map').hidden=!(walk&&!over);
 $('switches').hidden=!walk;$('model').hidden=!walk;$('frame').hidden=walk;
 if(!walk){
    if(comparing)$('eyebrow').textContent=pad(i+1)+'   /   12　 ·　 拖动对照';
    const src=hero(i,comparing?'photo':mode);$('scene').src=src;$('scene').alt=names[i];
    $('back').style.backgroundImage='url("'+src+'")';
    try{await $('scene').decode()}catch{}
 }else{
    if(!modelLoad)$('back').style.backgroundImage='url("'+hero(n,'raw')+'")';
    $('loading').textContent='正在载入全屋模型…';$('loading').hidden=false;
    try{
       if(!modelLoad){
          const modelRequest=location.protocol!=='file:'&&typeof DecompressionStream==='function'?fetch('home-fast.gz?v=fast7').catch(()=>null):null;
          modelLoad=loadScript('tour.js?v=mat4').then(()=>window.createTour($('model'),loadScript,modelRequest))
       }
       window.tour=await modelLoad;
       if(seq!==renderNo)return;
       tour.set(i);refresh();
       await new Promise(requestAnimationFrame);
       if(seq!==renderNo)return;
       $('loading').hidden=true;
    }catch(e){console.error(e);modelLoad=null;$('loading').textContent='3D 加载失败，可切换至渲染图或使用本地启动器';return}
 }
 if(seq!==renderNo)return;
 document.body.dataset.ready='1';
 try{history.replaceState(null,'',location.pathname+location.search+'#'+encodeURIComponent(names[i])+'/'+mode)}catch{}
}
function hash(){
 let [k,t]=decodeURIComponent(location.hash.slice(1)).split('/');if(k==='厨房')k='中厨';if(k==='客餐厅')k='餐厨';
 const j=Math.max(0,names.indexOf(k));go(j,['raw','photo','walk','plan'].includes(t)?t:j>11?'plan':'photo')
}
window.addEventListener('hashchange',hash);
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
 comparing=false;let t=b.dataset.mode;
 go(t==='plan'?(i===12?13:12):mode==='plan'&&t==='walk'?i:i>=12?room:i,t)
});
$('compare').onclick=()=>{comparing=!comparing;go(i,mode)};
$('slide').oninput=e=>$('blend').style.setProperty('--split',e.target.value+'%');
function step(d){let total=mode==='photo'?12:14;go(mode==='plan'?(i===12?13:12):(i+d+total)%total,mode)}
$('next').onclick=()=>step(1);$('prev').onclick=()=>step(-1);
$('aerial').onclick=()=>go(i>=12?room:13,'walk');
for(let id of ['roof','furn','cut','reset'])$(id).onclick=()=>{if(window.tour){tour.toggle(id);refresh()}};
function clearUI(){let clear=document.body.classList.toggle('clear');$('restore').hidden=!clear;window.tour?.resize()}
$('clean').onclick=$('restore').onclick=clearUI;
$('scene').ondblclick=clearUI;$('model').ondblclick=()=>{if(i>=12)clearUI()};
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(clearUI);else clearUI()};
addEventListener('keydown',e=>{
 if(document.pointerLockElement||e.altKey||e.ctrlKey||e.metaKey||e.target===$('slide'))return;
 if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1);
 if(e.key.toLowerCase()==='h'||(e.key==='Escape'&&document.body.classList.contains('clear')))clearUI();
 if(e.key.toLowerCase()==='f')$('full').click()
});
let x0;$('scene').addEventListener('touchstart',e=>x0=e.touches.length===1?e.touches[0].clientX:null,{passive:true});
$('scene').addEventListener('touchend',e=>{if(x0!=null){const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>48)step(dx<0?1:-1);x0=null}},{passive:true});
// 漫游小地图：墙线取自 views.js，圆点是人，扇形是朝向
const map=$('map');
map.innerHTML='<svg viewBox="-.45 -.45 14.8 9.1"><path d="'+guide.walls.map(([a,b,c,d])=>'M'+a+' '+b+'L'+c+' '+d).join('')+'"/><g><path d="M0 0L-.95 -1.9A2.1 2.1 0 0 1 .95 -1.9Z"/><circle r=".3"/></g></svg>';
const me=map.querySelector('g');
map.onclick=e=>{
 const r=map.firstElementChild.getBoundingClientRect(),k=Math.min(r.width/14.8,r.height/9.1);
 window.tour?.jump((e.clientX-r.left-(r.width-14.8*k)/2)/k-.45,(e.clientY-r.top-(r.height-9.1*k)/2)/k-.45)
};
window.homeWhere=(x,z,yaw,n)=>{
 me.setAttribute('transform','translate('+x+' '+z+') rotate('+(-yaw*180/Math.PI)+')');
 if(mode!=='walk'||n===i||i>=12)return;
 i=room=n;document.body.dataset.index=n;$('title').textContent=labels[n];
 [...$('rail').children].forEach((el,j)=>{el.classList.toggle('on',j===n);
   if(j===n){const rail=$('rail');if(el.offsetLeft<rail.scrollLeft||el.offsetLeft+el.offsetWidth>rail.scrollLeft+rail.clientWidth)rail.scrollTo({left:el.offsetLeft-rail.clientWidth/2,behavior:'smooth'})}});
 try{history.replaceState(null,'',location.pathname+location.search+'#'+encodeURIComponent(names[n])+'/walk')}catch{}
};
{ // 触屏行走摇杆
 const pad=$('stick'),knob=pad.firstElementChild;let id=null;
 const put=(x,z)=>{knob.style.transform='translate('+x*34+'px,'+z*34+'px)';window.tour?.move(x,z)};
 const at=e=>{const r=pad.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/38,z=(e.clientY-r.top-r.height/2)/38;const n=Math.hypot(x,z);if(n>1){x/=n;z/=n}if(n<.14)x=z=0;put(x,z)};
 pad.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;pad.setPointerCapture(id);at(e)});
 pad.addEventListener('pointermove',e=>{if(e.pointerId===id)at(e)});
 for(const t of ['lostpointercapture','pointercancel'])pad.addEventListener(t,e=>{if(e.pointerId===id){id=null;put(0,0)}})
}
let screenTimer;
function reselectPhoto(){
 clearTimeout(screenTimer);
 screenTimer=setTimeout(()=>{
    if(mode!=='photo'||comparing)return;
    const src=hero(i,mode);
    if($('scene').getAttribute('src')!==src){
      $('scene').src=src;$('back').style.backgroundImage='url("'+src+'")'
    }
 },180)
}
addEventListener('resize',reselectPhoto);document.addEventListener('fullscreenchange',reselectPhoto);
const warm=()=>{
 if(modelLoad||location.protocol==='file:'||navigator.connection?.saveData||document.getElementById('pre3d'))return;
 const link=document.createElement('link');link.id='pre3d';link.rel='preload';link.as='script';link.href='tour.js?v=mat4';document.head.append(link)
};
const tourLink=document.querySelector('button[data-mode=walk]');
tourLink.addEventListener('pointerenter',warm);tourLink.addEventListener('focus',warm);
hash();
