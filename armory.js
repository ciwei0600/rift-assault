'use strict';
const slots=['瞄具','枪口','弹匣','握把','枪托','战术模块','防护模块'];
const catalog=[
  ['鹰眼红点','瞄准辅助 +5 cm'],['猎隼光镜','瞄准视角 32°'],['天穹热镜','视角 26° · 辅助 +9 cm'],
  ['短焰制退器','后坐力 −15%'],['蜂巢增压器','伤害 +10%'],['赤霄消焰器','伤害 +15% · 后坐力 −25%'],
  ['快拆弹匣','换弹 1.3 秒'],['加长弹匣','容量 42 发'],['双联弹鼓','容量 54 发 · 换弹 1.5 秒'],
  ['镂空前握把','后坐力 −12%'],['折角握把','后坐力 −24%'],['陀螺稳定器','后坐力 −40%'],
  ['碳纤枪托','移动 +8%'],['游骑枪托','移动 +12%'],['追风枪托','移动 +20%'],
  ['蓝点指示器','瞄准辅助 +4 cm'],['脉冲扳机','射速 720 发 / 分'],['熔芯扳机','射速 800 发 / 分'],
  ['陶瓷护片','初始护盾 +15'],['合金胸甲','初始护盾 +30'],['纳米装甲','初始护盾 +50'],
  ['统领核心','初始护盾 +80 · 首领专属']
].map(([name,desc],id)=>({id,name,desc,slot:Math.min(6,Math.floor(id/3)),rank:id===21?3:1+id%3}));
catalog.forEach(a=>a.value=([0,12,46,150][a.rank]+a.id*2)*10000);
catalog.push(...relics);
const elite=['琥珀战术镜','夜光光学镜','龙焰制退器','星矢消焰器','钨钢弹鼓','风暴弹鼓','碳晶握把','蜂巢稳定器','雷霆枪托','黑曜枪托','电弧扳机','闪击扳机','钛晶护甲','天穹战甲'];
elite.forEach((name,i)=>{
  const slot=Math.floor(i/2),base=slot===6?21:slot*3+2;
  catalog.push({id:i+58,name,slot,base,rank:3,value:(315+i*21)*10000,desc:catalog[base].desc+(i%2?' · 伤害 +5%':' · 移速 +5%')})
})
const stashKey='rift-vault-v1',vault=Array(catalog.length).fill(0),fitted=Array(slots.length).fill(-1);
let bag=[],mods={},storeSaved=true;
const safePack=Array(catalog.length).fill(0),queued=Array(catalog.length).fill(0);
let autoBank=true,storeTab='grid',pageLeft=0,pageRight=0,transferNote='',dragged=null;
let packCells={},vaultCells={},pendingCells={};
const total=list=>list.reduce((n,v)=>n+v,0);
function restoreVault(){
  try{
    const data=JSON.parse(localStorage.getItem(stashKey));
    if(!data)return;
    catalog.forEach(({id})=>{if(Number.isSafeInteger(data.items[id])&&data.items[id]>0)vault[id]=data.items[id]});
    catalog.forEach(({id})=>{if(Number.isSafeInteger(data.pack?.[id])&&data.pack[id]>0)safePack[id]=data.pack[id]});
    earned=Number.isSafeInteger(data.earned)?data.earned:priceItems(vault);
    creditedSlots=data.creditedSlots||{};autoBank=data.autoBank!==false;
    vaultCells=arrangeItems(vault,data.vaultCells);packCells=arrangeItems(safePack,data.packCells);
    fitted.forEach((_,slot)=>{
      const i=data.fitted[slot];if(vault[i]&&catalog[i]?.slot===slot)fitted[slot]=i
    })
  }catch{}
}
function saveVault(){
  syncMoney();
  try{localStorage.setItem(stashKey,JSON.stringify({earned,creditedSlots,items:vault,fitted,pack:safePack,vaultCells,packCells,autoBank}));storeSaved=true}
  catch{storeSaved=false}
}
function bankBag(){
  if(raid.banked)return;
  raid.banked=true;raid.saved=total(bag);
  vaultCells={...vaultCells,...pendingCells};
  raid.deposited=0;
  bag.forEach((n,i)=>{
    const moved=autoBank?n:Math.min(queued[i],n);
    earned+=moved*catalog[i].value;vault[i]+=moved;safePack[i]+=n-moved;raid.deposited+=moved
  });
  vaultCells=arrangeItems(vault,vaultCells);packCells=arrangeItems(safePack,packCells);
  bag.fill(0);queued.fill(0);pendingCells={};saveVault()
}
function newBag(){
  bag=Array(catalog.length).fill(0);queued.fill(0);pendingCells={};
  const pool=catalog.slice(0,21);
  for(let i=0;i<loot.length;i++){
    const item=loot[i],info=i===arena.count?catalog[21]:pool.splice(Math.floor(Math.random()*pool.length),1)[0];
    item.id=info.id;item.rank=info.rank;item.root.visible=false;
    item.mat.color.set(gear[item.rank].color);item.beamMat.color.copy(item.mat.color)
  }
}
function mountParts(){
  const [scope,tip,mag,grip,stock,chip,armor]=fitted.map(i=>catalog[i]?.base??i);
  MAG=mag===8?54:mag===7?42:30;
  mods={reload:mag===6?1.3:mag===8?1.5:1.75,zoom:scope===2?40:scope===1?34:24,
    spread:.07+(scope===0?.05:scope===2?.09:0)+(chip===15?.04:0),
    kick:.63*(tip===3?.85:tip===5?.75:1)*(grip<0?1:[.88,.76,.60][grip-9]),
    power:tip===4?1.10:tip===5?1.15:1,interval:chip===16?1/12:chip===17?.075:.1,
    move:stock<0?1:[1.08,1.12,1.2][stock-12],shield:armor<0?0:[15,30,50,80][armor-18]};
  for(const id of fitted)if(id>=58)mods[id%2?'power':'move']+=.05;
  const g=rig.gun,trim=i=>[0xc88aff,gold,0xf24a30][i%3];
  if(tip>=0){
    const len=.13+.045*(tip-3),start=rig.skin?rig.tip:-.795;
    cyl(g,dark,0,0,start-len/2,.052,len,12).rotation.x=PI/2;
    for(let i=0;i<5;i++)ring3(g,.05,.006,i%2?iron:trim(tip),0,0,start-.012-i*len/5);
    rig.flame.position.z-=len
  }
  if(mag===8){
    for(let x of [-.072,.072]){
      cyl(rig.mag,dark,x,-.185,0,.093,.15,16).rotation.x=PI/2;
      ring3(rig.mag,.074,.009,trim(mag),x,-.185,.078)
    }
  }else if(mag>=0)box(rig.mag,trim(mag),0,-.223,0,.12,mag===7?.119:.049,.144);
  if(grip>=0){
    const gripBase=group(g,0,-.073,-.31);gripBase.rotation.x=.17+(grip-9)*.31;
    box(gripBase,dark,0,-.074,0,.064,.15,.069);
    for(let y of [-.137,-.105,-.073])box(gripBase,trim(grip),0,y,0,.071,.011,.076)
  }
  if(stock>=0)for(let s of [-1,1]){
    box(g,trim(stock),s*.093,.011,.337,.018,.096,.175);
    for(let i=0;i<4;i++)box(g,dark,s*.102,.009,.28+i*.034,.012,.08,.014).rotation.x=.32
  }
  if(chip>=0){
    box(g,dark,-.107,.018,-.254,.06,.069,.157);
    for(let i=0;i<4;i++)box(g,trim(chip),-.14,.017,-.3+i*.032,.008,.052,.014)
  }
}
function setupVault(){
  bindGrid();setupClips();
  restoreVault();syncMoney();
  $('vaultOpen').onclick=()=>openStore(false);
  $('storeBack').onclick=closeStore;
  $('storeBody').onclick=e=>{
    const btn=e.target.closest('[data-part]');
    if(!btn||!['menu','won'].includes(mode))return;
    const id=Number(btn.dataset.part),slot=catalog[id].slot;
    if(!vault[id])return;
    fitted[slot]=fitted[slot]===id?-1:id;saveVault();showStore(false);play('click')
  }
}
function openStore(inRun){
  if(inRun){
    mode='bag';release();
    if(document.pointerLockElement)document.exitPointerLock()
  }
  storeTab='grid';pageLeft=pageRight=0;transferNote='';dragged=null;
  $('storage').hidden=false;showStore(inRun)
}
function closeStore(){
  if(storeTab!=='grid'){storeTab='grid';showStore(mode==='bag');return}
  $('storage').hidden=true;
  if(mode==='bag'){mode='play';clock=performance.now();acc=0;lockPointer()}
}
function showParts(inRun){
  const items=inRun?bag:vault,canFit=mode==='menu'||mode==='won';
  $('storeMode').textContent=inRun?'FIELD PACK    /    01':'ARMORY    /    02';
  $('storeTitle').textContent=(inRun?'行动背包':'装备仓库')+'　'+total(items)+' / ∞';
  $('storeHint').textContent=inRun?'已暂停　·　靠近掉落物自动拾取，撤离成功后全部入库。'+(raid.stage===2?'　◆ 已取得指挥部门卡':'')+'　房卡 '+(raid.rooms.filter(a=>a.taken).map(a=>a.id).join(' / ')||'无'):
    !storeSaved?'本机存储不可用，装备仅在本次运行期间保留。':canFit?'点击已拥有的配件装上或卸下，每栏选一件。三把主武器共用配置，下一局生效。':'返回大厅后可改装枪械。';
  let html='';
  for(let i=0;i<slots.length;i++){
    const parts=catalog.filter(a=>a.slot===i&&(!inRun||items[a.id]));
    if(!parts.length)continue;
    html+='<div class="partRow"><b>'+slots[i]+'</b><div>'+parts.map(({id,name,desc,rank})=>{
      const active=!inRun&&fitted[i]===id;
      return '<button data-part="'+id+'" style="--tone:'+gear[rank].color+'" aria-pressed="'+active+'" '+(canFit&&items[id]?'':'disabled')+'><small>'+(active?'已装　':'')+(items[id]?'× '+items[id]:'未获得')+'</small><b>'+name+'</b><span>'+desc+'</span></button>'
    }).join('')+'</div></div>'
  }
  $('storeBody').innerHTML=html||'<div class="emptyBag">背包为空　 /　击倒守卫后靠近彩色光柱拾取装备</div>'
}


