'use strict';
// Two attacks and two defensive abilities per operator. G retains the original ultimate.
const specialties=[
  [['三连腕炮','上膛再按，每 2 秒一发'],['狼牙突袭','近身冲击，命中回复生命'],['玫瑰镜','疾跑 8 秒，减伤 30%'],['金甲回旋','护盾 +50，短暂免伤']],
  [['轨道重击','准星落点范围打击'],['震荡脉冲','近身冲击并阻断射击'],['轨道护盾','护盾补至 80，持续充能'],['紧急隔离','短暂免伤，清空喷气冷却']],
  [['虹吸针','精准命中回复 32 生命'],['潮涌冲击','周围 9 米造成伤害'],['潮汐修复','回复 60 生命，再持续治疗'],['救援屏障','护盾 +35，减伤 45%']],
  [['破城弹','范围重击，压制射击'],['地裂','近身震击，打断攻击'],['堡垒壁垒','护盾 +120，10 秒减伤一半'],['钢壁','正面免伤 6 秒']],
  [['暗星贯击','远程高伤精确射击'],['移形','短暂免伤并提升移速'],['夜幕追猎','主武器增伤 50% 持续 15 秒'],['静默护甲','护盾 +55，降低受伤风险']],
  [['熔岩爆裂','范围爆炸并持续灼烧'],['耐热甲','减伤 60% 持续 5 秒'],['烈焰超载','9 秒不耗弹，射速提高'],['余烬修复','回复 40 生命和 30 护盾']],
  [['金魂爆弹','8 米范围爆破，每级增强'],['机械猎犬','机械狗追击后爆炸'],['蜂群护航','护盾 +150，放出炸弹无人机'],['隔爆护盾','护盾 +130，额外减伤 65%']]
];
const tacticalKeys=['C','Z','G','J'];
function offensive(op,key){return key===0||key===(op===4||op===5?2:1)}
function shortSkills(i){
  const side=attack=>specialties[i].map(([name],k)=>offensive(i,k)===attack?tacticalKeys[k]+' '+name:'').filter(Boolean).join('　');
  return '攻　'+side(true)+'<br>防　'+side(false)
}
function skillManual(i){
  return specialties[i].map(([name,desc],k)=>{
    const att=offensive(i,k);
    return '<b class="'+(att?'atk':'')+'">'+(att?'攻':'防')+' '+tacticalKeys[k]+' · '+name+'</b>　'+desc
  }).join('<br>')
}
function soulLevel(){return Math.max(1,funds.gold)}
function primaryFactor(){
  return cfg.op===6?(17+soulLevel())/10:cfg.op===4&&player.effect?1.5:1
}
function resetCombat(){
  player.hp=player.maxHp=cfg.op===6?180+20*soulLevel():100;
  Object.assign(player,{kits:2,healing:0,skillCD:[0,0,0,0],protect:0,evasion:0,chargeNext:0,skillFlash:0});
  for(let f of [...foes,...raid.bosses]){f.burn=0;f.burnNext=0}
}
function combatTick(dt){
  const p=player;
  if(p.healing>0){
    if(fire||p.boost||p.slide||pilot.ride){p.healing=0;report('急救中止 · 保留医疗包',.9)}
    else if((p.healing-=dt)<=1e-6){
      p.kits--;p.hp=Math.min(p.maxHp,p.hp+75);p.healing=0;
      play('click');report('包扎完成 · 剩余 '+p.kits+' 个医疗包',1)
    }
  }
  for(let i=0;i<4;i++)p.skillCD[i]=Math.max(0,p.skillCD[i]-dt);
  for(let field of ['protect','evasion','skillFlash'])p[field]=Math.max(0,p[field]-dt);
  if(cfg.op===1&&p.effect&&t>=p.chargeNext){p.chargeNext=t+1;p.shield=Math.min(280,p.shield+6)}
  for(const f of threats())if(f.hp>0&&f.burn>0&&t>=f.burnNext){
    f.burn--;f.burnNext=t+.55;wound(f,18);spark(f.root.position.clone().add(V(0,1,0)),ember,7,2)
  }
}
function damageScale(f){
  const p=player;
  if(pilot.folding>0||pilot.ride>0)return 0;
  let factor=cfg.op===6?.60:p.rush?.70:1;
  if(cfg.op===3&&p.effect)factor*=.5;
  if(p.evasion)factor*=cfg.op===5?.4:0;
  if(p.protect){
    if(cfg.op<=1)return 0;
    if(cfg.op===2)factor*=.55;
    if(cfg.op===3){
      const d=scratchMove.subVectors(f.root.position,p.pos).normalize();
      if(-d.x*Math.sin(p.yaw)-d.z*Math.cos(p.yaw)>.28)return 0
    }
    if(cfg.op===4||cfg.op===6)factor*=.35
  }
  return factor
}
function activateSkill(k){
  const p=player,id=cfg.op;
  if(p.spin||p.cast||p.salvo||p.loading||p.skillCD[k]||pilot.folding>0||pilot.ride>0)return;
  if(k===2){ultimate();return}
  if(k===0&&!id){armSalvo();return}
  if(raid.read)cancelRead();
  p.inspect=0;p.skillCD[k]=[9,12,22,16][k];p.skillFlash=.3;
  const color=[amber,ice,mint,amber,plasma,ember,hot][id];
  if(id===6&&k===1){launchPet(0);return}
  if(offensive(id,k)){
    look();
    const nova=k===1;
    const {foe,range}=target(origin,direction,barrier(origin,direction,130),.2);
    const pt=nova?origin.clone():origin.clone().addScaledVector(direction,Math.max(0,range-.14));
    const radius=nova?[7,10,9,8][id]:[0,5.7,0,4,0,5,8][id];
    if(!nova)streak(origin.clone().add(V(0,-.24,0)),pt,color,.072);
    const amt=nova?[122,88,108,148][id]:[0,166,130,145,247,94,270+soulLevel()*30][id];
    let hits=0;
    for(const f of threats()){
      if(f.hp<=0)continue;
      const ray=f.root.position.clone().add(V(0,1.14,0)).sub(pt),l=ray.length();
      if((!nova&&foe===f)||(radius>0&&l<=radius&&barrier(pt,ray.normalize(),l)>=l-.09)){
        wound(f,amt);hits++;
        if(id===1&&nova||id===3)f.next=Math.max(f.next,t+(f.boss?1.35:3));
        if(id===5){f.burn=5;f.burnNext=t+.4}
      }
    }
    if(hits&&(id===0||id===2))p.hp=Math.min(100,p.hp+(id===0?18:32));
    spark(pt,color,30,7);
    if(radius){
      const b=fx.blasts[fx.blast++%fx.blasts.length];b.until=t+.39;b.r=radius;b.o.position.copy(pt);b.o.material.color.copy(color.color);
      if(nova)for(let j=0;j<32;j++){
        const a=j*PI/16;streak(pt.clone().add(V(Math.sin(a)*radius,-1,Math.cos(a)*radius)),pt.clone().add(V(Math.sin(a+.2)*radius,-1,Math.cos(a+.2)*radius)),color,.075)
      }
    }
    play('boom')
  }else{
    if(k===1)p.evasion=id===4?2.5:5;
    if(k===3){
      p.protect=[1.25,2.2,5,6,4,0,6][id];
      p.shield=Math.min(id===6?420:280,p.shield+[50,0,35,0,55,30,130][id]);
      if(id===1)p.nextBoost=0;
      if(id===5)p.hp=Math.min(100,p.hp+40)
    }
    play('boost')
  }
  report(specialties[id][k][0]+'  ·  已启动',.85)
}
function fieldHeal(){
  const p=player;
  if(p.healing||p.reload||p.cast||p.loading||p.salvo||p.spin||raid.read||fire)return;
  if(!p.kits||p.hp>=p.maxHp){report(p.kits?'生命值已满':'医疗包已用完');return}
  p.inspect=p.bladeShow=0;p.healing=2;play('reload')
}
function skillHUD(w,h,m,n){
  const p=player,id=cfg.op;
  if(pilot.folding>0||pilot.ride>0)return;
  rect(32,h-159,168,28,ink);
  label(p.healing?'包扎中  '+p.healing.toFixed(1)+' s':'4　医疗包 × '+p.kits+'　＋75',43,h-145,14,'#85f5c8');
  if(p.healing)rect(32,h-134,168*(1-p.healing/2),3,'#85f5c8');
  const cd=[!id?p.grenCD:p.skillCD[0],p.skillCD[1],p.ultCD,p.skillCD[3]];
  for(let i=0;i<4;i++){
    const y=80+i*33,attack=offensive(id,i),shade=attack?'#ffb476':cyan;
    rect(w-211,y,182,30,ink);rect(w-211,y,3,30,shade);
    const name=i===0&&!id?p.loading?'正在上膛':p.salvo?'单管连射':p.chamber?'腕炮发射':'腕炮上膛':specialties[id][i][0];
    label(tacticalKeys[i],w-198,y+15,15,shade);
    label(name,w-174,y+15,14);
    const active=i===2?(p.rush||p.effect):i===3?p.protect:i===1?p.evasion:0;
    const state=!i&&!id&&p.salvo?p.burstIndex+'/3':active?Math.ceil(active)+'s 生效':cd[i]?Math.ceil(cd[i])+'s':attack?'攻击':'防御';
    label(state,w-40,y+15,12,active?cyan:cd[i]?'#b9c5cf':shade,'right')
  }
  if(p.skillFlash>0){
    const color=team[id][5];ctx.save();ctx.globalAlpha=p.skillFlash*2.5;
    for(const s of [-1,1])line(m+s*92,n+80,m+s*123,n+42,color,2);
    ctx.restore()
  }
}
