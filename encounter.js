'use strict';
function createFlyer(){
  const f=soldier(scene,0,raid.z);
  raid.flyer=f;Object.assign(f,{air:true,boss:true,kind:4,maxHp:850});
  f.root.scale.setScalar(1.52);f.root.visible=false;
  for(let s of [-1,1]){
    const wing=group(f.body,s*.3,1.43,-.23);
    wing.rotation.z=-s*.47;
    for(let i=0;i<3;i++){
      const winglet=group(wing,s*(.22+i*.31),.13-i*.22,0);
      box(winglet,0x284883,0,0,0,.34,1.12,.22);
      box(winglet,ice,0,.08,.123,.09,.82,.04);
      box(winglet,ivory,0,.54,0,.32,.18,.27)
    }
    cyl(wing,iron,0,-.39,0,.17,.44);cyl(wing,ice,0,-.76,0,.02,.44,9,.144);bake(wing)
  }
  box(f.body,ice,0,1.7,.25,.38,.044,.033);
  createSiegeUnits();
  raid.bosses=[raid.boss,raid.flyer,raid.giant];
  raid.bosses.forEach((unit,i)=>unit.prize=i);
  raid.prizes=[0,1,2].map(i=>{
    const root=group(scene);
    box(root,dark,0,.42,0,1.55,.84,.9);
    for(let s of [-1,1]){
      box(root,gold,.5*s,.438,0,.138,.91,.972);
      box(root,red,0,.51,.467*s,.625,.094,.06)
    }
    box(root,0xaa2519,0,.84,0,1.6,.17,.946);bake(root);
    mesh(root,new T.OctahedronGeometry(.27),hot,0,1.36,0);
    ring3(root,.88,.024,red,0,.054,0).rotation.x=PI/2;
    root.visible=false;return {root,index:i}
  })
}
function spawnBosses(){
  const r=raid;r.activated=t;r.killed=0;
  for(const f of [r.giant,r.flyer,r.boss]){
    f.root.position.set(f.air?-5:0,f.air?3.4:0,r.z+(f.air?8.45:8.18));
    if(f.giant)f.root.position.set(0,0,r.z+2);
    if(f.tracks)setForm(f,0);
    f.root.rotation.set(0,0,0);f.root.visible=true;
    Object.assign(f,{dead:0,hp:f.maxHp,stun:0,flash:0,next:t+(f.giant?4.1:f.air?3.3:1.88)});foes.push(f)
  }
}
function bossPath(f,dt,dx,dz,dist){
  const elapsed=t-raid.activated,p=f.root.position;
  if(f.air){
    const speed=(dist>7?5.1:dist<4?-2:0)*dt/Math.max(.01,dist);
    p.x=clamp(p.x+dx*speed,-limit,limit);p.z=clamp(p.z+dz*speed,-limit,limit);
    let altitude=player.pos.y+2.5+.63*Math.sin(elapsed*2);
    for(const b of nearby(p))if(within(b,p.x,p.z,.71)&&b.min.y<altitude+3)altitude=Math.max(altitude,b.max.y+.28);
    p.y+=clamp(altitude-p.y,-dt*5,dt*9);
    if(nearby(p).some(b=>within(b,p.x,p.z,.3)&&b.min.y<p.y+2.9&&b.max.y>p.y))p.y=altitude;
  }else if(f.giant){
    p.x=2.08*Math.sin(elapsed*.52);p.z=raid.z+1.52+.65*Math.cos(elapsed*.71)
  }else{
    const cycle=elapsed%12;
    const morph=easeMotion(Math.min((cycle-3)/1.15,(10-cycle)/1.15));
    if(morph!==f.form)setForm(f,morph);
    p.x=6.9*Math.sin(elapsed*.39);p.z=raid.z+8.02+(.6-.49*morph)*Math.sin(elapsed*.78)
  }
}
function bossDead(f){
  const r=raid,box=r.prizes[f.prize],pos=box.root.position;
  const fallen=f.root.position;
  // Use a clear patch under the kill or a guaranteed accessible spot by the HQ door.
  function land(x,z){
    if(Math.max(Math.abs(x),Math.abs(z))>limit-.9)return false;
    if(r.prizes.some(other=>other.root.visible&&Math.hypot(x-other.root.position.x,z-other.root.position.z)<2.05))return false;
    if(solids.some(b=>within(b,x,z,.88)&&(b.min.y<1.8||f.air&&b.min.y<fallen.y)))return false;
    pos.set(x,0,z);return true
  }
  let placed=land(fallen.x,fallen.z);
  for(let i=0;!placed&&i<24;i++){
    const radius=2.25+2*Math.floor(i/12),a=i*PI/6;
    placed=land(fallen.x+radius*Math.sin(a),fallen.z+radius*Math.cos(a))
  }
  for(const x of [-2.5,2.5,0,-5,5])if(!placed)placed=land(x,r.z+8);
  if(!placed)pos.set(f.air?-2.5:2.5,0,r.z+8);
  box.root.visible=true;box.looted=false;play('boom');
  if(++r.killed===r.bosses.length){
    r.stage=4;r.signal.visible=true;report('三首领击败 · F 搜箱后前往绿烟',2.5)
  }else report(bossLabel(f)+'已击败 · F 搜战利品箱',2)
}
function nearPrize(){
  return raid.prizes.find(c=>c.root.visible&&inReach(c.root.position,3))
}
function lootPrize(c){
  if(!c||!c.root.visible)return false;
  const ids=[21,58+Math.floor(Math.random()*14),[52,22,65][c.index],20];
  for(const id of ids){bag[id]++;player.collected++}
  c.looted=true;c.root.visible=false;caseToast={id:ids[2],end:t+3};
  play('click');report('已拾取 4 件红品 · '+catalog[ids[1]].name,2.6);return true
}
function prizeHUD(m,n){
  if(keys.has('KeyM'))return;
  for(const c of raid.prizes)if(c.root.visible){
    marker(c.root.position.clone().add(V(0,1.9,0)),'首领宝箱  '+Math.round(player.pos.distanceTo(c.root.position))+' m','#ffce4b',m,n)
  }
  if(nearPrize()){
    rect(m-99,n+24,198,36,ink);label('F  搜取首领宝箱',m,n+42,16,yellow,'center')
  }
}
function makeCompanions(){
  companions=[];if(cfg.op!==6)return;
  for(const air of [false,true]){
    const root=group(scene),rotors=[],legs=[];
    box(root,dark,0,0,0,.61,.31,.847);
    box(root,gold,0,.163,0,.58,.114,.874);
    box(root,red,0,.043,.447,.39,.067,.061);
    cyl(root,0x483123,0,-.12,0,.174,.48,12).rotation.x=PI/2;
    for(const s of [-1,1]){
      box(root,hot,s*.31,0,0,.03,.08,.61);
      for(const k of [-1,1]){
        if(air){
          const x=s*.58,z=k*.56;
          beam(root,iron,[0,0,0],[x,.03,z],.105);ring3(root,.365,.033,gold,x,.09,z).rotation.x=PI/2;
          const rotor=group(root,x,.09,z);rotors.push(rotor);box(rotor,iron,0,0,0,.666,.033,.08)
        }else{
          const leg=group(root,.26*s,0,.293*k);legs.push(leg);
          beam(leg,gold,[0,0,0],[s*.09,-.265,-.13*k],.099);
          beam(leg,iron,[s*.09,-.265,-.13*k],[s*.13,-.479,0],.081);
          box(leg,dark,s*.13,-.46,0,.141,.081,.21)
        }
      }
    }
    if(!air){box(root,gold,0,.12,.51,.438,.336,.325);box(root,red,0,.13,.69,.319,.079,.037)}
    companions.push({root,legs,rotors,air,ttl:0});root.visible=false
  }
}
function launchPet(index){
  const a=companions[index];if(!a)return;
  a.ttl=12;a.root.visible=true;a.root.position.copy(player.pos);a.root.position.y+=index?2.5:.5;
  report(index?'炸弹无人机已升空':'机械猎犬出击');play('boost')
}
function tickCompanions(dt){
  for(const pet of companions){
    if(!pet.root.visible)continue;
    const pos=pet.root.position;let target=null,dist=42;
    for(const f of threats())if(f.hp>0&&(pet.air||!f.air)){
      const d=f.root.position.distanceTo(pos);
      if(d<dist){dist=d;target=f}
    }
    const goal=(target?target.root.position:player.pos).clone();goal.y+=pet.air?(target?1.3:2.7):.5;
    const dir=goal.sub(pos),d=dir.length();dir.normalize();
    pet.root.rotation.y=Math.atan2(dir.x,dir.z);
    if(pet.air){
      pos.addScaledVector(dir,Math.min(10*dt,d));pet.rotors.forEach(o=>o.rotation.y=t*47)
    }else{
      move(pos,'x',dir.x*dt*7,.27);move(pos,'z',dir.z*dt*7,.27);
      pet.legs.forEach((o,i)=>o.rotation.x=Math.sin(t*18)*.59*(i%3?-1:1))
    }
    pet.ttl-=dt;
    if(target&&d<1.45||pet.ttl<=0){
      pet.root.visible=false;spark(pos,amber,39,9);play('boom');
      for(const f of threats())if(f.hp>0){
        const ray=f.root.position.clone().add(V(0,1,0)).sub(pos),l=ray.length();
        if(l<6.8&&barrier(pos,ray.normalize(),l)>=l-.13)wound(f,295+soulLevel()*25)
      }
    }
  }
}


