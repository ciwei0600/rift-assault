
'use strict';
function mapLandmarks(base,solid){
  const key=arena.clip;
  if(key==='dam'){
    const z=-arena.radius-8;
    for(let i=-8;i<=8;i++){
      const x=i*10;
      box(base,0x8c877a,x,14,z,10,32,5);
      box(base,0xd4c9b7,x-4.7,15,z+2.7,1.6,33,5).rotation.x=-.13;
      box(base,0x425861,x,17,z+2.8,7,19,1);
      box(base,0xbfe1dc,x,15,z+3.46,5.4,14,.39);
      box(base,0xbd5c26,x,31,z,10,.61,2)
    }
    sign(base,'DAM    /    00',0,29,z+5,21,5,'#fffaf0','#3d4d50')
  }else if(key==='space'){
    const tower=group(base,0,0,-74);
    for(let s of [-1,1]){
      beam(tower,0x698698,[s*16,0,0],[s*4,37,0],3,3);
      beam(tower,0x415464,[s*9,0,-3],[s*4,41,-3],1.4,3);
      beam(tower,ice,[s*14,6,1.56],[s*4,37,1.56],.18);
      box(tower,steelBlue,s*4,42,0,1.5,17,3)
    }
    for(let j=0;j<6;j++)box(tower,0xdce8ec,0,23+j*4,0,17-j*1.6,1.5,2)
  }else if(key==='night'){
    scene.fog.color.set(0x0b3937);
    for(let s of [-1,1]){
      const g=group(base,30*s,0,-35);
      cyl(g,0xb2987a,0,9,0,2.25,18,8);
      for(let j=0;j<3;j++)cyl(g,j===1?mint:iron,0,17+j*.6,0,3,.56,10);
      cyl(g,0x3b9493,0,21,0,2.4,6,8,.09);
      for(let j=0;j<4;j++){
        const lamp=group(base,6.2*s,0,10-j*7);
        cyl(lamp,iron,0,3,0,.066,6);
        box(lamp,mint,0,6,0,1.6,.19,.62)
      }
    }
  }else if(key==='valley'){
    scene.fog.color.set(0xaac7c3);
    for(let s of [-1,1]){
      for(let i=0;i<38;i++){
        const x=(100+Math.sin(i*4)*11)*s,z=i*5-98;
        const ridge=mesh(base,new T.DodecahedronGeometry(1),i%2?0x566853:0x55695b,x,2,z);
        ridge.scale.set(12,22+12*Math.sin(i*.49),11)
      }
      for(let j=0;j<14;j++){
        const x=s*(10+(j*11)%17),z=15-j*2.24,h=4+(j*13)%5;
        solid(0x4a3827,x,h*.38,z,.45,h*.76,.45);
        for(let i=0;i<3;i++)cyl(base,[0x22493c,0x32694c,0x508050][i],x,h*(.56+.21*i),z,h*(.33-.063*i),h*.62,8,.02)
      }
      solid(0x8c7761,8*s,5.4,-9,1.28,10.8,1.85);
      beam(base,iron,[s*8,10,-9],[0,6.5,-9],.17);
      beam(base,iron,[s*8,10,-9],[s*21,6,-9],.17);
      for(let j=0;j<11;j++)box(base,iron,s*j*1.7,6.74,-8.24,.081,1.26,.1)
    }
    solid(0x866951,0,6.06,-9,40,.49,2.14);
    for(let z of [-10,-8])box(base,0xa24626,0,7.31,z,40,.15,.14);
    sign(base,'LONGBOW    /    17',0,6.02,-7.87,7,1.15,'#efe6c2','#254433')
  }else{
    scene.fog.color.set(0x5b4146);
    for(let i=0;i<5;i++){
      const z=12-i*6;
      for(const s of [-1,1]){
        solid(0x3c414c,8*s,4.8,z,1.15,9.6,1.54);
        beam(base,iron,[s*8,6,z],[s*4,10,z],.89);
        box(base,red,s*7.39,4.19,z,.05,4.5,.23);
        box(base,red,s*7.42,4.19,z+.8,.3,4.5,.04);
        box(base,0xd8a240,s*4.6,.01,z,.19,.02,4.5);
        for(let j=0;j<5;j++)box(base,j%2?0xffbb29:dark,s*8,.33+j*.31,z+.8,1.16,.31,.06)
      }
      solid(0x252731,0,9.95,z,17.2,.78,1.7);
      box(base,red,0,9.48,z,12,.086,.16)
    }
    box(base,0x1e202a,0,10.6,0,16,.42,26);
    for(let s of [-1,1])for(let k=0;k<3;k++){
      const pipe=cyl(base,k===1?0xaf3222:iron,s*(4.92+k*.51),9.29,0,.24,25,12);pipe.rotation.x=PI/2
    }
    sign(base,'AZ3     /     RESTRICTED',0,8.36,-10.9,8.2,1.67,'#ffecea','#8f271b');
    const warning=new T.PointLight(0xff4a25,44,17);warning.position.set(0,6,-4);scene.add(warning)
  }
}
const steelBlue=0x536f89;


