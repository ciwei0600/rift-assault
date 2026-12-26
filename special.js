'use strict';
let kit;
const alloyGold=0xf3ac31,ivory=0xe6f1ff,crimson=0xa6202d;
const amber=unlit(0xffbb31),plasma=unlit(0xb854ff),ember=unlit(0xff471a);
function ring3(p,r,w,c,x=0,y=0,z=0){
  return mesh(p,new T.TorusGeometry(r,w,6,52),c,x,y,z)
}
function turbine(p,r){
  let rotor=group(p);rotor.scale.setScalar(r);
  cyl(rotor,dark,0,0,0,1,.25,24).rotation.x=PI/2;
  ring3(rotor,.94,.098,0x773622);ring3(rotor,.78,.04,ember,0,0,.148);
  for(let i=0;i<12;i++){
    const a=group(rotor);a.rotation.z=i*PI/6;
    box(a,i%2?0xef6716:iron,0,.515,.159,.198,.49,.113).rotation.z=.32;
    box(a,ember,-.048,.517,.226,.034,.429,.027).rotation.z=.32
  }
  cyl(rotor,amber,0,0,.28,.274,.126,16).rotation.x=PI/2;
  bake(rotor);return rotor
}
function starSeal(parent,r){
  const g=group(parent);g.scale.setScalar(r);
  for(let rad of [1,.92,.62,.39])ring3(g,rad,.012,rad===1?amber:plasma);
  for(let i=0;i<12;i++){
    let a=group(g);a.rotation.z=i*PI/6;
    box(a,i%2?amber:plasma,0,.783,.01,.023,.127,.018);
    if(i%2===0)beam(a,amber,[0,.9,0],[.779,-.45,0],.016);
    const gem=mesh(a,new T.OctahedronGeometry(.077),amber,0,1,.01);gem.scale.y=1.6
  }
  return g
}
function prepareWeapon(){
  const tone=[alloyGold,ivory,0x89dfbf,0xdf9047,0xa075d7,0xe05345,0xffc428][cfg.op],glint=[amber,ice,mint,amber,plasma,ember,hot][cfg.op];
  kit={tone,hardware:[],wings:[]};
  const frame=cfg.gun===2?0x522691:0x282d38;
  const rim=[glint,ember,plasma][cfg.gun];
  for(let p of [rig.gun,rig.mag,rig.bolt]){
    p.traverse(o=>{
      if(!o.isMesh)return;
      if(cfg.gun&&o.material===crystal)o.material=paint(frame);
      if(o.material===ice)o.material=rim;
      if(o.material===paint(0xbcccd7)||o.material===paint(white))o.material=paint(tone)
    })
  }
  // Independent emblem and muzzle assembly on each rifle.
  const g=rig.gun;
  if(cfg.gun===1){
    for(let i=0;i<6;i++){
      box(g,0xdb620f,-.083,.009,-.541+i*.057,.034,.096,.047).rotation.x=-.27;
      box(g,ember,-.102,.012,-.539+i*.057,.009,.048,.014).rotation.x=-.27
    }
    for(let i=0;i<4;i++){
      let a=group(g,0,0,-.71);a.rotation.z=i*PI/2;
      box(a,iron,0,.048,0,.069,.046,.232);
      box(a,0xe6560c,0,.076,0,.039,.012,.192)
    }
    box(g,0xcc4909,-.09,0,.27,.033,.122,.18);
  }else if(cfg.gun===2){
    for(let s of [-1,1]){
      for(let i=0;i<6;i++){
        let fin=mesh(g,new T.ConeGeometry(.028,.26-i*.023,5),alloyGold,s*.094,.04-i*.015,-.23-i*.035);
        fin.rotation.x=-.91-i*.091;fin.rotation.z=-s*.21
      }
      for(let z of [-.61,-.58,-.34,-.18,.19,.3]){
        ring3(g,.081,.008,alloyGold,0,0,z);
      }
    }
    for(let z of [-.712,-.75,-.795])ring3(g,.051,.007,amber,0,0,z);
  }
}
function addSpecials(){
  if(rig.skin){if(!cfg.op){makeRose();makeLauncher()}return}
  forgeRifle();
  const g=rig.gun;
  if(cfg.gun){
    let socket=group(g,-.119,-.008,-.051);socket.rotation.y=-PI/2;
    kit.hub=cfg.gun===1?turbine(socket,.082):starSeal(socket,.081);
    if(cfg.gun===2)mesh(socket,new T.IcosahedronGeometry(.041),plasma,0,0,.018);
    show.core.visible=false;show.bands.forEach(o=>o.visible=false);
    kit.center=cfg.gun===1?turbine(show.base,.12):starSeal(show.base,.174);
    if(cfg.gun===2){
      kit.orb=mesh(show.base,new T.IcosahedronGeometry(.069,1),new T.MeshNormalMaterial({flatShading:true}),0,0,.031);
      kit.extra=starSeal(show.base,.235)
    }else{
      for(let i=0;i<6;i++){
        let slot=group(show.base);slot.rotation.z=i*PI/3;
        const plate=box(slot,0xe97513,0,.156,0,.108,.042,.05);
        box(plate,ember,0,0,.56,.85,.24,.12);kit.hardware.push(plate)
      }
    }
    for(let o of show.orbit)o.material=cfg.gun===1?ember:plasma;
  }else{
    kit.extra=group(show.base);
    for(let i=0;i<9;i++){
      let a=group(kit.extra);a.rotation.z=i*2*PI/9;
      const petal=brilliant(a,.031);petal.position.y=.148;petal.scale.y=.076;
      kit.wings.push(petal)
    }
  }
  if(!cfg.op){makeRose();makeLauncher()}
}
function makeRose(){
  let root=group(view),hand=group(root),flower=group(root,0,.005,.053),fingers=[],fragments=[];
  // Palm facing the player, four independently hinged fingers and opposing thumb.
  box(hand,0x181b21,0,-.078,0,.202,.186,.076);
  box(hand,alloyGold,0,-.162,0,.211,.039,.089);
  beam(hand,0x2b2a28,[0,-.15,0],[.2,-.49,.16],.134,.121);
  beam(hand,alloyGold,[.057,-.173,.051],[.25,-.454,.201],.033,.046);
  for(let i=0;i<4;i++){
    let pivot=group(hand,(i-1.5)*.049,.007,-.01),tip=group(pivot,0,.093,0);fingers.push({pivot,tip});
    box(pivot,dark,0,.046,0,.044,.089,.045);
    box(pivot,alloyGold,0,.087,0,.047,.023,.048);
    box(tip,0x18191a,0,.045,0,.043,.082,.047);
    box(tip,alloyGold,0,.072,.018,.032,.033,.017)
  }
  let thumb=group(hand,.088,-.103,.034);box(thumb,iron,0,.066,.014,.056,.153,.053);
  box(thumb,alloyGold,0,.115,.041,.047,.049,.022);
  // Curved overlapping petals, arranged in successively opening spirals.
  for(let i=0;i<27;i++){
    const layer=i/26,a=i*2.39996,verts=[],indices=[];
    for(let j=0;j<=7;j++)for(let k=0;k<=10;k++){
      let u=k/5-1,v=j/7,angle=a+u*(.99-layer*.39)+.39*v;
      let radius=(.012+.089*layer)*(.26+.75*v)*(1-.27*u*u)+.009*Math.sin(u*3+i)*v;
      let height=.016+v*(.095-.043*layer)-.021*v*u*u+.007*Math.sin(5*u)*v+.012*Math.sin(i*2.57)*v;
      verts.push(radius*Math.sin(angle),radius*Math.cos(angle),height);
      let s=j*11+k;if(j&&k)indices.push(s-12,s-11,s,s-12,s,s-1)
    }
    let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
    let mat=new T.MeshPhongMaterial({color:[0xffa41c,0xffcd52,0xcf6b09][i%3],specular:0xfff6b4,shininess:32,side:T.DoubleSide});
    mesh(flower,geo,mat,0,0,0);
    let shard=mesh(root,new T.OctahedronGeometry(.019),i%2?amber:gold,0,0,0);fragments.push(shard)
  }
  for(let s of [-1,1]){
    box(hand,0x604418,s*.087,-.069,.041,.019,.096,.018);
    box(hand,0x191814,s*.079,-.14,.048,.022,.042,.018)
  }
  const center=mesh(flower,new T.IcosahedronGeometry(.01),gold,0,0,.095);
  ring3(hand,.053,.005,amber,0,-.067,.045);
  const mirror=group(root,0,.005,.054);
  const glass=new T.MeshPhongMaterial({color:0x91cbde,shininess:90,specular:0xffffff});
  cyl(mirror,glass,0,0,0,.118,.009,48).rotation.x=PI/2;
  ring3(mirror,.117,.009,alloyGold);ring3(mirror,.104,.002,amber,0,0,.008);
  for(let i=0;i<12;i++){
    const g=group(mirror);g.rotation.z=i*PI/6;
    box(g,i%3?gold:hot,0,.111,.009,.006,i%3?.01:.027,.006).rotation.z=PI/4
  }
  kit.rose={root,mirror,flower,fingers,fragments,thumb};root.visible=false
}
function makeLauncher(){
  const root=group(view),rack=group(root),press=group(root),lights=[];
  box(root,0x76420e,0,-.087,.14,.229,.148,.61);
  for(let z of [-.111,.12,.31]){
    box(root,0x654525,0,-.052,z,.269,.152,.068);
    box(root,alloyGold,0,.021,z,.276,.034,.037)
  }
  box(root,alloyGold,0,.02,-.11,.289,.108,.34);
  // One long, rifled barrel with a sliding breech and three charge indicators.
  for(const [r,z,len,col] of [[.087,-.207,.48,alloyGold],[.094,-.412,.103,0x70401d],[.09,-.51,.109,alloyGold],[.071,-.567,.013,0x1e1713]]){
    cyl(root,col,0,.115,z,r,len,16).rotation.x=PI/2
  }
  for(let z of [-.567,-.49,-.36,-.259,-.15,-.065])ring3(root,.091,.006,z===-.36?amber:0xffcf67,0,.115,z);
  for(let s of [-1,1]){
    box(root,0x714423,s*.096,.112,-.199,.027,.083,.39);
    box(root,amber,s*.111,.119,-.203,.008,.022,.327)
  }
  cyl(rack,0xffce54,0,.112,.047,.074,.16,16).rotation.x=PI/2;
  const badge=group(rack,0,.123,.133);skullMark(badge,.047);
  for(let i=0;i<3;i++)lights.push(box(root,amber,.098,.165,-.089-i*.072,.037,.012,.05));
  box(root,0x87500e,0,.058,.199,.28,.082,.15);
  const seal=group(root,-.063,.113,.192);seal.rotation.x=-1.04;skullMark(seal,.049);
  const roseSwitch=kit.rose.flower.clone();
  const switchMount=group(root,.059,.143,.18);switchMount.rotation.x=-1.15;
  switchMount.add(roseSwitch);roseSwitch.position.set(0,0,0);roseSwitch.scale.setScalar(.48);
  bake(rack);
  const button=cyl(root,0x39230d,.059,.113,.18,.043,.036,12);
  ring3(root,.051,.006,amber,.059,.106,.18).rotation.x=PI/2;
  beam(press,dark,[0,0,0],[.17,.057,.035],.052);
  box(press,alloyGold,.024,.017,.01,.056,.043,.048);
  box(press,0x272b35,.22,.055,.066,.141,.121,.14);
  box(press,0x664629,.225,.112,.076,.118,.028,.117);
  for(let i=0;i<3;i++){
    box(press,iron,.167,.039,.076+i*.036,.09,.089,.031);
    box(press,alloyGold,.134,.083,.076+i*.036,.018,.018,.024)
  }
  for(let x of [.06,.12])box(press,0x6b5839,x,x*.32,.012,.021,.059,.066);
  for(let i=-1;i<=1;i++)box(root,alloyGold,.127,.011,-.066+i*.034,.028,.013,.02);
  beam(press,iron,[.256,.058,.094],[.52,-.18,.18],.119);
  root.scale.x=-1;kit.launcher={root,rack,press,button,lights,switchMount};root.visible=false
}
function ultimate(){
  const p=player;
  if(p.ultCD||p.loading||p.salvo||p.spin)return;
  p.inspect=0;p.ultCD=22;
  if(cfg.op)activateTeam(p)
  else{p.cast=.65;p.reload=0;play('click')}
}
function armSalvo(){
  const p=player;
  if(cfg.op||p.cast||p.spin||p.grenCD||p.salvo||p.loading)return;
  p.inspect=0;p.reload=0;
  if(!p.chamber){p.loading=1.11;play('reload');return}
  p.chamber=false;p.salvo=4.46;p.burstIndex=0;p.nextRound=t;p.reload=0;play('click');
  launchSalvo()
}
function launchSalvo(){
  const p=player;look();play('boom');
  const o=group(scene),v=direction.clone();
  o.position.copy(origin);o.position.y-=.12;
  mesh(o,new T.IcosahedronGeometry(.124,1),amber,0,0,0);
  mesh(o,new T.TorusGeometry(.13,.036,6,12),red,0,0,0);
  v.multiplyScalar(36);v.y+=.65;
  bombs.push({o,v,life:1.24,stuck:false,shell:true,trail:0});
  p.shells++;p.burstIndex++;p.nextRound+=2;p.cannonKick=1;
  if(p.burstIndex===3)p.grenCD=10
}
function specialTick(dt){
  const p=player;
  for(let key of ['scan','rush','ultCD','grenCD','effect'])p[key]=Math.max(0,p[key]-dt);
  if(cfg.op===2&&p.heals>0&&t+1e-6>=p.healAt){p.hp=Math.min(100,p.hp+5);p.heals--;p.healAt++}
  if(p.cast>0){
    if(p.cast>.31&&p.cast-dt<=.31){p.rush=8;play('boost');report('动力外骨骼  ·  极速奔跑')}
    p.cast=Math.max(0,p.cast-dt)
  }
  if(p.loading>0){
    p.loading=Math.max(0,p.loading-dt);
    if(!p.loading){p.chamber=true;play('click');report('已上膛  ·  再按 C 三连发')}
  }
  if(p.salvo>0){
    if(p.burstIndex<3&&t+.000001>=p.nextRound)launchSalvo();
    p.cannonKick*=.865;
    p.salvo=Math.max(0,p.salvo-dt)
  }
}
function specialPose(){
  if(rig.skin)inspectM7();else animateRifle();
  const p=player;
  kit.badge.material=[[amber,ice,mint,amber,plasma,ember,hot][cfg.op],plasma,amber,red][p.rank];
  if(kit.hub)kit.hub.rotation.z=t*(cfg.gun===1?5:1.7);
  if(p.inspect&&!rig.skin){
    const u=1-p.inspect/SHOW_TIME;
    if(kit.center)kit.center.rotation.z=u*(cfg.gun===1?41:12);
    if(kit.extra)kit.extra.rotation.z=-u*9;
    if(kit.orb)kit.orb.rotation.set(t,t*2,t*.4);
    kit.hardware.forEach((o,i)=>{o.position.y=.161+.042*Math.sin(u*25+i);o.rotation.x=u*14});
    kit.wings.forEach((o,i)=>{o.position.y=.14+.046*Math.sin(u*22+i);o.rotation.y=t*3});
    rig.root.position.z-=.045*Math.sin(u*PI*4);
  }
  if(cfg.op)return;
  const rose=kit.rose,launcher=kit.launcher;
  rose.root.visible=!!p.cast;launcher.root.visible=!!(p.salvo||p.loading);
  if(p.cast||p.salvo||p.loading){
    const elapsed=p.cast?.65-p.cast:p.loading?1.11-p.loading:4.46-p.salvo;
    let raise=clamp(Math.min(p.salvo?1:elapsed*3.4,(p.cast||p.salvo||p.loading)*3.6),0,1);
    rig.root.position.y-=(p.cast?.07:.36)*raise;rig.root.position.x+=(p.cast?.02:.28)*raise;
    if(p.cast){
      const grip=clamp((elapsed-.16)/.18,0,1),burst=clamp((elapsed-.34)/.31,0,1);
      rose.root.scale.setScalar(.58);rose.root.position.set(.65-.48*Math.sin(elapsed*PI/.73),-.21+.127*Math.sin(elapsed*PI/.65),-.71);
      rose.root.rotation.set(-.25,-.37,.77-elapsed*1.95);
      rose.flower.rotation.z=elapsed*.77;
      rose.flower.scale.setScalar(.82-.46*grip);
      rose.mirror.scale.setScalar(1-.63*grip);rose.mirror.rotation.z=-elapsed;
      rose.mirror.visible=!burst;
      rose.flower.visible=!burst;
      rose.fingers.forEach(({pivot,tip},i)=>{
        pivot.rotation.x=grip*1.88;tip.rotation.x=.22+grip*1.38;pivot.rotation.z=(1.5-i)*.16*(1-grip)
      });
      rose.thumb.rotation.z=-.46+1.48*grip;
      rose.fragments.forEach((o,i)=>{
        o.material=i%4?amber:hot;
        let a=i*2.4,r=burst*(.12+(i%6)*.054);
        o.visible=!!burst;o.position.set(Math.cos(a)*r,Math.sin(a)*r,.08+.18*burst*Math.cos(i));
        o.rotation.set(a,burst*6,t*6);o.scale.set(1-burst,1.5*(1-burst),1-burst)
      })
    }else{
      const tap=p.loading?0:p.cannonKick,load=p.loading?clamp((elapsed-.29)*2.52,0,1):1-tap;
      launcher.root.position.set(.255,-.301-(1-raise)*.68,-.946+tap*.062);
      launcher.root.rotation.set(.213+tap*.077,.285,.065);
      launcher.rack.position.z=.051-load*.108;
      launcher.press.visible=!!p.salvo&&elapsed<.3;
      launcher.press.position.set(.055+(1-tap)*.257,.171+(1-tap)*.163,.172);
      launcher.button.position.y=.113-.021*tap;launcher.button.material=load>.91?paint(0xb56f0a):paint(0x382505);launcher.switchMount.position.y=.143-.021*tap;
      launcher.lights.forEach((o,i)=>o.material=p.salvo&&i<p.burstIndex?paint(dark):load>(i+1)*.31?hot:amber)
    }
  }
}
function specialHUD(w,h,m,n){
  const p=player;
  skillHUD(w,h,m,n);
  if(p.salvo||p.loading){
    let phase=p.loading?'腕炮上膛':('单管连射   '+p.burstIndex+' / 3'+(p.burstIndex<3?'   '+Math.max(0,p.nextRound-t).toFixed(1)+' s':''));
    rect(m-95,n-74,190,31,ink);label(phase,m,n-58,15,yellow,'center');
    rect(m-95,n-44,190*(p.loading?1-p.loading/1.11:clamp(1-(p.nextRound-t)/2,0,1)),3,yellow)
  }
}


