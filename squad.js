'use strict';
const knifeNames=['赤金弯月','白隼光刃','潮汐双叉','破城战斧','夜隼钩刃','熔火锯齿','金魂链锯','苍穹太刀','逆星环刃','雷鸣战镰','裂隙双锋','曜石龙牙','极昼星斩'];
const skins=['狼牙','轨道','潮汐','重盾','紫影','赤炉','黄金引擎','苍蓝游骑'];
const funds={gold:0,levels:Array(8).fill(1),spent:0};
const squadIds=[7,2];
let ally,wingman,blade,companions=[],skinNote='';
function credits(){return 10000000+earned-funds.spent}
function setupSkins(){
  try{
    const d=JSON.parse(localStorage.getItem('rift-style-v1'));
    if(d&&Array.isArray(d.levels)&&d.levels.length===8)Object.assign(funds,d)
  }catch{}
  if(!funds.gold&&cfg.op===6)cfg.op=0;
  if(!funds.gold&&cfg.knife===7)cfg.knife=0;
  if(funds.gold||funds.levels.some(l=>l>1)||pools.some(p=>kitBits(p.id)))updatePortraits();
  $('upgradeBar').onclick=e=>{
    const b=e.target.closest('[data-skin]');if(!b)return;
    buyUpgrade(+b.dataset.skin)
  }
}
function buyUpgrade(i){
  const gold=i===8,lvl=gold?funds.gold:funds.levels[i],cost=gold?lvl?10:5000000:1;
  if(lvl>=5||credits()<cost||i===6&&!funds.gold)return;
  funds.spent+=cost;
  if(gold){funds.gold++;cfg.op=6}else funds.levels[i]++;
  skinNote=(gold?'金魂系统':(i===7?'游骑':operators[i])+' · '+skins[i]+'皮肤')+'　Lv.'+(lvl+1);
  try{localStorage.setItem('rift-style-v1',JSON.stringify(funds));localStorage.setItem(saveName,JSON.stringify(cfg))}catch{skinNote='本次有效，无法保存到本机'}
  play('click');updatePortraits();lobby();showTeam()
}
function skinButton(id){
  const level=funds.levels[id],locked=id===6&&!funds.gold;
  const label=locked?'兑换后解锁':level>=5?'皮肤已满级':credits()<1?'升级币不足':'升级皮肤 · 1 币';
  const who=id===7?'游骑':operators[id];
  return '<button type="button" class="skinUp" data-skin="'+id+'" aria-label="'+who+'皮肤 '+level+' 级，'+label+'" '+(locked||level>=5||credits()<1?'disabled':'')+'><i>Lv.'+level+'</i><span>'+label+'</span></button>'
}
function skinControls(){
  const button=(i,label,lvl,price)=>'<button data-skin="'+i+'" '+(lvl>=5?'disabled':'')+'>'+label+'　'+(lvl>=5?'满级':lvl?'Lv.'+lvl+'　↑ '+price:'兑换 500 万')+'</button>';
  $('upgradeBar').innerHTML='<b>升级币　'+credits().toLocaleString('en-US')+'</b>'+button(8,'金魂',funds.gold,10)+'<span>点击头像出战，点击下方按钮升级皮肤。每级 1 枚升级币，最高 5 级。</span><small role="status">'+skinNote+'</small>'
}
function addSkin(parent,id){
  if(id===6)return soulCrown(parent);
  const lv=funds.levels[id];
  const g=group(parent),trim=id===7?0x50b4fe:unitTrim[id],glow=unlit(id===7?0x57dfff:team[id][5]);
  for(let s of [-1,1]){
    if(lv>=2){
      const wing=group(g,.186*s,.882,-.061);
      wing.rotation.z=-s*(.36+id*.049);
      mesh(wing,new T.ConeGeometry(.045,.29,5),trim,0,.07,0);
      beam(wing,glow,[0,.007,-.033],[0,.168,-.012],.013)
    }
    if(lv>=3){
      for(let j=0;j<2;j++){
        const v=group(g,s*(.297+j*.085),.642+j*.024,.043);v.rotation.z=-s*(.46+j*.29);
        mesh(v,new T.ConeGeometry(.078,.39,5),trim,0,.092,0);
        box(v,glow,0,.097,-.054,.018,.147,.019)
      }
    }
    if(lv>=4){
      ring3(g,.079,.013,trim,s*.238,.556,-.253);
      ring3(g,.051,.009,glow,s*.238,.556,-.262);
      beam(g,glow,[.23*s,.529,-.264],[.047*s,.406,-.257],.016)
    }
    if(lv>=2)for(let j=0;j<3;j++){
      box(g,trim,s*(.247+j*.032),.58-j*.055,.435,.141,.042,.07).rotation.z=-s*.32;
      box(g,glow,s*(.247+j*.032),.58-j*.055,.477,.091,.012,.01)
    }
    if(lv>=3)beam(g,trim,[s*.19,.64,.3],[s*.33,.984,.31],.052);
    if(lv>=4){
      ring3(g,.114,.018,trim,.247*s,.699,.365);ring3(g,.086,.009,glow,.247*s,.699,.368)
    }
    if(lv>=5)for(let j=0;j<4;j++){
      const o=group(g,s*(.363+j*.086),.67-j*.041,.245);o.rotation.z=-s*(.29+j*.22);
      mesh(o,new T.ConeGeometry(.066,.72-j*.062,5),trim,0,.16,0);
      box(o,glow,0,.126,.048,.022,.344,.021)
    }
    if(id===7){
      box(g,trim,s*.237,.453,-.277,.095,.353,.066).rotation.z=-s*.29;
      beam(g,glow,[s*.219,.673,.424],[0,.471,.486],.026)
    }
  }
  if(g.children.length)bake(g)
}
// Split crystal edge and two swept quillons. The core rotates independently.
function dawnBlade(g,trim,lit){
  function facet(c,side,z,points,thick){
    const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(side*x,y)));
    const geo=new T.ExtrudeGeometry(shape,{depth:thick*2,bevelSegments:1,bevelSize:.002,bevelThickness:.002});
    mesh(g,geo,c,0,0,z-thick)
  }
  const core=group(g,0,.112,0);core.name='relic';
  for(const s of [-1,1]){
    facet(0x1c2440,s,0,[[0,.073],[.061,.086],[.098,.221],[.058,.289],[.046,.461],[0,.641]],.018);
    facet(trim,s,0,[[.045,.117],[.088,.197],[.073,.335],[0,.641],[.042,.378],[.053,.23]],.022);
    facet(0xe6f6ff,s,0,[[.073,.335],[0,.641],[.054,.349],[.088,.198]],.025);
    facet(trim,s,0,[[.027,.051],[.142,.116],[.18,.247],[.094,.153],[.07,.175]],.019);
    facet(0x1a2541,s,0,[[.065,.082],[.133,.12],[.164,.216],[.104,.142]],.023);
    for(const face of [-1,1]){
      const z=.028*face;
      beam(g,lit,[s*.036,.172,z],[0,.563,z],.008);
      beam(g,ice,[s*.081,.103,z],[s*.157,.197,z],.006);
      beam(g,lit,[s*.085,.251,z],[s*.121,.336,z],.007);
      for(let i=0;i<3;i++)beam(g,lit,[0,.228+i*.045,z],[s*(.029-.004*i),.257+i*.045,z],.006)
    }
    ring3(g,.066,.012,trim,0,.112,.036*s);
    ring3(g,.054,.005,ice,0,.112,.044*s);
    const gem=mesh(core,new T.OctahedronGeometry(.038),lit,0,0,.053*s);gem.scale.y=1.3;
    for(let j=0;j<4;j++){
      const a=j*PI/2;
      mesh(core,new T.ConeGeometry(.013,.052,4),soulWhite,.069*Math.sin(a),.069*Math.cos(a),.055*s).rotation.z=-a
    }
  }
  mesh(g,new T.OctahedronGeometry(.036),trim,0,-.17,0).scale.y=1.7;
  core.removeFromParent();bake(core,true);soulFinish(g);bake(g,true);g.add(core);
  return g
}
function knifeModel(parent,id,palette=id){
  const g=group(parent),trim=palette===7?0x61baff:unitTrim[palette],lit=unlit(palette===7?0x53edff:team[palette][5]);
  const steel=0x9db0bd;
  cyl(g,0x172332,0,-.047,0,.023,.214,10);
  for(let i=0;i<8;i++)cyl(g,i%3?iron:trim,0,-.143+i*.026,0,.025,.011,10);
  box(g,trim,0,.059,0,.157,.029,.048);
  if(id===13)return dawnBlade(g,trim,lit);
  const paths=[
    [[-.04,.07],[-.04,.27],[-.17,.45],[-.025,.38],[.06,.235],[.046,.07]],
    [[-.04,.07],[-.026,.46],[.017,.565],[.05,.219],[.03,.07]],
    [[-.044,.07],[-.077,.465],[-.006,.318],[.07,.46],[.043,.07]],
    [[-.024,.07],[-.031,.261],[-.17,.244],[-.19,.395],[-.095,.37],[.12,.4],[.068,.251],[.03,.27],[.03,.07]],
    [[-.041,.07],[-.028,.279],[-.145,.242],[-.22,.134],[-.191,.326],[-.039,.413],[.052,.295],[.046,.07]],
    [[-.051,.07],[-.052,.373],[.026,.471],[.063,.296],[.033,.07]],
    [[-.061,.079],[-.062,.472],[-.035,.526],[.031,.526],[.063,.473],[.063,.079]],
    [[-.04,.07],[-.035,.354],[0,.46],[.039,.354],[.046,.07]]
  ];
  paths.push(
    [[-.035,.07],[-.055,.39],[-.12,.66],[-.024,.571],[.019,.354],[.037,.07]],
    [[-.033,.068],[-.119,.344],[-.058,.473],[0,.306],[.066,.473],[.119,.344],[.033,.068]],
    [[-.026,.068],[-.03,.37],[-.123,.368],[-.31,.236],[-.227,.411],[-.079,.484],[.138,.391],[.036,.346],[.027,.068]],
    [[-.065,.068],[-.113,.247],[-.12,.535],[-.03,.388],[0,.187],[.034,.391],[.12,.535],[.113,.246],[.065,.068]],
    [[-.054,.068],[-.078,.174],[-.121,.198],[-.06,.237],[-.056,.331],[-.085,.379],[.024,.556],[.075,.222],[.128,.186],[.051,.17],[.05,.068]]
  );
  const shape=new T.Shape(paths[id].map(([x,y])=>new T.Vector2(x,y)));
  const bladeGeo=new T.ExtrudeGeometry(shape,{depth:.023,bevelSize:.004,bevelThickness:.005,bevelSegments:2});
  mesh(g,bladeGeo,trim,0,0,-.012);
  if(id!==6&&id!==7){
    const path=paths[id];
    // Recessed obsidian inlay with a bright cutting edge.
    const center=path.reduce(([x,y],[u,v])=>[x+u/path.length,y+v/path.length],[0,0]);
    const points=path.map(([x,y])=>new T.Vector2(x*.81+center[0]*.19,y*.86+center[1]*.14));
    const inner=new T.ShapeGeometry(new T.Shape(points));
    for(let side of [-1,1]){
      const plate=mesh(g,inner,0x1d2336,0,0,.019*side);
      if(side===-1)plate.scale.z=-1
    }
    for(let j=0;j<path.length;j++){
      const a=path[j],b=path[(j+1)%path.length];
      if(a[1]+b[1]<.24)continue;
      beam(g,j%3===1?0xf0f6ff:lit,[...a,0],[...b,0],.006,.039)
    }
  }
  for(let s of [-1,1]){
    const end=[.28,.452,.298,.348,.318,.381,.481,.34,.403,.239,.409,.171,.467][id];
    beam(g,dark,[0,.078,.019*s],[0,end,.019*s],.027);
    beam(g,lit,[0,.08,.035*s],[0,end-.017,.035*s],.009);
    for(let j=0;j<3;j++)box(g,steel,.023,.113+.031*j,.021*s,.014,.012,.009).rotation.z=.59;
    if(id===6){
      box(g,dark,0,.056,0,.188,.155,.102);
      ring3(g,.059,.01,trim,0,.077,.065*s);ring3(g,.041,.006,lit,0,.077,.068*s);
      beam(g,gold,[s*.07,.072,0],[s*.139,.169,0],.024)
    }
  }
  if(id===6){
    for(const s of [-1,1]){
      for(let j=0;j<10;j++)box(g,j%2?soulBlack:soulViolet,.037,.183+j*.028,s*.019,.024,.013,.008).rotation.z=-.56;
      beam(g,soulLight,[-.03,.15,.024*s],[-.03,.46,.024*s],.009);
      for(let j=0;j<8;j++){
        const a=j*PI/4;
        box(g,soulEdge,.078*Math.cos(a),.077+.078*Math.sin(a),s*.058,.012,.019,.01).rotation.z=a
      }
      ring3(g,.027,.006,soulBlack,0,.46,.025*s);
      ring3(g,.016,.004,soulLight,0,.46,.028*s);
      sunSeal(g,.077,.074*s,s,.037);
      for(let j=0;j<3;j++){
        const y=.193+j*.077;
        beam(g,soulWhite,[-.011,y,.043*s],[.008,y+.033,.043*s],.005);
        beam(g,soulWhite,[.008,y+.033,.043*s],[.022,y,.043*s],.005)
      }
      beam(g,soulEdge,[-.046,.152,.023*s],[-.046,.452,.023*s],.008);
      beam(g,soulEdge,[.092*s,.049,0],[.144*s,.133,0],.026);
      beam(g,soulWhite,[.134*s,.132,0],[.151*s,.19,0],.011)
    }
    soulFinish(g);bake(g,true);
    const teeth=new T.InstancedMesh(cube,paint(0xa8abc0),36);
    teeth.name='chain';teeth.frustumCulled=false;g.add(teeth);driveChain(g,0);
    return g
  }
  if(id>=8){
    for(const s of [-1,1]){
      if(id===8){
        beam(g,lit,[-.021,.39,s*.022],[-.1,.618,s*.022],.011);
        ring3(g,.079,.012,trim,0,.07,0).rotation.x=PI/2;
        for(let k=0;k<6;k++)box(g,lit,0,-.025*k,.024*s,.048,.006,.009).rotation.z=s*.49
      }
      if(id===9){
        ring3(g,.143,.017,trim,0,.352,s*.008);
        ring3(g,.117,.007,lit,0,.352,s*.026);
        for(let j=0;j<8;j++){
          const a=j*PI/4;
          const tooth=mesh(g,new T.ConeGeometry(.025,.091,4),steel,.154*Math.sin(a),.352+.154*Math.cos(a),0);
          tooth.rotation.z=.71-a
        }
      }
      if(id===10){
        beam(g,lit,[-.285,.273,.026*s],[-.12,.391,.026*s],.012);
        beam(g,lit,[-.12,.391,.026*s],[.051,.397,.026*s],.012)
      }
      if(id===11||id===12){
        beam(g,lit,[.018*s,.113,.025],[s*.081,.277,.025],.012);
        if(id===11)beam(g,lit,[.081*s,.272,.025],[s*.106,.48,.025],.012);
        else for(let j=0;j<5;j++)box(g,soulBlack,.022*s,.262+.039*j,.025,.044,.016,.016).rotation.z=s*.631
      }
    }
  }
  if(id!==7){
    const rotor=group(g,0,id===9?.347:id===10?.405:.085,0);rotor.name='relic';
    for(let s of [-1,1]){
      ring3(rotor,.049,.008,lit,0,0,s*.041);
      const gem=mesh(rotor,new T.OctahedronGeometry(.033),lit,0,0,s*.042);
      gem.scale.y=1.32;
      for(let j=0;j<3;j++){
        const a=j*2*PI/3;box(rotor,lit,.061*Math.cos(a),.061*Math.sin(a),.044*s,.012,.023,.008).rotation.z=a
      }
    }
  }
  if(id===5)for(let j=0;j<8;j++)for(const s of [-1,1]){
    const tooth=box(g,j%2?steel:0x50483b,.051*s,.161+j*.025,0,.031,.021,.036);tooth.rotation.z=s*.56
  }
  if(id===0||id===4)ring3(g,.042,.009,trim,0,-.192,0);
  soulFinish(g);
  // Preserve the moving guard while merging the stationary glow strips.
  const relic=g.getObjectByName('relic');
  if(relic){relic.removeFromParent();bake(relic,true)}
  bake(g,true);if(relic)g.add(relic);
  return g
}
const toothPose=new T.Object3D();
function driveChain(weapon,shift){
  const belt=weapon.getObjectByName('chain'),r=.065,start=.142,len=.32,arc=PI*r,loop=len*2+arc;
  for(let j=0;j<belt.count;j++){
    const distance=(j/belt.count*loop+shift)%loop;
    const u=Math.min(PI,Math.max(0,(distance-len)/r));
    const y=start+Math.min(len,distance,loop-distance)+r*Math.sin(u);
    toothPose.position.set(r*Math.cos(u),y,0);
    toothPose.rotation.z=u+.55;
    toothPose.scale.set(.027,.019,.039);
    toothPose.updateMatrix();belt.setMatrixAt(j,toothPose.matrix)
  }
  belt.instanceMatrix.needsUpdate=true
}
const chamberTime=1.35;
function partnerRifle(spine){
  const mount=group(spine),body=group(mount),blue=0x3587c7,edge=0xb2dcf6;
  mount.scale.setScalar(.83);
  box(body,dark,0,0,-.05,.116,.14,.53);
  box(body,blue,0,.023,-.161,.13,.085,.433);
  beam(body,dark,[0,-.012,.073],[0,-.221,.14],.079,.094);
  beam(body,iron,[0,.031,.16],[0,-.021,.436],.081,.108);
  box(body,blue,0,-.02,.427,.113,.182,.08);
  box(body,dark,0,-.033,-.393,.101,.11,.276);
  for(const s of [-1,1]){
    beam(body,ice,[.067*s,.038,.016],[.067*s,.038,-.299],.009);
    for(let j=0;j<5;j++)box(body,edge,.052*s,-.02,-.316-.043*j,.013,.066,.019).rotation.x=.36
  }
  for(const [z,r,len,c] of [[-.615,.034,.315,iron],[-.725,.053,.14,dark],[-.774,.055,.017,ice],[.006,.049,.296,dark],[-.131,.055,.056,blue],[-.161,.044,.009,ice]]){
    cyl(body,c,0,z<-.4?0:.137,z,r,len,12).rotation.x=PI/2
  }
  box(body,iron,0,.085,0,.069,.07,.132);
  bake(body);bake(body,true);
  const bolt=group(mount);
  box(bolt,edge,0,.007,.117,.123,.074,.111);
  box(bolt,blue,.105,.018,.137,.105,.034,.04);
  bake(bolt);
  const flash=mesh(mount,new T.OctahedronGeometry(.094),ice,0,0,-.859);
  flash.scale.z=1.87;flash.visible=false;
  return {mount,bolt,flash}
}
function posePartner(a){
  const {mount,bolt,flash}=a.rifle;
  const load=a.reload?Math.sin(PI*a.reload/chamberTime)**2:0;
  const kick=(a.attack||0)/.18,aim=!!a.target;
  mount.position.set(aim?.236:.137,.557-.13*load,-.471+.08*kick);
  mount.rotation.set((aim?a.pitch:-.21)+.107*kick+.29*load,aim?0:.94,-.41*load);
  bolt.position.z=.155*load;flash.visible=kick>.66;
  for(let i=0;i<2;i++)holdWeapon(a.arms[i],mount,i,load)
}
function doll(parent,id,partner=false,basic=false,bits=basic||partner?0:kitBits(id)){
  const root=group(parent),spine=group(root,0,.917,0),arms=[],legs=[];
  fitSuit(spine,'chest',id,bits);fitSuit(group(spine,0,.846,-.054),'head',id,bits);if(!basic)addSkin(spine,id);
  for(let s of [-1,1]){
    const side=s<0?'L':'R',upper=group(spine,s*.38,.606,0),fore=group(upper,0,-.362,0);
    fitSuit(upper,s<0?'left':'right',id,bits);fitSuit(fore,'fore'+side,id,bits);arms.push({upper,fore});
    const thigh=group(root,s*.172,.926,0),shin=group(thigh,0,-.437,-.012);
    fitSuit(thigh,'thigh'+side,id,bits);fitSuit(shin,'shin'+side,id,bits);legs.push(thigh)
  }
  if(partner&&!basic&&id!==7&&funds.levels[7]>1)addSkin(spine,7);
  const rifle=partner||id===7?partnerRifle(spine):null;
  if(!rifle){
    const k=knifeModel(arms[1].fore,id);k.position.set(0,-.32,-.04);k.rotation.x=-PI/2
  }
  return {root,arms,legs,spine,rifle,id}
}
function createSquad(){
  ally=doll(scene,squadIds[0],true);wingman=training?null:doll(scene,squadIds[1],true);avatar.halo=addSkin(avatar.spine,cfg.op);
  const hand=group(view),id=knifeShape(chosenKnife()),weapon=knifeModel(hand,id,cfg.op);
  box(hand,dark,0,-.067,0,.118,.138,.111);
  for(let j=0;j<4;j++)box(hand,unitTrim[cfg.op],-.042,-.111+j*.03,.047,.082,.024,.029).rotation.z=.12;
  beam(hand,0x203142,[.033,-.106,.006],[.37,-.43,.337],.146);
  beam(hand,unitTrim[cfg.op],[.039,-.159,.042],[.311,-.392,.33],.13);
  if(cfg.op===6){
    for(let i=0;i<4;i++){
      const u=.12+i*.051;
      const cuff=group(hand,u,-u-.045,u);
      cuff.quaternion.setFromUnitVectors(up,V(1,-1,1).normalize());
      cyl(cuff,i%2?soulBlack:soulMetal,0,0,0,.114,.064,8);
      cyl(cuff,soulLight,0,.019,0,.1155,.007,8)
    }
  }
  const world=weapon.clone();avatar.arms[1].fore.add(world);world.position.set(0,-.324,-.067);world.rotation.x=-PI/2;
  hand.visible=world.visible=false;blade={hand,world,weapon,id,stats:bladeStats(chosenKnife()),front:weapon.getObjectByName("relic"),back:world.getObjectByName("relic")};makeCompanions()
}
function resetSquad(){
  blade.stats=bladeStats(chosenKnife());
  for(const a of [ally,wingman])if(a){
    const side=a===ally?1:-1;
    Object.assign(a,{round:1,reload:0,pitch:0,walk:0,attack:0,stuck:0,target:null,side,search:side>0?.65:1.22});
    a.root.position.set(2*side,0,14);a.root.visible=!training
  }
  Object.assign(player,{knife:false,bladeShow:0,slash:0,motion:null});
  for(const pet of companions){pet.root.visible=false;pet.ttl=0}
}
function drawKnife(code){
  const p=player;if(p.loading||p.cast||p.salvo||p.spin)return;
  p.knife=code==='Digit1'?false:code==='Digit3'?true:!p.knife;
  p.reload=p.inspect=p.bladeShow=p.slash=0;fire=zoom=false;play('click');
  report(p.knife?knifeNames[chosenKnife()]+'  ·  H 检视':gunName())
}
function slash(){
  const p=player;
  if(p.slash>1e-6||p.cast||p.spin||p.loading||p.salvo)return;
  p.slash=blade.stats.speed;look();play('click');
  const {foe}=target(origin,direction,barrier(origin,direction,blade.stats.reach),.32);
  if(foe){wound(foe,blade.stats.power);spark(foe.root.position.clone().add(V(0,1.26,0)),helper.glow,12,4)}
}
function bladePose(){
  const p=player,show=p.bladeShow,cut=Math.sin(PI*p.slash/blade.stats.speed)*(blade.id===13?.43:1);
  const active=p.knife&&!pilot.ride&&!pilot.folding&&!pilot.show&&!p.spin&&!p.cast&&!p.loading&&!p.salvo&&!p.motion&&raid.stage<5;
  blade.world.visible=active&&cameraBack;blade.hand.visible=active&&!cameraBack;
  if(!active)return;
  rig.root.visible=false;avatar.mount.visible=false;
  const rotor=cameraBack?blade.back:blade.front;if(rotor)rotor.rotation.z=t*(show?6:1.6)+cut*3;
  if(blade.id===6)driveChain(cameraBack?blade.world:blade.weapon,t*(cut?1.24:show?.47:.18));
  if(cameraBack){
    armAt(avatar.arms[1],1,.05-.38*cut,-.25+.26*cut,-.5);
    armAt(avatar.arms[0],-1,.14,-.49,-.294);
    blade.world.rotation.x=-1.83+.41*cut;return
  }
  const u=show?1-show/4.8:0,s=easeMotion(Math.min(u,1-u)*6),spin=easeMotion((u-.17)*2);
  blade.hand.position.set(.347-.28*cut-.223*s,-.245+.092*cut+.094*s,-.78-.156*s+.16*cut-(blade.id===8||blade.id===13?.12:0));
  blade.hand.rotation.set(-.47+.35*s+.04*Math.sin(4*t),-.34+spin*PI*2,.388+cut*1.34+s*(.49+.29*Math.sin(9*u)));
  blade.weapon.rotation.z=PI*2*easeMotion((u-.63)*5)*(blade.id===9?2:1);
  if(blade.id===6)blade.weapon.position.y=.004*Math.sin(t*88)
}
function easeMotion(n){n=clamp(n,0,1);return n*n*(3-2*n)}
function partnerAim(f){
  const height=f.form>=.83?.88:f.giant?2.46:f.boss?1.78*(1-.56*(f.form||0)):1.22;
  return f.root.position.clone().add(V(0,height,0))
}
function squadTick(dt){
  const p=player;
  p.slash=Math.max(0,p.slash-dt);p.bladeShow=Math.max(0,p.bladeShow-dt);
  if(!training){partnerTick(ally,dt);partnerTick(wingman,dt)}
  tickCompanions(dt)
}
function partnerTick(a,dt){
  const p=player,pos=a.root.position;
  a.attack=Math.max(0,a.attack-dt);
  if(!a.round){
    a.reload=Math.max(0,a.reload-dt);
    if(a.reload<1e-6){a.reload=0;a.round=1}
  }
  // Stay in formation even while engaging a distant or airborne enemy.
  const dest=partnerOrders(a,dt);
  const d=(dest?dest.clone():V(1.95*a.side,0,2.84).applyAxisAngle(up,p.yaw).add(p.pos)).sub(pos);d.y=0;
  const l=d.length(),old=pos.clone();
  if(l>(dest?.08:.45)){
    const v=Math.min(l,dt*7.6)/l;
    move(pos,'x',d.x*v,.27);move(pos,'z',d.z*v,.27)
  }
  const moved=pos.distanceTo(old);
  a.walk+=moved*2.3;a.moving=moved>.0004;
  if(pos.distanceTo(p.pos)>4.8&&moved<.001)a.stuck+=dt;else a.stuck=0;
  if((pos.distanceTo(p.pos)>(a.task?.manual?42:17)||a.stuck>1.1)&&p.ground){
    clearOrder(a);
    for(let j=0;j<8;j++){
      const q=p.pos.clone().add(V(2*a.side,0,2.3).applyAxisAngle(up,p.yaw+j*.785));
      if(Math.max(Math.abs(q.x),Math.abs(q.z))<limit&&supported(q)&&!nearby(q).some(b=>within(b,q.x,q.z,.33)&&q.y+2>b.min.y&&q.y<b.max.y-.01)){pos.copy(q);a.stuck=0;break}
    }
  }
  if(pos.y>0&&!supported(pos))pos.y=Math.max(0,pos.y-dt*6);
  a.search-=dt;
  if(a.search<=0){
    a.search=.15;a.target=null;
    let best=22;
    const from=pos.clone().add(V(0,1.474,0));
    for(const f of threats())if(f.hp>0){
      const ray=partnerAim(f).sub(from),range=ray.length();
      if(range<best&&barrier(from,ray.normalize(),range)>=range){best=range;a.target=f}
    }
  }
  if(a.target?.hp<=0)a.target=null;
  if(a.target){
    const point=partnerAim(a.target),from=pos.clone().add(V(0,1.474,0));
    d.copy(point).sub(from);
    const flat=Math.hypot(d.x,d.z);
    a.pitch=Math.atan2(d.y,flat);
    a.root.rotation.y=Math.atan2(-d.x,-d.z)+Math.atan2(.236,flat);
    if(a.round&&d.length()<=22){
      posePartner(a);
      const muzzle=a.rifle.flash.getWorldPosition(V()),ray=point.clone().sub(from);
      const range=ray.length(),barrel=muzzle.clone().sub(from),travel=point.clone().sub(muzzle);
      // Check the barrel as well as the line of fire so cover stops a shot at close range.
      if(barrier(from,ray.normalize(),range)>=range&&
         barrier(from,barrel.clone().normalize(),barrel.length())>=barrel.length()&&
         barrier(muzzle,travel.clone().normalize(),travel.length())>=travel.length()){
        a.round=0;a.reload=chamberTime;a.attack=.18;
        streak(muzzle,point,ice,.023);spark(point,ice,5,2);play('enemy');wound(a.target,43)
      }else a.target=null
    }
  }else{
    if(!dest)d.copy(p.pos).sub(pos);a.root.rotation.y=Math.atan2(-d.x,-d.z)
  }
}
function poseWing(a){
  const step=a.moving?Math.sin(a.walk):0;
  a.root.visible=!training&&raid.stage<5;
  a.legs[0].rotation.x=step*.5;a.legs[1].rotation.x=-step*.5;
  posePartner(a)
}
function squadPose(){
  if(!training&&raid.stage<5)poseUnits();
  if(raid.stage<5){poseWing(ally);if(wingman)poseWing(wingman)}
  if(raid.stage>=5){blade.world.visible=blade.hand.visible=false;return}
  secondView();poseMotion();bladePose()
}
function squadHUD(w,h,m,n){
  if(pilot.folding||pilot.ride)return;
  rect(32,201,213,29,ink);label('F2  动作    3  刀    1  主武器',44,215,13,cyan);
  if(wingman&&!player.inspect&&!player.bladeShow){
    ordersHUD(m,n);
    rect(32,234,213,27,ink);
    label('小队  '+squadIds.map(id=>operators[id]||'游骑').join('   /   '),43,247,13,'#a9f2db')
  }
  if(player.knife){
    rect(w-287,h-105,255,73,'#102739');
    label(knifeNames[chosenKnife()],w-267,h-81,18,team[cfg.op][5]);
    label('鼠标左键 攻击    H 检视',w-267,h-54,14)
  }
  if(second&&!zoom)label('队友视角  ·  按住右键瞄准',m,36,15,cyan,'center')
}


