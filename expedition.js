'use strict';
// In-game appraisal units only. Existing equipment IDs 0–21 remain stable.
const relics=[
  ['非洲之星',9888],['海蓝之心',3600],['金曜原钻',1270],['鸽血红宝石',880],['冰晶吊坠',360],['紫水晶簇',72],
  ['鎏金龙首',5280],['错金铜鼎',2920],['青铜鸟尊',1300],['银丝香炉',520],['浮雕铜壶',280],['兽面铜镜',86],
  ['珐琅星盘',4720],['雕花金怀表',1680],['航海天文钟',1180],['陀飞轮机芯',460],['黄铜罗盘',182],['袖珍日晷',95],
  ['青花缠枝瓶',3890],['汝窑莲花碗',2350],['景泰蓝对瓶',1020],['龙泉青瓷',415],['琉璃花盏',175],['彩绘陶罐',66],
  ['白玉龙玺',6680],['翡翠白菜',3280],['和田玉璧',1480],['玛瑙鼻烟壶',536],['青玉鱼佩',219],['松石印章',113],
  ['镶钻金冠',7660],['金丝凤钗',2720],['珍珠宝匣',1520],['漆雕首饰盒',620],['象嵌木雕',196],['手工银镯',102]
].map(([name,wan],i)=>({id:i+22,name,rank:wan>=1600?3:wan>=350?2:1,slot:7+Math.floor(i/6),value:wan*10000,desc:['珠宝','金工','精密机械','陶瓷','玉雕','工艺珍藏'][Math.floor(i/6)],relic:true}));
const worth=id=>'◆ '+(catalog[id].value/10000).toLocaleString('zh-CN')+' 万';
const assetBase=100000000000;
let earned=0,creditedSlots={};
function balance(){return '◆ '+(assetBase+earned).toLocaleString('en-US')}
function syncMoney(){
  $('assetValue').textContent=balance()
}
function priceItems(items){return items.reduce((v,n,i)=>v+n*catalog[i].value,0)}
function creditPack(index,id){
  if(!creditedSlots[index])earned+=catalog[id].value;
  delete creditedSlots[index]
}
function collectionPage(){
  const items=relics.slice().sort((a,b)=>b.value-a.value);
  $('storeMode').textContent='ARCHIVE    /    03';
  $('storeTitle').textContent='珍品图鉴　'+items.filter(a=>vault[a.id]).length+' / '+items.length;
  $('storeHint').textContent='游戏内估价 · 首次入库即计入总资产，取回再存不重复计价。';
  $('storeBody').innerHTML='<div class="relicBook">'+items.map(a=>
    '<article style="--q:'+gear[a.rank].color+'"><svg viewBox="0 0 46 32"><path d="'+partPaths[a.slot]+'"/></svg><div><small>'+a.desc+'　'+(vault[a.id]?'在库 ×'+vault[a.id]:'未入库')+'</small><b>'+a.name+'</b><strong>'+worth(a.id)+'</strong></div></article>'
  ).join('')+'</div>'
}
let cases=[],caseToast=null;
function buildCaches(){
  cases=[];
  const body=group(scene);
  box(body,0x212e39,0,.288,0,1.28,.556,.78);
  for(let s of [-1,1]){
    box(body,0x655a40,s*.46,.307,0,.135,.56,.807);
    for(let k of [-1,1]){
      box(body,0xb09558,s*.459,.385,.424*k,.123,.19,.047);
      box(body,0x283543,s*.459,.411,.453*k,.083,.064,.022)
    }
    for(let j=-2;j<=2;j++)box(body,iron,j*.123,.244,.399*s,.071,.241,.025)
  }
  box(body,0xf49814,0,.462,.416,.488,.104,.032);
  box(body,0x090f18,0,.58,0,1.16,.068,.7);bake(body);
  const top=group(scene);
  box(top,0x48565c,0,.066,.39,1.311,.196,.824);
  for(let s of [-1,1]){
    box(top,0x8b714b,s*.46,.082,.391,.14,.212,.848);
    box(top,0xeeaf45,s*.302,.18,.397,.072,.019,.573)
  }
  box(top,0x142431,0,.19,.398,.452,.072,.233);bake(top);body.removeFromParent();top.removeFromParent();
  const seeds=[[2.55,10],[-3.1,15],[7,9],[-7,4],[12,-4],[-15,-8],[4,-20],[10,-24],[-10,-27],[1,-35],[6,-43],[-6,-48],[21,-32],[-20,-42],[0,-62]];
  for(let i=0;i<24;i++){
    const rad=22+(i%4)*11,a=i*2.4;
    seeds.push([Math.sin(a)*rad,Math.cos(a)*rad])
  }
  for(let [xx,zz] of seeds){
    for(let j=0;j<72;j++){
      const x=xx+Math.cos(j*2.4)*Math.sqrt(j),z=zz+Math.sin(j*2.4)*Math.sqrt(j);
      if(Math.abs(x)<2||Math.abs(x)>arena.radius-3||Math.abs(z)>arena.radius-3||z<-49&&Math.abs(x)<26)continue;
      if(solids.some(b=>b.min.y<2.1&&within(b,x,z,1.9))||cases.some(c=>Math.hypot(c.pos.x-x,c.pos.z-z)<4))continue;
      const root=group(scene,x,0,z),lid=top.clone();
      root.add(body.clone(),lid);lid.position.set(0,.603,-.39);root.rotation.y=z<0?0:PI;
      const light=box(root,hot,0,.469,.435,.337,.044,.021);
      const b=new T.Box3(V(x-.64,0,z-.4),V(x+.64,.78,z+.4));solids.push(b);
      cases.push({root,lid,light,pos:root.position});break
    }
  }
}
function resetCaches(){
  caseToast=null;
  const deck=relics.map(o=>o.id);
  for(let i=deck.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
  const rare=Math.floor(Math.random()*cases.length);
  if(rare<deck.length){const k=deck.indexOf(22);[deck[k],deck[rare]]=[22,deck[k]]}
  cases.forEach((c,i)=>{
    c.open=false;c.lid.rotation.x=0;c.light.material=hot;
    c.item=i===rare?22:deck[i%deck.length]
  });
  for(const a of cuttable){a.open=false;a.item=deck[Math.floor(Math.random()*deck.length)]}
}
function nearestCache(){
  let found=null,best=2.85;
  for(const c of cases){
    if(c.open||Math.abs(player.pos.y-c.pos.y)>1.25)continue;
    const d=c.pos.distanceTo(player.pos);
    if(d<best&&inReach(c.pos,2.85)){best=d;found=c}
  }
  if(found)return found;
  for(const a of cuttable){
    if(a.metal||!a.g.visible||a.open)continue;
    const dest=a.b.getCenter(V()),d=dest.distanceTo(origin);
    if(d>3.25)continue;
    const ray=dest.sub(origin).normalize();
    if(ray.dot(direction)<.73)continue;
    let point=scratchRay.set(origin,ray).intersectBox(a.b,scratchPoint);
    if(point&&origin.distanceTo(point)-.01<=barrier(origin,ray,d))return a
  }
}
function searchCase(){
  look();if(takeKey()||lootPrize(nearPrize()))return true;
  const act=terminalAction();
  if(act?.kind==='loot'){useTerminal();return true}
  const c=nearestCache();if(!c)return false;
  return claimCache(c)
}
function claimCache(c){
  if(c.open)return false;
  c.open=true;c.opened=t;
  if(c.light)c.light.material=mint;
  bag[c.item]++;player.collected++;caseToast={id:c.item,end:t+2.65};
  const center=c.pos?c.pos.clone():c.b.getCenter(V());center.y+=.82;
  spark(center,hot,15,3);play('click');return true
}
function cachePose(){
  for(const c of cases)if(c.open)c.lid.rotation.x=1.99*(1-Math.pow(1-clamp((t-c.opened)/.5,0,1),3))
}
function cacheHUD(w,h,m,n){
  if(keys.has('KeyM')||player.inspect||player.cast)return;
  if(caseToast&&caseToast.end>t){
    const a=catalog[caseToast.id],y=h*.32;
    rect(32,y,238,64,ink);rect(32,y,4,64,gear[a.rank].color);
    label(a.name,46,y+18,17,gear[a.rank].color);label('已放入背包',254,y+18,12,'white','right');
    label(worth(a.id),46,y+44,16,yellow);label(a.desc,254,y+44,13,cyan,'right')
  }
  prizeHUD(m,n);
  if(!nearPrize()&&!raid.read&&!player.spin&&!player.reload&&!terminalAction()&&nearestCache()){
    rect(m-92,n+29,184,30,ink);label('F   搜索物资箱',m,n+44,15,yellow,'center')
  }
}
