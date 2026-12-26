'use strict';
// North freight exchange. Keep the deck, shutters and walkable stairs in the same
// collider list as the original streets, so weapons and movement agree.
const depots=[
  {id:'A',name:'医疗站',colour:'#52ffb3',tag:'MED',card:[-1.6,0,7],x:-17,part:19},
  {id:'B',name:'军械库',colour:'#59ddff',tag:'ARMS',card:[-5,4,-38],x:0,part:8},
  {id:'C',name:'技术室',colour:'#ffc455',tag:'TECH',card:[20,0,-27],x:17,part:17}
];
function buildTerminal(base,solid,crate,container){
  const r=raid;
  r.gates=[];r.rooms=[];r.hall=V(0,0,-18);
  const wall=[0xc2b5a0,0xbbd1de,0x595780][arena.theme], stripe=[0xe25d22,0x117fac,0x9a48be][arena.theme];
  const steel=0x2d4051,deep=0x142333,signal=0xffab18;
  const floor=materialMap(512,512,c=>{
    c.fillStyle='#546679';c.fillRect(0,0,512,512);
    for(let x=0;x<512;x+=256)for(let y=0;y<512;y+=256){
      c.fillStyle='#283c4c';c.fillRect(x,y,256,256);
      c.fillStyle='#99aab4';c.fillRect(x+2,y+2,253,253);
      c.fillStyle=(x===y?'#56697a':'#536573');c.fillRect(x+4,y+4,251,251);
      for(let i of [13,243])for(let j of [13,243]){
        c.fillStyle='#2c3b44';c.fillRect(x+i,y+j,5,5)
      }
      for(let i=0;i<600;i++){
        c.fillStyle=i%2?'#dbeefd0a':'#1724310d';
        c.fillRect(x+(i*47%251),y+((i*i*11)%251),i%11,2)
      }
    }
  });
  floor.map.wrapS=floor.map.wrapT=T.RepeatWrapping;floor.map.repeat.set(13,10.5);
  box(base,floor,0,-.03,-39,52,.08,42);
  if(!arena.theme)solid(deep,0,12.2,-39,52.6,.4,42.6);
  if(arena.theme===1)for(const s of [-1,1])solid(white,s*19,12.2,-39,14,.4,42.6);
  if(arena.theme===2)solid(steel,0,12.2,-55,52,.4,10);
  // Three public approaches and a continuous passage to HQ behind the vaults.
  for(const s of [-1,1]){
    if(!arena.theme)solid(wall,16*s,6,-18,20,12,.42);
    else if(arena.theme===1)solid(wall,22*s,6,-18,8,12,.42);
    else solid(steel,12*s,3.5,-18,1.3,7,1.3);
    solid(wall,18.5*s,6,-60,15,12,.42);
    solid(steel,8.5*s,8,-60,5,8,.42);
    sign(base,'HQ   ↑',8.5*s,5.2,-59.75,4.7,1.36,'#f4fffb','#116652');
    solid(wall,26*s,6,-28, .42,12,20);
    solid(wall,26*s,6,-52, .42,12,16);
    solid(steel,26*s,8.5,-41,.42,7,6);
    if(!arena.theme)for(let i=0;i<4;i++){
      let x=s*(8.4+i*5);
      box(base,deep,x,8.4,-17.75,4.65,3,.14);
      for(let k=-1;k<=1;k++)box(base,0x36718b,x+k*1.49,8.4,-17.65,1.39,2.66,.08);
      box(base,stripe,x,5.68,-17.74,5,.68,.13);
      box(base,steel,x-2.32*s,5.85,-17.64,.36,11.7,.52);
      for(let k=0;k<5;k++)box(base,iron,x,.68+.17*k,-17.7,3.4,.08,.18)
    }
    for(let x of [3.8,11.6,23.7]){
      box(base,signal,s*x,.021,-38,.105,.018,39);
      for(let j=0;j<19;j++)box(base,white,s*(x+.22),.021,-19-j*2,.09,.018,1)
    }
    for(let j=0;j<6;j++){
      let z=-20-j*7.6;
      solid(steel,s*25.32,6,z,.88,12,.82);
      box(base,stripe,s*24.86,2,z,.09,4,.85);
      box(base,ice,24.79*s,2.93,z,.06,2,.2);
      beam(base,iron,[25*s,7.4,z],[20*s,11.6,z],.52,.66);
      if(arena.theme)continue;
      box(base,iron,s*13,11.46,z,26,.52,.54);
      for(let k=0;k<4;k++){
        const x=3.25+6.5*k;
        beam(base,steel,[s*(x-3.25),11.5,z],[s*x,10.56,z],.18);
        beam(base,steel,[s*(x+3.25),11.5,z],[s*x,10.56,z],.18);
        box(base,deep,x*s,10.48,z,6.5,.2,.44);
        box(base,k%2?hot:ice,x*s,10.35,z,4.9,.09,.32)
      }
    }
    for(let x of [7,8,21,22]){
      cyl(base,x===8?stripe:iron,s*x,11.84,-39,.18,41,8).rotation.x=PI/2
    }
    for(let z of [-27,-47]){
      solid(steel,8*s,5.9,z,1.28,11.8,1.34);
      box(base,stripe,8*s,2.92,z,1.33,2.5,1.39);
      sign(base,(s<0?'W':'E')+(z===-27?'1':'2'),8*s,3.1,z+.72,1.24,.84,'#ffffff','#162637');
      for(let j=0;j<3;j++)box(base,gold,8*s,.3+j*.38,z,1.33,.16,1.39)
    }
  }
  if(!arena.theme)solid(steel,0,9.5,-18,12,5,.42);
  else {
    solid(steel,0,8,-18,26,3,.54);
    for(const s of [-1,1])solid(steel,6.85*s,3.25,-18,.67,6.5,.73)
  }
  solid(steel,0,6,-60,12,12,.42);
  sign(base,arena.sign,0,arena.theme?8:9.28,-17.67,12.6,2.56,arena.theme===2?'#6ffaff':'#102032',['#ffb22a','#b1eeff','#471573'][arena.theme]);
  box(base,deep,0,6.97,-17.54,13,.34,1.34);
  box(base,ice,0,6.84,-16.85,12,.14,.06);
  for(let i=-2;i<=2;i++)for(let s of [-1,1])
    beam(base,white,[0,.035,-20+i*2],[1.28*s,.035,-19.25+i*2],.22,.024);
  // Suspended travelling crane, with a clear lane beneath its load.
  if(!arena.theme){
  for(let z of [-31,-33]){
    box(base,stripe,0,9.22,z,49,.98,.56);
    for(let h of [8.68,9.77])box(base,signal,0,h,z,49,.14,.72)
  }
  box(base,deep,4,8.6,-32,5,.65,3.5);
  for(let s of [-1,1])for(let d of [-1,1])
    cyl(base,dark,4+s*2,7.46,-32+d*1.1,.05,2,8);
  solid(stripe,4,5.69,-32,5.4,1.84,2.6);
  for(let s of [-1,1]){
    for(let j=-7;j<=7;j++)box(base,stripe,4+j*.34,5.69,-32+s*1.31,.14,1.72,.08);
    for(let x of [1.9,6.1])box(base,deep,x,5.69,-32+s*1.34,.15,2,.12)
  }
  sign(base,'LIFT   04',4,5.65,-30.62,2.8,.75,'#152536','#ffcf52');
  }else if(arena.theme===1){
    for(let s of [-1,1]){
      solid(steel,s*3,1.45,-30,3,2.9,1.4);
      sign(base,'CRYO  '+(s>0?'R':'L'),s*3,1.78,-29.28,2.55,1,'#0af0ff','#0b344b')
    }
  }else{
    for(let s of [-1,1]){
      solid(steel,s*5,1.31,-31,2.12,2.62,7);
      for(let k=0;k<5;k++)box(base,violet,s*5,2.7,-34+k*1.5,2.16,.15,.16)
    }
  }
  // 4 m high H-shaped gallery. Each stair is 20 cm tall.
  solid(steel,0,3.84,-38,25,.32,4);
  for(const s of [-1,1]){
    solid(steel,s*14,3.84,-35.5,3,.32,11);
    for(let d of [-1,1]){
      const landing=d<0?3:8;
      for(let j=1;j<=20;j++){
        const z=-38+d*(landing+8.2-j*.4),h=j*.2;
        solid(iron,14*s,h/2,z,3,h,.4);
        box(base,signal,14*s,h-.047,z+d*.202,3,.078,.02)
      }
      for(let x of [12.55,15.45]){
        beam(base,signal,[s*x,1.15,-38+d*(landing+8)],[s*x,5.05,-38+d*landing],.095);
        for(let j=0;j<=4;j++)box(base,steel,s*x,.63+j,-38+d*(landing+8-2*j),.09,1.16,.09)
      }
      solid(steel,s*14,1.84,-38+d*(landing-.7),.56,3.68,.56);
      const z=-38+1.94*d;
      for(let x=1;x<13;x+=2)box(base,steel,x*s,4.48,z,.085,.98,.085);
      solid(gold,6.25*s,4.98,z,12.5,.092,.092);
      box(base,ice,6.25*s,3.74,z,12.4,.065,.08);
      solid(signal,s*15.42,4.99,-38+landing*d/2,.11,.12,landing)
    }
    for(let j=-1;j<=3;j++)box(base,steel,s*15.42,4.5,-38+2*j,.08,1,.08);
    sign(base,'↑   B   /   2F',14*s,3.59,-29.76,2.8,.58,'#173042','#5fe1ff');
    for(let z of [-25,-35,-46]){
      const x=s*(z===-35?9:4.8);
      solid(z===-35?stripe:iron,x,.66,z,3.6,1.32,1.22);
      box(base,white,x,1.1,z,3.64,.14,1.26);
      for(let d of [-1,1])box(base,deep,x+1.39*d,.61,z,.18,1.21,1.27)
    }
    container((arena.theme===1?8.5:5)*s,-41.9,s===1?stripe:0x26657b);
    container(20*s,arena.theme===2?-40:-36,steel);
    for(let z of [-31,-46])for(let x of [18,19.8])crate(s*x,z);
    crate(18*s,-46,1.26);
    solid(steel,18.2*s,1.8,-23,4.4,3.6,.32);
    solid(steel,22*s,1.8,-26,.32,3.6,6);
    sign(base,s===1?'C   /   TECH':'OPS   /   04',19*s,2.78,-22.81,4.4,.97,'#fffce7','#24506b');
    // Optional hand-operated doors into the side offices, also open from inside.
    solid(steel,19*s,1.8,-29,6,3.6,.32);
    solid(steel,16*s,1.8,-26,.32,3.6,6);
    solid(steel,21.2*s,3.2,-23,1.6,.8,.32);
    solid(steel,19*s,3.72,-26,6.35,.24,6.36);
    addGate(base,solid,21.2*s,-23,1.6,null);
    box(base,ice,19*s,3.53,-26,2,.05,.22);
    solid(iron,19*s,.48,-28.35,4.7,.96,.89);
    for(let j=-1;j<=1;j++)box(base,0x277888,(19+j*1.4)*s,1.42,-28.4,1.24,.73,.14)
  }
  for(const spec of depots)buildDepot(base,solid,spec);
  // Keep a path through each yard while breaking up the long exterior streets.
  for(const s of [-1,1]){
    for(const z of [-55,-31,-2,17,53]){
      const x=s*(z===17?38:34);
      container(x,z,z%2?stripe:steel);
      crate(x-2*s,z+2.4);crate(x-2*s,z+2.4,1.26);
      crate(x+2*s,z+2.4)
    }
    for(const z of [-59,-18,15,50]){
      solid(steel,55*s,1.05,z,2.4,2.1,6);
      box(base,stripe,55*s,1.65,z,2.46,.4,6.03)
    }
    for(let x of [6,18]){
      container(s*x,50+(x===6?3:-3),x===6?steel:stripe);
      crate(s*x,50+(x===6?1:-1))
    }
    for(let j=-15;j<=15;j++)box(base,white,29*s,.02,j*4,.16,.02,2)
  }
}

