'use strict';
const maps=[
  {name:'零号大坝',hall:'水电枢纽',sign:'00  /  DAM',radius:78,count:6,theme:0,clip:'dam',code:'D-00',brief:'白昼突入'},
  {name:'航天基地',hall:'发射中心',sign:'09  /  LAUNCH',radius:82,count:7,theme:1,clip:'space',code:'S-09',brief:'发射塔降落'},
  {name:'巴克蛇',hall:'夜港指挥楼',sign:'12  /  BAK',radius:86,count:8,theme:2,clip:'night',code:'B-12',brief:'夜视渗透'},
  {name:'长弓溪谷',hall:'峡谷中继站',sign:'17  /  VALLEY',radius:90,count:7,theme:0,clip:'valley',code:'V-17',brief:'峡谷追击'},
  {name:'AZ3',hall:'地下三号库',sign:'AZ3  /  VAULT',radius:84,count:8,theme:1,clip:'az3',code:'A-03',brief:'红区突围'}
];
const guns=['钻石流光','机甲熔核','魔法星环'];
const operators=['红狼','威龙','澜汐','磐石','夜隼','赤焰','电锯金魂'];
const suits=['基础作战服','钢盔套装','钢铁套装','科技装甲'];
const prices=['','50 万','400 万','900 万'],levels=[0,1,4,6];
const cfg={knife:0,map:0,op:0,gun:0,armor:0,owned:[0]};
const saveName='rift-loadout-2';
try{
  const data=JSON.parse(localStorage.getItem(saveName));
  if(data){
    for(const key of ['map','op','gun','armor','knife'])if(Number.isInteger(data[key])&&data[key]>=0&&data[key]<({map:maps.length,op:7,gun:3,armor:4,knife:14})[key])cfg[key]=data[key];
    if(Array.isArray(data.owned))cfg.owned=[0,...[1,2,3].filter(i=>data.owned.includes(i))];
    if(!cfg.owned.includes(cfg.armor))cfg.armor=0
  }
}catch{}
let arena=maps[cfg.map],limit=arena.radius-.36,built='',storeMessage='';
function lobby(){
  $('vaultOpen').hidden=false;
  arena=maps[cfg.map];limit=arena.radius-.36;
  $('screen').classList.add('lobby');$('screen').classList.toggle('wolf',!cfg.op);
  $('title').textContent='裂空突袭';$('eyebrow').textContent='RIFT ASSAULT';
  $('place').textContent=arena.name;$('reset').hidden=true;
  $('start').firstElementChild.textContent='开始行动';
  $('start').dataset.summary=arena.name+'  /  '+arena.count+' 名守卫  +  三首领';
  $('triKey').style.display='flex';
  $('bladeOpen').textContent='刀库 · '+knifeNames[chosenKnife()];
  const department=teamLobby();
  function choices(key,title,note,rows){
    const buttons=rows.map(([i,name,sub,img,accent])=>{
      let art=img===undefined?'<span class="num">0'+(i+1)+'</span>':'<span class="thumb" style="--u:'+img*50+'%;--v:'+(key==='gun'?100:0)+'%"></span>';
      return '<button type="button" data-key="'+key+'" data-id="'+i+'" aria-pressed="'+(cfg[key]===i)+'" class="'+(img===undefined?'':'item')+'">'+art+'<span><b>'+name+'</b><small style="color:'+(accent||'')+'">'+sub+'</small></span></button>'
    }).join('');
    return '<div><div class="pick-label">'+title+'<small>'+note+'</small></div><div class="picks">'+buttons+'</div></div>'
  }
  $('loadout').innerHTML=choices('map','战术地图',arena.hall+' · 清场取卡 · M 地图',[1,0,2,3,4].map(i=>[i,maps[i].name,maps[i].count+' 名守卫']))+
    department+
    choices('gun','主武器','全自动  ·  H 检视',guns.map((name,i)=>i===0&&collection.equipped>=0?[0,edition(collection.equipped).name,'M7  ·  商城换肤',0]:[i,name,['钻石枪','机甲枪','魔法枪'][i],i]))+
    choices('armor','装甲商店',storeMessage||'购买不扣资产 · 永久保留',[3,2,1].map(i=>[i,suits[i],levels[i]+'级 · '+(cfg.armor===i?'已穿戴':cfg.owned.includes(i)?'穿戴':('购 '+prices[i])),3-i,gear[i].color]))
}
function choose(e){
  if(e.target.closest('#department')){showTeam();return}
  const btn=e.target.closest('[data-key]');if(!btn)return;
  const k=btn.dataset.key,i=Number(btn.dataset.id);storeMessage='';
  if(k==='armor'){
    const bought=!cfg.owned.includes(i);if(bought)cfg.owned.push(i);
    storeMessage=(bought?'购买成功 · ':'')+'护盾 '+gear[i].armor+' · 火力 ×'+gear[i].power+' · 资产不扣减'
  }
  cfg[k]=i;
  try{localStorage.setItem(saveName,JSON.stringify(cfg))}catch{storeMessage='本次游戏有效，浏览器未允许保存'}
  play('click');lobby()
}
function spawnGuards(){
  const sites=[[-6,2],[0,-1],[12,-10],[-9,-20],[-16,-7],[4,-33],
    [-3,-28],[7,-33],[-10,-42],[10,-48],[0,-44],[-20,-32],
    [19,-41],[-7,-49],[13,20],[-31,-40],[30,18],[15,29],[-29,26],[2,-35]];
  const positions=[sites,[[-6,2],[0,-1],[10,-5],[-12,-12],[4,-21],[-5,-33],[11,-40]],[[5,1],[0,-1],[-9,-7],[17,-9],[-6,-21],[3,-32],[-12,-34],[10,-42]],[[6,3],[0,-1],[-10,-9],[12,-12],[-17,-19],[6,-33],[14,-43]],[[6,2],[0,-1],[-9,-8],[11,-14],[-13,-20],[4,-29],[14,-36],[-14,-46]]][cfg.map];
  for(let [x,z] of positions.slice(0,arena.count)){
    let pos=V(x,0,z);
    for(let i=0;i<100&&solids.some(b=>b.min.y<2.1&&within(b,pos.x,pos.z,.68));i++){
      pos.x=x+Math.cos(i*2.4)*Math.sqrt(i);pos.z=z+Math.sin(i*2.4)*Math.sqrt(i)
    }
    const f=soldier(scene,pos.x,pos.z);f.spawn=pos;foes.push(f)
  }
}
function enterMap(){
  const key=[!!training,activeFinish(),cfg.map,cfg.gun,cfg.op,kitBits(cfg.op),...squadIds,cfg.armor,cfg.knife,...fitted,...funds.levels,funds.gold].join('-');
  if(built===key)return;
  if(scene){
    rig?.sight?.target?.dispose();
    const freed=new Set();
    for(let world of [scene,view,raid?.airfield])world?.traverse(o=>{
      if(o.shadow)o.shadow.dispose();if(o.isInstancedMesh)o.dispose();
      for(let item of [o.geometry,o.material?.map,o.material])if(item&&!freed.has(item)){freed.add(item);item.dispose()}
    });
    solids=[];foes=[];loot=[];bombs=[]
  }
  init();built=key
}
function outposts(base,solid,crate,container){
  const theme=arena.theme;
  function tower(x,z,w,d,color){
    solid(color,x,1.48,z,w,2.96,d);
    solid(iron,x,3.04,z,w+.28,.16,d+.28);
    for(let s of [-1,1]){
      box(base,dark,x,1.96,z+s*(d/2+.02),w*.84,.7,.04);
      box(base,theme===2?violet:ice,x,2.44,z+s*(d/2+.04),w*.8,.061,.04)
    }
    for(let j=0;j<10;j++)box(base,gold,x-w*.33,j*.295+.24,z+d*.5+.085,.65,.069,.105);
    sign(base,'0'+(theme+2),x,1,z+d/2+.05,1.4,.89)
  }
  function tank(x,z,col){
    solid(iron,x,.16,z,3.15,.32,3.15);
    solid(col,x,1.66,z,2.84,2.75,2.84);
    for(let y of [.44,2.3,2.75])box(base,y===2.3?ice:dark,x,y,z,2.99,.113,2.99)
  }
  if(!theme){
    tower(-20,3,6,7,sand);tower(16,-12,7,6,sand);
    container(9,23,0x44586c);container(-34,-22,0xa14f37);container(21,13,0xb56e34);
    for(let x of [-9,7,17])tank(x,35,0xb1a07c);
    for(let x of [-24,22])for(let z of [0,17,-14])crate(x,z);
  }else if(theme===1){
    tower(-34,-11,7,8,white);tower(18,4,6,9,white);tower(-14,22,8,5,white);
    for(let x of [-32,32]){
      for(let z of [-12,19]){
        solid(iron,x,1.42,z,5,2.84,5);
        cyl(base,white,x,8.6,z,1.75,11,16);
        cyl(base,0xbc4821,x,12.8,z,1.78,1.38);
        cyl(base,white,x,15.69,z,1.75,3.2,16,.08);
        for(let dx of [-2,2])box(base,0x335f83,x+dx,5,z,.46,8,.5)
      }
    }
    for(let i=0;i<5;i++){container(-23,11-i*5,0x365a81);tank(8+i*4,-12,0xbfd3df)}
    for(let z of [17,27])container(0,z,0x346593);

  }else{
    tower(12,-6,6,7,0x313961);tower(-17,14,7,9,0x383a77);tower(21,23,6,9,0x2e454f);
    for(let s of [-1,1]){
      for(let x=-24;x<=24;x+=8)if(x!==0){
        let z=(s<0?38:19)+Math.cos(x)*3;container(x,z,x%16?0x37568f:0x8b3154);
        box(base,x%16?ice:violet,x,2.75,z,5.6,.08,.18)
      }
      for(let z of [45,-8,9,28]){
        tank(28*s,z,0x43476a);tank(22*s,z,0x4a5873);
        box(base,iron,28*s,7,z,.35,8,.33);box(base,iron,24*s,10.7,z,15,.38,.42);
        box(base,violet,24*s,10.45,z,15,.1,.42)
      }
      for(let x of [6,-6])box(base,s===1?blue:violet,x,.014,17*s,.09,.022,33)
    }
    for(let i=0;i<40;i++){
      const a=i*PI/20,r=arena.radius*1.5+6,h=10+Math.sin(i*7)*8+14;
      let x=r*Math.sin(a),z=r*Math.cos(a);
      box(base,0x182447,x,h/2,z,5,h,5);box(base,0x8361de,x,h,z,5.2,.49,5.2);
    }
  }
}
