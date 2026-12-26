
'use strict';
// A ground navigation grid shared by squads. Rebuild on door changes and demolition.
function groundGrid(){
  if(raid.nav?.source===collisionGrid)return raid.nav;
  const r=Math.floor(limit),w=2*r+1,n=w*w,blocked=new Uint8Array(n);
  for(const b of solids){
    if(b.min.y>=1.9||b.max.y<=.001)continue;
    const left=Math.max(-r,Math.ceil(b.min.x-.32)),right=Math.min(r,Math.floor(b.max.x+.32));
    if(left>right)continue;
    for(let z=Math.max(-r,Math.ceil(b.min.z-.32));z<=Math.min(r,b.max.z+.32);z++){
      const row=(z+r)*w+r;blocked.fill(1,row+left,row+right+1)
    }
  }
  return raid.nav={source:collisionGrid,r,w,blocked,prev:new Int32Array(n),queue:new Int32Array(n)}
}
function groundRoute(start,end,reach){
  const {r,w,blocked,prev,queue}=groundGrid();
  let first=-1,nearest=4;
  for(let x=Math.round(start.x)-1;x<=start.x+1.5;x++)for(let z=Math.round(start.z)-1;z<=start.z+1.5;z++){
    const i=(z+r)*w+x+r,d=(x-start.x)**2+(z-start.z)**2;
    if(Math.max(Math.abs(x),Math.abs(z))<=r&&!blocked[i]&&d<nearest){first=i;nearest=d}
  }
  if(first<0)return null;
  prev.fill(-1);prev[first]=first;queue[0]=first;
  let count=1;
  function add(i,parent){
    if(prev[i]===-1&&!blocked[i]){prev[i]=parent;queue[count++]=i}
  }
  for(let k=0;k<count;k++){
    const i=queue[k],x=i%w-r,z=Math.floor(i/w)-r;
    if((x-end.x)**2+(z-end.z)**2<=reach**2&&inReach(end,reach,V(x,0,z))){
      const route=[];
      for(let j=i;;j=prev[j]){
        route.push(V(j%w-r,0,Math.floor(j/w)-r));
        if(j===first)break
      }
      return route
    }
    if(x>-r)add(i-1,i);if(x<r)add(i+1,i);
    if(z>-r)add(i-w,i);if(z<r)add(i+w,i)
  }
  return null
}
function waypoint(route,pos){
  while(route?.length&&route.at(-1).distanceToSquared(pos)<.036)route.pop();
  return route?.at(-1)
}
function clearOrder(a){
  a.task=null;a.check=t+.6
}
function jobs(manual){
  const list=[];
  function add(kind,obj,point,reach,rank){
    const d=player.pos.distanceTo(point);
    if(d>(manual?36:kind==='取卡'?13:10))return;
    if(ally.task?.obj===obj||wingman.task?.obj===obj)return;
    list.push({kind,obj,point,reach,manual,weight:rank*50+d})
  }
  if(raid.stage===1&&(manual||t-raid.gather>1.6))add('取卡',raid.locker,raid.locker,2,0);
  if(manual&&raid.stage===2)add('刷门',raid.gate,raid.gate,2,0);
  for(const c of raid.prizes)if(c.root.visible)add('收宝箱',c,c.root.position,2,1);
  for(const l of loot)if(l.root.visible)add('拾取',l,l.root.position,1.67,2);
  for(const c of cases)if(!c.open)add('搜箱',c,c.pos,1.85,3);
  return list.sort((a,b)=>a.weight-b.weight)
}
function assignJob(a,list){
  if(a.root.position.y>.1)return false;
  for(const j of list){
    const route=inReach(j.point,j.reach,a.root.position)?[]:groundRoute(a.root.position,j.point,j.reach-.21);
    if(!route||route.length>(j.manual?68:24))continue;
    a.task={...j,route,wait:0,until:t+(j.manual?14:6)};
    return true
  }
  return false
}
function sendPartner(){
  if(raid.hold>0)return;
  const active=[ally,wingman].find(a=>a.task?.manual);
  if(active){clearOrder(active);report('已召回 · '+(operators[active.id]||'游骑'));return}
  let list=jobs(true);
  if(list[0]?.weight<50)list=list.slice(0,1);
  const agent=[ally,wingman].sort((a,b)=>Number(!!a.task)-Number(!!b.task)).find(a=>assignJob(a,list));
  if(agent){report((operators[agent.id]||'游骑')+' 收到 · 前往'+agent.task.kind);play('click')}
  else report('36 米内没有可派遣的目标')
}
function partnerOrders(a,dt){
  const pos=a.root.position;
  if(raid.hold>0){
    if(a.task)clearOrder(a);
    return raid.lz.clone().add(V(2.4*a.side,0,-1.35))
  }
  if(!a.task&&t>=a.check){
    a.check=t+.72;
    if(player.ground&&pos.distanceTo(player.pos)<6)assignJob(a,jobs(false))
  }
  const j=a.task;if(!j)return;
  const {kind,obj,point,reach}=j;
  if(t>j.until||obj.open||obj.root&&!obj.root.visible||kind==='取卡'&&raid.stage!==1||kind==='刷门'&&raid.stage!==2){
    clearOrder(a);return
  }
  if(!inReach(point,reach,pos)){
    const next=waypoint(j.route,pos);
    if(next)return next;
    clearOrder(a);return
  }
  if((j.wait+=dt)<.46)return pos;
  const before=player.collected;
  const ok=kind==='取卡'?takeKey(pos):kind==='刷门'?swipeGate(pos):kind==='收宝箱'?lootPrize(obj):kind==='拾取'?receiveGear(obj):claimCache(obj);
  if(ok){
    const count=player.collected-before;
    raid.recovered+=count;
    const what=count?('带回 '+(count===1?catalog[obj.item??obj.id].name:count+' 件红品')):kind==='取卡'?'已取得门卡':'已开门 · 三首领出动';
    report((operators[a.id]||'游骑')+'  ·  '+what,1.7)
  }
  clearOrder(a)
}
function ordersHUD(m,n){
  const order=[ally,wingman].find(a=>a.task?.manual);
  const status=a=>a.task?.kind||(raid.hold?'集合':a.target?'掩护':'跟随');
  rect(32,262,213,44,ink);
  label([ally,wingman].map(a=>(operators[a.id]||'游骑')+' · '+status(a)).join('   '),43,274,12,cyan);
  label('L  '+(order?'召回队友':'派遣队友')+'      已带回 '+raid.recovered+' 件',43,296,12);
  rect(160,123,195,24,ink);label('友军 1 队   /   敌对 2 队   ·   Lv.1',173,135,12,'#b6cbd4');
  if(order)marker(order.task.point.clone().add(V(0,1.6,0)),(operators[order.id]||'游骑')+' · '+order.task.kind,cyan,m,n);
  if(zoom)return;
  for(const a of raid.support)if(a.hp>0&&a.root.position.distanceToSquared(player.pos)<225)
    marker(a.root.position.clone().add(V(0,2.23,0)),'友军  ·  '+(operators[a.id]||'游骑')+'  Lv.1','#6efdc9',m,n)
}


