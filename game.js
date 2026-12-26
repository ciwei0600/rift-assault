'use strict';
const $=s=>document.getElementById(s),hud=$('hud'),ctx=hud.getContext('2d'),keys=new Set(),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const pad=v=>String(v).padStart(2,'0');
let mode='menu',renderer,scene,view,cam,gunCam,rig,W,H,scale,dpr,zoom=false,fire=false,muted=false,ac,sample;
let solids=[],foes=[],bombs=[],player,t,clock=0,acc=0,hit=0,damage=0,notice='',notifyTime=0,shotCount=0,down=0,boostQueue=false;
let localClip=null;
let locked=false,smoothAim=0;
const start=$('start'),step=1/120,origin=V(),direction=V(),up=V(0,1,0);
const cue={shot:[.044,.36,1.15,.46],enemy:[.044,.48,.92,.21],reload:[2.31,.9,.77,.9],boom:[4.97,1.98,1,.68],boost:[5.22,.62,1.45,.36],click:[2.32,.24,1.28,.72]};
const bgm={volume:38,enabled:true,source:null,bus:null,loading:false};
try{
  const pref=JSON.parse(localStorage.getItem('rift-bgm-v1'));
  if(Number.isFinite(pref?.volume))bgm.volume=clamp(pref.volume,0,100);
  bgm.enabled=pref?.enabled!==false
}catch{}
function musicLevel(){
  if(muted||!bgm.enabled||market?.pool?.film||previewingScore||['won','lost','paused'].includes(mode))return 0;
  const factor=mode==='arrival'?.12:mode==='menu'?1:raid?.stage>=5 ? .25 : .72;
  return bgm.volume/100*factor
}
function mixMusic(){
  if(bgm.bus)bgm.bus.gain.setTargetAtTime(musicLevel(),ac.currentTime,muted||!bgm.enabled ? .01 : .09)
}
async function startMusic(){
  if(!localMedia||!ac||bgm.loading||bgm.source||!bgm.enabled||muted||!bgm.volume)return;
  bgm.loading=true;
  try{
    const result=await fetch('assets/Night-Raid.mp3');
    const buffer=await ac.decodeAudioData(await result.arrayBuffer());
    // Remove MP3 padding and smooth the loop seam on the decoded copy.
    const rate=buffer.sampleRate,frames=Math.min(buffer.length,64*rate);
    const start=Math.min(buffer.length-frames,Math.round(rate*.014));
    const fade=Math.round(rate*.021);
    for(let n=0;n<buffer.numberOfChannels;n++){
      const data=buffer.getChannelData(n);
      for(let i=0;i<fade;i++)data[start+frames-1-i]*=i/fade
    }
    const src=ac.createBufferSource(),bus=ac.createGain();
    src.buffer=buffer;src.loop=true;src.loopStart=start/rate;src.loopEnd=(start+frames)/rate;
    bus.gain.value=0;src.connect(bus).connect(ac.destination);
    src.start(0,src.loopStart);bgm.bus=bus;bgm.source=src;mixMusic()
  }catch{$('musicToggle').title='配乐加载失败，点击重试'}
  finally{bgm.loading=false}
}
function musicUI(){
  const on=bgm.enabled&&bgm.volume>0;
  $('musicToggle').setAttribute('aria-pressed',String(on));
  $('musicToggle').title='夜航突袭 · '+(on?'关闭':'开启')+'背景音乐';
  $('musicVolume').value=on?bgm.volume:0;
  $('musicValue').textContent=on?bgm.volume+'%':'已关'
}
function changeMusic(volume,enabled){
  bgm.volume=volume;bgm.enabled=enabled;
  try{localStorage.setItem('rift-bgm-v1',JSON.stringify({volume,enabled}))}catch{}
  musicUI();wakeSound();mixMusic()
}
$('musicToggle').onclick=()=>changeMusic(bgm.volume||38,!bgm.enabled||!bgm.volume);
$('musicVolume').oninput=e=>changeMusic(Number(e.target.value),Number(e.target.value)>0);
musicUI();
if(!localMedia){$('musicToggle').hidden=true;$('musicVolume').closest('.musicRow').hidden=true}
addEventListener('pointerdown',wakeSound,{once:true});
addEventListener('keydown',wakeSound,{once:true});
function wakeSound(){
  if(typeof window==="undefined"||!window.AudioContext)return;
  if(!ac){
    ac=new AudioContext();
    if(!localMedia){ac.resume();return}
    const path=effectsClip;
    if(location.protocol==='file:'&&!path.startsWith('data:')){
      localClip=new Audio(path);localClip.preload='auto';ac.resume();return
    }
    const data=path.startsWith('data:')?Promise.resolve(Uint8Array.from(atob(path.split(',')[1]),c=>c.charCodeAt(0)).buffer):fetch(path).then(r=>r.arrayBuffer());
    data.then(b=>ac.decodeAudioData(b)).then(a=>sample=a).catch(()=>{});
  }
  ac.resume();startMusic()
}
function play(name){
  if(muted)return;
  const [from,len,speed,gain]=cue[name];
  if(localClip){
    const clip=localClip.cloneNode();clip.volume=gain;clip.currentTime=from;clip.playbackRate=speed;
    clip.play().then(()=>setTimeout(()=>clip.pause(),1000*len/speed)).catch(()=>{});return
  }
  if(!localMedia&&ac){
    const dur=Math.min(.32,len/speed),when=ac.currentTime;
    const fx=ac.createBufferSource(),g=ac.createGain(),filter=ac.createBiquadFilter();
    if(!sample){
      sample=ac.createBuffer(1,Math.ceil(ac.sampleRate*.48),ac.sampleRate);
      const noise=sample.getChannelData(0);
      for(let i=0;i<noise.length;i++)noise[i]=Math.random()*2-1
    }
    fx.buffer=sample;filter.type='lowpass';
    filter.frequency.value=({shot:1760,enemy:1150,boom:290,click:5700,reload:2930,boost:950})[name];
    g.gain.setValueAtTime(.46*gain,when);g.gain.exponentialRampToValueAtTime(.0001,when+dur);
    fx.connect(filter).connect(g).connect(ac.destination);fx.start(when);fx.stop(when+dur);return
  }
  if(!sample)return;
  const s=ac.createBufferSource(),g=ac.createGain();
  s.buffer=sample;s.playbackRate.value=speed;g.gain.setValueAtTime(gain,ac.currentTime);
  g.gain.setValueAtTime(gain,ac.currentTime+len/speed*.77);
  g.gain.linearRampToValueAtTime(0,ac.currentTime+len/speed);
  s.connect(g).connect(ac.destination);s.start(0,from,len)
}
$('sound').onclick=()=>{
  muted=!muted;for(const sound of chosenClips)if(sound)sound.muted=muted;$('wave').setAttribute('d',muted?'M16 9l6 6m-6 0 6-6':'M15 8Q19 12 15 16M18 5Q25 12 18 19');
  $('sound').title=muted?'开启全部声音':'关闭全部声音';wakeSound();mixMusic();play('click')
};
$('full').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})};
function init(){
  if(!renderer)renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
  renderer.autoClear=false;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  $('stage').appendChild(renderer.domElement);
  scene=new T.Scene();view=new T.Scene();
  cam=new T.PerspectiveCamera(66,1,.035,310);cam.rotation.order='YXZ';
  gunCam=new T.PerspectiveCamera(61,1,.016,5);
  if(training)makeRange();else makeBase(scene,solids);rig=weapon(view);
  prepareWeapon();
  if(activeFinish()>=0){
    rig.root.remove(rig.gun,rig.bolt,rig.mag);
    Object.assign(rig,makeM7(rig.root,activeFinish(),true));rig.flame.position.z=rig.tip;
  }
  mountParts();upgradeGun();addSpecials();buildFirstPerson();makeMech();makeDrill();makeLoot();
  const shade=new T.Mesh(new T.PlaneGeometry(36,17),new T.MeshBasicMaterial({color:0x021331,transparent:true,opacity:0,depthWrite:false}));
  shade.position.z=-4;shade.renderOrder=-50;show.shade=shade;view.add(shade);
  if(!training){buildCaches();spawnGuards()}createBatches();deployRaid();createAvatar();createPilot();createSquad();if(!training)createOperations();
  resize();renderer.compile(scene,cam);renderer.compile(view,gunCam)
}
function resize(){
  W=innerWidth;H=innerHeight;scale=clamp(Math.min(W/1330,H/770),.72,1.65);
  dpr=Math.min(devicePixelRatio||1,1.25);hud.width=W*dpr;hud.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  if(!renderer)return;
  fitBuffer();
  for(let camera of [cam,gunCam]){camera.aspect=W/H;camera.updateProjectionMatrix()}
}
addEventListener('resize',()=>{cancelAnimationFrame(lastResize);lastResize=requestAnimationFrame(resize)});resize();
function fresh(){
  stopScore();
  player={pos:V(0,0,12),yaw:0,pitch:-.034,hp:100,vy:0,ground:true,ammo:MAG,stock:3,shot:0,reload:0,boost:0,nextBoost:0,kick:0,walk:0,bob:0,toss:0};
  t=damage=hit=notifyTime=shotCount=down=smoothAim=0;
  if(!training)resetRaid();else Object.assign(training,{hits:0,total:0,down:0,at:-1});
  for(let [i,f] of foes.entries()){
    f.root.position.copy(f.spawn);f.root.rotation.set(0,0,0);f.root.visible=true;
    f.hp=f.maxHp;f.dead=f.flash=f.stun=0;f.next=1.65+i*.19;f.phase=i*2.3;
  }
  resetField(player);clearFX();
  for(let a of bombs){a.o.removeFromParent();a.o.traverse(o=>o.geometry?.dispose())}
  bombs=[];notice='';resetAbilities();resetCaches();resetCombat();resetPilot();resetSquad();if(!training)resetOperations()
}
function report(s,d=1.1){notice=s;notifyTime=d}
function release(){if(raid){raid.read=null;raid.readTime=0}fire=zoom=boostQueue=false;keys.clear()}
function menu(next){
  if(raid?.stage>=5){
    if(next!=='won'||chosenClips[0]!==defaultScore)stopScore();
    chosenClips[1]?.pause()
  }
  release();mode=next;mixMusic();$('vaultOpen').hidden=next!=='won';
  if(document.pointerLockElement)document.exitPointerLock();
  $('screen').hidden=false;$('screen').classList.remove('lobby');$('reset').hidden=false;
  $('title').textContent=({paused:'行动暂停',won:'撤离成功',lost:'行动失败'})[next];
  $('eyebrow').textContent=({paused:'PAUSED',won:'MISSION COMPLETE',lost:'MISSION FAILED'})[next];
  $('task').textContent=(next==='won'?(storeSaved?'小队 3/3 归队 · 入库 '+raid.deposited+' 件 · 背包 '+(raid.saved-raid.deposited)+' 件':'未能写入本机，仅本次保留'):next==='lost'?'撤离失败 · 仓库未受影响':'守卫 '+down+' / '+arena.count)+'　·　'+formatTime(t);
  if(training){$('title').textContent='靶场暂停';$('task').textContent='Tab 更换配装'}
  start.firstElementChild.textContent=next==='paused'?'继续行动':'再来一局'
}
function begin(reset=false){
  try{
    enterMap();
    if(mode!=='paused'||reset)fresh();
    if(raid.stage===5)for(const sound of chosenClips)if(sound&&!sound.ended)sound.play().catch(()=>{});
    mode='play';$('screen').hidden=true;clock=performance.now();acc=0;
    wakeSound();mixMusic();lockPointer();render();
    clock=performance.now()
  }catch(e){
    mode='menu';$('screen').hidden=false;$('error').textContent='启动失败，请检查显卡驱动与 Windows 图形加速。';console.error(e)
  }
}
function lockPointer(){
  try{hud.requestPointerLock()?.catch(()=>{})}catch{}
}
start.onclick=()=>mode==='paused'?begin():openMuster();$('reset').onclick=()=>{if(training){exitRange();return}stopScore();mode='menu';mixMusic();storeMessage='';lobby()};
$('loadout').onclick=choose;setupVault();setupTeam();setupEmotes();setupSkins();setupBladePage();setupFoundry();setupDeployment();lobby();
document.addEventListener('pointerlockchange',()=>{
  if(!document.pointerLockElement&&locked&&mode==='play')menu('paused');
  locked=!!document.pointerLockElement;
});
addEventListener('blur',()=>{if(mode==='play')menu('paused')});
addEventListener('keydown',e=>{
  if(deployment){
    e.preventDefault();if(e.repeat)return;
    if(mode==='arrival'){
      if(e.code==='Space'||e.code==='Escape'||e.code==='Enter')land(deployment)
    }else if(e.code==='Escape')cancelMuster();
    else if(/^Digit[1-7]$/.test(e.code))selectMember(+e.code.slice(5)-1);
    return
  }
  if(market){if(e.code==='Escape'){if(market.pool?.rolling)endPoolFilm();else closeShop()}return}
  if(mode==='fitting'){
    if(e.code==='Escape'){e.preventDefault();exitRange()}return
  }
  if(training&&mode==='play'&&['Tab','KeyN','KeyX','KeyM'].includes(e.code)){
    e.preventDefault();if(!e.repeat&&e.code==='Tab')rangePanel();
    if(!e.repeat&&e.code==='KeyN'){release();fresh()}return
  }
  if(!$('bladePage').hidden){if(e.code==='Escape')$('bladePage').hidden=true;return}
  if(mode==='emotes'){e.preventDefault();if(!e.repeat&&(e.code==='Escape'||e.code==='F2'))closeActions();return}
  if(!$('departmentPage').hidden){if(e.code==='Escape')$('departmentPage').hidden=true;return}
  if(!$('storage').hidden){
    if(e.code==='Escape'||e.code==='Tab'){e.preventDefault();if(!e.repeat)closeStore()}return
  }
  if(mode!=='play')return;
  e.preventDefault();keys.add(e.code);if(e.repeat)return;
  if(e.code==='Escape'||e.code==='KeyP')menu('paused');
  if(raid.stage===5||mode!=='play')return;
  if(e.code==='F2'){selectActions();return}
  if(!['KeyM','Tab'].includes(e.code))player.motion=null;
  if(e.code==='Tab'){openStore(true);return}
  if(e.code==='KeyY'){pilotKey();return}
  if(pilot.folding>0)return;
  if(e.code==='KeyX')useAccess();
  if(e.code==='KeyL'&&!training)sendPartner();
  if(pilot.ride>0&&!['KeyF','KeyT'].includes(e.code))return;
  if(['Digit3','Digit1','KeyK'].includes(e.code)){drawKnife(e.code);return}
  fieldKey(e.code);
  if(e.code==='Digit4')fieldHeal();
  if(e.code==='KeyR'&&!player.knife)reload();
  const skill=tacticalKeys.indexOf(e.code.slice(3));if(skill!==-1)activateSkill(skill);
  if(e.code==='KeyQ'){look();summon()}
  if(e.code==='KeyH'||e.code==='KeyI'){if(player.knife)player.bladeShow=player.bladeShow?0:4.8;else inspect()}
  if(e.code==='KeyF'&&!player.spin&&!player.salvo){if(!training&&searchCase())keys.delete('KeyF');else play('boost')}
  if(e.code==='KeyV'&&!player.slide)boostQueue=true;
  if(e.code==='KeyE')throwBomb();
  if(e.code==='Space'&&player.ground&&!player.slide&&!player.flying){player.vy=6.4;player.ground=false}
});
addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyX'&&raid?.read)cancelRead()});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{
  if(mode!=='play'||raid.stage===5)return;
  const sensitivity=zoom?(rig?.sight?.magnified?.00115:.0018):.00264;
  player.yaw-=e.movementX*sensitivity;player.pitch=clamp(player.pitch-e.movementY*sensitivity,-1.46,1.46)
});
addEventListener('mousedown',e=>{
  if(mode!=='play'||raid.stage===5)return;
  if(!document.pointerLockElement)lockPointer();
  if(e.button===0){player.motion=null;player.inspect=player.bladeShow=0;fire=true;shoot()}
  if(e.button===2){player.inspect=0;zoom=true}
});
addEventListener('mouseup',e=>{if(e.button===0)fire=false;if(e.button===2)zoom=false});
const aimEuler=new T.Euler(0,0,0,'YXZ');
function look(resolveShoulder=true){
  const p=player;
  origin.copy(p.pos);origin.y+=(pilot.ride?2.33:1.62)+p.bob-.89*p.slidePose;
  direction.set(0,0,-1).applyEuler(aimEuler.set(p.pitch,p.yaw,0,'YXZ'));
  if(resolveShoulder)shoulderAim()
}
function within(b,x,z,r){return x>b.min.x-r&&x<b.max.x+r&&z>b.min.z-r&&z<b.max.z+r}
function move(pos,axis,dist,r){
  const old=pos[axis];pos[axis]=clamp(old+dist,-limit,limit);
  for(let b of nearby(pos))if(within(b,pos.x,pos.z,r)&&pos.y+1.9>b.min.y&&pos.y<b.max.y-.001){
    pos[axis]=old;return
  }
}
function launch(){
  let p=player;
  p.dash=V(-Math.sin(p.yaw),0,-Math.cos(p.yaw));p.from=p.pos.clone();
  let y=p.pos.y;
  for(let i=1;i<=DASH*5;i++){
    const q=scratchMove.copy(p.pos).addScaledVector(p.dash,i*.2);
    for(let b of nearby(q)){
      if(within(b,q.x,q.z,.29)&&b.max.y<=p.pos.y+3.25&&b.max.y>y)y=b.max.y
    }
  }
  p.lift=y-p.pos.y;p.rise=p.lift>.01?.085:0;p.duration=DASH_TIME+p.rise;p.boost=p.duration;p.nextBoost=p.duration+.064;
  p.ground=false;p.vy=0;boostQueue=false;play('boost')
}
function movement(dt){
  let p=player,a=p.pos;
  p.yaw+=((+keys.has('ArrowLeft'))-(+keys.has('ArrowRight')))*dt*1.8;
  p.pitch=clamp(p.pitch+((+keys.has('ArrowUp'))-(+keys.has('ArrowDown')))*dt*1.2,-1.46,1.46);
  p.nextBoost-=dt;
  if(!pilot.ride&&!pilot.folding&&(keys.has('KeyV')||boostQueue)&&p.nextBoost<=0&&!p.slide)launch();
  let walk=V(+keys.has('KeyD')-keys.has('KeyA'),0,+keys.has('KeyS')-keys.has('KeyW')).normalize().applyAxisAngle(up,p.yaw);
  let diff=walk.multiplyScalar((pilot.ride?9:p.rush?mobility.rush:cfg.op===4&&p.evasion?13:p.flying?mobility.air:zoom?2.8:mobility.walk)*mods.move*dt);
  if(p.slide>0){
    const active=Math.min(dt,p.slide);p.slide-=active;
    diff.copy(p.slideVector).multiplyScalar(DASH*active/DASH_TIME)
  }else p.slidePose=Math.max(0,p.slidePose-dt*4.6);
  if(p.boost>0){
    let active=Math.min(dt,p.boost),elapsed=p.duration-p.boost;
    let u=clamp((elapsed+active)/Math.max(p.rise,.001),0,1);
    p.vy=0;
    if(p.rise>0&&elapsed<p.rise){
      let newY=p.from.y+p.lift*(1-(1-u)**2);
      for(let b of nearby(a))if(within(b,a.x,a.z,.28)&&a.y+1.9<=b.min.y&&newY+1.9>b.min.y)newY=b.min.y-1.9;
      a.y=newY;
    }
    let x0=clamp((elapsed-p.rise)/DASH_TIME,0,1),x1=clamp((elapsed+active-p.rise)/DASH_TIME,0,1);
    // Follow the current heading during a burst, even when the mouse turns sharply.
    p.dash.set(-Math.sin(p.yaw),0,-Math.cos(p.yaw));
    diff=p.dash.clone().multiplyScalar(DASH*(x1-x0));
    p.boost-=active
  }
  const steps=Math.max(1,Math.ceil(diff.length()/.105));
  const before=a.clone();
  for(let i=0;i<steps;i++){
    let x=a.x,y=a.y,z=a.z;
    slidePlayer(a,diff.x/steps,diff.z/steps);
    if(p.slidePose===1&&(!supported(a)||Math.abs(y-a.y)>.01)){
      a.set(x,y,z);p.slide=0;break
    }
  }
  const travel=Math.hypot(a.x-before.x,a.z-before.z);
  if(p.flying&&!p.boost)flightStep(p,dt);
  else if(p.boost<=0){
    let prev=a.y;p.vy-=17*dt;a.y+=p.vy*dt;let floor=0;
    for(let b of nearby(a)){
      if(!within(b,a.x,a.z,.2739))continue;
      if(prev>=b.max.y-.001)floor=Math.max(floor,b.max.y);
      else if(prev+1.9<=b.min.y+.001&&a.y+1.9>b.min.y){a.y=b.min.y-1.9;p.vy=0}
    }
    p.ground=a.y<=floor;
    if(p.ground){a.y=floor;p.vy=0}
  }
  p.moving+=(Number(travel>.001)-p.moving)*.16;
  p.walk+=Math.min(.167,travel*2.3);p.bob+=(Math.sin(p.walk*2)*.022*Number(p.ground&&travel>.001)-p.bob)*.16;
  look(keys.has('KeyF'))
}
function barrier(o,d,limit){
  const ray=scratchRay.set(o,d),point=scratchPoint;
  let best=limit;
  const x=o.x+d.x*limit,y=o.y+d.y*limit,z=o.z+d.z*limit;
  const x0=Math.min(o.x,x),x1=Math.max(o.x,x),z0=Math.min(o.z,z),z1=Math.max(o.z,z);
  const y0=Math.min(o.y,y),y1=Math.max(o.y,y);
  const candidates=x1-x0<1.3&&z1-z0<1.3?nearby(o):solids;
  for(const b of candidates){
    if(b.max.x<x0||b.min.x>x1||b.max.z<z0||b.min.z>z1||b.min.y>y1||b.max.y<y0)continue;
    if(ray.intersectBox(b,point))best=Math.min(best,point.distanceTo(o))
  }
  if(d.y<0)best=Math.min(best,-o.y/d.y);
  return best
}
const tankZones=[[1.02,1.52,.59],[.05,1.02,1.15]];
const hitZones=[[1.51,2.03,.255],[.03,1.51,.36]];
function target(o,d,max,assist=.07){
  let ray=scratchRay.set(o,d),point=scratchPoint,foe=null,head=false,range=max;
  for(let f of threats()){
    if(f.hp<=0)continue;
    let pos=f.root.position;
    for(let [y1,y2,w] of (f.form>=.83?tankZones:hitZones)){
      let k=f.giant?2.14:f.form>=.83?1:f.boss?1.52*(1-.56*(f.form||0)):1;
      let r=w*k+assist+(f.giant?.28:(f.form||0)<.83?(f.form||0)*.7:0),b=scratchBox;
      b.min.set(pos.x-r,pos.y+y1*k,pos.z-r);b.max.set(pos.x+r,pos.y+y2*k,pos.z+r);
      if(ray.intersectBox(b,point)&&o.distanceTo(point)<range){
        foe=f;head=y1>1;range=o.distanceTo(point)
      }
    }
  }
  return {foe,head,range}
}
const shard=new T.OctahedronGeometry(.033);
function wound(f,dmg,head=false,assist=false){
  if(f.hp<=0)return;
  if(f.boss)dmg*=.6;
  f.hp-=dmg;f.stun=.2;if(!assist)hit=.17;
  if(f.unit){
    if(f.hp<=0){f.root.visible=false;if(!assist)report('击倒  ·  '+f.unit.name+' / '+operators[f.id])}
    return
  }
  if(training){rangeImpact(f,dmg,head);return}
  if(f.hp<=0){if(!f.boss)report((head?'爆头  ·  ':'击倒  ·  ')+guardNames[f.kind],.8);guardDown(f)}
}
function reload(){
  let p=player;
  if(p.loading||p.salvo||p.cast||p.reload>0||p.ammo===MAG||p.spin>0)return;
  p.inspect=0;
  p.reload=mods.reload;play('reload')
}
function shoot(){
  let p=player;
  if(pilot.folding>0)return;
  if(pilot.ride>0){pilotShoot();return}
  if(p.knife){slash();return}
  if(p.loading||p.salvo||p.cast>0||p.shot>1e-5||p.reload>0||p.toss>.18||!p.ammo||p.spin>0||keys.has("KeyF"))return;
  look();const overdrive=cfg.op===5&&p.effect;p.shot=mods.interval*(overdrive?.66:1);if(!overdrive)p.ammo--;p.kick=mods.kick;shotCount++;
  let {foe,head,range}=target(origin,direction,barrier(origin,direction,135),mods.spread);
  let end=origin.clone().addScaledVector(direction,range);
  let start=origin.clone().addScaledVector(direction,.72).add(V(.1,-.115,0).applyAxisAngle(up,p.yaw));
  streak(start,end,[ice,red,violet][cfg.gun],.016);spark(end,foe?ice:hot);
  if(foe)wound(foe,(head?145:34*gear[p.rank].power)*mods.power*primaryFactor(),head);
  play('shot')
}
function throwBomb(){
  let p=player;if(p.loading||p.cast||p.salvo||p.toss>0)return;
  p.inspect=0;
  if(!p.stock){report('磁力炸弹已用完');return}
  look();p.stock--;p.toss=.41;play('click');
  const o=group(scene);o.position.copy(origin);
  mesh(o,new T.IcosahedronGeometry(.16,1),dark,0,0,0);
  for(let i=0;i<2;i++)mesh(o,new T.TorusGeometry(.151,.028,6,16),ice,0,0,0).rotation.x=i*PI/2;
  bombs.push({o,v:direction.clone().multiplyScalar(22),life:1.52,stuck:false});
}
function detonate(b){
  let pt=b.o.position;play('boom');spark(pt,b.shell?hot:ice,22,8);spark(pt,hot,14,7);
  for(let f of threats()){
    if(f.hp<=0)continue;
    let delta=f.root.position.clone().add(V(0,1,0)).sub(pt),dist=delta.length();
    if(dist<=(b.shell?3.65:4.65)&&barrier(pt,delta.normalize(),dist)>=dist-.28)wound(f,120)
  }
  const blast=fx.blasts[fx.blast++%fx.blasts.length];
  blast.until=t+.39;blast.r=b.shell?3.65:4.65;
  blast.o.position.copy(pt);blast.o.material.color.set(b.shell?0xff8432:0x56f5ff)
}
function updateBomb(b,dt){
  b.life-=dt;
  if(!b.stuck){
    let pos=b.o.position;b.v.y-=dt*4;
    let closest=3.15,at;
    for(let f of threats()){
      if(f.hp<=0)continue;
      let r=f.root.position.clone().add(V(0,1.18,0)).sub(pos);
      if(r.length()<closest&&r.dot(b.v)>0){at=r;closest=r.length()}
    }
    if(!b.shell&&at)b.v.lerp(at.normalize().multiplyScalar(22),.16);
    let dir=b.v.clone().normalize(),len=b.v.length()*dt,stop=barrier(pos,dir,len+.12);
    let {foe,range}=target(pos,dir,stop,.22);
    if(foe||stop<len+.12){
      pos.addScaledVector(dir,Math.max(0,range-.12));b.stuck=true;b.life=b.shell?.012:.23
    }else pos.addScaledVector(b.v,dt);
    b.o.rotation.y+=dt*12;
    if(b.shell&&(b.trail-=dt)<=0){b.trail=.034;streak(pos.clone().addScaledVector(dir,-1.25),pos,hot,.048)}
  }
  if(b.life<=0){detonate(b);b.o.removeFromParent();b.o.traverse(o=>o.geometry?.dispose());return false}
  return true
}

