'use strict';
let raid;
const mint=unlit(0x3dff99),guardNames=['突击兵','侦察兵','重装兵','工程兵'];
function buildRaidMap(base,solid){
  const R=arena.radius,z=8-R,face=z+6;
  raid={gate:V(2.6,0,face+.8),locker:V(-2,0,-4),lz:V(0,0,R-8),z,uniforms:[],stage:0};
  const concrete=[0xb99b75,0xb4cadd,0x383e63][arena.theme],accent=[0xd6561b,0x267294,0xa948a0][arena.theme];
  // Perimeter homes have a clear central route and offset interior cover.
  function block(x,z,floors){
    const h=3.6*floors;
    for(let s of [-1,1]){
      solid(concrete,x+s*6.8,h/2,z,.4,h,12);
      for(let j of [-1,1])solid(concrete,x+j*4.3,1.8,z+5.8*s,5.4,3.6,.4);
      solid(iron,x,3.16,z+5.8*s,3.2,.88,.4);
      box(base,dark,x,2.78,z+6.26*s,3.7,.21,.68);
      box(base,accent,x,2.74,z+6.62*s,3.45,.14,.04);
      solid(iron,x+3.8*s,.65,z+1.8*s,3.6,1.3,1.2);
      box(base,accent,x+3.8*s,1.22,z+1.8*s,3.64,.14,1.24);
      for(let i=0;i<floors;i++){
        const y=i*3.6;
        for(let j of [-1,1]){
          box(base,dark,x+4.3*j,y+1.82,z+6.02*s,3.65,1.45,.07);
          for(let k of [-1,1])box(base,(i+j+k)%3?0x365269:0xe5c581,x+4.3*j+k*.85,y+1.82,z+6.07*s,1.59,1.23,.04);
          box(base,iron,x+7.02*s,y+1.9,z+2.82*j,.08,1.63,5.1);
          for(let k=-1;k<=1;k++)box(base,k?0x233747:0x8fb1c8,x+7.07*s,y+1.9,z+2.82*j+k*1.62,.04,1.4,1.5)
        }
        box(base,accent,x,y+3.49,z+6.06*s,14.14,.19,.15)
      }
    }
    solid(iron,x,3.6,z,14.3,.2,12.3);
    if(floors>1){solid(concrete,x,(h+3.6)/2,z,14,h-3.6,12);solid(iron,x,h,z,14.3,.2,12.3)}
    solid(dark,x+3,h+.53,z-1,2.5,.86,2);
    for(let i=0;i<6;i++)box(base,iron,x+3,h+.2+i*.12,z+.03,2.38,.06,.12);
    cyl(base,iron,x+3,h+1,z-1,.7,.13,12)
  }
  for(let s of [-1,1]){
    for(let i=0;i<6;i++){
      if(arena.theme===1&&i%2===0||arena.theme===2&&s<0&&i>1&&i<5)continue;
      block(s*(R-11),(i-2.5)*(R-12)/2.5,1+(i+arena.theme+(s+1))%3)
    }
    for(let d of [-1,1])for(let x of [19,42])block(s*x,d*(R-9),2+(s===d?1:0));
    for(let z of [[-45,0,36],[-25,22],[-46,-18,46]][arena.theme])block(s*46,z,1+(arena.theme+Math.abs(z))%3);
    for(let i=-16;i<=16;i++)box(base,white,s*(R-21),.008,i*4,.15,.014,2)
  }
  // Sealed command post. The gate is a separate collider so flight cannot bypass it.
  solid(dark,0,3,z-6,16,6,.45);
  solid(iron,0,6,z,16.5,.42,12.5);
  for(let s of [-1,1]){
    solid(iron,7.8*s,3,z,.4,6,12);
    solid(concrete,5*s,3,face,6,6,.44);
    box(base,dark,4.9*s,3.65,face+.25,5.61,1.08,.14);
    for(let j=-2;j<=2;j++)box(base,0x435567,4.9*s+j,3.65,face+.33,.87,.82,.05);
    for(let x of [2.2,7.6])box(base,dark,s*x,2.9,face+.28,.4,5.8,.25);
    for(let j=0;j<4;j++){
      const zz=z-4.5+j*3;
      box(base,0x232731,7.32*s,2.9,zz,.54,5.8,.5);
      box(base,red,7.02*s,3,zz,.07,3.3,.14);
      box(base,iron,s*4,5.55,zz,7.8,.5,.4);
      box(base,hot,s*3.9,5.28,zz,4,.05,.2)
    }
    for(let j=0;j<6;j++)box(base,0xff9125,s*2.06,.02,face-1.9*j,.18,.02,1.46);
    solid(dark,5*s,.67,z+1,2.6,1.34,1.4);
    box(base,accent,5*s,1.29,z+1,2.68,.16,1.48);
    box(base,crimson,s*5,2.75,z-5.71,2,5,.12);
    for(let j=0;j<3;j++)beam(base,gold,[s*5-.74,3+j*.47,z-5.6],[s*5,2.54+j*.47,z-5.6],.13)
  }
  solid(iron,0,5,face,4,2,.44);
  sign(base,'HQ  /  07',0,5,face+.29,4.1,1.27,'#fff3d4','#aa3425');
  sign(base,'WARDEN',0,3.8,z-5.7,5,1.4,'#ffbf55','#101823');
  raid.door=group(scene);
  raid.door.add(solid(0x293444,0,2,face,4,4,.4));
  raid.wall=solids.at(-1);
  for(let j=0;j<9;j++)box(raid.door,iron,0,j*.42+.21,face+.214,3.96,.32,.042);
  for(let s of [-1,1])beam(raid.door,gold,[1.9*s,3.52,face+.27],[0,2.17,face+.27],.18);
  bake(raid.door);
  box(base,dark,2.64,1.43,face+.4,.83,1.19,.44);
  const light=new T.PointLight(0xffd5b6,57,14,1.8);light.position.set(0,4.35,z+.8);scene.add(light);
  raid.reader=box(scene,red,2.64,1.54,face+.63,.56,.57,.052);
  box(base,iron,2.64,1.07,face+.66,.61,.08,.08);
  const chest=group(scene,...raid.locker.toArray());
  box(chest,iron,0,.38,0,1.44,.73,.86);
  box(chest,0x131f2c,0,.753,0,1.53,.18,.94);
  for(let s of [-1,1]){
    box(chest,gold,s*.49,.44,0,.14,.835,.97);
    box(chest,dark,s*.49,.59,.502,.23,.29,.08)
  }
  bake(chest);
  raid.chest=chest;raid.lock=box(chest,red,0,.56,.46,.48,.13,.1);
  const card=group(chest,0,1.27,0);
  box(card,gold,0,0,0,.76,.48,.04);
  for(let s of [-1,1]){
    box(card,dark,0,.09,s*.022,.76,.095,.01);
    box(card,hot,-.2,-.076,s*.022,.174,.116,.012)
  }
  raid.card=card;
  makeLanding(base)
}
function makeLanding(base){
  const z=raid.lz.z;
  cyl(base,0x35404b,0,.008,z,4.8,.032,48);
  ring3(base,4.35,.071,white,0,.054,z).rotation.x=PI/2;
  for(let s of [-1,1])box(base,white,s*1.25,.04,z,.52,.027,4.3);
  box(base,white,0,.04,z,2.5,.027,.55);
  const signal=group(scene,0,0,z);raid.signal=signal;
  ring3(signal,3,.06,mint,0,.08,0).rotation.x=PI/2;
  const tx=materialMap(128,128,c=>{
    const grad=c.createRadialGradient(64,64,0,64,64,64);
    grad.addColorStop(0,'#ffffff');grad.addColorStop(.48,'#ffffff8a');grad.addColorStop(1,'#ffffff00');
    c.fillStyle=grad;c.fillRect(0,0,128,128)
  }).map;
  raid.smoke=[];
  for(let s of [-1,1]){
    cyl(signal,dark,3.3*s,.21,0,.18,.42);
    cyl(signal,mint,3.3*s,.46,0,.157,.09);
    for(let j=0;j<12;j++){
      const p=new T.Sprite(new T.SpriteMaterial({map:tx,color:j%2?0x32ff71:0x00c954,transparent:true,depthWrite:false}));
      signal.add(p);raid.smoke.push(p)
    }
  }
  const heli=group(scene),glass=0x175176;raid.heli=heli;
  mesh(heli,new T.SphereGeometry(1,16,10),0x273639,0,0,.17).scale.set(1.29,1.23,2.72);
  mesh(heli,new T.SphereGeometry(1,16,10),glass,0,.19,1.49).scale.set(1.15,.96,1.44);
  beam(heli,dark,[0,1.18,1.24],[0,.45,2.96],.121);
  beam(heli,dark,[0,.45,2.96],[0,-.6,2.32],.118);
  box(heli,iron,0,.94,-.47,1.74,.62,2.8);
  box(heli,dark,0,-.76,0,1.84,.65,3.17);
  for(let s of [-1,1]){
    box(heli,iron,s*1.14,-.06,-.34,.17,1.56,2.24);
    box(heli,glass,s*1.235,.27,-.21,.064,.68,1.55);
    box(heli,gold,s*1.24,-.4,-.34,.055,.17,2.25);
    cyl(heli,iron,s*.86,.89,-.74,.381,2.59).rotation.x=PI/2;
    cyl(heli,dark,s*.86,.89,-2.06,.28,.09).rotation.x=PI/2;
    beam(heli,iron,[s*1.29,-1.59,-1.9],[s*1.29,-1.59,1.9],.127);
    for(let d of [-1,1])beam(heli,dark,[s*.72,-.69,d],[s*1.29,-1.59,d],.137);
    beam(heli,iron,[s*1.29,-1.59,1.9],[s*1.29,-1.33,2.36],.127);
    box(heli,s===1?red:mint,s*1.31,.22,-1.35,.1,.14,.2)
  }
  beam(heli,iron,[0,.06,-1.33],[0,.76,-7.1],.55,.57);
  beam(heli,dark,[0,.69,-6.61],[0,2.5,-7.4],.22,.78);
  box(heli,gold,0,1,-5.95,3,.14,.63);cyl(heli,dark,0,1.49,-.12,.21,.81);
  bake(heli);
  raid.rotor=group(heli,0,1.94,-.12);raid.tail=group(heli,.4,1.51,-6.98);
  for(let i=0;i<4;i++){
    const arm=group(raid.rotor);arm.rotation.y=i*PI/2;
    box(arm,dark,0,0,3.32,.31,.064,6.66);box(arm,gold,0,0,6.33,.32,.076,.23)
  }
  for(let i=0;i<2;i++)box(raid.tail,dark,0,0,0,.08,2.22,.154).rotation.x=i*PI/2;
  bake(raid.rotor);bake(raid.tail);
  heli.traverse(o=>o.castShadow=false)
}