// Only guard kills unlock the key case. Rival operators participate in combat separately.
function threats(){
  if(training||!raid?.rivals)return foes;
  if(raid.targets?.length!==foes.length+raid.rivals.length)raid.targets=foes.concat(raid.rivals);
  return raid.targets
}
function createOperations(){
  const teams=[{name:'海风',friendly:true,color:mint,x:-7,z:6},{name:'赤隼',color:red,x:26,z:-8},{name:'琥珀',color:hot,x:-30,z:-25}];
  raid.units=teams;raid.support=[];raid.rivals=[];
  for(const [i,unit] of teams.entries()){
    unit.members=[];
    for(let k=0;k<3;k++){
      const id=(cfg.map+2*i+k*5)%6,a=doll(scene,id,true,true);
      a.root.traverse(o=>{o.castShadow=false});
      for(const arm of a.arms)cyl(arm.upper,unit.color,0,-.144,0,.152,.089,10);
      box(a.spine,unit.color,0,.54,.245,.36,.079,.028);
      Object.assign(a,{level:1,unit,k,maxHp:60});
      unit.members.push(a);
      (unit.friendly?raid.support:raid.rivals).push(a)
    }
  }
  createAirfield()
}
function resetOperations(){
  raid.recovered=0;raid.boarded=0;raid.parked=false;
  clearOrder(ally);clearOrder(wingman);
  const {r,w,blocked}=groundGrid(),taken=[];
  for(const unit of raid.units)for(const a of unit.members){
    const pos=a.root.position;
    let best=Infinity;
    for(let dx=-9;dx<=9;dx++)for(let dz=-9;dz<=9;dz++){
      const x=unit.x+dx+2*(a.k-1),z=unit.z+dz+2*(a.k%2);
      const d=dx*dx+dz*dz;
      if(d>=best||blocked[(z+r)*w+x+r]||taken.some(q=>(q.x-x)**2+(q.z-z)**2<3))continue;
      best=d;pos.set(x,0,z)
    }
    taken.push(pos);
    Object.assign(a,{hp:a.maxHp,stun:0,burn:0,burnNext:0,attack:0,reload:0,walk:0,pitch:0,target:null,moving:false,
      route:null,nextPose:0,repath:0,think:1.1+.17*a.k,fireAt:3+a.k*.47,moveAt:unit.friendly?1:unit===raid.units[1]?3:10});
    a.root.visible=true;a.root.rotation.y=unit.friendly?0:PI
  }
}
function hurtPlayer(f,amount){
  const hurt=Math.ceil(amount*damageScale(f)),absorbed=Math.min(player.shield,hurt);
  player.shield-=absorbed;player.hp=Math.max(0,player.hp-hurt+absorbed);
  if(hurt)damage=.39
}
function unitThink(a){
  const friendly=a.unit.friendly,pos=a.root.position,eye=pos.clone().add(V(0,1.47,0));
  let best=21;
  a.target=null;
  function consider(f){
    if(f!==player&&f.hp<=0)return;
    const v=(f===player?player.pos.clone().add(V(0,1.17-player.slidePose*.66,0)):partnerAim(f)).sub(eye),d=v.length();
    if(d>=best||barrier(eye,v.normalize(),d)<d-.04)return;
    best=d;a.target=f
  }
  if(friendly){for(const f of threats())consider(f)}
  else {consider(player);for(const f of raid.support)consider(f)}
  if(a.target){
    const d=(a.target===player?player.pos:a.target.root.position).clone().sub(pos);
    a.root.rotation.y=Math.atan2(-d.x,-d.z);
    a.pitch=Math.atan2(d.y-.24,Math.hypot(d.x,d.z));
    if(t>=a.fireAt&&!a.stun){
      posePartner(a);
      const muzzle=a.rifle.flash.getWorldPosition(V()),aim=a.target===player?player.pos.clone().add(V(0,1.17-player.slidePose*.66,0)):partnerAim(a.target);
      const hitShot=Math.random()<(friendly?.64:.41);
      if(!hitShot)aim.y+=1.6;
      const ray=aim.clone().sub(muzzle),distance=ray.length(),off=muzzle.clone().sub(eye),len=off.length();
      if(barrier(eye,off.normalize(),len)<len||barrier(muzzle,ray.normalize(),distance)<distance-.05)return;
      a.fireAt=t+2.4;a.attack=.18;a.reload=chamberTime;
      streak(muzzle,aim,a.unit.color,.015);
      if(hitShot){
        if(a.target===player)hurtPlayer(a,4);
        else wound(a.target,4,false,true)
      }
    }
  }
  if(t<a.moveAt||best<13){a.route=null;return}
  if(t>=a.repath||a.grid!==collisionGrid){
    const sameGrid=a.grid===collisionGrid;
    a.grid=collisionGrid;
    a.repath=t+1.32+.15*a.k;
    const offset=V((a.k-1)*2.5+(friendly?-4:a.unit.x>0?4:-4),0,friendly?3:0);
    const dest=player.pos.clone().setY(0).add(offset);
    if(sameGrid&&a.lastDest&&dest.distanceToSquared(a.lastDest)<3&&a.route?.length&&pos.distanceToSquared(a.route.at(-1))<2)return;
    a.lastDest=dest;
    a.route=pos.distanceToSquared(dest)<4?null:groundRoute(pos,dest,2.2)||groundRoute(pos,player.pos.clone().setY(0),2.4)
  }
}
function unitTick(dt){
  for(const unit of raid.units)for(const a of unit.members){
    if(a.hp<=0)continue;
    a.attack=Math.max(0,a.attack-dt);a.reload=Math.max(0,a.reload-dt);a.stun=Math.max(0,a.stun-dt);
    if(t>=a.think){a.think=t+.27;unitThink(a)}
    const pos=a.root.position,q=waypoint(a.route,pos);
    a.moving=!!q&&!a.stun;
    if(!a.moving)continue;
    const dx=q.x-pos.x,dz=q.z-pos.z,step=dt*(unit.friendly?3.65:2.32),v=step/Math.hypot(dx,dz);
    move(pos,'x',dx*v,.27);move(pos,'z',dz*v,.27);a.walk+=step*2.8;
    if(!a.target){
      const angle=Math.atan2(-dx,-dz)-a.root.rotation.y;
      a.root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*dt*10
    }
  }
}
function poseUnits(){
  for(const unit of raid.units)for(const a of unit.members){
    if(a.hp<=0)continue;
    a.root.visible=a.root.position.distanceToSquared(player.pos)<65*65;
    if(a.root.visible){
      const distance=a.root.position.distanceToSquared(player.pos);
      if(distance<324||!a.nextPose||t>=a.nextPose){poseWing(a);a.nextPose=t+.065}
    }
  }
}


