'use strict';
const emotes=['敬礼','喷气太空步','挥手','招手集合','原地警戒','深鞠躬','双臂欢呼','侧向指引','交叉防御','格斗架势','连续直拳','高踢腿','单膝致意','蹲起训练','开合跳','伸展肩膀','平衡展翼','战术观察','胜利旋转','喷气悬停','起跑准备','庆祝摇摆','机械舞','谢幕'];
let second=false;
function setupEmotes(){
  $('actionGrid').innerHTML=emotes.map((name,i)=>'<button data-motion="'+i+'"><small>'+pad(i+1)+'</small>'+name+'</button>').join('');
  $('actionGrid').onclick=e=>{
    const b=e.target.closest('[data-motion]');if(!b)return;
    closeActions();startMotion(Number(b.dataset.motion))
  };
  $('actionsBack').onclick=closeActions
}
function selectActions(){
  if(pilot.ride||pilot.folding||player.flying||player.slide||player.boost||player.cast||player.salvo||player.loading||!player.ground){report('请先结束当前动作并落地');return}
  release();mode='emotes';$('actionMenu').hidden=false;
  if(document.pointerLockElement)document.exitPointerLock()
}
function closeActions(){
  $('actionMenu').hidden=true;mode='play';acc=0;clock=performance.now();lockPointer()
}
function startMotion(i){
  const p=player;p.inspect=p.reload=p.spin=p.bladeShow=p.slash=0;pilot.show=0;
  p.motion={id:i,born:t,length:i===1?5.6:i===0?3.1:3.7};
  p.motionAngle=p.yaw;
  let best=0;
  for(let i=0;i<8;i++){
    const angle=p.yaw+i*PI/4;
    const d=V(-Math.sin(angle),.12,-Math.cos(angle)).normalize();
    const n=barrier(p.pos.clone().add(V(0,1,0)),d,3.7);
    if(n>best){best=n;p.motionAngle=angle}
  }
  p.motionRange=Math.min(3.4,best-.19);play('click')
}
function armAt(arm,side,x,y,z,spread=.82){
  const target=V(x*side,y,z),len=target.length(),axis=target.clone().normalize();
  const bend=V(side*spread,-.63,.14);bend.addScaledVector(axis,-bend.dot(axis)).normalize();
  const e=target.clone().multiplyScalar(.5).addScaledVector(bend,Math.sqrt(Math.max(.00001,.36*.36-len*len*.25)));
  arm.fore.position.y=-e.length();arm.upper.quaternion.setFromUnitVectors(armDown,e.clone().normalize());
  arm.fore.quaternion.setFromUnitVectors(armDown,target.sub(e).normalize().applyQuaternion(inverseJoint.copy(arm.upper.quaternion).invert()))
}
function gesture(a,id,elapsed,duration){
  const blend=clamp(Math.min(elapsed,duration-elapsed)*3.7,0,1),q=blend*blend*(3-2*blend);
  const wave=Math.sin(elapsed*5),hop=Math.abs(Math.sin(elapsed*4)),beat=Math.sin(elapsed*8);
  let crouch=0,lean=0,yaw=0,roll=0,rise=0;
  if(id===5||id===23)lean=-(id===5?1.05:.78);
  if(id===12)crouch=.39;
  if(id===13)crouch=hop*.41;
  if(id===14)rise=.22*hop;
  if(id===18)yaw=2*PI*clamp((elapsed-.36)/(duration-.76),0,1);
  if(id===19||id===1)rise=(id===1?.12:.47)+.045*wave;
  if(id===20){crouch=.25;lean=-.52}
  if(id===21)roll=.27*wave;
  if(id===22)yaw=Math.round(wave*2)*.24;
  if(id===10)yaw=.42*wave;
  a.mount.visible=a.tool.visible=false;
  a.pelvis.position.y=.923+q*(rise-crouch);
  a.spine.rotation.set(lean*q,yaw*q,roll*q);a.head.rotation.set(id===5?-.18*q:0,id===17?wave*.7:0,0);
  a.pelvis.rotation.set(0,0,0);
  for(let i=0;i<2;i++){
    const s=i?1:-1,L=a.legs[i],w=wave*s;
    let x=.06,y=-.70,z=-.055,thigh=crouch*2.45,knee=-crouch*4.5,side=.066;
    switch(id){
      case 0:if(i){x=-.157;y=.36;z=-.252}break;
      case 1:thigh=w*.49+.12;knee=-.66*Math.max(0,Math.cos(elapsed*5)*s);y=-.49;z=-.22-w*.27;x=.13;break;
      case 2:if(i){x=.22+.19*beat;y=.51;z=-.16}break;
      case 3:if(i){x=-.1;y=.12+wave*.23;z=-.38+.17*wave}break;
      case 4:x=-.18;y=-.42;z=.31;break;
      case 5:case 23:x=-.1;y=-.55;z=id===5?-.21:.28;break;
      case 6:x=.28;y=.52+.092*wave;z=-.18;break;
      case 7:if(i){x=.67;y=.05;z=-.15}break;
      case 8:x=-.58;y=-.06+.085*s;z=-.28;break;
      case 9:case 10:x=-.16;y=.154;z=id===9?-.35:-.43-w*.24;side=.25;break;
      case 11:if(i)thigh=1.58*hop;else x=.37;y=-.34;z=-.36;break;
      case 12:if(i){thigh=1.39;knee=-1.54;x=-.32;y=-.08;z=-.31}else{thigh=.07;knee=-1.49}break;
      case 13:x=0;y=-.15;z=-.66;break;
      case 14:x=.68*Math.sin(hop*2.6);y=-.68*Math.cos(hop*2.6);z=0;side=.48*hop;break;
      case 15:x=-.23;y=.58;z=-.19;break;
      case 16:case 18:x=.7;y=.07*w;z=0;break;
      case 17:x=-.27;y=.25;z=-.296;break;
      case 19:x=.36;y=-.52;z=.16;thigh=i?.72:.18;knee=-.98;break;
      case 20:thigh=i?1.42:-.38;knee=-1.08;x=.02;z=s*.42;y=-.47;break;
      case 21:x=.29;y=.26+w*.31;z=-.28;side=.16+.11*w;break;
      case 22:x=.38;y=.27*Math.sign(w);z=-.3;thigh=.21*w;break
    }
    armAt(a.arms[i],s,x*q,-.71+(y+.71)*q,z*q);
    L.thigh.rotation.set(thigh*q,0,side*s*q);L.shin.rotation.set(knee*q,0,0);
    a.jets[i].visible=(id===1||id===19)&&q>.02;
    a.jets[i].scale.set(1,q*(1+.23*beat),1);
    a.vanes[i].rotation.z=-s*(.12+rise*2)
  }
}
function motionTick(dt){
  const p=player;
  if(!p.motion)return;
  const a=p.motion,elapsed=t-a.born;
  if(elapsed>a.length||fire||p.hp<=0){p.motion=null;return}
  if(a.id===1&&elapsed>.32&&elapsed<a.length-.34){
    const old=p.pos.clone();slidePlayer(p.pos,Math.sin(p.yaw)*1.6*dt,Math.cos(p.yaw)*1.6*dt);
    if(!supported(p.pos)||p.pos.y!==old.y)p.pos.copy(old);
    if(Math.floor(elapsed*18)!==Math.floor((elapsed-dt)*18))spark(p.pos.clone().add(V(0,.15,0)),helper.glow,4,1.8)
  }
}
function poseMotion(){
  const p=player,a=p.motion;if(!a)return;
  cameraBack=avatar.root.visible=true;poseAvatar();
  gesture(avatar,a.id,t-a.born,a.length);
  const range=Math.max(1.05,p.motionRange),angle=p.motionAngle;
  cam.position.set(p.pos.x-Math.sin(angle)*range,p.pos.y+1.38,p.pos.z-Math.cos(angle)*range);
  cam.lookAt(p.pos.x,p.pos.y+1.08,p.pos.z);cam.fov=48
}
function farewell(q){
  cameraBack=avatar.root.visible=true;poseAvatar();const p=player;
  avatar.root.rotation.y=PI-.22;
  gesture(avatar,0,q,2.8);
  cam.position.set(p.pos.x+.24,p.pos.y+1.57,p.pos.z+1.94+q*.12);
  cam.lookAt(p.pos.x,p.pos.y+1.43,p.pos.z);cam.fov=46
}
function switchView(){
  if(pilot.ride){if(pilot.partner){pilot.partner=false;pilot.external=false}else if(pilot.external)pilot.partner=true;else pilot.external=true;return}
  if(second){third=second=false}
  else if(third){third=false;second=true}
  else third=true;
  report(second?'第二人称  ·  队友视角':third?'第三人称  ·  越肩视角':'第一人称',1)
}
function secondView(){
  const p=player;
  if(!(pilot.ride?pilot.partner:second)||p.inspect||p.bladeShow||p.cast||p.loading||p.salvo||zoom||pilot.folding||pilot.show)return;
  const a=ally.root.position.clone().add(V(0,1.69,0)),target=p.pos.clone().add(V(0,1.1,0));
  const d=a.sub(target),l=d.length();d.normalize();
  const len=Math.min(l,barrier(target,d,l)-.17);
  if(len<.75)return;
  cameraBack=true;ally.root.visible=false;
  if(pilot.ride){pilot.frame.visible=true;pilot.cockpit.visible=false;avatar.root.visible=false;target.y+=.56}
  else{avatar.root.visible=true;poseAvatar()}
  cam.position.copy(target).addScaledVector(d,len);cam.lookAt(target);cam.fov=68
}

