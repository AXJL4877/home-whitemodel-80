const $=id=>document.getElementById(id);
const {names,views,photo}=guide;
const descriptions=['壁炉与长桌','沙发围合区','望向餐厅','石英岩岛台','餐桌望向中厨','临窗床榻','弧形木格栅','开放挂衣区','梯下庭景','台盆与收纳','独立淋浴区','望向起居区','点选房间进入','全屋轴测'];
const labels=['餐厅','客厅 Ⅰ','客厅 Ⅱ','中厨','餐厨','长辈房','玄关','鞋帽间','楼梯间','盥洗区','卫生间','过道','俯视','鸟瞰'];
const pins=[[0,10.98,5.65],[1,7,6.4],[3,11.03,1.95],[5,2.86,6.86],[6,2.22,3.26],[7,2.57,1.12],[8,7.14,1.82],[9,4.97,3.25],[10,4.88,1.1],[11,3,4.78]];
let comparing=false,i=0,room=0,mode='photo',prior='photo',modelLoad,renderNo=0;
const loadScript=src=>new Promise((ok,fail)=>{let s=document.createElement('script');s.onload=ok;s.onerror=fail;s.src=src;document.head.append(s)});
const pad=n=>('0'+n).slice(-2);
const hero=(n,kind)=>'images/'+(kind==='photo'&&photo.includes(n)?'p':'v')+n+'.webp';
names.forEach((name,n)=>{
 const el=document.createElement('button');el.dataset.id=n;
 el.innerHTML='<img alt="" draggable="false" src="images/t'+n+'.webp"><span>'+labels[n]+'</span>';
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
 $('subtitle').textContent=i>=12?'拖动旋转 · 滚轮缩放':'拖动环视 · WASD 移动';
 $('aerial').textContent=i>=12?'进室内':'看全屋'
}
async function go(n,kind){
 const seq=++renderNo;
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
 $('switches').hidden=!walk;$('model').hidden=!walk;$('frame').hidden=walk;
 if(!walk){
    if(comparing)$('eyebrow').textContent=pad(i+1)+'   /   12　 ·　 拖动对照';
    const src=hero(i,comparing?'photo':mode);$('scene').src=src;$('scene').alt=names[i];
    $('back').style.backgroundImage='url("'+src+'")';
    try{await $('scene').decode()}catch{}
 }else{
    $('loading').textContent='正在载入全屋模型…';$('loading').hidden=false;
    try{
       modelLoad??=loadScript('tour.js').then(()=>window.createTour($('model'),loadScript));
       window.tour=await modelLoad;
       if(seq!==renderNo)return;
       tour.set(i);refresh();$('loading').hidden=true;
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
function clearUI(){let clear=document.body.classList.toggle('clear');$('restore').hidden=!clear}
$('clean').onclick=$('restore').onclick=clearUI;
$('scene').ondblclick=clearUI;$('model').ondblclick=clearUI;
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(clearUI);else clearUI()};
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target===$('slide'))return;
 if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1);
 if(e.key.toLowerCase()==='h'||(e.key==='Escape'&&document.body.classList.contains('clear')))clearUI();
 if(e.key.toLowerCase()==='f')$('full').click()
});
let x0;$('scene').addEventListener('touchstart',e=>x0=e.touches.length===1?e.touches[0].clientX:null,{passive:true});
$('scene').addEventListener('touchend',e=>{if(x0!=null){const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>48)step(dx<0?1:-1);x0=null}},{passive:true});
hash();