const boardTimes=[5.75,6.09,6.48];
function flightState(){
  raid.boarded=boardTimes.filter(q=>q<=raid.elapsed).length;
  raid.parked=raid.elapsed>=17.8
}
function beginPickup(){
  raid.pickup=[ally.root.position.clone(),wingman.root.position.clone(),player.pos.clone()];
  for(const a of [ally,wingman]){a.target=null;a.attack=a.reload=0;clearOrder(a)}
  for(const unit of raid.units)for(const a of unit.members)a.root.visible=false;
  player.moving=false;player.pitch=player.slidePose=player.reload=0
}
function easeFlight(v){
  v=clamp(v,0,1);return v*v*(3-2*v)
}
function pickupPose(){
  const r=raid,e=r.elapsed,z=r.lz.z-2.7;
  cameraBack=r.heli.visible=true;
  const incoming=1-easeFlight((e-2.8)/1.86),lift=clamp((e-6.55)/1.8,0,1)**2;
  for(const p of r.smoke)p.material.opacity*=1-easeFlight((e-2.8)/1.65);
  r.heli.position.set(-incoming*9+lift*2,1.66+8*incoming+lift*9,z-6*incoming+lift*6);
  r.heli.rotation.set(-.12*incoming+.19*lift,.26*lift,-.09*incoming);
  r.rotor.rotation.y=e*33;r.tail.rotation.x=e*46;
  poseAvatar();
  for(const [i,a] of [ally,wingman,avatar].entries()){
    const u=easeFlight((e-boardTimes[i]+1.58)/1.58),side=i===1?-1:1;
    if(i<2){a.moving=u>0&&u<1;a.walk=e*13;poseWing(a)}
    const start=r.pickup[i],end=V(.86*side,.27,z-.19);
    a.root.visible=e<boardTimes[i];
    a.root.position.lerpVectors(start,end,u);
    a.root.position.x+=side*Math.sin(u*PI)*1.27;
    a.root.rotation.y=Math.atan2(start.x-end.x+side*1.27*PI*Math.cos(u*PI),start.z-end.z);
    if(i===2&&u>0){
      for(let k=0;k<2;k++)a.legs[k].thigh.rotation.x=(k?1:-1)*Math.sin(e*14)*.55
    }
  }
  cam.position.set(8.6+e*.28,3.75+lift*4,z+7.25);
  cam.lookAt(0,1.73+incoming*3+lift*8,z+1.1+lift*5);cam.fov=58
}
function flightHUD(){
  const e=raid.elapsed,phase=e<4.2?'接应进场':e<6.5?'小队登机':e<flightCut?'全员起飞':e<12.3?'返航途中':e<15.6?'进场降落':raid.parked?'停机完毕':'旋翼减速';
  const margin=W*.06,travel=clamp((e-flightCut)/(15.6-flightCut),0,1);
  rect(0,0,W,48,'#051016ee');
  label('R T B    /    '+arena.code+'     →     HQ  01',margin,24,14,cyan);
  label(arena.name+'   /   特战基地',W-margin,24,15,'white','right');
  label(phase,margin,H-51,22,'white');
  label('小队登机  '+raid.boarded+' / 3      物资  '+player.collected+' 件',W-margin,H-51,16,cyan,'right');
  rect(margin,H-21,W-2*margin,3,'#536369');rect(margin,H-21,(W-2*margin)*travel,3,cyan);
  rect(margin+(W-2*margin)*travel-3,H-23,7,7,'white')
}