function deployRaid(){
  for(let k=0;k<4;k++){
    const g=group(scene),trim=[0xcc4932,0x36a799,0xe9a93c,0x538ee7][k];
    for(let s of [-1,1]){
      box(g,trim,.357*s,1.425,0,k===2?.29:.245,k===2?.29:.12,.383).rotation.z=-s*.25;
      box(g,trim,.28*s,1.76,0,.064,.148,.146);
      if(k===1)box(g,iron,s*.223,1.61,.158,.065,.14,.112);
      if(k===2)box(g,iron,s*.231,1.34,.245,.19,.37,.08).rotation.z=-s*.24;
      if(k===3)cyl(g,trim,s*.24,1.34,-.34,.12,.74)
    }
    if(k===1)cyl(g,dark,-.27,1.9,-.22,.017,.8);
    if(k===2)box(g,trim,0,1.586,.226,.4,.109,.107);
    if(k===3)box(g,dark,0,1.91,.23,.34,.144,.146);
    box(g,trim,0,1.92,.174,.161,.09,.063);
    box(g,trim,.088,1.38,.735,.177,.117,.148);
    // Visor rims, comms, webbing and rank markings share the suit batch.
    for(let s of [-1,1]){
      cyl(g,dark,s*.231,1.685,0,.115,.073,10).rotation.z=PI/2;
      cyl(g,trim,s*.273,1.685,0,.069,.022,10).rotation.z=PI/2;
      beam(g,0x202831,[s*.239,1.5,.2],[s*.19,1.21,.246],.069,.04);
      box(g,trim,s*.19,1.338,.242,.074,.029,.041);
      for(let j=0;j<3;j++)box(g,iron,s*.298,1.21+j*.068,-.214,.103,.036,.22);
      box(g,trim,s*.159,1.203,-.364,.045,.45,.035)
    }
    beam(g,dark,[-.263,1.682,.047],[-.103,1.56,.25],.019);
    box(g,iron,0,1.556,.204,.164,.102,.06);
    for(let j=-1;j<=1;j++)box(g,dark,j*.042,1.55,.238,.018,.052,.014);
    for(let j=0;j<=k;j++)box(g,trim,0,1.08+j*.067,-.361,.19,.034,.028);
    bake(g);const skin=g.children[0];g.removeFromParent();
    raid.uniforms.push(batch(skin.geometry,skin.material,arena.count))
  }
  foes.forEach((f,i)=>{f.kind=i%4;f.maxHp=[100,80,140,110][f.kind]});
  if(training){for(const f of foes)f.maxHp=300;return}
  const boss=soldier(scene,0,raid.z-2),g=group(boss.body);
  Object.assign(boss,{boss:true,kind:4,maxHp:1100});boss.root.scale.setScalar(1.52);
  raid.boss=boss;boss.root.visible=false;
  for(let s of [-1,1]){
    for(let i=0;i<3;i++){
      box(g,i===2?gold:crimson,s*(.38+i*.034),1.53-i*.084,0,.327,.137,.55).rotation.z=-s*.28
    }
    beam(g,gold,[s*.15,1.84,0],[s*.29,2.165,-.09],.076);
    box(g,crimson,s*.147,1.324,.243,.287,.287,.08).rotation.z=-s*.37;
    cyl(g,dark,s*.3,1.44,-.4,.162,.83,10);
    box(g,gold,s*.287,1.45,-.55,.09,.55,.061);
    box(g,iron,s*.18,1.65,.17,.1,.2,.185)
  }
  box(g,crimson,0,1.917,.18,.196,.132,.12);
  cyl(g,dark,.088,1.33,.8,.129,.64,10).rotation.x=PI/2;
  for(let i=0;i<4;i++)ring3(g,.135,.016,i===3?red:gold,.088,1.33,.66+i*.143);
  bake(g);box(g,red,0,1.696,.252,.417,.046,.017);
  createFlyer();raid.fragments=batch(new T.OctahedronGeometry(.19),hot,arena.count);
}
function resetRaid(){
  resetTerminal();
  const r=raid;
  while(foes.at(-1)?.boss)foes.pop();
  for(const f of r.bosses){f.root.visible=false;f.hp=0}
  r.killed=0;for(const c of r.prizes)c.root.visible=false;
  Object.assign(r,{stage:0,elapsed:0,hold:0,banked:false,saved:0,fallen:[]});
  r.reader.material=r.lock.material=red;r.door.visible=true;
  r.signal.visible=r.heli.visible=r.card.visible=r.boss.root.visible=false;
  r.fragments.count=0;
  if(!solids.includes(r.wall))solids.push(r.wall)
}
function guardDown(f){
  const r=raid;
  if(f.boss){
    bossDead(f);return
  }
  down++;dropGear(f.root.position);r.fallen.push(f.root.position.clone());
  if(down===arena.count){
    r.stage=1;r.gather=t;r.card.visible=true;r.lock.material=hot;report('守卫清零 · 密钥箱已激活，靠近按 F 取卡',2.4)
  }
}
function byTarget(pos,range=2.55){
  const p=player.pos;
  return p.y<1.1&&p.distanceTo(pos)<=range
}
function takeKey(pos=player.pos){
  const r=raid;
  if(r.stage!==1||!inReach(r.locker,2.55,pos))return false;
  r.stage=2;r.card.visible=false;r.fragments.count=0;r.reader.material=hot;r.lock.material=mint;
  play('click');report('已取得指挥卡 · 到指挥部按 X 刷卡',2);return true
}
function useAccess(){
  if(takeKey())return;
  if(useTerminal())return;
  const r=raid;
  if(swipeGate(player.pos))return;
  if(r.stage<2&&byTarget(r.gate,3))report('门禁锁定  ·  需要指挥部门卡');
  if(r.stage===0&&byTarget(r.locker))report('击倒全部守卫后解锁')
}
function swipeGate(pos){
  const r=raid;
  if(r.stage===2&&pos.distanceTo(r.gate)<=2.9&&pos.y<1.1&&pos.z>r.z+6){
    r.stage=3;r.reader.material=mint;r.door.visible=false;
    solids.splice(solids.indexOf(r.wall),1);rebuildGrid();renderer.shadowMap.needsUpdate=true;
    spawnBosses();
    play('reload');report('门禁解除  ·  三首领出动');return true
  }
}
const extractionSeconds=19,flightCut=8.3;
function raidTick(dt){
  terminalTick(dt);
  const r=raid;
  if(r.stage===4){
    const inside=player.ground&&!player.flying&&byTarget(r.lz,3);
    r.hold=inside?r.hold+dt:0;
    if(r.hold>=5-1e-6){
      r.stage=5;beginPickup();playClips();release();r.heli.visible=false;player.motion=null;pilot.ride=pilot.folding=pilot.show=0;player.bladeShow=0;
      player.inspect=player.spin=player.cast=player.loading=player.salvo=0
    }
  }else if(r.stage===5){
    r.elapsed+=dt;flightState();
    if(chosenClips[0])chosenClips[0].volume=scoreVolume(r.elapsed)*(chosenClips[0]===defaultScore?1:clamp((extractionSeconds-r.elapsed)/.4,0,1));
    if(r.elapsed>=extractionSeconds-1e-6){r.stage=6;bankBag();menu('won')}
  }
}
const streamPos=V(),streamSize=V(1,1.7,1);
function raidPose(){
  terminalPose();
  const r=raid;
  if(r.stage===1){
    const u=clamp((t-r.gather)/1.6,0,1);
    r.fragments.count=u===1?0:r.fallen.length;
    for(let i=0;i<r.fragments.count;i++){
      streamPos.lerpVectors(r.fallen[i],r.locker,u);streamPos.y=1+Math.sin(PI*u)*(3+i%5);
      r.fragments.setMatrixAt(i,fxMatrix.compose(streamPos,identityRotation,streamSize))
    }
    r.fragments.instanceMatrix.needsUpdate=true;r.card.visible=true;
    if(r.card.visible){r.lock.material=hot;r.card.rotation.y=t*2;r.card.position.y=1.37+.11*Math.sin(t*3)}
  }else r.fragments.count=0;
  if(r.stage<4)return;
  r.smoke.forEach((p,i)=>{
    const u=(t*.269+i/12)%1;
    p.position.set((i>=12?1:-1)*3.3+Math.sin(i+t)*u+u*u*1.7,.49+u*9,Math.cos(i+t*.65)*u);
    p.scale.setScalar(.76+u*4.6);p.material.opacity=.86*(1-u**2)
  });
  if(r.stage!==5)return;
  if(r.elapsed<2.8){farewell(r.elapsed);return}
  if(r.elapsed<flightCut)pickupPose();else landingPose()
}
function raidHUD(w,h,m,n){
  const r=raid,s=r.stage;
  const objective=['消灭守卫','领取门卡','刷卡开门','首领减伤 40%','绿烟撤离'];
  rect(160,34,195,87,ink);rect(160,34,3,87,s===4?'#54ffac':yellow);
  label(arena.name+'    /    0'+(s+1),176,51,13,yellow);label(objective[s],176,77,16);
  label(s===0?down+' / '+arena.count:s===4?Math.max(0,5-r.hold).toFixed(1)+' s':s===3?r.killed+' / 3':'X',342,77,18,'white','right');
  label('Tab  背包    '+player.collected+' / ∞',176,105,14,cyan);
  if(s===3){
    const width=Math.min(191,(w-556)/3),start=365+(w-556-3*width)/2;
    r.bosses.forEach((f,i)=>{
      const x=start+i*width;
      rect(x,32,width-4,46,ink);label(bossLabel(f)+'  '+(f.hp>0?Math.ceil(f.hp):'击败'),x+width/2-2,51,width<148?12:14,'white','center');
      rect(x+4,68,(width-12)*Math.max(0,f.hp)/f.maxHp,6,['#ff7154',cyan,'#a1f45e'][i])
    })
  }
  const live=s===3?r.bosses.find(f=>f.hp>0):null;
  let dest=[null,r.locker,r.gate,live?.root.position,r.lz][s];
  let text=['','密钥箱','指挥部 07',live?bossLabel(live):'','撤离点'][s],color=s===4?'#5bff9a':yellow;
  if(!dest||player.inspect||r.read||player.cast)return;
  const dist=player.pos.distanceTo(dest);
  if((s===1||s===2)&&byTarget(dest,s===2?2.9:2.55)){
    text=s===1?'F  打开密钥箱 · 取卡':'X   刷卡开门';
    rect(m-87,n+46,174,32,ink);label(text,m,n+62,16,yellow,'center');return
  }
  if(s===4){
    rect(m-148,34,296,47,ink);
    label(r.hold?'撤离倒计时    '+(5-r.hold).toFixed(1)+' s':'在绿圈内落地并停留 5 秒',m,54,16,color,'center');
    rect(m-143,73,286*r.hold/5,4,color);
    if(r.hold)return
  }
  if((s===3||s===0)&&dist<10)return;
  const pos=dest.clone();pos.y+=2.5;
  const local=pos.clone().applyMatrix4(cam.matrixWorldInverse);
  pos.project(cam);
  const x=local.z>-.1?(local.x>0?w-95:95):clamp(m*(1+pos.x),95,w-95);
  let y=local.z>-.1?n:clamp(n*(1-pos.y),145,h-205);
  if(Math.abs(x-m)<118&&Math.abs(y-n)<68)y=n-90;
  rect(x-84,y-15,168,30,ink);label('◆  '+text+'   '+Math.round(dist)+' m',x,y,15,color,'center')
}
