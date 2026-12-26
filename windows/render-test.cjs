// Offline geometry & buffer checks. No window, event injection or saved game profile.
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..');
const assert=require('node:assert/strict');
const empty=()=>{},fake2D=new Proxy({createRadialGradient:()=>({addColorStop:empty}),createLinearGradient:()=>({addColorStop:empty})},{get:(o,k)=>o[k]||empty});
const el={classList:{add:empty,remove:empty,toggle:empty},style:{setProperty:empty},dataset:{},appendChild:empty,setAttribute:empty,getContext:()=>fake2D,firstElementChild:{}};
const memory=new Map();
const env={localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)},assert,console,THREE:require('../assets/three.min.js'),innerWidth:1920,innerHeight:1080,devicePixelRatio:1,addEventListener:empty,requestAnimationFrame:empty,document:{createElement:()=>({...el}),getElementById:()=>({...el}),addEventListener:empty}};
const source=['art','arsenal','loadout','special','performance','field','expedition','armory','combat','pilot','raid','terminal','assets/suits','department','actions','squad','encounter','foundry','deployment','viewmodel','operations','specialdraw','game'].map(n=>fs.readFileSync(path.join(root,n+'.js'),'utf8')).join('\n');
env.Audio=class {constructor(src){this.src=src;this.starts=0}pause(){this.paused=true}play(){this.starts++;this.paused=false;return Promise.resolve()}};
vm.runInNewContext(source+`
renderer={shadowMap:{},setDrawingBufferSize(){},compile(){}};
assert.equal(new Set(maps.map(m=>arrivals[m.clip])).size,5);
{
  const prev=mode;
  mode='muster';
  const a=deployment={ids:newFormation(0),changes:0};
  selectMember(6);assert.equal(a.ids[0],0);
  const steal=a.ids[1];selectMember(steal);assert.equal(a.ids[0],steal);assert.equal(a.ids[1],0);
  for(const [j,at] of aiChanges.entries()){
    const slot=1+j%2,before=a.ids[slot];
    updateMuster(at);assert.notEqual(a.ids[slot],before);assert.equal(new Set(a.ids).size,3);
    assert.equal(a.ids[0],steal)
  }
  assert.equal(pickSeconds,9);assert.equal(a.changes,4);deployment=null;mode=prev;
}
function checkSights(){
  const oldThird=third;third=true;zoom=true;smoothAim=1;
  for(const kick of [0,.63]){
    player.kick=kick;look();pose();drawHUD();rig.root.updateMatrixWorld(true);
    assert(!cameraBack&&rig.ads===1);assert.equal(cam.fov,60);
    assert(Math.abs(cam.getWorldDirection(V()).dot(direction)-1)<1e-9);
    const pos=rig.sight.lens.getWorldPosition(V());
    assert(Math.hypot(pos.x,pos.y)<1e-6);
    const ray=new T.Raycaster(V(),V(0,0,-1));
    const blocked=ray.intersectObject(rig.root,true).filter(h=>{
      if(h.object===rig.sight.lens||h.object===rig.sight.detail)return false;
      for(let o=h.object;o;o=o.parent)if(!o.visible)return false;
      return !h.object.material.transparent
    });
    assert.equal(blocked.length,0,'opaque geometry on sight axis '+gunName());
    assert(rig.armsFP.every(a=>a.scale.y>.2&&a.matrixWorld.elements.every(Number.isFinite)))
  }
  zoom=false;smoothAim=0;third=false;player.kick=0;fresh();
  for(const progress of [0,.2,.5,.75,.99]){
    player.reload=mods.reload*(1-progress);look();pose();
    if(progress===.5){
      const held=(rig.skin?rig.grip:rig.hand).position.distanceTo(rig.mag.position);
      assert(held<.139,'supporting hand lost mag');
    }
    assert(rig.hand.visible&&rig.grip.visible);
    assert(rig.hand.position.distanceTo(rig.grip.position)>.09)
  }
  third=oldThird;fresh()
}
for(let i=0;i<maps.length;i++){
  arena=maps[i];cfg.map=i;cfg.gun=i%3;cfg.op=arena.theme===1?1:0;limit=arena.radius-.36;
  enterMap();fresh();checkSights();syncBatches();
  function advance(count){for(let k=0;k<count;k++)tick(step)}
  third=true;look();pose();avatar.root.updateMatrixWorld();
  assert(cameraBack&&avatar.root.visible&&cam.position.distanceTo(origin)>2.5);
  avatar.root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
  assert(target(origin,direction,barrier(origin,direction,90)).foe===foes[1]);
  player.pos.z=arena.radius-.4;look();pose();assert(!cameraBack);
  player.pos.z=12;
  third=false;look();pose();assert(!avatar.root.visible);
  assert(cuttable.length>10);
  if(!cfg.op){
    fieldKey('ShiftLeft');advance(19);assert(Math.abs(player.pos.z)<1e-4&&player.pos.y===0);
    fresh();player.pos.set(-4,0,12);fieldKey('ShiftLeft');advance(19);
    assert(player.pos.z>7.9&&player.pos.y===0);
    fresh();fieldKey('KeyB');advance(60);assert(player.flying&&player.pos.y>2);
    fieldKey('KeyB');advance(88);assert(!player.flying&&player.ground);
    fresh();ultimate();advance(32);assert(!player.rush);advance(30);assert(player.rush>7);
    fresh();armSalvo();advance(50);armSalvo();assert(!player.chamber&&!player.shells);
    advance(110);assert(player.chamber&&!player.shells);
    armSalvo();assert.equal(player.shells,1);advance(239);assert.equal(player.shells,1);
    advance(1);assert.equal(player.shells,2);advance(239);assert.equal(player.shells,2);
    advance(1);assert.equal(player.shells,3);advance(60);assert(!player.chamber&&!player.salvo);
  }else{
    fieldKey('KeyB');fieldKey('ShiftLeft');assert(!player.slide&&!player.flying);
    fresh();player.pos.set(-4,0,10);player.pitch=-.37;look();
    const old=solids.length,box=findCover(barrier(origin,direction,3.8));assert(box);
    keys.add('KeyF');advance(93);keys.clear();assert(!box.g.visible);
    assert(!nearby(player.pos).includes(box.b)&&solids.length===old-1);
    assert(barrier(origin,direction,3.8)>3.6);
    fresh();assert(box.g.visible&&solids.length===old);
    const container=cuttable.find(a=>a.metal);for(let k=0;k<12;k++)sawCover(container);
    assert(!container.g.visible);fresh();assert(container.g.visible)
  }
  fresh();look();pose();syncBatches();
  assert(cases.length>=28);assert(cases.some(c=>c.item===22));
  console.log('Caches',cases.length);
  const c=cases[0];player.pos.copy(c.pos);player.pos.z+=1.33;
  assert(searchCase());assert.equal(total(bag),1);assert(c.open);searchCase();assert.equal(total(bag),1);
  fresh();assert(!c.open);pilotKey();assert.equal(pilot.ride,60);
  pilotKey();pilotTick(59.99);assert(pilot.ride>0);pilotTick(.01);assert.equal(pilot.ride,0);
  for(let i=0;i<27;i++){pilotTick(.1);look();pose();pilot.wrist.updateMatrixWorld();assert(pilot.wrist.matrixWorld.elements.every(Number.isFinite))}
  assert(pilot.used&&pilot.attached);pilotKey();assert(!pilot.ride&&pilot.show);fresh();assert(!pilot.used);
  look();pose();syncBatches();
  assert.equal(batches[0].count,arena.count);
  assert.equal(batches[3].count,arena.count*2);
  assert(batches.every(b=>b.instanceMatrix.array.every(Number.isFinite)));
  for(let b of solids)assert(nearby(b.getCenter(V())).includes(b));
  spark(V(),ice,400);streak(V(),V(0,1,0),hot,.1);syncBatches();
  assert.equal(fx.particles.count,256);assert.equal(fx.beams.count,1);
  t=1;syncBatches();assert.equal(fx.particles.count,0);
  // Exercise the new area independently, before the original extraction checks.
  const countBefore=solids.length;
  assert.equal(raid.rooms.length,3);assert.equal(raid.gates.length,5);
  for(const f of foes){
    assert(!solids.some(b=>b.min.y<2.02&&within(b,f.spawn.x,f.spawn.z,.33)), 'spawn '+f.spawn.toArray());
    assert(!raid.rooms.some(a=>Math.abs(a.x-f.spawn.x)<5&&f.spawn.z<-51));
  }
  // Ground connectivity, using 0.5 m cells and the player collision radius.
  function reachable(){
    const range=arena.radius*2, stride=range*2+1;
    const key=(x,z)=>(x+range)*stride+z+range;
    const blocked=new Uint8Array(stride*stride);
    for(const b of solids)if(b.min.y<1.9&&b.max.y>0){
      for(let x=Math.ceil((b.min.x-.274)*2);x<=(b.max.x+.274)*2;x++)
        for(let z=Math.ceil((b.min.z-.274)*2);z<=(b.max.z+.274)*2;z++)blocked[key(x,z)]=1
    }
    const start=key(0,24),queue=[start];blocked[start]=2;
    for(let i=0;i<queue.length;i++){
      const j=queue[i],x=Math.floor(j/stride),z=j%stride;
      if(x<=1||z<=1||x>=stride-2||z>=stride-2)continue;
      for(let a of [j-1,j+1,j-stride,j+stride])if(!blocked[a]){
        queue.push(a);blocked[a]=2
      }
    }
    return p=>blocked[key(Math.round(p.x*2),Math.round(p.z*2))]===2
  }
  const before=reachable();
  for(const p of [raid.locker,raid.gate,raid.lz,raid.rooms[0].point,...foes.map(f=>f.spawn)])
    assert(before(p),'unreachable '+p.toArray());
  assert(!before(raid.rooms[2].point));
  for(const a of raid.rooms){
    assert(!before(a.cache));assert(before(a.gate.pos.clone().add(V(0,0,1.4))));
    player.pos.set(a.x,0,-49.8);useAccess();assert(!a.gate.progress);
    assert(barrier(V(a.x,1,-49.8),V(0,0,-1),5)<2);
    for(let n=0;n<50;n++)slidePlayer(player.pos,0,-.09);
    assert(player.pos.z>-51)
  }
  for(let s of [-1,1])for(let d of [-1,1]){
    const run=d<0?12:17; player.pos.set(14*s,0,-38+run*d);assert(before(player.pos),'blocked '+player.pos.toArray());
    for(let j=0;j<run*10;j++)slidePlayer(player.pos,0,-.1*d);
    assert.equal(player.pos.y,4);
    for(let j=0;j<140;j++)slidePlayer(player.pos,-s*.1,0);
    assert(Math.abs(player.pos.x)<.01&&supported(player.pos))
  }
  for(let g of raid.gates.filter(g=>!g.room)){
    player.pos.copy(g.pos);player.pos.z+=1.5;assert(before(player.pos),'blocked '+player.pos.toArray());
    useAccess();terminalTick(.5);assert(g.open)
  }
  player.hp=17;player.shield=0;
  player.ground=true;
  function readAt(point,seconds){
    player.pos.copy(point);player.ground=true;keys.add('KeyX');useAccess();assert(raid.read);
    terminalTick(seconds-.02);assert(raid.read);terminalTick(.02);keys.clear();assert(!raid.read)
  }
  for(const a of raid.rooms){
    player.pos.copy(a.point);
    if(a.id==='B'){player.pos.y=0;useAccess();assert(!a.taken);player.pos.y=4}
    down=a.required-1;useAccess();assert(!a.taken&&!raid.read);
    down++;keys.add('KeyX');useAccess();terminalTick(1);assert(raid.read);
    keys.clear();terminalTick(.02);assert(!raid.read&&!a.taken);
    readAt(a.point,a.seconds);assert(a.taken&&!a.token.visible,a.id+' '+notice+' '+inReach(a.point,2.25));
    if(a.id==='A'){
      player.pos.set(0,0,-49.8);useAccess();assert(!raid.rooms[1].gate.progress)
    }
    player.pos.set(a.x,0,-49.8);useAccess();terminalTick(.5);
    assert(a.gate.open&&!solids.includes(a.gate.wall));
    assert.equal(barrier(V(a.x,1,-49.8),V(0,0,-1),5),5);
    for(let j=0;j<60;j++)slidePlayer(player.pos,0,-.1);
    assert(player.pos.z<-55);useAccess();useAccess();
    assert(a.claimed&&bag[a.part]===1);
  }
  const after=reachable();
  assert(after(raid.rooms[2].point)&&raid.rooms.every(a=>after(a.cache)));
  assert.equal(player.hp,100);assert.equal(player.stock,6);assert.equal(player.shield,60);
  assert.equal(total(bag),3);assert.equal(player.collected,3);assert.equal(raid.stage,0);
  keys.add('KeyM');look();pose();drawHUD();keys.clear();
  const savedBefore=total(vault);bankBag();assert.equal(total(vault),savedBefore+3);
  fresh();assert.equal(solids.length,countBefore);
  assert(raid.gates.every(g=>!g.open&&g.wall.min.y===0&&solids.includes(g.wall)));
  assert(raid.rooms.every(a=>!a.taken&&!a.claimed&&a.chest.visible));
  assert.equal(total(bag),0);
  summon();helper.root.updateMatrixWorld();helper.root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
  console.log(arena.name,'navigation, stairs, cards, locked supplies and reset passed');



  assert.equal(raid.units.length,3);assert.equal(raid.support.length,3);assert.equal(raid.rivals.length,6);
  for(const a of [...raid.rivals,...raid.support]){
    assert(a.id<6&&a.level===1&&a.hp===60);
    assert(!solids.some(b=>b.min.y<1.9&&b.max.y>.001&&within(b,a.root.position.x,a.root.position.z,.27)));
  }
  const rival=raid.rivals[0];rival.root.position.set(0,0,11);
  assert.equal(target(V(0,1,12),V(0,0,-1),1.5).foe,rival);
  wound(rival,70);assert(!rival.root.visible);assert.equal(down,0);
  const chest=cases[0];ally.root.position.copy(chest.pos);ally.root.position.z+=1.6;player.pos.copy(ally.root.position);
  t=2;for(let n=0;n<80;n++){t+=step;partnerOrders(ally,step)}
  assert(chest.open);assert.equal(raid.recovered,1);assert.equal(total(bag),1);assert(!claimCache(chest));
  fresh();for(const f of foes)wound(f,999);
  sendPartner();assert.equal(ally.task.kind,'取卡');
  for(let n=0;n<850&&raid.stage===1;n++){t+=step;partnerTick(ally,step)}
  assert.equal(raid.stage,2);
  player.pos.copy(raid.gate);player.pos.z+=1.3;ally.root.position.copy(player.pos);
  sendPartner();assert.equal(ally.task.kind,'刷门');
  for(let n=0;n<600&&raid.stage===2;n++){t+=step;partnerTick(ally,step)}
  assert.equal(raid.stage,3);fresh();
  const stored=total(vault);
  assert(solids.includes(raid.wall));assert(!raid.signal.visible);
  player.pos.copy(raid.gate);useAccess();assert.equal(raid.stage,0);
  for(const f of foes)wound(f,999);
  assert.equal(raid.stage,1);assert.equal(loot.filter(l=>l.root.visible).length,arena.count);
  assert.equal(new Set(loot.slice(0,-1).map(l=>l.id)).size,arena.count);
  for(const l of loot.slice(0,-1)){player.pos.copy(l.root.position);collectGear()}
  assert.equal(total(bag),arena.count);
  assert.equal(cardsHeld(),0);assert(raid.card.visible);
  player.pos.copy(raid.locker);
  if(i===0)useAccess();else assert(searchCase());
  assert.equal(raid.stage,2);assert(!takeKey());
  assert.equal(total(vault),stored);player.pos.copy(raid.gate);useAccess();assert.equal(raid.stage,3);
  assert(!solids.includes(raid.wall));assert(foes.at(-1)===raid.boss);
  assert.equal(raid.bosses.length,3);assert.equal(raid.prizes.length,3);
  assert(attackDamage(raid.giant)<attackDamage(raid.flyer));
  const prior=t;
  for(let j=0;j<100;j++){
    t=prior+j*.17;bossPath(raid.boss,step);
    if(j===31){assert.equal(raid.boss.form,1);assert(raid.boss.deck.visible&&!raid.boss.body.visible);assert.equal(attackDamage(raid.boss),36)}
    if(j===62){assert.equal(raid.boss.form,0);assert(raid.boss.body.visible)}
    const q=raid.boss.root.position;
    if(j===31){
      assert(target(V(q.x,1.21,q.z+2),V(0,0,-1),3).foe===raid.boss);
      assert(target(V(q.x,2.26,q.z+2),V(0,0,-1),3).foe!==raid.boss)
    }
    assert(!solids.some(b=>b.min.y<2&&within(b,q.x,q.z,.55)),'patrol '+q.toArray());
  }
  t=prior;bossPath(raid.boss,step);player.yaw=Math.atan2(player.pos.x,player.pos.z-raid.boss.root.position.z);
  third=false;look();pose();syncBatches();drawHUD();
  assert(target(origin,direction,barrier(origin,direction,35)).foe===raid.boss);
  assert.equal(attackDamage(raid.boss),24);wound(raid.boss,600);assert.equal(raid.boss.hp,740);wound(raid.boss,400);assert.equal(attackDamage(raid.boss),30);
  wound(raid.boss,2000);assert.equal(raid.stage,3);assert(!raid.signal.visible);
  assert(raid.flyer.root.visible);wound(raid.flyer,2000);assert.equal(raid.stage,3);assert(!raid.signal.visible);
  wound(raid.giant,2000);assert.equal(raid.giant.hp,300);wound(raid.giant,500);assert.equal(raid.stage,4);assert(raid.signal.visible);
  for(const c of raid.prizes){
    assert(!solids.some(b=>b.min.y<1.6&&within(b,c.root.position.x,c.root.position.z,.8)));
    assert(c.root.visible);player.pos.copy(c.root.position);assert(searchCase());assert(!c.root.visible);assert(!lootPrize(c))
  }
  assert.equal(bag[21],3);
  player.pos.copy(raid.lz);advance(590);assert.equal(raid.stage,4);
  player.pos.x=4;advance(1);assert.equal(raid.hold,0);
  player.pos.x=0;advance(599);assert.equal(raid.stage,4);advance(1);
  assert.equal(raid.stage,5);assert.equal(total(vault),stored);look();pose();drawHUD();
  assert(chosenClips[0]===defaultScore&&defaultScore.src===bundledClip);
  assert.equal(defaultScore.starts,i+1);assert.equal(defaultScore.currentTime,0);assert.equal(defaultScore.volume,.6);
  advance(660);look();pose();drawHUD();assert.equal(raid.boarded,0);
  advance(180);look();pose();drawHUD();assert.equal(raid.boarded,3);assert(!ally.root.visible&&!wingman.root.visible);
  advance(1320);look();pose();drawHUD();assert(raid.parked);assert.equal(raid.ship.position.y,1.66);
  const rotorStop=raid.blades.rotation.y;
  advance(extractionSeconds*120-2161);look();pose();assert.equal(rotorStop,raid.blades.rotation.y);assert.equal(raid.stage,5);assert(!defaultScore.paused);
  advance(1);assert.equal(mode,'won');assert.equal(raid.stage,6);assert(!defaultScore.paused);
  assert.equal(defaultScore.volume,.6);assert.notEqual(effectsClip,bundledClip);
  assert.equal(total(bag),0);assert.equal(total(vault),stored+arena.count+12);
  bankBag();assert.equal(total(vault),stored+arena.count+12);
  vault.fill(0);restoreVault();assert.equal(total(vault),stored+arena.count+12);
  fresh();assert(defaultScore.paused);assert.equal(foes.length,arena.count);assert(solids.includes(raid.wall));
  summon();helper.root.updateMatrixWorld();helper.root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
  console.log(arena.name, 'guard batches',batches.length, 'guard count',foes.length)
}
for(let op=2;op<6;op++){
  cfg.op=op;fitted.splice(0,7,2,5,8,11,14,17,21);
  enterMap();fresh();assert.equal(MAG,54);assert.equal(player.shield,80);
  player.hp=22;ultimate();tick(step);tick(step);showTeam();showStore(true);showStore(false);
  assert(player.effect>0);if(op===2)assert(player.hp>=82);
  if(op===3)assert.equal(player.shield,200);if(op===4)assert(player.effect>14&&!player.scan);
  if(op===5){shoot();assert.equal(player.ammo,MAG)}
  third=true;look();pose();syncBatches();drawHUD();avatar.root.updateMatrixWorld();
  avatar.root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
}
mode='bag';newBag();autoBank=false;raid.banked=false;
bag[4]=3;bag[18]=1;const oldTotal=total(vault);
assert(transfer(0,0,201));assert(!transfer(0,0,201));assert.equal(queued[4],1);assert.equal(total(vault),oldTotal);
assert(transfer(1,201));assert.equal(queued[4],0);assert(transfer(0,1,201));bankBag();
assert.equal(total(safePack),3);assert.equal(total(vault),oldTotal+1);
mode='menu';assert(transfer(0,0,224));assert.equal(vaultCells[224],4);
assert(transfer(1,224));transferAll();assert.equal(total(safePack),0);assert.equal(total(vault),oldTotal+4);
restoreVault();assert.equal(total(vault),oldTotal+4);assert.equal(vaultCells[201],4);
assert.equal(Object.keys(vaultCells).length,total(vault));showManual();showParts(false);
const initial=earned;mode='bag';fresh();autoBank=true;bag[22]=1;bag[23]=2;bankBag();
assert.equal(earned-initial,relics[0].value+2*relics[1].value);
const saved=earned;mode='menu';const cell=Number(Object.keys(vaultCells).find(k=>vaultCells[k]===22));
assert(transfer(1,cell));restoreVault();transferAll();assert.equal(earned,saved);
assert(transfer(1,Number(Object.keys(vaultCells).find(k=>vaultCells[k]===22))));assert(transfer(0,0));assert.equal(earned,saved);
funds.gold=1;
for(let op=0;op<7;op++){
  assert.equal(specialties[op].filter((_,k)=>offensive(op,k)).length,2);
  cfg.op=op;enterMap();fresh();pilotKey();assert(pilot.used);look();pose();drawHUD();
  fieldKey('KeyT');look();pose();assert(pilot.partner);fieldKey('KeyT');look();pose();assert(pilot.cockpit.visible);
  pilotShoot();assert(pilot.shot>0);
  fresh();third=second=false;switchView();assert(third&&!second);switchView();assert(!third&&second);look();pose();assert(cameraBack);switchView();assert(!third&&!second);
  for(let j=0;j<emotes.length;j++){startMotion(j);player.motion.born=t-1;look();pose();avatar.root.updateMatrixWorld();assert(avatar.root.matrixWorld.elements.every(Number.isFinite))}
  player.motion=null;drawKnife('Digit3');assert(player.knife);slash();assert(player.slash>0);player.bladeShow=4;look();pose();assert(blade.hand.visible);drawKnife('Digit1');assert(!player.knife);
  for(let k of [1,3,2,0]){
    fresh();activateSkill(k);tick(step);
    assert(player.skillCD[k]||player.ultCD||player.loading);
    look();pose();drawHUD()
  }
}
for(let op=0;op<7;op++){
  cfg.op=op;fresh();player.effect=9;player.rush=0;
  assert.equal(player.maxHp,op===6?200:100);
  assert.equal(primaryFactor(),op===6?1.8:op===4?1.5:1);
  assert.equal(damageScale(foes[0]),op===6?.6:op===3?.5:1);
}
for(let lv=1;lv<=5;lv++){
  funds.gold=lv;fresh();third=false;
  assert.equal(player.hp,180+lv*20);
  const foe=foes[1];foe.hp=10000;foe.root.position.set(0,0,9);player.pitch=-.19;
  shoot();assert(Math.abs(10000-foe.hp-34*gear[player.rank].power*mods.power*(17+lv)/10)<.0001);
  let hp=foe.hp;drawKnife('Digit3');slash();assert.equal(hp-foe.hp,180+20*lv);
  hp=foe.hp;activateSkill(0);assert.equal(hp-foe.hp,270+30*lv);
  activateSkill(1);assert(companions[0].root.visible);
  activateSkill(2);assert(companions[1].root.visible);
  activateSkill(3);assert(Math.abs(damageScale(foe)-.21)<.0001);
  third=true;player.bladeShow=3;look();pose();assert(blade.hand.visible);
}
console.log('Independent suit, primary damage, chainsaw, blast, pets and armor passed at all five levels');
const cash=credits();funds.gold=0;buyUpgrade(8);assert.equal(credits(),cash-5000000);buyUpgrade(8);buyUpgrade(6);buyUpgrade(7);assert.equal(credits(),cash-5000012);
console.log('Asset accounting, upgrades, 28 skills, 24 emotes, 3 views and 7 ride/watch rigs passed');
console.log('Extraction, inventory, fittings and 7 suits passed');
{
  const get=document.getElementById,inputs={},released=[];
  document.getElementById=k=>inputs[k]??=(get(k));
  globalThis.URL={createObjectURL:x=>x.name,revokeObjectURL:x=>released.push(x)};
  globalThis.Audio=class {constructor(src){this.src=src} pause(){this.paused=true} play(){this.triggered=true;return Promise.resolve()}};
  setupTeam();
  const active=cfg.op,beforeSkin=credits();
  setupBladePage();showBlades();
  assert.equal(knifeNames.length,13);
  for(let i=0;i<knifeNames.length;i++){
    inputs.bladeGrid.onclick({target:{closest:()=>({dataset:{blade:String(i)}})}});
    assert.equal(chosenKnife(),i);
    assert.equal(JSON.parse(localStorage.getItem(saveName)).knife,i+1);
    const m=knifeModel(new T.Group(),knifeShape(i),cfg.op);
    m.updateMatrixWorld(true);m.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
    if(i===6)assert(!!m.getObjectByName('chain'))
  }
  for(let op=0;op<7;op++){
    cfg.op=op;const best=bladeStats(12);
    for(let j=0;j<12;j++){
      const alt=bladeStats(j);assert(best.speed<alt.speed&&best.power>alt.power)
    }
  }
  cfg.op=0;enterMap();fresh();drawKnife('Digit3');
  const dummy=foes[1];dummy.root.position.set(0,0,9);dummy.hp=100000;player.pitch=-.19;
  ally.search=wingman.search=100;
  for(let j=0;j<120;j++){squadTick(step);shoot()}
  assert.equal(100000-dummy.hp,4800);
  cfg.op=active;equipBlade(0);assert.equal(chosenKnife(),cfg.op);enterMap();fresh();
  for(const f of foes)f.hp=0;
  wingman.search=100;
  const mark=foes[1];mark.hp=10000;mark.root.position.set(1.95,0,7);
  ally.root.position.set(1.95,0,14.84);ally.search=0;
  const wall=new T.Box3(V(.4,0,9),V(3.5,5,10));solids.push(wall);
  squadTick(step);assert.equal(mark.hp,10000);assert.equal(ally.round,1);
  solids.pop();ally.search=0;squadTick(step);
  assert.equal(mark.hp,9957);assert.equal(ally.round,0);assert.equal(ally.reload,chamberTime);
  for(let count=1;count<=24;count++){
    for(let j=0;j<161;j++)squadTick(step);
    assert.equal(mark.hp,10000-count*43);assert.equal(ally.round,0);
    squadTick(step);assert.equal(mark.hp,10000-(count+1)*43)
  }
  mark.hp=0;
  for(let j=0;j<163;j++)squadTick(step);
  assert.equal(ally.round,1);assert.equal(ally.reload,0);
  mark.hp=1000;mark.root.position.y=5;ally.search=0;squadTick(step);assert.equal(mark.hp,957);
  fresh();assert.equal(ally.round,1);assert.equal(ally.reload,0);
  for(const f of foes)f.hp=0;
  const testFoe=foes[1];testFoe.root.position.set(0,0,8);testFoe.hp=999;
  ally.search=wingman.search=0;squadTick(step);
  assert.equal(testFoe.hp,999-86);assert.equal(wingman.round,0);assert.equal(ally.round,0);
  assert.notEqual(wingman.id,ally.id);assert(wingman.root.position.x<0&&ally.root.position.x>0);
  fresh();console.log('Independent 2-partner fire and 9-second formation changes passed');
  console.log('Dawn blade 10 hits/s, best stats for 7 operators, cover, 25 single shots and airborne aim passed');
  fresh();player.hp=10;fieldHeal();combatTick(.5);fire=true;combatTick(.02);fire=false;
  assert.equal(player.kits,2);assert.equal(player.hp,10);
  fieldHeal();combatTick(2.01);assert.equal(player.kits,1);assert.equal(player.hp,85);
  console.log('13 blade selections, geometry, field healing and cancellation passed');
  showTeam();
  for(let i=0;i<6;i++){
    assert(inputs.roster.innerHTML.includes('class="skinUp" data-skin="'+i+'"'));
    for(let level=2;level<=5;level++){
      inputs.roster.onclick({target:{closest:selector=>selector==='[data-skin]'?{dataset:{skin:String(i)}}:null}});
      assert.equal(funds.levels[i],level);
      assert.equal(JSON.parse(localStorage.getItem('rift-style-v1')).levels[i],level);
      assert.equal(cfg.op,active);assert(!inputs.departmentPage.hidden)
    }
    buyUpgrade(i);assert.equal(funds.levels[i],5);
  }
  assert.equal(credits(),beforeSkin-24);
  mode='play';
  for(const m of ['play','bag','emotes']){
    mode=m;
    for(let j=0;j<=5;j++){raid.stage=j;assert(musicLevel()>0)}
  }
  mode='play';raid.stage=4;const gameplay=musicLevel();
  raid.stage=5;assert(musicLevel()<gameplay&&musicLevel()>0);
  mode='won';assert.equal(musicLevel(),0);
  mode='menu';changeMusic(40,false);assert.equal(musicLevel(),0);assert(!muted);
  changeMusic(40,true);assert.equal(musicLevel(),.4);
  assert.equal(JSON.parse(localStorage.getItem('rift-bgm-v1')).volume,40);
  console.log('All six ordinary skin buttons upgrade to level 5 and persist, music levels verified');
  setupClips();
  inputs.previewScore.onclick();assert(previewingScore&&!defaultScore.paused);
  inputs.previewScore.onclick();assert(!previewingScore&&defaultScore.paused);
  const select=(k,name)=>inputs[k].onchange({target:{files:[{name}]}});
  select('scoreFile','a');select('speechFile','b');select('scoreFile','c');
  assert.equal(released[0],'a');assert.equal(chosenClips[0].src,'c');
  assert.equal(chosenClips[1].src,'b');assert(!chosenClips.some(s=>s.triggered));
  playClips();assert(chosenClips.every(s=>s.triggered));
  assert.equal(chosenClips[0].volume,.22);assert.equal(chosenClips[1].volume,1);
  inputs.restoreScore.onclick();assert(chosenClips[0]===defaultScore);assert.equal(released.at(-1),'c');
  document.getElementById=get;
  console.log('Audio selection, replacement and extraction triggers passed (mock player)');
}
{
 const prevOp=cfg.op,prevGun=cfg.gun;
 const counts=[0,0,0],names=new Set(),serials=new Set();
 const mockStudio=buildCarousel();
 mockStudio.spinning=true;mockStudio.drag=0;
 mockStudio.model=makeM7(mockStudio.frame,109);
 for(let sec=0;sec<23;sec+=.25){
   studioPose(mockStudio,sec);
   mockStudio.frame.updateMatrixWorld();
   assert(mockStudio.frame.matrixWorld.elements.every(Number.isFinite));
   if(sec>13)assert(mockStudio.frame.visible);
 }
 disposeStudio(mockStudio.world);
 const saveHook=localStorage.setItem;
 localStorage.setItem=()=>{throw Error('store unavailable')};
 assert.throws(drawEdition);assert.equal(collection.owned.length,0);localStorage.setItem=saveHook;
 for(let i=0;i<poolSize;i++){
   const n=drawEdition(),e=edition(n);
   names.add(e.name);serials.add(e.serial);counts[e.grade]++;
 }
 assert.equal(names.size,360);assert.equal(serials.size,360);assert.equal(drawEdition(),null);
 assert.equal(counts.join(','),'216,108,36');
 assert.equal(JSON.parse(localStorage.getItem(collectionKey)).owned.length,360);
 equipM7(109);assert.equal(JSON.parse(localStorage.getItem(collectionKey)).equipped,109);
 assert.equal(activeFinish(),109);cfg.gun=prevGun;
 rangePanel(0);
 for(let op=0;op<7;op++){
   fitted[0]=op<4?op-1:-1;
   training.skin=op?op*47:0;cfg.gun=0;cfg.op=op;third=second=false;enterMap();fresh();
   assert.equal(foes.length,5);assert.equal(rig.skin.n,training.skin);
   checkSights();
   fire=false;shoot();assert.equal(training.hits,1);
   for(let k=0;k<4;k++){
     fresh();activateSkill(k);tick(step);look();pose();syncBatches();drawHUD();
     assert(player.skillCD.every(x=>!x))
   }
   fresh();inspect();assert.equal(player.inspect,18.2);
   for(let j=0;j<18;j++){
     player.inspect=18.2-j;look();pose();drawHUD();rig.root.updateMatrixWorld();
     assert(rig.root.matrixWorld.elements.every(Number.isFinite))
   }
   fresh();wound(foes[0],800);assert(!foes[0].root.visible);
   for(let j=0;j<112;j++)tick(step);
   assert(foes[0].root.visible&&foes[0].hp===300&&training.down===1);assert.equal(down,0);
 }
 exitRange();assert.equal(cfg.op,prevOp);assert.equal(cfg.gun,prevGun);
 enterMap();fresh();tick(step);look();pose();drawHUD();assert(raid.bosses.length===3);
 console.log('Viewmodel checks passed: clear optics, sight alignment during fire, reload contact and wrist transforms');
 console.log('Verified 360 unique draws, grade counts, range resets, 7 operator skills, shots, M7 poses and return to raid')
}
for(const p of pools){
  for(let k=0;k<8;k++){const prize=rollPart(p);assert.equal(prize===7,k===7);loadPools();assert.equal(p.order.length,k+1)}
  assert.equal(new Set(p.order).size,8);assert.equal(kitBits(p.id),255);assert.equal(rollPart(p),null);
  cfg.op=p.id;enterMap();fresh();checkSights();look();pose();drawHUD();
  savePool(p,p.order,false);assert.equal(kitBits(p.id),0)
}
console.log('4 cosmetic pools, 8 unique draws per pool, persistence, switching and equipped optics passed');
for(let i=0;i<250;i++)framePacing(.03);
assert(detail>1);console.log('Adaptive budget check passed');
`,env)