function createAirfield(){
  const world=raid.airfield=new T.Scene(),base=group(world),steel=0x283746,roof=0x8798a1,amberStripe=0xff9a27;
  world.fog=new T.FogExp2(0xffd6ae,.0095);
  world.background=new T.Color(0xffd2aa);
  const sky=mesh(world,new T.SphereGeometry(222,36,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 v;
      void main(){vec3 d=normalize(v);float h=pow(clamp(d.y*1.8,0.,1.),.62);
      float s=max(0.,dot(d,normalize(vec3(-.76,.23,-.51))));
      gl_FragColor=vec4(mix(vec3(1.,.76,.55),vec3(.12,.37,.59),h)+vec3(1.,.7,.4)*(.6*pow(s,32.)+pow(s,1250.)),1.);}`
  }),0,0,-42);
  sky.renderOrder=-5;
  world.add(new T.HemisphereLight(0xd8edff,0xd3a487,1.72));
  const sun=new T.DirectionalLight(0xffcf9a,3.15);sun.position.set(-22,19,-25);world.add(sun);
  const fill=new T.DirectionalLight(0xd6f4ff,1.2);fill.position.set(6,3,8);world.add(fill);
  box(base,0x494f55,0,-.57,-46,228,1,220);
  for(let i=0;i<64;i++){
    const u=i*PI/32,r=107+18*Math.sin(i*9.4),h=16+18*(1+Math.sin(4.52*i));
    cyl(base,i%2?0x536477:0x374556,r*Math.cos(u),h*.4-4,r*Math.sin(u)-35,24,h,6,2+3*(i%4))
  }
  for(let i=-9;i<=9;i++){
    box(base,steel,i*6,-.06,-50,.05,.027,170);
    box(base,steel,0,-.06,i*8-34,118,.027,.055)
  }
  for(let s of [-1,1]){
    for(let z=-124;z<=20;z+=6){
      box(base,white,s*9,-.046,z,.16,.03,5.95);
      box(base,amberStripe,s*9.4,-.046,z,.12,.03,5.95);
      box(base,ice,s*10,.08,z,.26,.21,.31);
      if(z<-10)box(base,white,s*.32,-.046,z,.22,.03,3)
    }
    for(let j=0;j<4;j++){
      const block=group(base,s*33,0,7-29*j);block.rotation.y=-s*PI/2;
      box(block,steel,0,5,0,24,10,16);box(block,roof,0,10,0,24.8,.68,16.8);
      box(block,0x121e27,0,4.1,8.03,19,8.2,.15);
      for(let n=0;n<11;n++)box(block,iron,0,.3+n*.69,8.16,18.7,.63,.19);
      for(const side of [-1,1]){
        box(block,amberStripe,side*10,4.57,8.13,.53,9,.32);
        box(block,hot,side*6,8.21,8.24,4,.18,.23)
      }
      sign(block,'A  /  0'+(j+1),0,8.89,8.3,5,1.5,'#ffdb8f','#27343c')
    }
    for(let i=0;i<12;i++){
      const x=s*(15+i%3*2.7),z=4-14*Math.floor(i/3);
      for(let j=0;j<=i%2;j++){
        const y=1.24+2.54*j;
        box(base,i%3===1?0xb3522e:iron,x,y,z,2.56,2.5,6);
        for(let k=-1;k<=1;k++)box(base,steel,x+k,y,z+3,.08,2.45,.09)
      }
    }
    for(const z of [13,-17,-51,-85]){
      cyl(base,iron,13*s,6,z,.11,12);box(base,steel,13*s,12,z,1,1,3.6);
      for(let j=-1;j<=1;j++)box(base,hot,12.48*s,12,z+j,.09,.76,.84);
      box(base,red,13*s,12.67,z,.17,.23,.17)
    }
  }
  const tower=group(base,-14,0,-23);
  cyl(tower,0xb5b4ae,0,8,0,3.1,16,8,2.3);
  cyl(tower,steel,0,16,0,3.4,1,8,5.1);cyl(tower,0x185073,0,18,0,4.69,3,8,5.14);
  for(let j=0;j<8;j++){
    let a=j*PI/4;
    beam(tower,iron,[Math.sin(a)*4.7,16.5,Math.cos(a)*4.7],[Math.sin(a)*5.17,19.5,Math.cos(a)*5.17],.16)
  }
  cyl(tower,steel,0,19.68,0,5.6,.44,8);cyl(tower,amberStripe,0,20,0,5.41,.24,8);
  mesh(tower,new T.SphereGeometry(2,18,12),white,0,20,0);
  cyl(tower,white,-2.7,23,0,.083,7);box(tower,red,-2.7,26.5,0,.26,.31,.27);
  sign(tower,'HQ  01',0,11,3,4,1.55,'#ffffff','#1e3a54');
  cyl(base,0x303d44,0,-.04,0,8.8,.08,64);
  for(const radius of [8.3,8,5.3])ring3(base,radius,.061,radius===8?gold:white,0,.024,0).rotation.x=PI/2;
  for(let s of [-1,1])box(base,white,s*1.95,.018,0,.89,.03,6.4);
  box(base,white,0,.019,0,4,.03,1.06);
  for(let j=0;j<36;j++){
    const g=group(base);g.rotation.y=j*PI/18;
    box(g,j%3?white:amberStripe,0,.026,7.11,.17,.04,j%3?.56:1.2);
    box(g,mint,0,.09,8.53,.42,.14,.18)
  }
  bake(base);bake(base,true);
  const ship=raid.ship=raid.heli.clone();world.add(ship);ship.visible=true;
  raid.blades=ship.children[raid.heli.children.indexOf(raid.rotor)];
  raid.rudder=ship.children[raid.heli.children.indexOf(raid.tail)];
  const shadow=raid.shipShadow=mesh(world,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:raid.smoke[0].material.map,color:0x040911,transparent:true,depthWrite:false}),0,.11,0);
  shadow.rotation.x=-PI/2
}
function landingPose(){
  const r=raid,e=r.elapsed,h=r.ship;
  cameraBack=true;
  const u=clamp((e-flightCut)/(15.6-flightCut),0,1),v=1-u;
  const z=-91*v*v,y=1.66+21*v**1.48;
  h.position.set(10*v*v,y,z);
  h.rotation.set(.145*Math.sin(PI*u*2),-.17*v,.195*Math.sin(PI*u)*v);
  const slow=clamp(e-15.6,0,2.2),spin=Math.min(e,15.6)+slow-slow*slow/4.4;
  r.blades.rotation.y=spin*33;r.rudder.rotation.x=spin*46;
  r.shipShadow.position.set(h.position.x+.35*(y-1.66),.12,z+.28*y);
  r.shipShadow.scale.set(6+y*.36,10+y*.42,1);r.shipShadow.material.opacity=.94-.68*v;
  if(e<12.3){
    cam.position.set(h.position.x+7-11*u,y+4.4,z-14);
    cam.lookAt(h.position.x-1.8,y-1.5,z+3);cam.fov=49
  }else{
    const arc=easeFlight((e-12.3)/6.4),angle=.36+arc*.86,dist=15-arc*3.2;
    cam.position.set(h.position.x+Math.sin(angle)*dist,y+4.8-4.45*arc,z+Math.cos(angle)*dist);
    cam.lookAt(h.position.x,y+.12,z-1.5);cam.fov=49-arc*5
  }
}
