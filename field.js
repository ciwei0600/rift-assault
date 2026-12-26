'use strict';
let third=false,avatar,cuttable=[],cameraBack=false;
const shoulder=V(),aimRay=V(),offset=V(),aimPoint=V(),camProbe=new T.Box3(),cameraLine=new T.Ray(),blockPoint=V();
const mobility={walk:4.6,rush:20,air:12,altitude:15};
function resetField(p){
  Object.assign(p,{flying:false,slide:0,slidePose:0,moving:0,chamber:false,loading:0,cut:null,cutUntil:0,airLift:0});
  for(let a of cuttable){
    if(!a.g.visible)solids.push(a.b);
    a.g.visible=true;a.g.position.y=0;a.b.copy(a.saved);a.hits=0
  }
  rebuildGrid();renderer.shadowMap.needsUpdate=true
}
function fieldKey(code){
  const p=player;
  if(code==='KeyT'){
    switchView();return
  }
  if(cfg.op)return;
  if(code==='KeyB'&&!p.slide&&!p.boost){
    p.flying=!p.flying;p.airLift=p.flying?.4:0;p.vy=0;p.ground=false;
    report(p.flying?'飞行开启  ·  空格升 / Shift 降':'退出飞行');
    if(p.flying)play('boost')
  }
  if((code==='ShiftLeft'||code==='ShiftRight')&&p.ground&&!p.flying&&!p.boost&&!p.slide&&p.nextBoost<=0){
    p.slide=DASH_TIME;p.nextBoost=DASH_TIME+.25;p.slidePose=1;p.inspect=0;
    p.slideVector=V(-Math.sin(p.yaw),0,-Math.cos(p.yaw));
    play('boost')
  }
}
function flightStep(p,dt){
  const a=p.pos,prev=a.y,climb=Number(keys.has('Space')||p.airLift>0)-Number(keys.has('ShiftLeft')||keys.has('ShiftRight'));
  p.airLift=Math.max(0,p.airLift-dt);p.vy=0;
  a.y=clamp(prev+climb*dt*7,0,mobility.altitude);
  for(const b of nearby(a)){
    if(!within(b,a.x,a.z,.274))continue;
    if(prev>=b.max.y-.001&&a.y<b.max.y)a.y=b.max.y;
    if(prev+1.9<=b.min.y+.001&&a.y+1.9>b.min.y)a.y=b.min.y-1.9
  }
}
function supported(pos){
  if(pos.y<.001)return true;
  for(let b of nearby(pos))if(Math.abs(pos.y-b.max.y)<.003&&within(b,pos.x,pos.z,.2739))return true;
  return false
}
// Select a point from the camera and check the physical muzzle path separately.
// If the shoulder is blocked, the projectile still cannot fire through cover.
function shoulderAim(){
  const p=player;
  cameraBack=(pilot.ride?pilot.external:third&&!wantsOptic()&&smoothAim<.09)&&!pilot.folding&&!pilot.show&&!(p.cast||p.salvo||p.loading||p.inspect||p.bladeShow);
  shoulder.copy(origin);
  if(!cameraBack)return;
  const side=pilot.ride?2.5:1.26-smoothAim*.57,arm=pilot.ride?5.3:3.67-smoothAim*1.59;
  offset.copy(direction).multiplyScalar(-arm);
  offset.x+=side*Math.cos(p.yaw);offset.z-=side*Math.sin(p.yaw);offset.y+=.52+p.slidePose*.34;
  let length=offset.length();offset.normalize();
  cameraLine.set(origin,offset);
  if(Math.abs(offset.x)>.0001)length=Math.min(length,(Math.sign(offset.x)*(arena.radius-.2)-origin.x)/offset.x);
  if(Math.abs(offset.z)>.0001)length=Math.min(length,(Math.sign(offset.z)*(arena.radius-.2)-origin.z)/offset.z);
  if(offset.y<0)length=Math.min(length,(origin.y-.15)/-offset.y);
  for(let b of solids){
    camProbe.copy(b).expandByScalar(.134);
    if(camProbe.containsPoint(origin)){length=0;break}
    if(cameraLine.intersectBox(camProbe,blockPoint))length=Math.min(length,origin.distanceTo(blockPoint)-.035)
  }
  if(length<(pilot.ride?4.1:2.05)){cameraBack=false;return}
  shoulder.addScaledVector(offset,length);
  aimRay.copy(direction).multiplyScalar(13).add(origin).sub(shoulder).normalize();
  const block=barrier(shoulder,aimRay,135),focus=target(shoulder,aimRay,block,.045).range;
  if(focus<length*.83){cameraBack=false;shoulder.copy(origin);return}
  aimPoint.copy(shoulder).addScaledVector(aimRay,focus);
  direction.subVectors(aimPoint,origin).normalize()
}
function setCamera(){
  if(cameraBack){
    cam.position.copy(shoulder);
    cam.lookAt(aimPoint.copy(shoulder).add(aimRay));
    cam.rotation.x+=player.kick*.004
  }
  avatar.root.visible=cameraBack;
  if(cameraBack)poseAvatar();
  const lean=player.slidePose;
  cam.rotation.z+=lean*.052;
  rig.root.rotation.z-=lean*.44;
  rig.root.position.y-=lean*.042
}
function registerCover(g,b,metal){
  bake(g);
  const a={g,b,metal,saved:b.clone(),hits:0,total:metal?12:6};
  b.cuttable=a;cuttable.push(a)
}
function findCover(range){
  if(!cfg.op||range>=3.8)return null;
  cameraLine.set(origin,direction);
  for(let a of cuttable)if(a.g.visible&&cameraLine.intersectBox(a.b,blockPoint)&&origin.distanceTo(blockPoint)<=range+.002)return a;
  return null
}
function sawCover(a){
  if(!a)return;
  const p=player;p.cut=a;p.cutUntil=t+.35;
  if(++a.hits<a.total)return;
  let mid=a.b.getCenter(V());
  spark(mid,hot,22,5);spark(mid,ice,11,4);
  a.g.visible=false;solids.splice(solids.indexOf(a.b),1);
  // Settle the second crate in a stack when its support disappears.
  for(let c of cuttable)if(c.g.visible&&Math.abs(c.b.min.y-a.b.max.y)<.01&&within(c.b,mid.x,mid.z,0)){
    const amount=a.b.max.y-a.b.min.y;c.g.position.y-=amount;c.b.min.y-=amount;c.b.max.y-=amount
  }
  rebuildGrid();renderer.shadowMap.needsUpdate=true;
  p.cut=null;report(a.metal?'集装箱已锯开':'补给箱已锯碎');play('boom')
}
function fieldHUD(w,h,m,n){
  const p=player;
  if(pilot.ride||pilot.folding)return;
  const y=215;
  rect(w-203,y,174,31,ink);
  label('T',w-188,y+16,15,yellow);label(second?'第二人称':third?'第三人称':'第一人称',w-164,y+16);
  label('切换',w-42,y+16,12,cyan,'right');
  if(!cfg.op){
    rect(w-203,y+35,174,55,ink);
    label('B',w-188,y+50,15,yellow);label(p.flying?'关闭飞行':'开启飞行',w-164,y+50);
    label(p.flying?Math.round(p.pos.y)+' m':'就绪',w-42,y+50,12,cyan,'right');
    label(p.flying?'空格升  ·  Shift 降':'Shift   贴地滑铲 12m',w-188,y+75,14)
  }else if(!p.inspect&&!p.reload){
    const a=p.cut&&p.cutUntil>t?p.cut:findCover(barrier(origin,direction,3.8));
    if(a&&!nearestCache()){
      rect(m-99,n+30,198,39,ink);
      label('按住 F  锯开'+(a.metal?'集装箱':'补给箱'),m,n+45,14,yellow,'center');
      rect(m-86,n+58,172,4,'#424856');rect(m-86,n+58,172*a.hits/a.total,4,cyan)
    }
  }
}