function bossLabel(f){
  if(f.air)return '空袭追猎者';
  if(f.giant)return '巨像';
  return f.form>.75?'赤枭·坦克':f.form>.01?'赤枭·变形':'赤枭·机甲'
}
function createSiegeUnits(){
  const unit=raid.boss;
  unit.tracks=[];
  for(const s of [-1,1]){
    const tread=group(unit.root);
    unit.tracks.push(tread);
    box(tread,0x181c25,0,0,0,.35,.43,1.42);
    for(let j=-2;j<=2;j++){
      cyl(tread,iron,s*.184,0,j*.259,.17,.052,10).rotation.z=PI/2;
      cyl(tread,gold,s*.214,0,j*.259,.081,.037,10).rotation.z=PI/2
    }
    for(let j=-5;j<=5;j++)for(const k of [-1,1])
      box(tread,0x414349,0,k*.213,j*.131,.38,.04,.09);
    box(tread,crimson,0,.236,0,.44,.085,1.44);
    box(tread,hot,0,.18,.725,.223,.054,.016);
    bake(tread)
  }
  const deck=unit.deck=group(unit.root);
  box(deck,0x322f39,0,0,0,1.3,.35,1.36);
  box(deck,crimson,0,.128,0,1.19,.19,1.27);
  for(const s of [-1,1]){
    box(deck,gold,.358*s,.235,.25,.087,.042,.71);
    box(deck,hot,.39*s,.06,.686,.236,.056,.02)
  }
  cyl(deck,dark,0,.239,0,.493,.17,10);
  cyl(deck,crimson,0,.427,0,.51,.27,8,.406);
  cyl(deck,iron,0,.43,.69,.116,1.27).rotation.x=PI/2;
  cyl(deck,0x211d24,0,.43,1.19,.155,.27,8).rotation.x=PI/2;
  ring3(deck,.114,.021,ember,0,.43,1.33);
  for(let j=0;j<4;j++)ring3(deck,.115,.019,gold,0,.43,.51+j*.137);
  bake(deck);
  unit.cannonFlash=mesh(deck,new T.OctahedronGeometry(.18),hot,0,.43,1.44);
  unit.cannonFlash.visible=false;
  const g=raid.giant=soldier(scene,0,raid.z);
  Object.assign(g,{giant:true,boss:true,kind:4,maxHp:1500});
  g.root.scale.set(2.48,2.14,2.48);g.root.visible=false;
  const shell=group(g.body);
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      box(shell,j===1?iron:0x719036,s*(.421+.026*j),1.538-.146*j,0,.376,.147,.62).rotation.z=-.19*s;
      box(shell,0xd0ee76,s*.48,1.54-.146*j,.325,.17,.039,.02)
    }
    cyl(shell,iron,.3*s,1.275,-.33,.184,.96,10);
    cyl(shell,0x87ac36,.3*s,1.63,-.33,.201,.2,10);
    box(shell,0x304031,s*.2,1.23,.232,.35,.38,.106).rotation.z=s*.18;
    beam(shell,0xc3f865,[s*.346,1.4,.31],[0,1.116,.36],.067)
  }
  box(shell,0x617734,0,1.85,0,.61,.18,.55);
  box(shell,0x101920,0,1.701,.26,.545,.162,.06);
  box(shell,mint,0,1.704,.295,.469,.045,.024);
  ring3(shell,.138,.028,iron,0,1.29,.37);
  mesh(shell,new T.OctahedronGeometry(.11),mint,0,1.29,.371);
  bake(shell);setForm(unit,0)
}
function setForm(f,u){
  f.form=u;
  f.cannonFlash.visible=false;
  f.body.position.y=-u*.39;
  f.body.scale.set(1+.18*u,1-.43*u,1);
  f.body.visible=u<.86;
  f.deck.visible=u>.02;
  f.deck.position.y=.39+.58*(1-u);
  f.deck.scale.set(.41+.59*u,.48+.52*u,.28+.72*u);
  f.tracks.forEach((part,i)=>{
    const s=i?1:-1;
    part.position.set(s*(.405+.196*u),1.024-.78*u,-.363+.363*u);
    part.rotation.x=(1-u)*1.33;
    part.scale.setScalar(.57+.43*u);
    f.legs[i].scale.y=1-.72*u;f.legs[i].visible=u<.69
  })
}