// Render the actual upgraded armor for the operator cards without touching a running map.
let portraitRenderer,bluePortrait;
const portraitCache=new Map();
function previewSkin(id){
  if(!T.WebGLRenderer||typeof window==='undefined'||!document.createElement('canvas').toDataURL)return photos[id];
  const key=id+'/'+kitBits(id)+'/'+funds.levels[id]+'/'+(id===6?funds.gold:0);
  if(portraitCache.has(key))return portraitCache.get(key);
  try{
    if(!portraitRenderer){
      portraitRenderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
      portraitRenderer.setSize(512,576,false)
    }
    const studio=new T.Scene(),lens=new T.PerspectiveCamera(29,512/576,.01,30);
    const model=doll(studio,id);model.root.rotation.y=PI-.32;
    if(model.rifle)posePartner(model);
    else{armAt(model.arms[0],-1,.1,-.56,-.28);armAt(model.arms[1],1,.13,-.48,-.39)}
    studio.add(new T.HemisphereLight(0xffffff,0x90afde,2.12));
    for(const [x,y,z,k,col] of [[1,3,2,2.78,0xffedca],[-3,1,1,1.83,0xb2ddff],[1,2,-2,4.44,0xffdf93]]){
      const l=new T.DirectionalLight(col,k);l.position.set(x,y,z);studio.add(l)
    }
    lens.position.set(.15,1.78,id===6?3.13:2.64);lens.lookAt(0,id===6?1.54:1.51,0);
    portraitRenderer.render(studio,lens);
    const output=portraitRenderer.domElement.toDataURL('image/png');
    portraitCache.set(key,output);
    studio.traverse(o=>{
      if(!o.isMesh||o.material.onBeforeCompile.toString().includes('suitLocal'))return;
      if(o.isInstancedMesh)o.dispose();
      if(o.geometry!==cube)o.geometry.dispose();
      if(o.material.vertexColors)o.material.dispose()
    });
    return output
  }catch{return photos[id]||photos[1]}
}
function updatePortraits(){
  if(!photos[6]||photos[6]===photos[0]||funds.gold)photos[6]=previewSkin(6);
  for(let i=0;i<6;i++)photos[i]=funds.levels[i]>1||kitBits(i)?previewSkin(i):stockPhotos[i];
  bluePortrait=previewSkin(7)
}
function partnerCard(){
  return '<button data-skin="7" class="partnerCard" '+(funds.levels[7]>=5?'disabled':'')+'><img src="'+bluePortrait+'"><em>08　队友</em><div><b>游骑</b><strong>皮肤 Lv.'+funds.levels[7]+'</strong><small>寒星单发枪　/　无限备弹</small><span>两名队友自动选人，皮肤升级共享。<br>'+(funds.levels[7]>=5?'皮肤已满级':'点击升级皮肤　·　1 升级币')+'</span></div></button>'
}


