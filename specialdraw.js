
'use strict';
const pools=[
  {id:1,name:'凌霄戍卫',code:'ORBIT',color:'#ffae66',armor:0x818994,trim:0xfa6526,light:0x78ebff,hand:0xc32e25},
  {id:0,name:'金玫夜巡',code:'ROSE',color:'#ffda7c',armor:0x382027,trim:0xffb938,light:0xffed94,hand:0xc88b31},
  {id:2,name:'潮汐冰镜',code:'TIDAL',color:'#75f6eb',armor:0xe5f2ff,trim:0x1896ca,light:0x5dfce7,hand:0x14859a},
  {id:4,name:'紫电星隼',code:'ECLIPSE',color:'#d7acff',armor:0x373963,trim:0xb441fe,light:0x9bdeff,hand:0x7939c2}
];
const prizeParts=['胸徽','肩甲','腿甲','腕表','护臂','背部推进器','头盔','整套外观'];
const poolKey='rift-specials-1';
const kitFor=id=>pools.find(p=>p.id===id);
function loadPools(){
  let saved;
  try{saved=JSON.parse(localStorage.getItem(poolKey))}catch{}
  for(const p of pools){
    const data=saved?.[p.id];
    p.order=Array.isArray(data?.order)?[...new Set(data.order.filter(i=>Number.isInteger(i)&&i>=0&&i<7))]:[];
    if(p.order.length===7&&data.order[7]===7)p.order.push(7);
    p.on=!!data?.on&&p.order.length>0
  }
}
loadPools();
function savePool(p,order,on){
  const state={};
  for(const entry of pools)state[entry.id]=entry===p?{order,on}:{order:entry.order,on:entry.on};
  localStorage.setItem(poolKey,JSON.stringify(state));
  p.order=order;p.on=on
}
function kitBits(id){
  const p=kitFor(id);
  return p?.on?p.order.reduce((bits,n)=>bits|(1<<n),0):0
}
function rollPart(p){
  const left=prizeParts.map((_,i)=>i).filter(i=>i!==7&&!p.order.includes(i));
  if(p.order.length>=8)return null;
  const prize=left.length?left[Math.floor(Math.random()*left.length)]:7;
  savePool(p,[...p.order,prize],p.on||prize===7);
  return prize
}
function prizePalette(c,color,id){
  const p=kitFor(id);
  if(color.startsWith('+'))c.set(id===1?0xff8420:p.light);
  else if(['EDF6FF','413C3B','C9F3E5','282740'].includes(color))c.set(p.armor);
  else if(!['151B26','69768A','070E18'].includes(color))c.set(p.trim)
}
function applyPrize(parent,key,id,bits){
  const p=kitFor(id),s=key.endsWith('L')||key==='left'?-1:1;
  const shell=p.armor,edge=p.trim,lamp=p.light,metal=0x262d36;
  const g=group(parent);
  if(key==='head'&&(bits&64)){
    for(const side of [-1,1]){
      box(g,metal,side*.195,.015,.012,.077,.186,.164).rotation.x=-.12;
      cyl(g,edge,side*.24,.019,0,.055,.021,10).rotation.z=PI/2;
      beam(g,shell,[side*.16,.14,-.161],[side*.14,.244,.055],.094,.068);
      beam(g,edge,[side*.18,.121,-.167],[side*.059,.092,-.236],.025);
      if(id===4||id===0)beam(g,edge,[side*.19,.086,0],[side*.293,.315,.111],.051);
      if(id===1)box(g,metal,.125*side,.23,-.115,.09,.083,.187).rotation.x=-.28
    }
    box(g,metal,0,.192,-.187,.116,.096,.118);
    box(g,lamp,0,.198,-.25,.072,.026,.012);
    if(id===1){
      const visor=mesh(g,new T.SphereGeometry(1,20,10),0xb3661c,0,.014,-.139);
      visor.scale.set(.186,.106,.108);
      beam(g,0xffd780,[-.14,.069,-.202],[.066,.066,-.241],.012)
    }
  }
  if(key==='chest'){
    if(bits&1){
      const badge=group(g,0,.486,-.259);
      cyl(badge,metal,0,0,0,.102,.06,8).rotation.x=PI/2;
      ring3(badge,.078,.012,edge,0,0,-.036);
      const n=id===0?10:4;
      for(let k=0;k<n;k++){
        const a=group(badge);a.rotation.z=k*PI*2/n;
        mesh(a,new T.OctahedronGeometry(.031),id===0?edge:lamp,0,.04,-.046).scale.set(.48,1,.5)
      }
      mesh(badge,new T.OctahedronGeometry(.032),lamp,0,0,-.06)
    }
    if(bits&32)for(let side of [-1,1]){
      const jet=group(g,side*.29,.375,.257);jet.rotation.z=side*-.17;
      cyl(jet,metal,0,0,0,.096,.56,12);
      for(let j=0;j<4;j++)cyl(jet,j===1?edge:shell,0,.188-j*.096,0,.106,.077,12);
      cyl(jet,lamp,0,-.255,0,.103,.041,12);
      cyl(jet,metal,0,-.335,0,.14,.106,12,.091);
      if(id===4||id===2)beam(jet,shell,[0,0,0],[side*.3,.62,.064],.098)
    }
    if(bits&128)for(const side of [-1,1]){
      beam(g,edge,[side*.235,.651,-.093],[side*.28,.35,-.19],.044);
      for(let i=0;i<3;i++)box(g,i===1?edge:metal,.105*side,.185+i*.036,-.23,.136,.023,.038)
    }
  }
  if((key==='right'||key==='left')&&(bits&2)){
    for(let j=0;j<3;j++){
      const pad=box(g,j===1?edge:shell,s*(.06+j*.018),.013-j*.064,.014,.237,.073,.323);
      pad.rotation.z=-s*.25
    }
    box(g,lamp,.211*s,-.122,0,.016,.036,.199)
  }
  if(key.startsWith('shin')&&(bits&4)){
    for(let j=0;j<4;j++)box(g,j===1?edge:shell,0,-.033-j*.067,-.124,.185-j*.021,.061,.051).rotation.x=.13
  }
  if(key.startsWith('fore')){
    if(bits&16)for(let j=0;j<3;j++)cyl(g,j===1?edge:shell,0,-.087-j*.053,0,.118-j*.006,.049,8);
    if(bits&8){
      cyl(g,metal,0,-.254,0,.103,.069,12);
      cyl(g,edge,s*.106,-.254,0,.067,.026,18).rotation.z=PI/2;
      cyl(g,lamp,s*.123,-.254,0,.046,.021,18).rotation.z=PI/2
    }
  }
  if(g.children.length)bake(g);else g.removeFromParent()
}
function prizeGlove(g,s,kit){
  const pad=group(g,s*.098,.008,.022);pad.rotation.x=-.21;
  for(let j=0;j<4;j++){
    const y=.046-.031*j;
    box(pad,kit.hand,0,y,0,.016,.028,.077).rotation.y=s*(j-1.5)*.077;
    box(pad,0x1f2126,s*.01,y,-.022,.01,.02,.024);
    box(pad,kit.light,s*.016,y,-.025,.005,.012,.014);
    box(pad,kit.trim,s*.009,y,.019,.005,.005,.022);
    padGlove(g,kit.hand,s*.097,y,-.028+.005*j,.012,.014,.023)
  }
}
function prizeCuff(tube,bits,kit){
  if(bits&16)for(let k=0;k<8;k++){
    const tab=group(tube);tab.rotation.y=k*PI/4;
    box(tab,kit.armor,0,.454,.091,.059,.187,.014);
    box(tab,kit.trim,0,.45,.1,.033,.017,.007)
  }
  if(bits&8){
    cyl(tube,kit.hand,0,.191,0,.074,.065,18);
    for(const [x,r,c] of [[-.079,.062,kit.trim],[-.085,.051,0x101921],[-.091,.026,kit.light]]){
      const o=cyl(tube,c,x,.19,0,r,.009,20);o.scale.z=.58;o.rotation.z=PI/2
    }
  }
}