// Sparse slots grow by pages. Counts are retained for older saves and the weapon bench.
function freeCell(cells,index=0){
  while(cells[index]!==undefined)index++;
  return index
}
function arrangeItems(counts,layout={}){
  const left=counts.slice(),cells={};
  for(const [k,id] of Object.entries(layout||{})){
    if(Number.isSafeInteger(+k)&&+k>=0&&Number.isInteger(id)&&left[id]>0){
      cells[k]=id;left[id]--
    }
  }
  let at=0;
  left.forEach((num,id)=>{for(let i=0;i<num;i++){
    at=freeCell(cells,at);cells[at++]=id
  }});
  return cells
}
function inventoryGrids(inRun){
  if(!inRun)return [packCells,vaultCells];
  const left=bag.map((n,i)=>n-queued[i]);
  return [arrangeItems(left),{...vaultCells,...pendingCells}]
}
function transfer(side,index,target=null){
  const inRun=mode==='bag',grids=inventoryGrids(inRun),id=grids[side][index];
  if(!catalog[id])return false;
  const other=grids[1-side];
  if(target===null)target=freeCell(other);
  if(other[target]!==undefined||!Number.isInteger(target)||target<0)return false;
  if(inRun){
    if(side===1){
      if(pendingCells[index]!==id)return false;
      delete pendingCells[index];queued[id]--
    }else{
      pendingCells[target]=id;queued[id]++
    }
  }else{
    const src=side?vault:safePack,dst=side?safePack:vault;
    if(!src[id])return false;
    if(side)creditedSlots[target]=true;else creditPack(index,id);
    src[id]--;dst[id]++;
    delete grids[side][index];other[target]=id;
    if(!vault[id]&&fitted[catalog[id].slot]===id)fitted[catalog[id].slot]=-1;
    saveVault()
  }
  if(!side)pageRight=Math.floor(target/24);
  else pageLeft=Math.floor(target/12);
  transferNote=catalog[id].name+(side?' 已移回背包':inRun?' 已安排撤离入库':' 已入库');
  return true
}
function transferAll(){
  const inRun=mode==='bag',src=inRun?bag:safePack;
  const sum=total(src)-(inRun?total(queued):0);
  if(!sum)return;
  if(!inRun)for(const [idx,id] of Object.entries(packCells))creditPack(idx,id);
  let index=0;
  src.forEach((n,id)=>{
    const remaining=inRun?n-queued[id]:n;
    for(let j=0;j<remaining;j++){
      while(vaultCells[index]!==undefined||pendingCells[index]!==undefined)index++;
      (inRun?pendingCells:vaultCells)[index++]=id
    }
    if(inRun)queued[id]=n;
    else{vault[id]+=n;safePack[id]=0}
  });
  if(!inRun){packCells={};saveVault()}
  pageLeft=0;pageRight=Math.max(0,Math.floor((index-1)/24));transferNote=sum+' 件装备'+(inRun?'已安排入库':'已入库')
}
function bindGrid(){
  $('storage').addEventListener?.('click',e=>{
    const btn=e.target.closest('[data-store]');if(!btn)return;
    const d=btn.dataset,action=d.store,inRun=mode==='bag';
    transferNote='';
    if(action==='cell'){
      if(!transfer(+d.side,+d.index))return
    }else if(action==='manual'){if(inRun)return;storeTab='manual'}
    else if(action==='grid'||action==='bench'||action==='audio'||action==='collection'){storeTab=action}
    else if(action==='all')transferAll();
    else if(action==='auto'){autoBank=!autoBank;saveVault()}
    else if(action==='page'){
      if(+d.side)pageRight=Math.max(0,pageRight+Number(d.step));
      else pageLeft=Math.max(0,pageLeft+Number(d.step))
    }else return;
    play('click');showStore(inRun)
  });
  const area=$('storeBody');
  area.ondragstart=e=>{
    const b=e.target.closest('[draggable="true"]');if(!b)return;
    dragged=[Number(b.dataset.side),Number(b.dataset.index)];
    e.dataTransfer.setData('text/plain','equipment');e.dataTransfer.effectAllowed='move'
  };
  area.ondragover=e=>{
    const dest=e.target.closest('[data-empty]');
    if(dragged&&dest&&+dest.dataset.side!==dragged[0]){e.preventDefault();e.dataTransfer.dropEffect='move'}
  };
  area.ondrop=e=>{
    e.preventDefault();
    const dest=e.target.closest('[data-empty]');
    if(dragged&&dest&&+dest.dataset.side!==dragged[0]&&transfer(...dragged,+dest.dataset.index))showStore(mode==='bag');
    dragged=null
  };
  area.ondragend=()=>dragged=null
}
const partPaths=[
  'M3 11h39v10H3z M10 9V5h6v5m7 0V4h6v6M9 21v6h24v-6M33 7h10v18H33zM2 8h6v16H2z',
  'M4 12h13v8H4zM17 8h26v16H17zM24 11v10m6-10v10m6-10v10M7 9v14',
  'M12 3h21l-3 16-7 11H5l7-14zM18 7l-3 12-5 8m15-20-3 13-5 7M9 4h28',
  'M3 5h38v6H3zM15 11l-5 17h12l9-17M13 17h12m-13 5h11',
  'M2 9h19l17-6h5v25h-7l-4-6H18L2 15zM21 15h14v4H21z',
  'M9 5h28v22H9zM15 10h16v12H15zM4 9h5m-5 7h5m-5 7h5m28-14h5m-5 7h5m-5 7h5M20 10V5m6 5V5',
  'M12 3h6l5 6 5-6h6l5 11-5 4v11H12V18l-5-4zM16 16h14m-14 5h14m-14 4h14',
  'M5 11l8-8h20l8 8-18 19zM5 11h36M13 3l3 8 7-8 7 8 3-8M16 11l7 19 7-19',
  'M11 9h24l-3 15H14zM15 9V3h4v6m8 0V3h4v6M17 24l-3 5m15-5 3 5M15 14h16m-13 4h10',
  'M23 5a12 12 0 1 0 .1 0M23 8v9l6 3M20 2h6M13 5l-3 4m23-4 3 4',
  'M16 3h14q-6 5 1 10t2 12l-4 4H17l-4-4q-5-7 2-12t1-10M16 8h14M11 18h24m-23 4h22',
  'M23 2a14 14 0 1 0 .1 0M23 10a6 6 0 1 0 .1 0M19 5h8m-8 22h8',
  'M6 8l10 9 7-14 7 14 10-9-5 18H11zM11 22h24m-23 7h22'
];
function cellMarkup(side,index,id,inRun){
  const data=' data-side="'+side+'" data-index="'+index+'"';
  if(id===undefined)return '<div class="slot empty" data-empty="1"'+data+'>'+String(index+1).padStart(2,'0')+'</div>';
  const {name,rank,desc,slot}=catalog[id],color=gear[rank].color;
  const pending=inRun&&side&&pendingCells[index]!==undefined,locked=inRun&&side&&!pending;
  const tip=name+' · '+worth(id)+' · '+desc+'　'+(locked?'已存放':side?'点击移回背包':'点击存入仓库');
  return '<button class="slot gearSlot" '+data+' style="--q:'+color+'" title="'+tip+'" '+(locked?'disabled':'draggable="true" data-store="cell"')+'><small>'+gear[rank].name+'</small><i>'+(pending?'待撤':side&&fitted[slot]===id?'已装':'')+'</i><svg viewBox="0 0 46 32"><path d="'+partPaths[slot]+'"/></svg><span>'+name+'</span><em>'+worth(id)+'</em></button>'
}
function renderCase(side,cells,inRun){
  const size=side?24:12,indices=Object.keys(cells),hi=indices.length?+indices.at(-1)+1:0;
  const pages=Math.floor(hi/size)+1,page=Math.min(side?pageRight:pageLeft,pages-1);
  if(side)pageRight=page;else pageLeft=page;
  const start=page*size;
  let html='<div class="case"><div class="caseHeader"><b>'+(side?'装备仓库':inRun?'行动背包':'撤离背包')+'</b><span>'+indices.length+' / ∞</span></div><div class="slots">';
  for(let j=start;j<start+size;j++)html+=cellMarkup(side,j,cells[j],inRun);
  const turn=(step,off)=>'<button data-store="page" data-side="'+side+'" data-step="'+step+'" '+(off?'disabled':'')+'>'+(step<0?'‹':'›')+'</button>';
  html+='</div><div class="caseFoot">'+turn(-1,page===0)+'<span>第 '+(page+1)+' 页</span>'+turn(1,page+1>=pages)+'</div>';
  return html+'</div>'
}
function showStore(inRun){
  const nav=$('storeTabs');
  nav.innerHTML='<button data-store="grid" aria-pressed="'+(storeTab==='grid')+'">物资管理</button>'+(inRun?'':'<button data-store="bench" aria-pressed="'+(storeTab==='bench')+'">枪械改装</button>');
  $('storeBack').textContent=storeTab==='grid'?'返回　 Esc':'返回仓库　 Esc';
  if(!inRun)nav.innerHTML+='<button data-store="collection" aria-pressed="'+(storeTab==='collection')+'">珍品图鉴</button><button data-store="audio" aria-pressed="'+(storeTab==='audio')+'">配乐 / 撤离音频</button><b class="moneySlot">总资产　'+balance()+'</b>';
  if(storeTab!=='audio'&&previewingScore)stopScore();
  $('audioPicker').hidden=storeTab!=='audio';
  if(storeTab==='audio'){$('storeTitle').textContent='配乐 / 撤离音频';$('storeHint').textContent='返回大厅或开始新一局时，撤离音乐会停止。';$('storeBody').innerHTML='';return}
  if(storeTab==='collection'){collectionPage();return}
  if(storeTab==='bench'){showParts(false);return}
  if(storeTab==='manual'){showManual();return}
  $('storeMode').textContent=inRun?'FIELD PACK   /   01':'LOGISTICS   /   02';
  $('storeTitle').textContent=inRun?'行动背包':'装备仓库';
  const [left,right]=inventoryGrids(inRun);
  $('storeHint').textContent=!storeSaved?'本机存储不可用，装备仅在本次运行期间保留。':inRun?
    '已暂停 · 撤离成功后入库，阵亡会丢失本局战利品。　房卡 '+(raid.rooms.filter(a=>a.taken).map(a=>a.id).join(' / ')||'无')+(raid.stage===2?'　◆ 指挥卡':''):
    '点击装备或拖到另一侧空格即可转移。取出最后一件已装配件会自动卸下。';
  $('storeBody').innerHTML='<div class="cases">'+renderCase(0,left,inRun)+renderCase(1,right,inRun)+'</div>'+
    '<div class="storeActions"><button data-store="all">全部入库　→</button><button data-store="auto">撤离自动入库　'+(autoBank?'开':'关')+'</button><span>'+(transferNote||(autoBank?'':'未入库物资会保留在撤离背包'))+'</span><b>紫　〈　金　〈　红</b>'+
    (inRun?'':'<button class="archive" data-store="manual" aria-label="干员说明书" title="内部档案 06"><svg viewBox="0 0 24 24"><path d="M5 3h14v18H5zM8 3v18m3-13h5m-5 4h5"/></svg>06</button>')+'</div>'
}
function showManual(){
  updatePortraits();
  $('storeTitle').textContent='干员说明书';$('storeMode').textContent='FIELD MANUAL   /   07';
  $('storeHint').textContent='V 喷气　E 磁弹　T 切换视角　H 检视　长按 F 电钻　·　C / Z / G / J 冷却分别为 9 / 12 / 22 / 16 秒，红狼腕炮末发后冷却 10 秒';
  $('storeBody').innerHTML='<div class="manualGrid">'+team.map(([role,skill,info,sub,extra,tint],i)=>
    '<article style="--accent:'+tint+'"><img src="'+photos[i]+'"><div><h3>'+operators[i]+'　<small>'+role+'</small></h3><p>'+skillManual(i)+'</p><strong>Q　'+mechNames[i]+' 机甲　 /　'+knifeNames[i]+'</strong></div></article>'
  ).join('')+'</div><div class="doctrine">电锯金魂 · 惊魂装甲　一级生命 200，常驻减伤 40%，主武器伤害 ×1.8。每升一级，生命 +20，主武器倍率 +0.1，链锯伤害 +20。<br>Q 召唤支援机甲 12 秒，冷却 18 秒。Y 驾驶机甲 60 秒，每局一次，结束后按 Y 查看机械表。F 开箱。红狼按 B 飞行，按空格上升、Shift 下降，落地后 Shift 滑铲。红狼的电钻只能攻击敌人，其余干员还能锯开掩体。</div>'
}