const localMedia=typeof window==='undefined'||!!window.riftLocalMedia;
const bundledClip='assets/extraction-score.wav';
const effectsClip='assets/music-7s-af15b501b125.wav';
const chosenClips=[null,null];
let defaultScore,previewingScore=false;
function stopScore(){
  previewingScore=false;mixMusic();
  chosenClips[0]?.pause();
  $('previewScore').textContent='试听'
}
function previewScore(){
  const score=chosenClips[0];
  if(!score){$('storeHint').textContent='请先选择本机的撤离音频';return}
  if(!score.paused&&!score.ended){stopScore();return}
  if(muted){$('storeHint').textContent='游戏已静音，请先在大厅打开声音。';return}
  previewingScore=true;mixMusic();score.currentTime=0;score.muted=false;score.volume=.6;
  $('previewScore').textContent='停止';
  score.play().catch(()=>{
    if(score===chosenClips[0]&&previewingScore){stopScore();$('storeHint').textContent='试听失败，请检查音频文件。'}
  })
}
function setClip(i,media){
  const old=chosenClips[i];
  if(old&&old!==media){
    if(i)old.pause();else stopScore();
    if(old!==defaultScore)URL.revokeObjectURL(old.src)
  }
  chosenClips[i]=media;
  media.preload='auto';
  media.onerror=()=>{$('storeHint').textContent='无法读取这段音频，请换用本机支持的音频文件。'};
  if(!i){
    $('scoreStatus').textContent=media===defaultScore?'《TAKEDISKRUSH》 · 录屏版 · 20 秒':'当前使用自选文件 · 本次运行有效';
    media.onended=()=>{if(media===chosenClips[0])stopScore()}
  }
}
function setupClips(){
  if(localMedia){defaultScore??=new Audio(bundledClip);setClip(0,defaultScore)}
  else{$('scoreStatus').textContent='可选本机音频';$('restoreScore').hidden=true}
  $('previewScore').onclick=previewScore;
  $('restoreScore').onclick=()=>{
    $('scoreFile').value='';
    setClip(0,defaultScore)
  };
  ['scoreFile','speechFile'].forEach((id,i)=>{
    $(id).onchange=e=>{
      const file=e.target.files[0];if(!file)return;
      setClip(i,new Audio(URL.createObjectURL(file)))
    }
  })
}
function scoreVolume(elapsed){
  return chosenClips[1]&&elapsed<2.8?.22:.6
}
function playClips(){
  previewingScore=false;mixMusic();
  $('previewScore').textContent='停止';
  chosenClips.forEach((sound,i)=>{
    if(!sound)return;
    sound.muted=muted;sound.volume=i?1:scoreVolume(0);sound.currentTime=0;
    sound.play().catch(()=>{})
  })
}