// Local -Z is forward. Articulated upper and lower limbs share the operator's pelvis.
function createAvatar(){
  const root=group(scene),pelvis=group(root),spine=group(pelvis),chest=group(spine),head=group(spine,0,.846,-.054);
  const trim=[0xe5a130,0xaac6e0,0x187975,0xd78737,0x805ab7,0xd63c32,0xffc436][cfg.op],emission=[amber,ice,mint,amber,plasma,ember,hot][cfg.op];
  const legs=[],arms=[],jets=[],vanes=[];
  box(pelvis,0x20222e,0,.072,0,.437,.24,.342);
  fitSuit(head,'head');fitSuit(chest,'chest');if(cfg.op!==6)tacticalRig(chest,false);
  for(const s of [-1,1]){
    const side=s<0?'L':'R';
    const thigh=group(pelvis,s*.172,.013,0),shin=group(thigh,0,-.437,-.012);
    legs.push({thigh,shin});
    fitSuit(thigh,'thigh'+side);fitSuit(shin,'shin'+side);
    const upper=group(spine,.38*s,.606,0),fore=group(upper,0,-.362,0);
    arms.push({upper,fore});
    fitSuit(upper,s<0?'left':'right');fitSuit(fore,'fore'+side);
    const jet=group(spine,.245*s,.242,.256);jets.push(jet);
    cyl(jet,emission,0,-.217,0,.001,.438,9,.084);
    cyl(jet,hot,0,-.112,.048,.001,.22,8,.054);
    const vane=group(spine,.29*s,.653,.224);vanes.push(vane);if(cfg.op===6)continue;
    for(let i=0;i<3;i++){
      const blade=group(vane);blade.rotation.z=-s*(.056+i*.18);
      beam(blade,trim,[0,0,0],[s*.063,.43-i*.048,.146],.078,.069);
      beam(blade,emission,[0,.039,.046],[s*.063,.4-i*.047,.196],.021)
    }
    bake(vane)
  }
  const crest=group(spine,0,.568,.451);
  if(!cfg.op)skullMark(crest,.064);
  else for(let s of [-1,1])beam(crest,emission,[s*.083,.058,0],[0,-.053,0],.026);
  // Keep the same weapon silhouette, material and magazine as the view model.
  const mount=group(spine,.39,.674,-.526),rifle=rig.gun.clone(),mag=rig.mag.clone(),flame=rig.flame.clone();
  mount.add(rifle,mag,flame);mount.scale.setScalar(.83);
  const tool=drill.root.clone();spine.add(tool);tool.scale.setScalar(.66);
  const marker=box(spine,emission,0,.694,.396,.172,.025,.032);
  root.traverse(o=>o.castShadow=false);
  const shadow=mesh(root,new T.CircleGeometry(.485,18),new T.MeshBasicMaterial({color:0x11131a,transparent:true,opacity:.26,depthWrite:false}),0,.017,0);shadow.rotation.x=-Math.PI/2;shadow.castShadow=false;
  root.visible=false;avatar={forge:rifle.getObjectByName("forge"),pulse:rifle.getObjectByName("pulse"),root,shadow,pelvis,spine,head,legs,arms,jets,vanes,mount,mag,flame,tool,marker}
}
function poseAvatar(){
  const a=avatar,p=player,s=p.slidePose,flight=Number(p.flying),thrust=Number(p.boost>0||p.flying||p.rush);
  if(a.halo)a.halo.rotation.z=t*(p.effect?2.05:.38);
  a.mount.visible=true;
  const pace=p.moving*(p.ground?1:0)*(1-s),phase=p.walk;
  const load=Math.sin(PI*p.reload/mods.reload),slope=p.pitch*.68;
  a.root.position.copy(p.pos);a.root.rotation.y=p.yaw;
  a.shadow.visible=p.ground&&!p.flying;
  a.shadow.scale.y=.84+s*.77;
  a.pelvis.rotation.y=-s*.724;
  a.pelvis.position.y=.923-.641*s+.024*Math.sin(phase*2)*pace+.037*flight*Math.sin(t*4);
  a.spine.rotation.set(-.091-pace*.115-.18*flight+.65*s+slope*.32,-.22+s*.57,.033*Math.sin(phase)*pace-.18*s);
  a.head.rotation.set(.043+slope*.43-.36*s,.13,0);
  a.marker.material=[[amber,ice,mint,amber,plasma,ember,hot][cfg.op],plasma,amber,red][p.rank];
  for(let i=0;i<2;i++){
    const side=i?1:-1,L=a.legs[i];
    const stride=Math.sin(phase)*side*pace;
    const bend=.15+Math.max(0,-stride)*.84+(p.ground?0:.52+i*.32);
    L.thigh.rotation.x=(.15+.62*stride+.24*bend-.33*flight)*(1-s)+s*(i?1.95:1.53);
    L.thigh.rotation.z=side*(.047+.18*s);
    L.shin.rotation.x=-bend*(1-s)-s*(i?1.14:.26);

    a.vanes[i].rotation.z=-side*(.07+flight*.98+.18*thrust);
    a.jets[i].visible=!!thrust;
    a.jets[i].scale.y=thrust*(.82+.13*Math.sin(t*49+i)+Number(p.boost>0)*.6)
  }
  a.mount.position.set(.39-.062*s,.674-.214*s,-.505+.12*s);
  a.mount.rotation.set(p.pitch*.72+.14+p.kick*.06-.6*s,.147+.31*load,.55*load);
  for(let i=0;i<2;i++)holdWeapon(a.arms[i],a.mount,i,load);
  a.mag.position.copy(rig.mag.position);a.mag.rotation.copy(rig.mag.rotation);
  a.flame.visible=rig.flame.visible;
  a.tool.visible=p.spin>0;a.tool.position.set(.389,.45,-.396);a.tool.rotation.set(p.pitch*.62,-.19,0);
  if(a.tool.visible)a.tool.children[0].rotation.z=t*32
}
const handGoal=V(),jointDir=V(),elbow=V(),bendAxis=V(),armDown=V(0,-1,0),inverseJoint=new T.Quaternion();
function holdWeapon(arm,mount,i,reload){
  const a=arm.upper,b=arm.fore;
  handGoal.set(i?0:-.05,i?-.134:-.084,i?.09:-.36+.23*reload)
    .multiplyScalar(.83).applyQuaternion(mount.quaternion).add(mount.position).sub(a.position);
  const span=clamp(handGoal.length(),.10,.91);
  jointDir.copy(handGoal).normalize();handGoal.copy(jointDir).multiplyScalar(span);
  const segment=Math.max(.36,span*.518);
  bendAxis.set(i?.65:-.55,-1,.42);
  bendAxis.addScaledVector(jointDir,-jointDir.dot(bendAxis)).normalize();
  elbow.copy(jointDir).multiplyScalar(span*.5)
    .addScaledVector(bendAxis,Math.sqrt(Math.max(0,segment**2-span**2*.25)));
  a.quaternion.setFromUnitVectors(armDown,jointDir.copy(elbow).normalize());
  b.position.y=-segment;
  inverseJoint.copy(a.quaternion).invert();
  jointDir.copy(handGoal).sub(elbow).normalize().applyQuaternion(inverseJoint);
  b.quaternion.setFromUnitVectors(armDown,jointDir);
  b.scale.y=segment/.35
}
function skullMark(g,size){
  const mask=group(g);mask.scale.setScalar(size);
  mesh(mask,new T.DodecahedronGeometry(.91),alloyGold,0,.22,0).scale.set(1.05,1,.45);
  box(mask,alloyGold,0,-.573,0,1.03,.679,.456);
  for(let s of [-1,1]){
    const eye=mesh(mask,new T.IcosahedronGeometry(.345),0x251502,.37*s,.125,.33);
    eye.scale.set(1,.73,.49);eye.rotation.z=.29*s
  }
  mesh(mask,new T.ConeGeometry(.164,.333,3),0x21180c,0,-.21,.391);
  for(let i=-2;i<=2;i++)box(mask,0x381c04,i*.18,-.739,.254,.046,.29,.037);
  return mask
}
