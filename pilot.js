'use strict';
let pilot;
const morphTime=2.65;
function addSignature(hull,glow){
  const id=cfg.op,trim=unitTrim[id];
  const kit=group(hull);
  for(let s of [-1,1]){
    const wing=group(kit,s*.86,2.4,-.38);
    if(!id){
      for(let i=0;i<3;i++){
        const edge=group(wing,.12*s*i,-.13*i,0);edge.rotation.z=-s*(.44+i*.41);
        mesh(edge,new T.ConeGeometry(.145,.96,5),gold,0,.36,0);
        box(edge,glow,0,.31,.104,.041,.53,.03)
      }
    }else if(id===6){
      ring3(wing,.47,.078,gold,s*.28,.32,0);ring3(wing,.368,.025,glow,s*.28,.32,0);
      for(let i=0;i<16;i++){const a=group(wing,s*.28,.32,0);a.rotation.z=i*PI/8;box(a,iron,0,.561,0,.116,.158,.074).rotation.z=.44}
    }else if(id===1){
      wing.rotation.z=-s*.67;
      cyl(wing,ivory,0,.21,0,.196,1.07,12);cyl(wing,iron,0,-.32,0,.218,.24,12);
      for(let y of [-.4,.07,.67])cyl(wing,glow,0,y,0,.22,.06,12);
      mesh(wing,new T.ConeGeometry(.19,.34,12),ivory,0,.91,0)
    }else if(id===2){
      const halo=group(wing,.27*s,.33,0);halo.rotation.x=-.57;
      ring3(halo,.442,.073,trim);ring3(halo,.365,.022,glow);
      cyl(halo,iron,0,0,0,.127,.15).rotation.x=PI/2;
      for(let i=0;i<6;i++){let a=group(halo);a.rotation.z=i*PI/3;box(a,ivory,0,.231,0,.087,.25,.041).rotation.z=.36}
      box(wing,ivory,s*.25,-.42,.497,.41,.45,.079);
      for(const [w,h] of [[.34,.105],[.105,.34]])box(wing,0xb22a32,s*.25,-.42,.548,w,h,.021)
    }else if(id===3){
      const slab=group(wing,s*.34,-.41,.47);slab.rotation.z=-s*.135;
      box(slab,dark,0,0,0,.57,1.61,.52);
      for(let j=-2;j<=2;j++){
        box(slab,trim,0,.274*j,.266,.55,.223,.22);
        box(slab,glow,0,.274*j,.388,.341,.031,.033)
      }
    }else if(id===4){
      beam(wing,trim,[0,0,0],[s*1.14,.55,.06],.094);
      for(let j=0;j<5;j++){
        const blade=group(wing,s*(.15+j*.197),j*.102,.01);blade.rotation.z=-s*.55;
        box(blade,0x30244c,0,-.244,0,.15,.79,.17);
        box(blade,glow,0,-.398,.091,.031,.47,.013)
      }
      cyl(wing,dark,0,.42,0,.025,1.2)
    }else{
      const rack=group(wing,.213*s,.177,.11);rack.rotation.x=-.24;
      box(rack,dark,0,0,0,.65,.673,.786);
      for(let x of [-.139,.139])for(let y of [-.14,.14]){
        cyl(rack,trim,x,y,.421,.132,.16,10).rotation.x=PI/2;
        ring3(rack,.115,.013,glow,x,y,.512);
        mesh(rack,new T.ConeGeometry(.074,.18,10),iron,x,y,.544).rotation.x=PI/2
      }
    }
  }
  bake(kit)
}
function createChrono(parent){
  const root=group(parent),face=group(root),trim=unitTrim[cfg.op],lit=helper.glow;
  function disk(p,c,r,z,dep){cyl(p,c,0,0,z,r,dep,48).rotation.x=PI/2}
  disk(face,dark,.099,-.015,.05);disk(face,trim,.094,.007,.014);disk(face,0x07111e,.088,.014,.007);
  ring3(face,.083,.0025,lit,0,0,.021);ring3(face,.091,.004,trim,0,0,.024);
  for(let j=0;j<36;j++){
    const mark=group(face,0,0,.022);mark.rotation.z=j*PI/18;
    box(mark,j%3?iron:ivory,0,.073,0,j%3?.002:.004,j%3?.005:.012,.002)
  }
  const strap=[];
  for(let s of [-1,1])for(let j=0;j<5;j++){
    const a=(j+.5)*.56;
    const link=group(root,s*(.071+.054*Math.sin(a)),0,-.078+.073*Math.cos(a));
    link.rotation.y=s*a;
    box(link,dark,0,0,0,.045,.104,.021);box(link,trim,0,0,.011,.032,.063,.012);
    bake(link);strap.push(link)
  }
  bake(face);
  const gears=[];
  for(let [x,y,r] of [[-.031,.017,.027],[.022,.022,.024],[.012,-.029,.025]]){
    const g=group(root,x,y,.027);gears.push(g);
    ring3(g,r,.0035,trim);ring3(g,r*.5,.0014,lit);
    for(let j=0;j<12;j++){
      let z=group(g);z.rotation.z=j*PI/6;
      box(z,trim,0,r,0,.006,.009,.004);
      if(j%3===0)box(z,iron,0,r/2,0,.004,r,.004)
    }
    bake(g)
  }
  const minute=group(root,0,0,.037),hour=group(root,0,0,.04);
  box(minute,ice,0,.032,0,.004,.069,.003);box(hour,hot,0,.022,0,.007,.047,.004);
  disk(root,ivory,.007,.046,.005);
  return {root,minute,hour,strap,gears}
}
function createPilot(){
  const frame=helper.root.clone();scene.add(frame);
  const [hull,...legs]=frame.children,chair=group(hull,0,1.16,-.83);
  box(chair,dark,0,.04,0,.824,.13,.72);
  for(const s of [-1,1]){
    beam(chair,iron,[s*.4,0,-.35],[s*.4,.35,.39],.092);
    box(chair,unitTrim[cfg.op],s*.36,.21,-.2,.13,.39,.35)
  }
  bake(chair);
  const rider=group(chair,0,.147,0);rider.rotation.y=PI;
  fitSuit(rider,'chest');fitSuit(group(rider,0,.846,-.054),'head');
  for(const s of [-1,1]){
    const thigh=group(rider,s*.19,0,0);thigh.rotation.x=1.32;thigh.rotation.z=s*.36;
    fitSuit(thigh,'thigh'+(s<0?'L':'R'));
    const shin=group(thigh,0,-.437,0);shin.rotation.x=-1.45;fitSuit(shin,'shin'+(s<0?'L':'R'));
    const arm=group(rider,s*.356,.586,0);arm.rotation.x=.47;
    fitSuit(arm,s<0?'left':'right');
    const fore=group(arm,0,-.362,0);fore.rotation.x=.74;fitSuit(fore,'fore'+(s<0?'L':'R'))
  }
  const cockpit=group(view),barrels=[];
  for(let s of [-1,1]){
    const cannon=helper.guns[0].clone();cockpit.add(cannon);barrels.push(cannon);
    cannon.rotation.set(0,PI+s*.241,0);cannon.scale.setScalar(.64);cannon.position.set(s*.47,-.307,-.673);
    beam(cockpit,iron,[s*.38,.28,-.49],[s*.52,-.27,-.54],.056);
    beam(cockpit,helper.glow,[s*.377,.28,-.459],[s*.506,-.27,-.52],.008);
    box(cockpit,0x1a222b,s*.367,-.255,-.46,.31,.118,.132)
  }
  const morph=group(view),mini=helper.root.clone();mini.visible=true;mini.children.at(-1).visible=false;
  morph.add(mini);
  const blades=[];
  for(let j=0;j<18;j++){
    const part=group(morph);
    box(part,j%2?unitTrim[cfg.op]:iron,0,0,0,.042,.087,.018);
    box(part,helper.glow,0,.024,.012,.009,.034,.005);
    blades.push(part)
  }
  const bands=[];
  for(let j=0;j<3;j++){
    const band=group(morph);bands.push(band);
    ring3(band,.222+j*.045,.0023,j===0?ice:helper.glow);
    for(let i=0;i<12;i++){
      const seg=group(band);seg.rotation.z=i*PI/6;
      box(seg,i%3?unitTrim[cfg.op]:ivory,.222+j*.045,0,0,.014,.005,.005)
    }
    bake(band)
  }
  const wrist=group(view),brace=group(wrist,0,0,-.076);
  beam(brace,0x243040,[-.69,-.26,.034],[.169,.08,-.032],.139,.14);
  beam(brace,unitTrim[cfg.op],[-.66,-.222,.073],[-.14,-.02,.037],.16,.087);
  box(brace,0x182533,.218,.091,-.028,.17,.169,.111).rotation.z=.42;
  for(let i=0;i<4;i++)box(brace,iron,.303,.061+i*.029,-.011,.094,.026,.077).rotation.z=.18;
  bake(brace);
  const dial=createChrono(wrist),small=dial.root.clone();
  rig.armsFP[0].add(small);small.position.set(-.085,.195,0);small.rotation.set(0,-1.5,0);small.scale.setScalar(.71);
  const outer=small.clone();avatar.arms[0].fore.add(outer);outer.position.set(-.106,-.217,.025);outer.rotation.set(0,-1.35,PI/2);
  pilot={frame,hull,legs:legs.slice(0,2),cockpit,barrels,morph,mini,blades,bands,dial,wrist,small,outer};
  for(const obj of [frame,cockpit,morph,wrist,small,outer])obj.visible=false
}
function resetPilot(){
  Object.assign(pilot,{used:false,ride:0,folding:0,show:0,attached:false,external:true,partner:false,side:0,shot:0});
  for(const k of ['frame','cockpit','morph','wrist','small','outer'])pilot[k].visible=false;
  rig.root.visible=true
}
function pilotKey(){
  const s=pilot,p=player;
  if(s.used){
    if(s.attached&&!p.cast&&!p.loading&&!p.salvo&&!p.spin&&!p.reload&&!p.inspect){s.show=s.show?0:2.4;zoom=false}
    else if(s.ride)report('驾驶中  ·  T 切换座舱视角');
    return
  }
  if(!p.ground||p.boost||p.flying||p.slide||p.spin||p.salvo||p.cast||p.loading||raid.read||
     solids.some(b=>within(b,p.pos.x,p.pos.z,1.17)&&b.min.y<p.pos.y+3.95&&b.max.y>p.pos.y+.01)){
    report('请在开阔平地召唤机甲');return
  }
  p.inspect=p.toss=p.reload=p.slidePose=0;zoom=boostQueue=false;
  s.used=true;s.ride=60;s.external=true;s.born=t;
  spark(p.pos,helper.glow,42,6);report(mechNames[cfg.op]+'  ·  已登机   T 切换视角');play('boost')
}
function pilotTick(dt){
  const s=pilot;
  s.shot=Math.max(0,s.shot-dt);s.show=Math.max(0,s.show-dt);
  if(s.show&&(fire||player.reload||player.cast||player.salvo||player.loading||player.spin||player.inspect))s.show=0;
  if(s.ride>0){
    s.ride-=dt;
    if(s.ride<1e-6){
      s.ride=0;s.folding=morphTime;
      zoom=fire=false;player.kick=0;play('boost')
    }
  }else if(s.folding>0){
    s.folding-=dt;
    if(s.folding<1e-6){s.folding=0;s.attached=true;play('click');report('机械表已佩戴  ·  Y 查看')}
  }
}
function pilotShoot(){
  if(pilot.shot>1e-6)return;
  pilot.shot=.46;pilot.side=1-pilot.side;look();play('boom');player.kick=.7;
  const {foe,range}=target(origin,direction,barrier(origin,direction,160),.19);
  const end=origin.clone().addScaledVector(direction,range);
  const from=origin.clone().add(V(pilot.side?.82:-.82,-.34,-.91).applyAxisAngle(up,player.yaw));
  streak(from,end,helper.glow,.074);spark(end,helper.glow,21,7);
  if(foe)wound(foe,133);
  for(const f of threats())if(f!==foe&&f.hp>0){
    const toward=f.root.position.clone().add(V(0,1,0)).sub(end),d=toward.length();
    if(d<3.4&&barrier(end,toward.normalize(),d)>=d-.12)wound(f,74)
  }
}
function pilotPose(){
  const s=pilot,p=player;
  const ride=s.ride>0&&raid.stage<5,fold=s.folding>0&&raid.stage<5,display=fold||s.show>0&&raid.stage<5;
  s.frame.visible=ride&&cameraBack;s.cockpit.visible=ride&&!cameraBack;s.morph.visible=fold;s.wrist.visible=display;
  s.small.visible=s.outer.visible=s.attached&&!display;
  rig.root.visible=!ride&&!display;
  if(ride){
    avatar.root.visible=false;
    const landing=clamp(1-(t-s.born)*2.7,0,1);
    s.frame.position.copy(p.pos);s.frame.rotation.y=p.yaw+PI;s.frame.scale.setScalar(1.16-.34*landing);
    s.hull.position.y=Math.sin(p.walk)*.04*p.moving;
    for(let i=0;i<2;i++){
      s.legs[i].rotation.x=Math.sin(p.walk*.57)*(i?1:-1)*.4*p.moving;
      s.barrels[i].position.z=-.673+(i===s.side?.119*Math.max(0,(s.shot-.22)/.24):0)
    }
    cam.fov=73-zoom*12;return
  }
  if(!display)return;
  cameraBack=avatar.root.visible=false;
  cam.position.copy(origin);cam.rotation.set(p.pitch,p.yaw,0,'YXZ');
  const u=fold?1-s.folding/morphTime:1;
  const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
  const crush=ease((u-.13)/.42),latch=ease((u-.48)/.26),exit=fold?ease((u-.86)/.14):1-ease(Math.min(2.4-s.show,s.show)*4);
  s.wrist.position.set(-.032-.17*exit,-.051-.56*exit-.53*(1-ease((u-.27)/.28)),-.602);
  s.wrist.rotation.set(-.13,.2,.12+exit*.5);
  const {root,minute,hour,gears,strap}=s.dial;
  root.position.set(0,.21*(1-latch),-.157*(1-latch));root.scale.setScalar(ease((u-.41)/.20)*(1+.4*(1-latch)));
  root.rotation.z=(1-latch)*PI*3;
  gears.forEach((g,i)=>g.rotation.z=(i===1?-1:1)*t*(1+6*(1-latch)));
  minute.rotation.z=-t*.11-11*(1-latch);hour.rotation.z=1.3-t*.008;
  strap.forEach((link,i)=>link.scale.setScalar(ease((u-.63-(i%5)*.03)/.12)));
  if(!fold)return;
  s.morph.position.set(0,.062,-.82);s.morph.scale.setScalar(1-ease((u-.65)/.19));
  s.mini.scale.set(.169*(1-crush),.169*(1-crush)**2,.169*(1-crush));
  s.mini.position.y=-.244*(1-crush)**2;s.mini.rotation.y=u*PI*4.2;
  s.bands.forEach((o,i)=>{o.rotation.set(.71*Math.sin(9*u+i),.68*Math.cos(7*u+i),u*PI*(i%2?-3:4));o.scale.setScalar(.34+.82*Math.sin(clamp(u*1.35,0,1)*PI))});
  s.blades.forEach((part,i)=>{
    const a=i*PI/9+u*10,r=.294*(1-ease((u-.42)/.31));
    part.position.set(r*Math.cos(a),r*Math.sin(a),Math.cos(a*3)*r*.42);
    part.rotation.set(u*8+i,u*5,a-PI/2);part.scale.setScalar(Math.sin(PI*clamp((u-.1)/.64,0,1)))
  })
}
function pilotHUD(w,h,m,n){
  const s=pilot;
  if(s.ride){
    rect(w-287,h-105,255,73,ink);rect(w-287,h-105,255,73,'#102537');
    label('双联机炮   /   单发     ∞',w-260,h-79,18,cyan);label(s.partner?'T  队友视角':s.external?'T  外部视角':'T  座舱视角',w-260,h-52,13);
    rect(m-164,h-94,328,57,ink);rect(m-155,h-47,310*s.ride/60,4,cyan);
    label(mechNames[cfg.op]+'   /   驾驶中     '+Math.ceil(s.ride)+' 秒',m,h-69,19,cyan,'center')
  }else if(s.folding){
    const u=1-s.folding/morphTime;
    rect(m-146,h-102,292,61,ink);label(['装甲收拢','重组机械表','锁定腕带'][Math.min(2,Math.floor(u*3))],m,h-78,18,cyan,'center');
    rect(m-133,h-54,266*u,3,cyan)
  }else{
    const y=cfg.op?250:309;
    rect(w-203,y,174,31,ink);label('Y',w-188,y+16,15,yellow);label(s.attached?'查看机械表':'驾驶机甲',w-164,y+16,14);
    label(s.attached?'已佩戴':'60 s',w-42,y+16,12,cyan,'right')
  }
}