function addGate(base,solid,x,z,width,room,yaw=0){
  const leaf=group(scene,x,0,z),light=room?room.light:hot;
  const door=solid(0x243446,x,1.4,z,width,2.8,.32);
  door.position.set(0,1.4,0);leaf.add(door);
  const gate={leaf,room,pos:V(x,0,z),wall:solids.at(-1),progress:0,open:false};
  for(let s of [-1,1]){
    for(let i=0;i<7;i++)box(leaf,iron,0,.2+i*.4,.176*s,width-.08,.35,.045);
    for(let j of [-1,1])beam(leaf,room?room.colour:gold,[j*width*.42,1.9,.21*s],[0,1.4,.21*s],.12);
    box(leaf,light,0,2.56,.21*s,width*.68,.068,.04);
    box(base,dark,x+s*(width/2+.1),1.42,z,.18,2.84,.48)
  }
  bake(leaf);
  const side=Math.cos(yaw);
  box(base,dark,x+width/2+.26,1.48,z+.25*side,.42,.69,.22);
  gate.reader=box(scene,room?red:hot,x+width/2+.26,1.51,z+.38*side,.25,.29,.058);
  raid.gates.push(gate);
  return gate
}
function buildDepot(base,solid,spec){
  const {x,id,colour,tag,part}=spec,light=unlit(colour);
  const idx=depots.indexOf(spec);
  const room={...spec,required:Math.ceil(arena.count*[.33,.50,.75][idx]),seconds:2+idx,light,point:V(...spec.card),cache:V(x,0,-56)};
  raid.rooms.push(room);
  for(const s of [-1,1]){
    solid(iron,x+4.84*s,2.6,-55.5,.32,5.2,8.6);
    solid(0x2b4056,x+3.1*s,2.6,-51.2,3.8,5.2,.4);
    box(base,colour,x+4.45*s,2.55,-50.97,.58,5.1,.1);
    box(base,light,x+1.65*s,1.6,-50.94,.075,2.82,.07);
    solid(dark,x+3.98*s,1.19,-56,1.34,2.38,5.7);
    for(let j=0;j<3;j++){
      box(base,iron,x+3.96*s,.55+j*.77,-56,1.38,.7,5.55);
      for(let k=-2;k<=2;k++){
        box(base,colour,x+3.25*s,.52+j*.77,-56+k*1.04,.084,.42,.89);
        box(base,dark,x+3.19*s,.62+j*.77,-56+k*1.04,.05,.08,.34)
      }
    }
    box(base,light,x+2*s,5,-55.5,.17,.08,6);
    box(base,colour,x+2.6*s,.025,-55,.1,.018,7)
  }
  solid(iron,x,4,-51.2,2.4,2.4,.4);
  solid(dark,x,5.3,-55.5,10,.2,8.8);
  sign(base,id+'   /   '+tag,x,4,-50.94,5,1.33,'#112232',colour);
  sign(base,'SUPPLY   '+id,x,2.9,-59.71,4.4,1.1,colour,'#132339');
  room.gate=addGate(base,solid,x,-51.2,2.4,room);
  const card=room.token=group(scene,...spec.card);
  cyl(card,iron,0,.08,0,.52,.16,8);
  cyl(card,light,0,.173,0,.45,.04,8);
  const badge=room.badge=group(card,0,1.07,0);
  box(badge,light,0,0,0,.89,.55,.056);
  for(let s of [-1,1]){
    box(badge,dark,0,.16,.031*s,.9,.084,.012);
    box(badge,gold,-.24,-.06,.033*s,.19,.14,.015);
    sign(badge,id,.21,-.063,s*.036,.26,.26,'#112232',colour,s<0?PI:0)
  }
  const chest=room.chest=group(scene,x,0,-56);
  box(chest,dark,0,.44,0,2.4,.82,1.3);
  box(chest,colour,0,.88,0,2.44,.16,1.36);
  for(let s of [-1,1]){
    box(chest,iron,s*.84,.47,0,.24,.94,1.41);
    box(chest,light,s*.84,.61,.718,.15,.09,.02)
  }
  bake(chest);
  room.reward=group(chest,0,1.55,0);
  mesh(room.reward,new T.OctahedronGeometry(.33),light,0,0,0);
  ring3(room.reward,.45,.026,light,0,0,0);
  sign(chest,catalog[part].name,0,.47,.663,1.34,.42,colour,'#182431')
}
function resetTerminal(){
  raid.read=null;raid.readTime=0;
  for(const g of raid.gates){
    if(!solids.includes(g.wall))solids.push(g.wall);
    g.leaf.visible=true;g.wall.min.y=g.leaf.position.y=g.progress=0;g.open=false;
    g.reader.material=g.room?red:hot
  }
  for(const a of raid.rooms){
    a.taken=a.claimed=false;a.chest.visible=a.token.visible=true
  }
}
function inReach(point,range,p=player.pos){
  const dist=p.distanceTo(point);
  if(dist>range||Math.abs(p.y-point.y)>.85)return false;
  if(dist<.001)return true;
  const eye=p.clone();eye.y+=1;
  return barrier(eye,point.clone().sub(p).normalize(),dist)>=dist-.03
}
function terminalAction(){
  for(let a of raid.rooms){
    if(!a.taken&&inReach(a.point,1.85))return {a,kind:'take',text:cardText(a)};
    if(!a.claimed&&a.gate.open&&inReach(a.cache,2.3))return {a,kind:'loot',text:'F   搜取 '+a.name+'物资'}
  }
  for(let g of raid.gates){
    if(g.open||g.progress)continue;
    const pos=g.pos.clone();pos.z+=player.pos.z>pos.z?.26:-.26;
    if(!inReach(pos,2.45))continue;
    const a=g.room;
    return {a,g,kind:'gate',text:!a?'X   打开办公室':a.taken?'X   刷 '+a.id+' 卡 · '+a.name:'需要 '+a.id+' 房卡 · '+a.name}
  }
}
function useTerminal(){
  const act=terminalAction();if(!act)return false;
  const {a,g,kind}=act,p=player;
  if(kind==='take'){
    beginRead(a);return true
  }else if(kind==='loot'){
    a.claimed=true;a.chest.visible=false;bag[a.part]++;p.collected++;
    if(a.id==='A')p.hp=p.maxHp;
    if(a.id==='B')p.stock+=3;
    if(a.id==='C')p.shield+=60;
    report(catalog[a.part].name+' · '+({A:'生命回满',B:'磁弹 +3',C:'护盾 +60'})[a.id],2)
  }else if(a&&!a.taken){
    report(a.id+' 卡在'+({A:'出生点前方',B:'大厅二层连桥',C:'东侧办公室'})[a.id],2)
  }else{
    g.progress=.001;g.reader.material=mint;play('reload');return true
  }
  play('click');return true
}
function terminalTick(dt){
  updateRead(dt);
  for(const g of raid.gates)if(g.progress&&!g.open){
    g.progress=Math.min(1,g.progress+dt*2.6);
    g.leaf.position.y=2.8*g.progress;
    g.wall.min.y=g.leaf.position.y;
    if(g.progress===1){
      g.leaf.visible=false;g.open=true;solids.splice(solids.indexOf(g.wall),1);
      rebuildGrid();renderer.shadowMap.needsUpdate=true
    }
  }
}
function terminalPose(){
  for(const a of raid.rooms){
    a.badge.visible=down>=a.required;a.badge.rotation.y=t*1.8;a.badge.position.y=1.14+.1*Math.sin(t*3);
    a.reward.rotation.y=t*1.6
  }
}
function terminalHUD(w,h,m,n){
  if(player.inspect||player.cast)return;
  const rooms=raid.rooms;
  rect(32,157,213,34,ink);
  label('房卡',43,174,13);
  for(let i=0;i<3;i++){
    const a=rooms[i],x=85+i*33;
    rect(x,163,27,22,a.taken?a.colour:'#324452');
    label(a.claimed?'✓':a.id,x+13,174,14,a.taken?'#142337':a.colour,'center')
  }
  label('M 地图',235,174,13,cyan,'right');
  const inside=Math.abs(player.pos.x)<26&&player.pos.z<-18&&player.pos.z>-60;
  if(!inside&&player.pos.z>-18&&raid.stage===0){
    const v=raid.hall.clone();v.y=6.3;
    if(!behindMech(v))marker(v,arena.hall+' '+ Math.round(player.pos.distanceTo(raid.hall))+' m',yellow,m,n)
  }
  for(const a of rooms){
    if(a.claimed)continue;
    const p=(!a.taken?a.point:!a.gate.open?a.gate.pos:a.cache).clone();
    if(p.distanceTo(player.pos)>40)continue;
    const text=a.id+' '+(!a.taken?(down>=a.required?'房卡':'击倒 '+a.required+' 人'):a.gate.open?'物资箱':a.name);
    p.y+=!a.taken?1.92:2.36;
    if(a.taken&&!a.gate.open)p.z+=.42;
    marker(p,text+' '+Math.round(p.distanceTo(player.pos))+' m',a.colour,m,n)
  }
  const act=terminalAction();
  if(act&&!raid.read&&!player.reload&&!player.spin){
    rect(m-123,n+39,246,34,ink);label(act.text,m,n+56,16,act.a?.colour||yellow,'center')
  }
  if(raid.read){
    const a=raid.read,len=a.seconds||4;
    rect(m-134,n+35,268,42,ink);
    label('按住 X   /   '+(a.id||'指挥部')+' 读卡   '+Math.max(0,len-raid.readTime).toFixed(1)+' s',m,n+53,15,cyan,'center');
    rect(m-126,n+69,252*raid.readTime/len,4,yellow)
  }
  if(keys.has('KeyM'))terminalMap(w,h,m,n)
}
function terminalMap(w,h,m,n){
  const side=Math.min(h-136,w-330,730),k=side/(2*arena.radius),x=m-108,y=n;
  rect(x-side/2-14,y-side/2-14,side+242,side+28,'#071724f5');
  ctx.save();ctx.translate(x,y);
  rect(-side/2,-side/2,side,side,'#193344');rect(-26*k,-60*k,52*k,42*k,'#235663');
  for(let b of solids){
    const {min,max}=b;if(min.y>1.93)continue;
    rect(min.x*k,min.z*k,Math.max(1,(max.x-min.x)*k),Math.max(1,(max.z-min.z)*k),'#688391')
  }
  for(const x of [-14,14])rect((x-1.5)*k,-41*k,3*k,11*k,'#8db8ca');
  rect(-12.5*k,-40*k,25*k,4*k,'#8db8ca');

  function pin(p,text,col){
    const x=p.x*k,y=p.z*k;
    rect(x-10,y-9,20,18,ink);label(text,x,y,13,col,'center')
  }
  pin(raid.gate,'HQ',yellow);pin(raid.lz,'H','#58ffac');
  label(arena.hall,0,-18*k,13,'white','center');
  if(raid.stage===1)pin(raid.locker,'◆',yellow);
  for(const a of raid.rooms){
    if(!a.taken)pin(a.point,a.id,a.colour);
    if(!a.claimed){
      const x=a.x*k,y=-55.5*k;
      rect(x-9,y-9,18,18,a.colour);label(a.id,x,y,13,'#102032','center')
    }
  }
  ctx.save();ctx.translate(player.pos.x*k,player.pos.z*k);ctx.rotate(-player.yaw);
  ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(-7,7);ctx.lineTo(0,4);ctx.lineTo(7,7);ctx.fillStyle='white';ctx.fill();ctx.restore();
  const u=side/2+20,v=-side/2;
  label(arena.hall,u,v+19,19);
  label('长按 X 读卡 · 点按 X 开门',u,v+49,14,cyan);
  for(const [i,a] of raid.rooms.entries()){
    const top=v+87+i*63;
    label(a.id+'   '+a.name+'    '+(a.claimed?'已搜取':a.taken?'已持卡':down>=a.required?'可读卡':'击倒 '+a.required+' 人'),u,top,15,a.colour);
    label(['出生点前方 · 恢复生命','二层连桥 · 补充磁弹','东办公室 · 补充护盾'][i],u,top+24,13)
  }
  label('清场后 F 取指挥卡 · 房卡可选',u,v+279,13);
  label('HQ 指挥部   /   H 撤离点',u,v+308,13,yellow);
  label('松开 M 返回',u,side/2-16,14,cyan);
  ctx.restore()
}