function forgeRifle(){
  const g=rig.gun,id=cfg.gun,glow=[ice,ember,plasma][id],alloy=[0xc5ecff,0x923724,0xfac66c][id];
  const collar=kit.rotor=group(g,0,0,-.694);collar.name='forge';
  ring3(collar,.085,.005,glow);
  for(let j=0;j<6;j++){
    const a=group(collar);a.rotation.z=j*PI/3;
    if(id===0){
      const gem=brilliant(a,.021);gem.position.y=.099;gem.scale.z=.062
    }else if(id===1){
      box(a,iron,0,.089,0,.049,.031,.19);
      box(a,glow,0,.106,.018,.018,.005,.095)
    }else{
      const shard=mesh(a,new T.OctahedronGeometry(.019),glow,0,.105,0);shard.scale.y=1.7;
      beam(a,amber,[0,.092,0],[.072,.051,0],.005)
    }
  }
  bake(collar);bake(collar,true);
  for(const s of [-1,1]){
    const casing=group(g,s*.099,.008,.23);
    for(let j=0;j<4;j++){
      const blade=group(casing,s*.009*j,.061-.038*j,-j*.029);
      blade.rotation.x=-.32-j*.082;
      const len=.185-.022*j;
      if(id===0){
        const c=brilliant(blade,.028);c.scale.z=len*.64;c.scale.y=.031;c.rotation.y=.19*s;
      }else if(id===1){
        box(blade,j%2?0x3a4245:alloy,0,0,0,.038,.034,len);
        box(blade,0xe67a31,.021*s,.011,0,.01,.008,len*.85)
      }else{
        const spike=mesh(blade,new T.ConeGeometry(.024,len*1.21,5),alloy,0,0,0);spike.rotation.x=1.32;
      }
      box(blade,glow,s*.024,0,.007,.009,.009,len*.77)
    }
    if(id===2){
      ring3(casing,.061,.004,amber,.036*s,.009,.025).rotation.y=PI/2;
      mesh(casing,new T.OctahedronGeometry(.033),violet,s*.043,.009,.026)
    }
    bake(casing);bake(casing,true)
  }
  const pulse=kit.pulse=group(g);pulse.name='pulse';
  for(let s of [-1,1])box(pulse,glow,s*.108,.056,0,.012,.022,.052);
  bake(pulse,true)
}
function animateRifle(){
  const p=player,r=kit.rotor;
  r.rotation.z=t*[.84,2.29,-1.53][cfg.gun]+p.kick*.74;
  r.scale.setScalar(1+.14*p.kick+(p.inspect?.19:0));
  kit.pulse.position.z=.14-((t*(p.inspect?.67:.34))%1)*.62;
  if(avatar?.forge){
    avatar.forge.rotation.copy(r.rotation);avatar.forge.scale.copy(r.scale);
    avatar.pulse.position.z=kit.pulse.position.z
  }
}
