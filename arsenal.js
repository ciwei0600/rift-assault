'use strict';
let MAG=30;
const DASH=12, DASH_TIME=.155, SHOW_TIME=8.4;
const gear=[
  {name:'基础',color:'#86eeff',power:1,armor:0},
  {name:'紫',color:'#ce82ff',power:1.25,armor:25},
  {name:'金',color:'#ffcf31',power:1.6,armor:50},
  {name:'红',color:'#ff514c',power:2,armor:80}
];
let loot=[],helper,show,drill,clearTime=0;
const blue=unlit(0x1c93ff),violet=unlit(0xbb72ff);
// A brilliant cut, with a small table, double girdle and pointed pavilion.
function brilliant(parent,size){
  let geo=new T.BufferGeometry(),pts=[],uv=[];
  function ring(i,r,y,angle=0){let a=i*PI/5+angle;return [r*Math.sin(a),y,r*Math.cos(a)]}
  function triangle(a,b,c){pts.push(...a,...b,...c);uv.push(0,0,1,0,0,1)}
  for(let i=0;i<10;i++){
    let a=ring(i,1,.25),b=ring(i+1,1,.25),c=ring(i,.57,.68,.31),d=ring(i+1,.57,.68,.31);
    triangle(a,b,c);triangle(c,b,d);triangle(c,d,[0,.68,0]);triangle(b,a,[0,-1,0])
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const o=mesh(parent,geo,crystal,0,0,0);o.scale.setScalar(size);return o
}
function upgradeGun(){
  const g=rig.gun;
  if(!rig.skin&&!cfg.gun)for(let s of [-1,1]){
    const fin=group(g,s*.086,.021,-.29);
    for(let i=0;i<3;i++){
      let spike=mesh(fin,new T.ConeGeometry(.021,.185-i*.022,5),i===0?ice:blue,0,.013-i*.024,.015*i);
      spike.rotation.x=-1.17;spike.rotation.z=-s*.14;
    }
    box(g,0x182535,s*.092,.052,.292,.018,.045,.19);
    for(let i=0;i<4;i++)box(g,ice,s*.103,.052,.23+i*.035,.004,.026,.017).rotation.x=-.47;
    let halo=mesh(g,new T.TorusGeometry(.05,.005,6,24),ice,s*.097,-.017,-.043);
    halo.rotation.y=PI/2;
    cyl(g,dark,s*.092,-.017,-.043,.05,.019,10).rotation.z=PI/2;
    let stone=brilliant(g,.041);stone.position.set(s*.112,-.012,-.043);
    for(let j=0;j<3;j++){
      let fin=mesh(g,new T.ConeGeometry(.022,.14,4),j===0?white:0x688ab3,s*(.04+j*.007),.038-j*.022,-.77+j*.031);
      fin.rotation.x=-1.36
    }
  }
  if(!rig.skin)for(let part of [g,rig.mag,rig.bolt])bake(part);
  let base=group(view),core=brilliant(base,.117),orbit=[];
  for(let i=0;i<10;i++)orbit.push(brilliant(base,.019+(i%3)*.006));
  let bands=[ice,violet].map((mat,i)=>mesh(base,new T.TorusGeometry(.16+i*.03,.0015,5,60),mat,0,0,0));
  base.visible=false;show={base,core,orbit,bands};

}
function makeDrill(){
  const root=group(view),rotor=group(root,0,0,-.59);
  function sleeve(p,c,z,r,len,r2=r){
    let o=cyl(p,c,0,0,z,r,len,16,r2);o.rotation.x=-PI/2
  }
  sleeve(root,dark,-.31,.097,.56);
  for(let i=0;i<6;i++)sleeve(root,[white,iron,ice,dark,white,iron][i],-.14-i*.076,.127-i*.004,.072);
  for(let i=0;i<8;i++){
    let rail=group(root);rail.rotation.z=i*PI/4;
    box(rail,dark,0,.118,-.31,.046,.021,.32);box(rail,ice,0,.13,-.31,.012,.007,.21)
  }
  sleeve(root,ice,-.56,.112,.028);
  sleeve(rotor,0x355071,-.252,.113,.51,.004);
  for(let i=0;i<2;i++){
    const path=[];
    for(let j=0;j<=64;j++){
      let u=j/64,a=i*PI+u*PI*6,r=.11*(1-u);
      path.push(V(r*Math.sin(a),r*Math.cos(a),-u*.5))
    }
    mesh(rotor,new T.TubeGeometry(new T.CatmullRomCurve3(path),90,.017,6),i?ice:white,0,0,0)
  }
  for(let i=0;i<8;i++){
    let a=i*PI/4;
    box(rotor,blue,Math.sin(a)*.114,Math.cos(a)*.114,0,.023,.023,.073)
  }
  bake(rotor);root.visible=false;drill={root,rotor}
}
function makeMech(){
  const root=group(scene),hull=group(root),legs=[],guns=[],glow=unlit(team[cfg.op][5]);
  const armor=unitTrim[cfg.op],navy=0x222b37;
  const suit=group(hull,0,1.31,0);
  suit.rotation.y=PI;suit.scale.set(1.62,1.51,1.54);
  fitSuit(suit,'chest');fitSuit(group(suit,0,.846,-.054),'head');
  tacticalRig(suit,true);
  for(let s of [-1,1]){
    const side=s>0?'L':'R',leg=group(root,s*.31,1.32,0);legs.push(leg);
    const frame=group(leg);frame.scale.set(1.68,1.445,1.68);frame.rotation.y=PI;
    fitSuit(frame,'thigh'+side);fitSuit(group(frame,0,-.437,-.012),'shin'+side);
    const upper=group(suit,-s*.4,.59,0);upper.rotation.z=-s*.24;
    fitSuit(upper,s>0?'left':'right');
    const shield=group(hull,.92*s,2.2,0);
    for(let j=0;j<3;j++){
      const p=group(shield,s*j*.032,-.095*j,0);p.rotation.z=-s*.31;
      box(p,j===1?navy:armor,0,0,0,.24,.118,.62);
      box(p,iron,0,.069,0,.16,.022,.46)
    }
    for(const z of [-.16,0,.16])cyl(shield,navy,.152*s,-.086,z,.051,.044,8).rotation.z=PI/2;
    bake(shield);
    const gun=group(hull,s*.78,1.56,.21);guns.push(gun);
    for(let [c,r,z,len] of [[navy,.214,-.03,.67],[armor,.232,.042,.32],[glow,.191,.34,.09],[iron,.163,.51,.282],[dark,.18,.64,.09],[0x090d11,.133,.692,.02]]){
      cyl(gun,c,0,0,z,r,len,12).rotation.x=PI/2
    }
    for(let j=0;j<8;j++){
      const g=group(gun);g.rotation.z=PI*j/4;
      box(g,navy,0,.223,.016,.04,.034,.408);
      box(g,armor,0,.157,.53,.028,.026,.15)
    }
    ring3(gun,.17,.012,glow,0,0,.681);bake(gun);
    cyl(hull,navy,s*.58,1.99,-.54,.163,.86,12);
    cyl(hull,glow,s*.58,1.56,-.54,.151,.08,12);
    const fin=group(hull,s*.59,2.17,-.58);
    fin.rotation.z=-s*(cfg.op===3?.18:.48);
    for(let i=0;i<3;i++){
      const y=.297-i*.167;
      box(fin,armor,i*.131*s,y,0,.094,.755,.141);
      box(fin,glow,i*.131*s,y,-.079,.033,.597,.023)
    }
    bake(fin)
  }
  addSignature(hull,glow);
  const shadow=mesh(root,new T.CircleGeometry(.82,20),new T.MeshBasicMaterial({transparent:true,color:0x07111c,opacity:.37,depthWrite:false}),0,.026,0);
  shadow.rotation.x=-PI/2;shadow.scale.y=.76;
  root.traverse(o=>o.castShadow=false);root.visible=false;
  helper={root,hull,legs,guns,glow,shadow,life:0,cool:0,shot:0}
}
function makeLoot(){
  for(let i=0;i<=arena.count;i++){
    const root=group(scene),plate=group(root),mat=unlit(0xffffff);
    box(plate,dark,0,0,0,.58,.44,.29);
    for(let s of [-1,1]){
      box(plate,mat,s*.286,.05,0,.09,.431,.35).rotation.z=s*.17;
      box(plate,mat,0,.047,s*.16,.37,.064,.03);
      box(plate,iron,s*.175,.263,0,.125,.146,.227)
    }
    mesh(plate,new T.OctahedronGeometry(.12),mat,0,-.018,.168);
    mesh(root,new T.TorusGeometry(.48,.021,5,32),mat,0,.032,0).rotation.x=PI/2;
    cyl(root,mat,0,.73,0,.022,1.46);
    const beamMat=new T.MeshBasicMaterial({transparent:true,opacity:.18,depthWrite:false});
    cyl(root,beamMat,0,.77,0,.225,1.54,10,.056);
    root.visible=false;loot.push({root,plate,mat,beamMat,rank:0})
  }
}
function resetAbilities(){
  newBag();
  Object.assign(player,{rank:cfg.armor,shield:gear[cfg.armor].armor+mods.shield,effect:0,cast:0,rush:0,scan:0,ultCD:0,salvo:0,grenCD:0,shells:0,collected:0,inspect:0,spin:0,drillHit:0});
  helper.root.visible=false;helper.cool=helper.life=0;clearTime=0
}
function dropGear(pos,boss=false){
  const item=loot[boss?arena.count:down-1];item.root.position.copy(pos);item.root.visible=true;
  spark(pos.clone().add(V(0,.56,0)),item.mat,10,3);
  
}
function collectGear(){
  const p=player;
  for(let item of loot)if(item.root.visible){
    item.plate.rotation.y=t*2;item.plate.position.y=.53+Math.sin(t*3)*.086;
    let ray=scratchMove.subVectors(item.root.position,p.pos),distance=ray.length();
    if(distance>1.85||barrier(p.pos.clone().add(V(0,.65,0)),ray.normalize(),distance)<distance-.05)continue;
    receiveGear(item)
  }
}
function receiveGear(item){
    if(!item.root.visible)return false;
    const p=player;
    p.rank=Math.max(p.rank,item.rank);p.collected++;bag[item.id]++;
    let g=gear[p.rank];p.shield=Math.max(p.shield,Math.min(g.armor+mods.shield,p.shield+gear[item.rank].armor));
    item.root.visible=false;play('click');report('拾取 '+catalog[item.id].name+'  ·  护盾 '+p.shield,1.25);return true
}
function summon(){
  if(helper.cool>0){report('机甲冷却  '+Math.ceil(helper.cool)+' 秒');return}
  const p=player,h=helper;
  for(let offset of [.52,-.52,.92,-.92,0,1.64,-1.64]){
    let a=p.yaw+offset,v=V(-Math.sin(a),0,-Math.cos(a)),pos=p.pos.clone().addScaledVector(v,4.15);
    if(Math.max(Math.abs(pos.x),Math.abs(pos.z))>limit-.9||barrier(origin,v,4.15)<4.1)continue;
    let floor=0;
    for(let b of solids)if(within(b,pos.x,pos.z,.85))floor=Math.max(floor,b.max.y);
    if(floor>p.pos.y+.25)continue;
    h.root.position.copy(pos);h.floor=floor;h.root.position.y=floor+5;h.root.visible=true;h.root.rotation.y=p.yaw;
    h.aimTime=0;h.target=null;h.life=12;h.cool=18;h.shot=1.05;h.side=0;
    play('boost');report(operators[cfg.op]+' · '+mechNames[cfg.op]+' 已部署');return
  }
  report('请朝空地召唤机甲')
}
function mechTick(dt){
  const h=helper;h.cool=Math.max(0,h.cool-dt);
  if(h.life<=0)return;
  h.life-=dt;h.shot-=dt;
  const p=h.root.position,elapsed=12-h.life;
  if(h.life<=0){h.root.visible=false;return}
  p.y=h.floor+5*Math.max(0,1-elapsed/.57)**2+6*Math.max(0,1-h.life/.6)**2;
  if(elapsed>=.57&&elapsed-dt<.57){spark(p,ice,22,4);play('boom')}
  h.hull.position.y=Math.sin(t*3)*.015;h.shadow.visible=p.y-h.floor<.07;
  h.guns.forEach((g,i)=>{g.position.z=.21-(i===h.side?.14*clamp((h.shot-1.55)/.25,0,1):0)});
  h.legs.forEach((leg,i)=>leg.rotation.x=(i?-.5:.5)*Math.min(1,p.y-h.floor));
  let at=h.target;
  if(t>=h.aimTime||(at&&(at.hp<=0||h.shot<=0))){
    let dist=30,a=p.clone().add(V(0,1.5,0));at=null;
  for(let f of threats()){
    if(f.hp<=0)continue;
    let goal=f.root.position.clone().add(V(0,1.14,0)),ray=goal.clone().sub(a),len=ray.length();
    if(len<dist&&barrier(a,ray.normalize(),len)>=len-.08){at=f;dist=len}
  }
    h.target=at;h.aimTime=t+.08
  }
  let dest=at?at.root.position:player.pos;
  for(const gun of h.guns)gun.rotation.x=clamp(Math.atan2(p.y+.38-dest.y,Math.max(.3,dest.distanceTo(p))),-.6,.57);
  let turn=Math.atan2(dest.x-p.x,dest.z-p.z)-h.root.rotation.y;
  turn=Math.atan2(Math.sin(turn),Math.cos(turn));h.root.rotation.y+=clamp(turn,-dt*8,dt*8);
  if(!at||Math.abs(turn)>.18||h.shot>0||h.life<.6)return;
  h.shot=1.8;h.side=1-h.side;
  let end=dest.clone().add(V(0,1.18,0)),from=h.guns[h.side].localToWorld(V(0,0,.69));
  streak(from,end,h.glow,.053);spark(end,h.glow);play('enemy');wound(at,16)
}
function abilityTick(dt){
  const p=player;
  collectGear();mechTick(dt);specialTick(dt);
  p.inspect=Math.max(0,p.inspect-dt);
  const drilling=!pilot.ride&&!pilot.folding&&!p.loading&&!p.cast&&!p.salvo&&keys.has('KeyF');
  if(drilling){p.inspect=0;p.reload=0}
  p.spin=clamp(p.spin+dt*(drilling?7:-8),0,1);
  p.drillHit-=dt;
  if(!drilling||p.spin<.42||p.drillHit>0)return;
  p.drillHit=.085;
  const max=barrier(origin,direction,3.8);
  let {foe,range}=target(origin,direction,max,.44);
  if(foe||range<3.8){
    spark(origin.clone().addScaledVector(direction,range),foe?ice:hot,5,4);
    if(foe)wound(foe,35*gear[p.rank].power);
    else if(cfg.op)sawCover(findCover(range));
    play('click')
  }
}
function inspect(){
  if(player.loading||player.salvo||player.cast>0||player.reload>0||player.spin>0||fire)return;
  player.inspect=player.inspect?0:(rig.skin?examineLength:SHOW_TIME);play('click')
}
function abilityPose(){
  const p=player,r=rig.root,s=p.spin;
  drill.root.visible=s>0;
  if(s>0){
    drill.root.position.set(-.39,-.279-(1-s)*.4+.003*Math.sin(t*83),-.37);
    drill.root.rotation.set(.193,-.306,.065);drill.rotor.rotation.z=t*32;
    r.position.x+=.117*s;r.position.y-=.083*s
  }
  if(rig.skin){show.base.visible=false;return}
  show.base.visible=p.inspect>0;
  if(!p.inspect)return;
  let u=1-p.inspect/SHOW_TIME,k=clamp(Math.min(u/.12,(1-u)/.12),0,1);
  k=k*k*(3-2*k);
  const turn=clamp((u-.55)/.22,0,1);
  const sweep=turn*turn*(3-2*turn);
  const far=Math.max(1,1.48*H/W);
  r.position.lerp(V(.168,-.118,-.833*far),k);
  r.rotation.order='YXZ';
  r.rotation.y+=(1.39+.17*Math.sin(u*PI*2)-r.rotation.y)*k;
  r.rotation.x+=(.08+.11*Math.sin(u*PI*2)-r.rotation.x)*k;
  r.rotation.z+=2*PI*sweep-.28*k;
  const size=clamp(Math.min((u-.095)*6,(.88-u)*8),.001,1);
  show.base.scale.setScalar(size);show.base.position.set(-.015,-.09+.313*size+.015*Math.cos(u*8),-.815*far);
  show.core.rotation.set(.21*Math.cos(t*5),u*14,.18*Math.sin(t*5));
  show.bands.forEach((o,i)=>o.rotation.set(1.17+i*.54,.21*Math.cos(u*9),u*4));
  show.orbit.forEach((o,i)=>{
    let a=i*PI*.2+u*8;
    o.position.set(.28*Math.sin(a)*size,.082*Math.cos(a*2)+.033*Math.sin(a),.14*Math.cos(a));
    o.rotation.set(a,u*15,a*.5)
  });
  crystal.uniforms.t.value=t+u*9
}


// Resolve horizontal movement against rounded corners rather than cancelling
// a whole axis on contact. Substeps keep high-speed turns out of thin walls.
function slidePlayer(pos,dx,dz){
  const radius=pilot.ride?1.06:.274;
  pos.x=clamp(pos.x+dx,-limit,limit);pos.z=clamp(pos.z+dz,-limit,limit);
  for(let pass=0;pass<3;pass++){
    let touched=false;
    for(let b of nearby(pos)){
      if(pos.y>=b.max.y-.001||pos.y+(pilot.ride?3.83:1.9)<=b.min.y+.00001||!within(b,pos.x,pos.z,radius))continue;
      let x=pos.x-clamp(pos.x,b.min.x,b.max.x),z=pos.z-clamp(pos.z,b.min.z,b.max.z),d=x*x+z*z;
      if(d>=radius*radius)continue;
      if(b.max.y<=pos.y+.225){pos.y=b.max.y;continue}
      if(d<1e-12){pos.x-=dx;pos.z-=dz;return}
      const push=(radius+1e-6)/Math.sqrt(d)-1;
      pos.x+=x*push;pos.z+=z*push;touched=true
    }
    if(!touched)break
  }
}
function lootRadar(){
  for(let item of loot)if(item.root.visible){
    let b=item.root.position.clone().sub(player.pos);b.y=0;b.applyAxisAngle(up,player.yaw).multiplyScalar(50/arena.radius).clampLength(0,51);
    ctx.save();ctx.translate(b.x,b.z);ctx.rotate(PI/4);rect(-3,-3,6,6,gear[item.rank].color);ctx.restore()
  }
}
const usedLabels=[];
function behindMech(pos){
  if(!helper.root.visible)return false;
  const a=helper.root.position.clone().add(V(0,1.54,0)).sub(cam.position),b=pos.clone().sub(cam.position);
  const k=a.dot(b)/b.lengthSq();
  if(!(k>0&&k<1))return false;
  a.addScaledVector(b,-k);return Math.abs(a.y)<1.58&&a.x*a.x+a.z*a.z<1.1
}
function marker(pos,str,col,m,n){
  let ray=pos.clone().sub(origin),l=ray.length();
  if(ray.dot(direction)<=0||barrier(origin,ray.normalize(),l)<l-.05)return;
  let v=pos.project(cam);if(Math.abs(v.x)>.94||Math.abs(v.y)>.94)return;
  let x=m*(1+v.x),y=n*(1-v.y);
  const projectedY=y;
  while(usedLabels.some(a=>Math.abs(a.x-x)<147&&Math.abs(a.y-y)<26))y-=28;
  usedLabels.push({x,y});
  if(projectedY-y>2)line(x,y+12,x,projectedY,col,1);
  rect(x-71,y-12,142,24,ink);label(str,x,y,13,col,'center');
}
function abilitiesHUD(w,h,m,n){
  const p=player,g=gear[p.rank];usedLabels.length=0;
  if(!p.inspect&&!p.cast)for(let item of loot)if(item.root.visible){
    let pos=item.root.position.clone(),d=Math.round(pos.distanceTo(p.pos)),rank=gear[item.rank];
    if(d<32)marker(pos.add(V(0,1.74,0)),catalog[item.id].name+'  ·  '+d+' m',rank.color,m,n)
  }
  if(helper.root.visible)marker(helper.root.position.clone().add(V(0,3.47,0)),mechNames[cfg.op]+'  '+Math.ceil(helper.life)+' s',cyan,m,n);
  if(p.rank||p.shield||cfg.op===6){
    rect(32,h-128,213,30,ink);rect(32,h-128,4,30,g.color);
    label(g.name+'装  ·  护盾 '+p.shield,46,h-113,14,g.color);label('火力 ×'+Number((g.power*primaryFactor()).toFixed(2)),230,h-113,13,'white','right')
  }
  if(pilot.folding||pilot.ride){if(pilot.ride)cross(m,n);return}
  const list=[['V','喷气 12m','∞'],['E','磁弹','×'+p.stock],['Q','机甲',helper.life>0?Math.ceil(helper.life)+'s':helper.cool>0?Math.ceil(helper.cool)+'s':'就绪'],['F',cfg.op?'电钻锯切':'按住电钻',''],['H','检视','']];
  const unit=clamp((w-618)/5,92,128),offset=(w-5*unit)/2-(w<1090?0:20),y=h-(w<1090?189:83);
  for(let i=0;i<list.length;i++){
    const [key,name,stat]=list[i],x=offset+unit*i,c=i===1?yellow:cyan;
    const dim=i===1&&!p.stock||i===2&&helper.cool>0&&!helper.life;
    rect(x,y,unit-5,51,ink);rect(x+8,y+12,25,26,dim?'#7d898d':c);
    label(key,x+20,y+26,16,ink,'center',900);
    label(name,x+39,y+(stat?17:26),13,'white');
    label(stat,x+39,y+35,14,c);
    if((i===3&&p.spin)||(i===4&&p.inspect)||(i===2&&helper.life))rect(x,y+48,unit-5,3,c)
  }
  if(p.inspect){
    const y=h-(w<1090?230:130);
    rect(m-112,y-31,224,59,ink);
    label(['XR-7','MX-9','AR-3'][cfg.gun]+'   /   '+guns[cfg.gun],m,y-12,18,'white','center');label('H  收起检视',m,y+12,13,cyan,'center');
    const shine=show.base.scale.x;
    if(shine>.5){
      ctx.save();ctx.globalCompositeOperation='lighter';
      for(let i=0;i<12;i++){
        let a=i*2.4+t*.66,rad=(.16+.12*Math.sin(i*7.51))*h*shine;
        let x=m+rad*Math.cos(a),y=n-h*.20+.56*rad*Math.sin(a),len=(1+Math.cos(t*6+i))*6;
        line(x-len,y,x+len,y,'#97e7ffcc',1.4);line(x,y-1.4*len,x,y+1.4*len,'#fff',1.5);
      }
      ctx.restore()
    }
  }else if(!p.cast)cross(m,n)
}