function cardsHeld(){return raid.rooms.reduce((sum,r)=>sum+Number(r.taken),0)}
function cardText(a){
  return down<a.required?a.id+' 卡锁定  ·  击倒守卫 '+down+' / '+a.required:'长按 X   读取 '+a.id+' 卡   '+a.seconds+' 秒'
}
function beginRead(a){
  if(a===raid){takeKey();return}
  if(down<a.required){report(cardText(a));return}
  if(raid.read||player.spin||player.reload||player.loading||player.salvo||player.cast||fire)return;
  player.inspect=0;raid.read=a;raid.readTime=0;play('click')
}
function cancelRead(){raid.read=null;raid.readTime=0;report('读卡中断，请重新长按 X',.8)}
function updateRead(dt){
  const a=raid.read;if(!a)return;
  if(!keys.has('KeyX')||!inReach(a.point,1.85)||player.reload||player.spin||player.cast||player.loading||player.salvo||fire||player.inspect||!player.ground||player.flying){
    cancelRead();return
  }
  raid.readTime+=dt;
  if(raid.readTime+1e-6<(a.seconds||4))return;
  raid.read=null;raid.readTime=0;
  {
    a.taken=true;a.token.visible=false;a.gate.reader.material=a.light;
    report(a.id+' 卡到手 · 前往大厅北侧'+a.name,2)
  }
  play('click')
}