// Independent articulated suit. Local -Z faces forward.
const soulMetal=0xd18b27,soulEdge=0xffdf87,soulBlack=0x151420,soulViolet=0x47245e,soulSteel=0x474453;
const soulLight=unlit(0xc898ff),soulWhite=unlit(0xfff7cc);
function soulFinish(g){
  bake(g);
  const mat=g.children[g.children.length-1].material;
  mat.metalness=.39;mat.roughness=.29;
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 r=reflect(-normalize(vViewPosition),normal);
      float f=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      float highlight=pow(max(0.,1.-abs(r.y+.4*r.x-.27)),11.);
      outgoingLight+=diffuseColor.rgb*(.24+.9*highlight+.8*f)+vec3(.21,.16,.11)*highlight;
      #include <opaque_fragment>
    `)
  }
}
// A layered, faceted sun emblem shared by the armor and the chain drive.
function sunSeal(parent,y,z,s,r){
  const g=group(parent,0,y,z);g.scale.setScalar(r);if(s<0)g.rotation.y=PI;
  cyl(g,soulViolet,0,0,0,.95,.13,12).rotation.x=PI/2;
  for(let i=0;i<8;i++){
    const ray=group(g);ray.rotation.z=i*PI/4;
    const h=i%2?.41:.73;
    mesh(ray,new T.ConeGeometry(.168,h,4),i%2?soulMetal:soulEdge,0,.29+h*.5,.096).scale.z=.53;
    mesh(ray,new T.ConeGeometry(.063,h*.72,4),i%2?soulLight:soulWhite,0,.28+h*.42,.182).scale.z=.45
  }
  ring3(g,.433,.052,soulBlack,0,0,.169);
  ring3(g,.391,.034,soulEdge,0,0,.22);
  const jewel=mesh(g,new T.OctahedronGeometry(.38),0x9640ff,0,0,.229);
  jewel.scale.y=1.14;
  mesh(g,new T.OctahedronGeometry(.172),soulWhite,0,0,.485).scale.y=1.39
}
function soulSuit(parent,key){
  const g=group(parent),B=soulBlack,M=soulMetal,E=soulEdge,S=soulSteel,P=soulViolet;
  const side=key==='left'||key.endsWith('L')?-1:1;
  // tapered eight-sided segments and raised, bevelled scale plates
  const band=(col,x,y,z,w,h,d,top=1)=>{
    const o=cyl(g,col,x,y,z,w,h,8,w*top);o.scale.z=d/w;return o
  };
  function plate(col,s,z,xy,depth=.034){
    const shape=new T.Shape(xy.map(([x,y])=>new T.Vector2(x*s,y)));
    mesh(g,new T.ExtrudeGeometry(shape,{depth,bevelThickness:.005,bevelSize:.004,bevelSegments:1}),col,0,0,z)
  }
  if(key==='head'){
    band(B,0,.008,.01,.17,.237,.167,1.04);
    band(S,0,.15,.01,.177,.088,.165,.58);
    band(B,0,-.126,0,.111,.087,.115,1.34);
    for(const s of [-1,1]){
      plate(M,s,-.161,[[0,.076],[.088,.192],[.169,.128],[.168,.059],[.071,.082],[0,.025]],.122);
      plate(E,s,-.165,[[.102,.101],[.202,.211],[.235,.339],[.153,.227],[.048,.117]],.055);
      plate(B,s,-.188,[[0,.052],[.165,.106],[.142,-.055],[.049,-.124],[0,-.16]],.062);
      plate(M,s,-.201,[[.015,-.045],[.14,.008],[.179,.07],[.146,-.084],[.048,-.15]],.032);
      beam(g,soulLight,[s*.019,.002,-.204],[s*.136,.047,-.195],.024);
      beam(g,soulWhite,[s*.025,.003,-.219],[s*.111,.036,-.21],.009);
      for(let i=0;i<3;i++)beam(g,B,[s*(.044+i*.021),-.062+i*.011,-.215],[s*(.073+i*.021),-.114+i*.017,-.215],.011);
      cyl(g,M,s*.164,-.006,.013,.078,.064,10).rotation.z=PI/2;
      cyl(g,P,s*.198,-.006,.013,.055,.016,10).rotation.z=PI/2;
      ring3(g,.043,.007,soulLight,s*.208,-.006,.013).rotation.y=PI/2;
      // Swept twin plumes, cut through with narrow luminous veins.
      plate(M,s,-.11,[[.105,.115],[.187,.286],[.293,.361],[.409,.35],[.283,.326],[.203,.253]],.041);
      plate(P,s,-.117,[[.165,.21],[.271,.303],[.372,.316],[.265,.271],[.202,.207]]);
      beam(g,soulLight,[s*.19,.235,-.125],[s*.278,.295,-.125],.007);
      beam(g,soulWhite,[s*.278,.295,-.125],[s*.363,.314,-.125],.006);
      plate(M,s,-.181,[[.127,.123],[.216,.287],[.177,.16],[.115,.088]]);
      plate(E,s,-.217,[[.023,.04],[.103,.12],[.171,.113],[.142,.07],[.103,.085]]);
      ring3(g,.023,.006,M,s*.107,.092,-.226);
      mesh(g,new T.OctahedronGeometry(.012),soulLight,s*.107,.092,-.233);
      beam(g,E,[s*.011,-.039,-.227],[s*.146,.009,-.215],.009);
      beam(g,E,[s*.146,.009,-.215],[s*.179,.082,-.189],.009);
      beam(g,E,[s*.018,-.135,-.231],[s*.129,-.08,-.213],.008);
      plate(P,s,-.169,[[.149,-.035],[.203,.018],[.183,-.133],[.147,-.166]],.061)
    }
    plate(E,1,-.213,[[0,.219],[.043,.103],[0,.011],[-.043,.103]]);
    plate(P,1,-.222,[[0,.162],[.017,.103],[0,.06],[-.017,.103]]);
    plate(S,1,-.221,[[0,-.021],[.032,-.065],[0,-.161],[-.032,-.065]]);
    mesh(g,new T.OctahedronGeometry(.017),soulLight,0,.109,-.228).scale.y=2.3;
    beam(g,E,[0,-.052,-.23],[0,-.128,-.23],.007);
    band(B,0,-.195,.04,.113,.11,.094)
  }else if(key==='chest'){
    band(B,0,.34,0,.213,.66,.16,1.46);
    band(M,0,.636,0,.34,.091,.222,.68);
    band(S,0,.69,.022,.236,.045,.168,.91);
    for(let i=0;i<4;i++){
      band(i===0?M:S,0,.04+i*.073,0,.22,.06,.179,1.1);
      for(const s of [-1,1])plate(i%2?M:B,s,-.188,[[0,.061+i*.07],[.18,.122+i*.07],[.164,.066+i*.07],[0,.013+i*.07]])
    }
    plate(S,1,-.207,[[-.17,.046],[0,.005],[.17,.046],[.122,-.061],[0,-.119],[-.122,-.061]]);
    plate(M,1,-.22,[[0,.029],[.068,-.014],[0,-.083],[-.068,-.014]]);
    mesh(g,new T.OctahedronGeometry(.029),soulLight,0,-.02,-.231);
    for(const s of [-1,1]){
      plate(M,s,-.222,[[.014,.547],[.19,.657],[.354,.608],[.276,.397],[.14,.317],[.042,.366]],.179);
      plate(E,s,-.232,[[.069,.538],[.294,.649],[.339,.617],[.11,.47]]);
      plate(B,s,-.236,[[.114,.441],[.319,.549],[.265,.445],[.096,.351]]);
      beam(g,soulLight,[s*.127,.42,-.248],[s*.257,.492,-.248],.018);
      plate(M,s,-.147,[[.19,.147],[.296,.075],[.349,-.147],[.18,-.089]],.246);
      band(S,.179*s,.472,.192,.106,.418,.14);
      band(M,.179*s,.33,.19,.114,.1,.149);
      for(let j=0;j<3;j++){
        const y=.091+j*.07;
        beam(g,E,[0,y-.067,-.203],[.158*s,y-.01,-.203],.008);
        beam(g,P,[.081*s,y-.014,-.205],[.163*s,y+.018,-.205],.012)
      }
      beam(g,E,[s*.209,.103,-.164],[s*.316,-.105,-.164],.012);
      plate(B,s,-.161,[[.216,.053],[.282,-.012],[.306,-.102],[.22,-.068]])
    }
    for(const s of [-1,1]){
      const z=s<0?-.261:.333;
      cyl(g,B,0,.447,z,.146,.082,10).rotation.x=PI/2;
      ring3(g,.125,.013,E,0,.447,z+s*.046);
      ring3(g,.086,.008,soulLight,0,.447,z+s*.051);
      sunSeal(g,.447,z+s*.054,s,.081);
      for(let j=0;j<12;j++){
        const a=j*PI/6;
        box(g,j%3?soulMetal:soulWhite,.105*Math.cos(a),.447+.105*Math.sin(a),z+.054*s,.024,.012,.01).rotation.z=a
      }
    }
  }else if(key==='left'||key==='right'){
    band(B,0,-.161,0,.089,.394,.105,1.34);
    band(M,0,-.205,0,.113,.099,.115,1.07);
    for(let j=0;j<3;j++){
      const y=.124-j*.078;
      plate(j===1?S:M,side,-.145+j*.006,[[-.08,y],[.027,y+.061],[.212-j*.012,y-.038],[.274-j*.019,y-.16],[.014,y-.078],[-.084,y-.093]],.302);
    }
    beam(g,E,[-.058*side,.123,-.155],[.209*side,.079,-.155],.032);
    beam(g,soulLight,[.018*side,.065,-.156],[.177*side,.011,-.156],.017);
    plate(B,side,-.16,[[.083,.106],[.198,.065],[.241,-.008],[.131,.027]]);
    beam(g,E,[.117*side,.059,-.171],[.218*side,.007,-.171],.011);
    for(let j=0;j<2;j++){
      for(const z of [-1,1])beam(g,E,[side*.04,-.032-j*.07,.17*z],[side*(.235-.017*j),-.095-j*.07,.17*z],.012);
      plate(E,side,-.057,[[.076,.132-j*.083],[.266,.194-j*.109],[.19,.08-j*.08]],.123)
    }
  }else if(key.startsWith('fore')){
    band(B,0,-.141,0,.079,.327,.082,1.25);
    band(M,0,-.142,0,.094,.196,.102,1.28);
    band(S,0,-.209,0,.102,.035,.104);
    plate(S,side,-.113,[[-.076,-.048],[.038,-.009],[.086,-.142],[0,-.24],[-.074,-.166]]);
    for(let i=0;i<3;i++)box(g,i===0?soulLight:M,.008*side,-.084-i*.035,-.125,.091-i*.013,.015,.01).rotation.z=.22*side;
    box(g,B,0,-.325,-.013,.134,.147,.146);
    for(let j=0;j<4;j++)box(g,j===0?E:M,.026*side,-.277-.032*j,-.072,.109,.025,.061);
    for(let j=0;j<3;j++)box(g,P,side*.105,-.075-.035*j,0,.033,.016,.174)
  }else if(key.startsWith('thigh')){
    band(B,0,-.219,0,.124,.433,.132,1.13);
    band(S,0,-.206,0,.137,.202,.146);
    plate(M,side,-.141,[[-.082,-.089],[.096,-.041],[.118,-.26],[.034,-.344],[-.073,-.296]],.084);
    plate(B,side,-.154,[[-.054,-.112],[.067,-.092],[.08,-.178],[.019,-.304],[-.043,-.247]]);
    beam(g,soulLight,[.026*side,-.118,-.168],[.012*side,-.244,-.168],.015);
    for(let i=0;i<3;i++)box(g,S,.126*side,-.121-i*.056,.022,.055,.028,.156).rotation.x=.27;
    band(M,0,-.348,0,.118,.046,.13)
  }else{
    band(B,0,-.194,0,.087,.411,.092,1.38);
    band(M,0,-.186,0,.097,.269,.132,1.24);
    band(S,0,0,-.014,.122,.131,.146);
    plate(E,side,-.171,[[-.083,.026],[.028,.096],[.107,.016],[.031,-.143],[-.064,-.103]],.07);
    plate(B,side,-.184,[[-.058,.011],[.021,.059],[.077,0],[.025,-.091],[-.042,-.054]]);
    plate(P,side,-.197,[[.013,.029],[.058,-.003],[.022,-.058],[-.027,-.007]]);
    mesh(g,new T.OctahedronGeometry(.021),soulLight,.016*side,-.007,-.207).scale.y=1.48;
    for(let j=0;j<3;j++)beam(g,E,[-.085,-.139-j*.052,-.137],[-.028,-.175-j*.052,-.148],.011);
    band(S,0,-.329,0,.113,.039,.129);
    for(let z of [-1,1]){
      box(g,B,0,-.194,.136*z,.069,.208,.021);
      box(g,soulLight,0,-.211,.15*z,.016,.109,.012)
    }
    box(g,B,0,-.416,-.046,.213,.119,.325);
    for(let i=0;i<3;i++)box(g,S,0,-.323-i*.026,-.11-i*.032,.168,.019,.051);
    box(g,M,0,-.396,-.154,.221,.086,.124)
  }
  soulFinish(g);bake(g,true)
}
function soulCrown(spine){
  const g=group(spine),lv=Math.max(1,funds.gold),skin=funds.levels[6];
  const halo=group(spine,0,.803,.381);
  ring3(halo,.36,.026,soulBlack);ring3(halo,.373,.012,soulEdge);
  ring3(halo,.332,.006,soulLight);
  for(let j=0;j<24;j++){
    const h=group(halo);h.rotation.z=j*PI/12;
    box(h,j%3?soulMetal:soulEdge,0,.389,0,.051,j%3?.047:.084,.041).rotation.z=.52
  }
  if(lv>=3)ring3(halo,.439,.008,soulMetal);
  for(let j=0;j<8;j++){
    const ray=group(halo);ray.rotation.z=j*PI/4;
    mesh(ray,new T.OctahedronGeometry(.026),soulLight,0,.408,-.025).scale.y=1.65;
    if(lv>=3)mesh(ray,new T.ConeGeometry(.023,.065,4),soulEdge,0,.459,0)
  }
  soulFinish(halo);bake(halo,true);
  for(const s of [-1,1]){
    for(let j=0;j<lv;j++){
      const wing=group(g,.245*s,.464-j*.036,.284+j*.009);wing.rotation.z=-s*(.48+j*.275);
      const length=.697-j*.05;
      const sword=mesh(wing,new T.ConeGeometry(.08,length,4),j%2?soulSteel:soulMetal,0,length*.5,0);sword.scale.z=.51;
      beam(wing,soulEdge,[s*.061,.024,0],[0,length,0],.013);
      for(let z of [-1,1])beam(wing,j%2?hot:soulLight,[0,.08,.039*z],[0,length*.931,.006*z],.013)
    }
    for(let i=1;i<skin;i++){
      const sc=group(g,s*(.092+i*.052),.544+i*.016,-.249);
      sc.rotation.z=-s*.52;
      mesh(sc,new T.OctahedronGeometry(.039),i%2?soulViolet:soulEdge,0,0,0).scale.y=1.74;
      const vane=group(g,s*(.149+i*.045),.322,.331);
      vane.rotation.z=s*(.11+i*.132);
      mesh(vane,new T.ConeGeometry(.06,.38,4),i%2?soulMetal:soulViolet,0,-.168,0).rotation.x=PI
    }
  }
  soulFinish(g);bake(g,true);
  return halo
}


function chosenKnife(){return cfg.knife?cfg.knife-1:cfg.op}
function knifeShape(n){return n>=7?n+1:n}
function bladeStats(id){
  const speed=[.39,.36,.32,.54,.29,.34,.135,.45,.32,.56,.27,.42,.10][id];
  const power=[155,149,140,214,132,146,80,191,142,225,125,178,480][id];
  const reach=[2.88,3.1,2.91,3.19,2.72,2.94,3.51,3.85,3,3.68,3.04,3.25,4.35][id];
  if(cfg.op===6)return {speed:id===6?speed:speed*.81,power:id===6?180+soulLevel()*20:Math.round(power*(1.4+soulLevel()*.1)),reach:reach+.74};
  return {speed,power,reach}
}
const bladePics=new Map();
function bladeImage(index){
  const key=cfg.op+'/'+index;
  if(bladePics.has(key))return bladePics.get(key);
  if(!portraitRenderer)return '';
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-.6,.6,.322,-.322,.01,10);
  cam.position.z=3;
  const blade=knifeModel(scene,knifeShape(index),cfg.op);
  blade.rotation.set(.21,-.25,-1.054);
  const bounds=new T.Box3().setFromObject(blade),size=bounds.getSize(V());
  const zoom=Math.min(1.01/size.x,.54/size.y);
  blade.scale.setScalar(zoom);blade.position.copy(bounds.getCenter(V())).multiplyScalar(-zoom);
  scene.add(new T.HemisphereLight(0xf3faff,0x8595aa,1.78));
  const sun=new T.DirectionalLight(0xfff0dd,2.91);sun.position.set(2,4,3);scene.add(sun);
  const gl=portraitRenderer;gl.setSize(384,206,false);
  gl.render(scene,cam);
  const pic=gl.domElement.toDataURL('image/png');bladePics.set(key,pic);
  gl.setSize(512,576,false);
  blade.traverse(o=>{
    if(!o.isMesh)return;
    if(o.isInstancedMesh)o.dispose();
    if(o.geometry!==cube)o.geometry.dispose();
    if(o.material.vertexColors)o.material.dispose()
  });
  return pic
}
function showBlades(){
  updatePortraits();
  $('bladePage').hidden=false;
  $('bladeChoice').textContent=operators[cfg.op]+'　/　'+knifeNames[chosenKnife()];
  $('bladeAuto').setAttribute('aria-pressed',String(!cfg.knife));
  $('bladeGrid').innerHTML=knifeNames.map((name,i)=>{
    const stats=bladeStats(i),lock=i===6&&!funds.gold;
    return '<button data-blade="'+i+'" aria-pressed="'+(i===chosenKnife())+'" '+(lock?'disabled':'')+' style="--hue:'+team[cfg.op][5]+'"><img src="'+bladeImage(i)+'"><i>'+(i===12?'13　攻速最快 · 伤害最高':String(i+1).padStart(2,'0'))+'</i><b>'+name+'</b><span>'+(lock?'兑换金魂后解锁':stats.power+' 伤害　'+Number(stats.reach.toFixed(2))+' m　'+Number(stats.speed.toFixed(2))+' s')+'</span></button>'
  }).join('')
}
function equipBlade(n){
  if(n===7&&!funds.gold)return;
  cfg.knife=n;
  try{localStorage.setItem(saveName,JSON.stringify(cfg))}catch{}
  $('bladePage').hidden=true;play('click');lobby()
}
function setupBladePage(){
  $('bladeOpen').onclick=showBlades;
  $('bladeAuto').onclick=()=>equipBlade(0);
  $('bladeBack').onclick=()=>$('bladePage').hidden=true;
  $('bladeGrid').onclick=e=>{
    const btn=e.target.closest('[data-blade]');if(btn)equipBlade(Number(btn.dataset.blade)+1)
  }
}