// Keep all five cuts available offline, including in the single-file Windows build.
const arrivals={
  space:'assets/arrival-space.mp4',dam:'assets/arrival-dam.mp4',night:'assets/arrival-night.mp4',
  valley:'assets/arrival-valley.mp4',az3:'assets/arrival-az3.mp4'
};
const pickSeconds=9,aiChanges=[1.45,2.75,4.62,6.35];
let deployment=null;
function freshPick(exclude){
  const pool=operators.map((_,id)=>id).filter(id=>!exclude.includes(id)&&(id!==6||funds.gold));
  return pool[Math.floor(Math.random()*pool.length)]
}
function newFormation(leader){
  const second=freshPick([leader]);
  return [leader,second,freshPick([leader,second])]
}
function selectMember(id){
  if(!deployment||mode!=='muster'||id<0||id>=operators.length||!Number.isInteger(id)||id===6&&!funds.gold)return;
  const ids=deployment.ids;
  if(ids[0]===id)return;
  const other=ids.indexOf(id);
  if(other>0)ids[other]=ids[0];
  ids[0]=id;formationUI();play('click')
}
function formationUI(){
  const a=deployment;
  $('formation').innerHTML=a.ids.map((id,i)=>{
    const [role,skill,,,,tone]=team[id];
    const slot=['01　/　你','02　/　队友','03　/　队友'][i];
    return '<article style="--tone:'+tone+'"><img alt="" src="'+photos[id]+'"><small>'+slot+'</small><div><strong>'+operators[id]+'</strong><b>'+role+'</b><p>'+skill+'　·　'+(i?'单发支援':gunName())+'</p></div></article>'
  }).join('');
  $('choicesOp').innerHTML=operators.map((name,id)=>{
    const locked=id===6&&!funds.gold;
    return '<button data-member="'+id+'" style="--tone:'+team[id][5]+'" aria-pressed="'+(id===a.ids[0])+'" '+(locked?'disabled':'')+'><small>0'+(id+1)+'</small><img alt="" src="'+photos[id]+'"><b>'+(locked?'未兑换':name)+'</b></button>'
  }).join('')
}
function openMuster(){
  if(deployment||training)return;
  wakeSound();release();stopScore();updatePortraits();
  const film=$('landingFilm');
  const a=deployment={zone:arena,ids:newFormation(cfg.op),changes:0};
  mode='muster';mixMusic();$('screen').hidden=true;$('deployment').hidden=false;
  $('muster').hidden=false;$('arrival').hidden=true;
  $('dropzone').textContent=arena.name;
  $('zoneID').textContent=arena.code+'   /   '+arena.brief;
  $('filmCode').textContent=arena.code+'　/　'+arena.brief;
  $('filmMap').textContent=arena.name;
  $('filmProgress').style.width='0%';
  film.muted=muted;film.volume=.55;if(localMedia)film.src=arrivals[arena.clip];
  film.onloadedmetadata=()=>{if(deployment===a&&mode==='muster')film.currentTime=Math.min(2.7,film.duration*.33)};
  formationUI();a.start=performance.now();
  const refresh=now=>{
    if(a!==deployment||mode!=='muster')return;
    const elapsed=Math.max(0,(now-a.start)/1000);
    updateMuster(elapsed);
    if(elapsed>=pickSeconds){startArrival(a);return}
    requestAnimationFrame(refresh)
  };
  refresh(a.start)
}
function updateMuster(elapsed){
  const a=deployment;
  while(elapsed>=aiChanges[a.changes]){
    const i=1+a.changes%2;a.ids[i]=freshPick(a.ids);a.changes++;formationUI()
  }
  const left=Math.max(0,pickSeconds-elapsed);
  $('seconds').textContent=pad(Math.ceil(left));
  $('muster').style.setProperty('--time',left/pickSeconds*360+'deg');
  $('muster').classList.toggle('finalCall',left<3)
}
function hideDeployment(){
  const v=$('landingFilm');
  v.onended=v.onloadedmetadata=v.onerror=v.ontimeupdate=null;
  v.pause();v.removeAttribute('src');v.load();
  clearTimeout(deployment?.watchdog);
  deployment=null;$('deployment').hidden=true
}
function cancelMuster(){
  hideDeployment();mode='menu';$('screen').hidden=false;mixMusic();lobby()
}
function startArrival(a){
  if(a!==deployment||mode!=='muster')return;
  cfg.op=a.ids[0];squadIds[0]=a.ids[1];squadIds[1]=a.ids[2];
  try{localStorage.setItem(saveName,JSON.stringify(cfg))}catch{}
  mode='arrival';mixMusic();
  $('filmTeam').textContent=a.ids.map(id=>operators[id]).join('　 /　 ');
  $('muster').hidden=true;$('arrival').hidden=false;
  const v=$('landingFilm');
  v.onloadedmetadata=null;
  v.onended=()=>land(a);v.onerror=()=>land(a);
  v.ontimeupdate=()=>{if(v.duration)$('filmProgress').style.width=(v.currentTime/v.duration*100)+'%'};
  a.watchdog=setTimeout(()=>land(a),21000);
  if(!localMedia||v.error){land(a);return}
  v.currentTime=0;
  v.play().catch(()=>{
    if(a!==deployment)return;
    v.muted=true;v.play().catch(()=>land(a))
  });
  // Build the level behind the film. Mission simulation starts only after the cut.
  requestAnimationFrame(()=>{
    if(a!==deployment)return;
    try{enterMap()}catch(error){console.error(error);land(a)}
  })
}
function land(a){
  if(!a||a!==deployment||mode!=='arrival')return;
  hideDeployment();begin(true)
}
function setupDeployment(){
  $('choicesOp').onclick=e=>{
    const b=e.target.closest('[data-member]');if(b)selectMember(Number(b.dataset.member))
  };
  $('standDown').onclick=cancelMuster;
  $('skipFilm').onclick=()=>land(deployment)
}