function setupPools(){
  $('specialOpen').onclick=()=>openPool(1);
  $('opPools').onclick=e=>{
    const btn=e.target.closest('[data-pool]');if(btn&&!market.pool.rolling)openPool(+btn.dataset.pool)
  };
  $('gunPool').onclick=exitPool;$('exitPool').onclick=closeShop;
  $('poolReplay').onclick=()=>poolFilm(true);
  $('skipPool').onclick=endPoolFilm;
  $('poolRoll').onclick=()=>{
    const a=market.pool;
    if(a.rolling||a.kit.order.length>=8)return;
    try{rollPart(a.kit)}catch{$('poolState').textContent='本机保存失败，本次未扣款';return}
    poolUI();poolFilm(false)
  };
  $('poolEquip').onclick=()=>{
    const p=market.pool.kit;
    if(!p.order.length)return;
    try{
      const on=!p.on||cfg.op!==p.id;
      savePool(p,p.order,on);
      if(on){cfg.op=p.id;localStorage.setItem(saveName,JSON.stringify(cfg))}
      updatePortraits();poolUI();play('click')
    }catch{$('poolState').textContent='无法保存穿戴设置'}
  }
}
function openPool(id){
  if(market.pool)exitPool(false);
  $('foundry').classList.add('specialMode');$('specialBay').hidden=false;
  const p=kitFor(id),world=new T.Scene(),cam=new T.PerspectiveCamera(31,1,.03,32);
  const a=market.pool={kit:p,world,cam,started:performance.now(),model:doll(world,id,true,true,255)};
  Object.assign(a.model,{target:null,reload:0,attack:0,pitch:0});
  posePartner(a.model);
  world.add(new T.HemisphereLight(0xd2edff,0x8d8ec5,1.62));
  for(const [x,y,z,k,c] of [[2,3,2,3.6,0xffedda],[-3,2,1,1.9,0xa0cbff],[2,2,-2,6,p.light]]){
    const light=new T.DirectionalLight(c,k);light.position.set(x,y,z);world.add(light)
  }
  const rings=a.rings=group(world,0,1.46,-.69);
  for(let k=0;k<3;k++)ring3(rings,.91+k*.052,.004,unlit(k===1?p.light:p.trim));
  for(let i=0;i<72;i++){
    const tab=group(rings);tab.rotation.z=i*PI/36;
    box(tab,i%6?p.armor:p.trim,0,1.064,0,.015,i%6?.042:.127,.012)
  }
  bake(rings);bake(rings,true);
  market.drag=0;market.grab=null;
  $('foundry').style.setProperty('--accent',p.color);poolUI()
}
function poolUI(){
  const p=market.pool.kit,n=p.order.length;
  $('opPools').innerHTML=pools.map(q=>'<button data-pool="'+q.id+'" aria-pressed="'+(q===p)+'">'+operators[q.id]+'</button>').join('');
  $('poolCode').textContent=p.code+'    /    '+operators[p.id]+'专品';
  $('poolTitle').textContent=p.name;
  $('poolRole').textContent=operators[p.id]+'    /    '+team[p.id][0]+'     ·     拖动模型旋转预览';
  $('poolEquip').disabled=!n;
  $('poolEquip').textContent=p.on&&cfg.op===p.id?'恢复常规外观':n===8?'穿戴并出战':'穿戴已获部件';
  $('prizeTrack').innerHTML=prizeParts.map((name,i)=>{
    const got=p.order.indexOf(i);
    return '<div class="'+(got<0?'locked':got===n-1?'recent':'owned')+'"><i>'+(got<0?i===7?'VIII':'◇':'✓')+'</i>'+name+'</div>'
  }).join('');
  $('poolState').textContent='已抽 '+n+' / 8　　'+(n===8?'整套已解锁 · '+p.name:n?'获得 · '+prizeParts[p.order[n-1]]:'限定奖励一览');
  $('poolRoll').disabled=n===8;$('poolRoll').textContent=n===8?'已集齐':'第 '+(n+1)+' 抽　 /　1 元';
  $('poolMoney').textContent='本池模拟余额 '+(8-n)+' 元　·　无真实支付'
}
function exitPool(refresh=true){
  const a=market.pool;
  if(a.rolling)endPoolFilm();
  disposeStudio(a.world);market.pool=null;market.drag=0;
  $('specialBay').hidden=true;$('foundry').classList.remove('specialMode');
  if(refresh)updatePortraits()
}
function poolFilm(replay){
  const a=market.pool;if(a.rolling)return;
  a.rolling=true;a.started=performance.now();a.replay=replay;
  const v=$('orbitFilm');
  $('drawSequence').hidden=false;v.hidden=true;
  $('specialBay').classList.add('rolling');wakeSound();
  a.film=localMedia&&a.kit.id===1&&!!v.getAttribute('src');
  if(!a.film){play('boost');return}
  function fallback(){
    if(a!==market?.pool||!a.rolling)return;
    a.film=false;v.hidden=true;a.started=performance.now();mixMusic();play('boost')
  }
  v.onerror=fallback;v.onended=endPoolFilm;
  v.ontimeupdate=()=>{if(!replay&&a.kit.order.length<8&&v.currentTime>=12.9)endPoolFilm()};
  v.muted=muted;v.volume=.71;v.hidden=false;mixMusic();
  v.currentTime=0;v.play().catch(fallback)
}
function endPoolFilm(){
  const a=market?.pool;if(!a?.rolling)return;
  const v=$('orbitFilm');v.onerror=v.onended=v.ontimeupdate=null;v.pause();v.hidden=true;
  a.film=a.rolling=false;a.started=performance.now();market.drag=0;
  $('drawSequence').hidden=true;$('specialBay').classList.remove('rolling');
  mixMusic();play('click');poolUI()
}
function poolFrame(m,now){
  const a=m.pool,{cam,model,rings}=a;
  if(a.film){
    if(now-a.started>28000)endPoolFilm();
    return
  }
  const e=Math.max(0,(now-a.started)/1000),u=easeFlight(e/3.7);
  if(a.rolling&&e>=3.8){endPoolFilm();return}
  const spin=a.rolling?1-u:0;
  rings.rotation.z=e*.054+spin*PI*5;
  rings.scale.setScalar(.84+spin*.42);
  model.root.rotation.y=PI-.36+m.drag+Math.sin(e*.61)*.085+spin*PI*4;
  model.root.position.y=.009*Math.sin(2.1*e)-spin*.48;
  cam.aspect=m.width/m.height;cam.fov=31+spin*14;
  cam.position.set(0,1.53,4.1+spin*1.1);cam.lookAt(0,1.226,0);
  cam.setViewOffset(m.width,m.height,-m.width*(a.rolling?0:.145),-m.height*.006,m.width,m.height);
  showroom.render(a.world,cam)
}