function attackDamage(f){
  if(f.giant)return 7;
  if(f.air)return 16;
  if(f.form>.75)return 36;
  return f.boss?(f.hp>f.maxHp/2?24:30):5
}
function enemy(f,dt){
  if(!f.root.visible)return;
  const r=f.root,p=r.position;f.flash-=dt;
  if(f.cannonFlash)f.cannonFlash.visible=f.flash>0;f.muzzle.visible=f.flash>0;
  if(f.hp<=0){
    f.dead+=dt;r.rotation.x=-Math.min(1,f.dead*2.8)*1.51;
    p.y=Math.min(.17,f.dead*.55);r.visible=f.dead<2.7;return
  }
  const dx=origin.x-p.x,dz=origin.z-p.z,dist=Math.hypot(dx,dz),angle=Math.atan2(dx,dz);
  r.rotation.y=angle;
  f.stun=Math.max(0,f.stun-dt);f.body.rotation.x=-f.stun*.72;
  let v=scratchMove.set(Math.sin(t*.97+f.phase)*.4,0,dist>6?.51:dist<3?-.31:0).applyAxisAngle(up,angle).multiplyScalar(dt);
  if(dist<1||(!f.boss&&dist>24))v.set(0,0,0);
  v.multiplyScalar([1,1.65,.64,.82,1.45][f.kind]);
  if(!f.boss){move(p,'x',v.x,.33);move(p,'z',v.z,.33)}
  if(f.boss)bossPath(f,dt,dx,dz,dist)
  const stride=Math.sin(t*5+f.phase)*v.length()/dt*.41;
  f.legs[0].rotation.x=stride;f.legs[1].rotation.x=-stride;
  if(t>=f.next&&dist<=36){
    const tank=f.form>.75;
    f.next=t+(tank?2.7:f.giant?2.2:f.air?1.6:[1.5,1.85,1.75,1.6,f.hp>550?1.16:.86][f.kind]);
    let a=p.clone().add(V(.088,tank?1.25:f.giant?2.86:f.boss?2.03:1.34,.48).applyAxisAngle(up,angle)),to=origin.clone().sub(a);
    to.y-=.51;const range=to.length();to.normalize();
    if(barrier(a,to,range)<range-.15)return;
    // Broad random spread. Each sentry takes a single shot and then re-aims.
    let spread=f.boss?Math.max(.61,range*.065):Math.max(1.65,range*.18);
    let ray=to.multiplyScalar(range).add(V((Math.random()-.5)*spread*2,(Math.random()-.5)*spread*1.35,0).applyAxisAngle(up,angle)).normalize();
    let wall=barrier(a,ray,Math.min(range+8,36));
    let capsule=new T.Box3(player.pos.clone().add(V(-.29,0,-.29)),player.pos.clone().add(V(.29,1.85-player.slidePose*.83,.29)));
    let pt=new T.Ray(a,ray).intersectBox(capsule,V());
    if(pt&&a.distanceTo(pt)<=wall){
      hurtPlayer(f,attackDamage(f));wall=a.distanceTo(pt);
    }
    const end=a.clone().addScaledVector(ray,wall);
    streak(a,end,tank?ember:hot,tank?.104:.012);f.flash=.079;if(tank)spark(end,ember,22,6);play(tank?'boom':'enemy')
  }
}
function tick(dt){

  t+=dt;if(raid.stage===5){raidTick(dt);return}pilotTick(dt);motionTick(dt);movement(dt);abilityTick(dt);combatTick(dt);squadTick(dt);
  hit-=dt;damage-=dt;notifyTime-=dt;
  const p=player;p.shot=Math.max(0,p.shot-dt);p.toss=Math.max(0,p.toss-dt);p.kick*=.896;
  if(p.reload>0){
    p.reload=Math.max(0,p.reload-dt);
    if(!p.reload)p.ammo=MAG
  }else if(!p.knife&&!p.ammo&&p.shot<=0&&!pilot.ride&&!pilot.folding)reload();
  if(fire)shoot();
  if(bombs.length)bombs=bombs.filter(b=>updateBomb(b,dt));
  if(!training){for(let f of foes)enemy(f,dt);unitTick(dt)}
  smoothAim+=(Number(wantsOptic())-smoothAim)*.12;
  if(training){rangeTick();return}
  if(player.hp<=0){bag.fill(0);menu('lost')}else raidTick(dt)
}
function pose(){
  const p=player,progress=1-p.reload/mods.reload,a=Math.sin(PI*progress);
  const slide=Math.sin(clamp((progress-.17)/.62,0,1)*PI),mag=rig.mag;
  const root=rig.root,breath=Math.sin(t*2)*.0019,k=p.kick,boost=p.boost?Math.sin(p.boost/p.duration*PI):0;
  const side=Math.min(1,W/H/1.45);
  const base=rig.skin?.305:.34;
  root.position.set((base-.163*a)*side,-.255+breath+p.bob*.52+.164*a-.035*boost+.019*k,-.717-.21*a+.052*k);
  root.rotation.order="XYZ";
  root.rotation.set(.123+.104*k+.08*a-.06*boost,.333*side+.51*a,-.064-.55*a-.17*boost-.1*p.toss);
  rig.bolt.position.z=.074*Math.sin(Math.PI*clamp((progress-.78)/.22,0,1))+.06*k;
  mag.position.set(-.075*slide,-.102-.152*slide,-.123+.034*slide);
  mag.rotation.x=-.15-.36*slide;
  rig.flame.visible=k>.43;rig.flame.rotation.z=t*31;
  if(!training)driftWeather();crystal.uniforms.t.value=t;abilityPose();specialPose();
  show.shade.visible=!!p.inspect&&!rig.skin;show.shade.material.opacity=show.base.scale.x*.48;
  cam.position.copy(origin);cam.rotation.set(p.pitch+p.kick*.004*(1-smoothAim),p.yaw,0,'YXZ');
  setCamera();cam.fov=66+boost*6+Math.min(1,p.rush*2)*10+p.slidePose*6;
  poseFirstPerson(progress,slide);if(!training)raidPose();pilotPose();squadPose();cam.updateProjectionMatrix();cam.updateMatrixWorld();
}
const yellow='#ffcf38',cyan='#69faff',ink='rgba(7,19,28,.79)';
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function line(x,y,u,v,c,w=1){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}
function label(str,x,y,size=14,c='white',align='left',weight=700){
  ctx.fillStyle=c;ctx.font=weight+' '+size+'px "Microsoft YaHei", Arial';ctx.textBaseline='middle';ctx.textAlign=align;ctx.fillText(str,x,y)
}
function formatTime(t){return pad(Math.floor(t/60))+':'+pad(Math.floor(t)%60)}
function cross(cx,cy){
  if(rig.ads>.76&&!cameraBack){sightReticle(cx,cy);return}
  const gap=6+player.kick*14;
  ctx.save();ctx.translate(cx,cy);ctx.shadowBlur=3;ctx.shadowColor='#031019';
  for(let i=0;i<4;i++){
    ctx.rotate(PI/2);line(gap,0,gap+9,0,'#1a2629',3.6);line(gap,0,gap+9,0,'white',1.9);
    if(hit>0)line(7,7,14,14,yellow,3)
  }
  rect(-2,-2,4,4,'#16363c');rect(-1.35,-1.35,2.7,2.7,cyan);ctx.restore()
}
function radar(x,y){
  ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.arc(0,0,57,0,PI*2);ctx.clip();rect(-60,-60,120,120,ink);
  ctx.save();ctx.rotate(player.yaw);
  const level=Math.round(player.pos.y*4)/4;
  if(!raid.radar||raid.radar.level!==level||raid.radar.grid!==collisionGrid){
    const surface=raid.radar?.surface||document.createElement('canvas');
    surface.width=surface.height=448;
    const pen=surface.getContext('2d'),k=200/arena.radius;
    pen.fillStyle='#607079';
    for(const {min,max} of solids){
      if(min.y>level+1.9||max.y<level)continue;
      pen.fillRect(224+min.x*k,224+min.z*k,Math.max(3,(max.x-min.x)*k),Math.max(3,(max.z-min.z)*k))
    }
    raid.radar={surface,level,grid:collisionGrid}
  }
  ctx.drawImage(raid.radar.surface,-56-player.pos.x*50/arena.radius,-56-player.pos.z*50/arena.radius,112,112);
  ctx.restore();
  for(let n of [28,56]){
    ctx.strokeStyle='#d7eeee69';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,n,0,PI*2);ctx.stroke()
  }
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-39,-48);ctx.lineTo(39,-48);ctx.fillStyle='#8bfcff30';ctx.fill();
  lootRadar();
  ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(6,6);ctx.lineTo(0,3);ctx.lineTo(-6,6);ctx.fillStyle=cyan;ctx.fill();ctx.restore()
}
function drawHUD(){
  ctx.clearRect(0,0,W,H);
  if(training){rangeHUD();return}
  if(player.inspect&&rig.skin){label(gunName()+'    /    H 收起检视',W/2,H-36,16,cyan,'center');return}
  if(raid.stage===5){
    rect(0,H-96,W,96,ink);
    if(raid.elapsed<2.8){label('遊びはここまでだ',W/2,H-61,24,'white','center');label('过家家到此为止了',W/2,H-27,17,cyan,'center')}
    else flightHUD();
    return
  }
  if(player.motion||pilot.folding||pilot.show){
    const m=W/scale/2,n=H/scale/2;
    ctx.save();ctx.scale(scale,scale);
    if(player.motion){rect(m-156,2*n-83,312,44,ink);label(emotes[player.motion.id]+'    /    F2  换动作',m,2*n-61,17,cyan,'center')}
    else if(pilot.folding)pilotHUD(m*2,n*2,m,n);
    ctx.restore();return
  }
  let p=player;
  if(damage>0||p.boost>0||p.slide>0){
    let grad=ctx.createRadialGradient(W/2,H/2,H*.32,W/2,H/2,W*.65);grad.addColorStop(0,'transparent');grad.addColorStop(1,damage>0?'rgba(237,36,11,'+damage*2.1+')':'#24ddffc4');rect(0,0,W,H,grad);
    if(p.boost>0||p.slide>0)for(let i=0;i<39;i++){
      let a=i*2.4,b=.68+.29*Math.sin(i+t*25);
      line(W/2+Math.cos(a)*W*.65,H/2+Math.sin(a)*H*.65,W/2+Math.cos(a)*W*.63*b,H/2+Math.sin(a)*H*.63*b,'#ceffff88',2)
    }
  }
  ctx.save();ctx.scale(scale,scale);
  const w=W/scale,h=H/scale,m=w/2,n=h/2;
  for(let f of threats()){
    if(!f.boss||f.hp<=0||p.inspect||p.cast)continue;
    let v=f.root.position.clone().add(V(0,f.giant?4.78:f.form>.75?1.88:3.58,0)),d=v.clone().sub(origin),l=d.length();
    if(d.dot(direction)<0||(!p.scan&&(behindMech(v)||barrier(origin,d.normalize(),l)<l-.1)))continue;
    v.project(cam);if(Math.abs(v.x)>1||Math.abs(v.y)>1)continue;
    let x=m*(1+v.x),y=n*(1-v.y);
    ctx.save();ctx.translate(x,y);ctx.rotate(.785);rect(-5,-5,10,10,'#7f2115');rect(-4,-4,8,8,'#ff5126');ctx.restore();
    rect(x-20,y+10,40,5,'#291f1c');rect(x-19,y+11,38*f.hp/f.maxHp,3,'#ff6842')
  }
  radar(88,89);
  raidHUD(w,h,m,n);
  rect(w-162,34,133,38,ink);label(formatTime(t),w-148,53,18);label('Esc 暂停',w-44,53,12,'#cfdee8','right');
  rect(32,h-95,213,63,ink);rect(32,h-95,4,63,cyan);label(operators[cfg.op],50,h-71,16);
  label('+ '+p.hp,228,h-72,23,p.hp>25?cyan:'#ff6c45','right');
  rect(50,h-52,178,7,'#536267');rect(50,h-52,178*p.hp/p.maxHp,7,p.hp>25?cyan:'#ff6c45');
  for(let i=1;i<10;i++)rect(50+17.8*i,h-52,2,7,ink);
  rect(w-287,h-105,255,73,ink);rect(w-36,h-105,4,73,yellow);
  label(gunName()+'  /  全自动',w-273,h-82,13,cyan);
  label('R  换弹',w-273,h-56,13,'#dae4ea');label(pad(p.ammo),w-94,h-69,40,'white','right',900);label('/ ∞',w-52,h-62,19,'#c8d8da','right');
  for(let i=0;i<MAG;i++)rect(w-213+(i%15)*4,h-66+Math.floor(i/15)*5,3,4,i<p.ammo?yellow:'#57656d');
  abilitiesHUD(w,h,m,n);specialHUD(w,h,m,n);fieldHUD(w,h,m,n);cacheHUD(w,h,m,n);terminalHUD(w,h,m,n);
  if(p.reload>0){
    rect(m-69,n+26,138,39,ink);rect(m-60,n+55,120,4,ink);rect(m-60,n+55,120*(1-p.reload/mods.reload),4,cyan);
    label('正在换弹',m,n+40,14,'white','center')
  }
  if(!keys.has('KeyM')){pilotHUD(w,h,m,n);squadHUD(w,h,m,n)}
  if(notifyTime>0&&!keys.has("KeyM")){
    rect(m-127,n+82,254,34,ink);label(notice,m,n+99,15,yellow,'center')
  }
  ctx.restore()
}
function render(){
  const home=raid.stage===5&&raid.elapsed>=flightCut;
  if(home){landingPose();cam.updateProjectionMatrix();cam.updateMatrixWorld()}
  else{look();pose();if(!training)cachePose();syncBatches()}
  renderer.clear();renderer.render(home?raid.airfield:scene,cam);
  if(!cameraBack){renderOptic();renderer.clearDepth();renderer.render(view,gunCam)}
  drawHUD()
}
function loop(now){
  requestAnimationFrame(loop);
  if(mode!=='play')return;
  let delta=clamp((now-clock)/1000,0,.10);clock=now;acc+=delta;
  while(acc>=step&&mode==='play'){tick(step);acc-=step}
  if(mode==='play')render();
  framePacing(delta)
}
requestAnimationFrame(loop);
