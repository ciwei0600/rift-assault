
'use strict';
// The grips, trigger, magazine and bolt are in receiver space. Each sleeve
// connects its moving wrist to an off-screen elbow in camera space.
const leather=0x141820,rubber=0x090d13,knuckle=0x333b47,seam=0x79818a;
function gloveMaterial(g){
  bake(g);
  const mat=g.children.at(-1).material;
  mat.metalness=.13;mat.roughness=.63;
  mat.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 weave;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nweave=position;');
    sh.fragmentShader='varying vec3 weave;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 uv=vec2(weave.y+weave.z,weave.x-weave.y*.45+weave.z*.31);
      float cloth=sin(uv.x*1800.)*sin(uv.y*1500.);
      float grain=fract(sin(dot(floor(weave*1160.),vec3(12.1,64.2,43.6)))*4142.6);
      float edge=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
      outgoingLight*=.95+.14*grain+.07*cloth;
      outgoingLight+=vec3(.033,.043,.05)*edge;
      #include <opaque_fragment>`)
  }
}
function padGlove(g,c,x,y,z,w,h,d){
  const o=mesh(g,new T.SphereGeometry(1,12,8),c,x,y,z);
  o.scale.set(w,h,d);return o
}
function segmentGlove(g,c,a,b,r,end=r){
  const v=V(...a),d=V(...b).sub(v),mid=v.clone().addScaledVector(d,.5);
  const o=cyl(g,c,mid.x,mid.y,mid.z,r,d.length(),10,end);
  o.quaternion.setFromUnitVectors(up,d.normalize());
  padGlove(g,c,...b,end,end,end)
}
function curlDigit(p,points,r){
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],k=1-(i-1)*.067;
    segmentGlove(p,i===1?leather:0x1c222a,a,b,r*k,r*(k-.062));
    const joint=V(...a).lerp(V(...b),.17);
    const band=cyl(p,rubber,...joint.toArray(),r*(k+.035),.004,10);
    band.quaternion.setFromUnitVectors(up,V(...b).sub(V(...a)).normalize())
  }
}
function tacticalGlove(g,s,trim){
  const left=s===-1;
  // Back of the hand, thumb muscle, wrist and reinforced edge.
  padGlove(g,leather,s*.054,-.001,.012,.032,.076,.076).rotation.x=-.23;
  padGlove(g,rubber,s*.036,-.026,.047,.042,.055,.055);
  segmentGlove(g,leather,[s*.048,-.031,.043],[s*.066,-.063,.079],.053,.049);
  // Edge piping around the reinforced palm and the wrist seam.
  for(let k=0;k<5;k++){
    const y=-.046+k*.017;
    segmentGlove(g,0x454b52,[s*.077,y,.04],[s*.079,y+.011,.044],.0018)
  }
  padGlove(g,0x222731,s*.066,-.014,.055,.025,.05,.040);
  const plate=group(g,s*.079,.006,.024);plate.rotation.x=-.24;
  padGlove(plate,knuckle,0,0,0,.014,.056,.048);
  padGlove(plate,rubber,s*.007,0,0,.012,.049,.043);
  const tri=[[-.028,-.022],[.033,-.018],[-.008,.029]];
  for(let i=0;i<3;i++){
    const a=tri[i],b=tri[(i+1)%3];
    segmentGlove(plate,trim,[s*.019,...a],[s*.019,...b],.0047)
  }
  for(let j=0;j<6;j++){
    const y=.039-j*.014;
    beam(plate,seam,[s*.01,y,.033],[s*.01,y-.007,.034],.0016)
  }
  for(let j=0;j<4;j++){
    const y=.051-j*.032,z=-.029+j*.006;
    const pad=padGlove(g,knuckle,s*.075,y,z,.017,.015,.023);
    pad.rotation.y=-s*.4;
    padGlove(g,rubber,s*.084,y,z,.011,.011,.018);
    padGlove(g,0x4c5359,s*.094,y,z,.003,.007,.008);
    for(let j=-1;j<=1;j++)beam(g,0x0a0d13,[s*.097,y-.005,z+j*.004],[s*.097,y+.005,z+j*.004],.0014);
    if(j<3)beam(g,trim,[s*.091,y+.004,z-.009],[s*.091,y+.004,z+.002],.0025)
  }
  // The thumb rests along the receiver, opposite the curled fingers.
  if(left){
    curlDigit(g,[[-.059,.018,.038],[-.087,.059,.01],[-.088,.091,-.014],[-.084,.11,-.049],[-.077,.11,-.088]],.022);
    padGlove(g,knuckle,-.1,.106,-.04,.009,.014,.023).rotation.x=.32;
    padGlove(g,leather,-.085,.051,.019,.025,.035,.031)
  }else{
    curlDigit(g,[[.045,.011,.062],[.012,.037,.069],[-.032,.055,.045],[-.054,.069,.004],[-.054,.069,-.031]],.022);
    padGlove(g,knuckle,-.067,.07,-.018,.009,.015,.022)
  }
  if(kitBits(cfg.op)&128)prizeGlove(g,s,kitFor(cfg.op));
  gloveMaterial(g);
  const fingers=group(g),trigger=group(g);
  for(let i=0;i<4;i++){
    const y=.05-i*.032,r=[.0168,.0178,.0165,.0144][i];
    const z=(left?-.056:-.062)+i*.006;
    const first=!left&&!i;
    const path=first?[[.057,.05,-.025],[.05,.063,-.072],[.033,.066,-.099],[.008,.066,-.108],[-.009,.062,-.091]]:
      [[s*.066,y,-.021+i*.006],[s*.047,y,z],[s*.012,y-.002,z-.014],[-s*.03,y+.001,z-.012],[-s*.05,y+.006,z+.023]];
    const p=first?trigger:fingers;
    curlDigit(p,path,r);
    padGlove(p,(kitBits(cfg.op)&128)?kitFor(cfg.op).hand:0x39414b,s*.049,y,z-.009,.016,.01,.009).rotation.y=-s*.63;
    if(!first)beam(p,seam,[s*.01,y-.006,z-.03],[s*.028,y-.006,z-.027],.0013)
  }
  gloveMaterial(fingers);if(!left)gloveMaterial(trigger);
  return {fingers,trigger}
}
function makeSleeve(parent,s,trim){
  const g=group(parent),tube=group(g);
  // Sleeve height is normalized, and stretched along its own axis each frame.
  for(const [y,len,r0,r1,c] of [
    [.055,.143,.045,.063,leather],[.158,.081,.064,.067,rubber],
    [.234,.095,.068,.074,knuckle],[.345,.18,.072,.079,0x252930],
    [.63,.48,.077,.106,leather],[.93,.23,.104,.119,0x1f2430]
  ])cyl(tube,c,0,y,0,r0,len,18,r1);
  for(let i=0;i<7;i++){
    const y=.278+i*.043;
    const fold=cyl(tube,i%2?0x191f26:0x30363f,0,y,0,.078+i*.001,.02,16);
    fold.rotation.z=.088*Math.sin(i*2.3)
  }
  for(let i=0;i<2;i++)cyl(tube,trim,0,.134+i*.051,0,.067,.009,20);
  for(let j=0;j<8;j++){
    const tab=group(tube);tab.rotation.y=j*PI/4;
    box(tab,knuckle,0,.16,.066,.041,.036,.008);
    box(tab,j%2?trim:0x667181,0,.16,.071,.028,.012,.003);
    box(tab,0x0e121b,0,.37,.08,.043,.154,.011);
    box(tab,0x3b414c,0,.354,.087,.035,.127,.008);
    for(let k=0;k<3;k++)box(tab,k===0?trim:rubber,0,.317+k*.023,.092,.026,.008,.005)
  }
  if(kitBits(cfg.op))prizeCuff(tube,kitBits(cfg.op),kitFor(cfg.op));
  gloveMaterial(tube);
  return g
}
function buildFirstPerson(){
  const scope=catalog[fitted[0]]?.base??fitted[0];
  const trim=(kitBits(cfg.op)&128)?kitFor(cfg.op).light:cfg.op===0||cfg.op===6?0xe8c376:unitTrim[cfg.op];
  rig.sight=buildSight(rig.gun,rig.skin,scope);
  if(!rig.skin){
    const fore=group(rig.gun);
    beam(fore,rubber,[0,-.042,-.412],[0,-.183,-.37],.068,.082);
    for(let j=0;j<5;j++)box(fore,knuckle,0,-.103-j*.016,-.396+j*.005,.073,.008,.086).rotation.x=-.29;
    bake(fore)
  }
  rig.grip=group(rig.root);
  rig.left=tacticalGlove(rig.hand,-1,trim);
  rig.right=tacticalGlove(rig.grip,1,trim);
  rig.armsFP=[makeSleeve(rig.root,-1,trim),makeSleeve(rig.root,1,trim)];
  kit.badge=box(rig.armsFP[0],ice,-.078,.235,0,.007,.024,.042);
  rig.ads=0
}
function wantsOptic(){
  return !!(zoom&&player&&!player.knife&&!player.motion&&!player.spin&&!player.cast&&!player.loading&&!player.salvo&&!player.toss&&!player.reload&&!player.inspect&&!pilot.ride&&!pilot.folding&&!pilot.show&&raid.stage<5)
}
const elbowFP=V(),wristFP=V(),inverseFP=new T.Quaternion(),sightAxis=new T.Quaternion();
function attachArm(hand,i){
  const arm=rig.armsFP[i],s=i?1:-1;
  wristFP.set(.066*s,-.063,.079).multiply(hand.scale).applyQuaternion(hand.quaternion).add(hand.position);
  arm.position.copy(wristFP);
  inverseFP.copy(rig.root.quaternion).invert();
  const show=rig.skin&&player.inspect?Math.sin(PI*player.inspect/examineLength):0;
  elbowFP.set(s*(i?.64:.49+.5*show),-.75+(!i?.23*show:0),-.09).sub(rig.root.position).applyQuaternion(inverseFP).sub(wristFP);
  arm.scale.set(1.08,elbowFP.length(),1.08);
  arm.quaternion.setFromUnitVectors(up,elbowFP.normalize())
}
function poseFirstPerson(progress,slide){
  const p=player,r=rig.root,h=rig.hand,b=rig.grip;
  const ads=rig.ads=cameraBack||p.knife||pilot.ride||p.inspect||p.motion||pilot.show||pilot.folding?0:easeMotion(smoothAim);
  if(ads>0){
    // Pivot about the optical axis so the reticle remains on the impact ray.
    const axis=rig.sight.height;
    r.position.lerp(wristFP.set(0,-axis,-.425+.018*p.kick),ads);
    r.quaternion.slerp(sightAxis,ads);
    cam.fov+=(60-cam.fov)*ads
  }
  gunCam.fov=61-13*ads;gunCam.updateProjectionMatrix();
  const take=easeMotion((progress-.015)/.154)*easeMotion((.968-progress)/.183);
  const away=(1-take)*Math.sin(take*PI);
  h.position.set(-.004,-.112,-.393);
  h.rotation.set(.099,0,-.055);
  if(take>0&&!rig.skin){
    wristFP.set(-.027,-.116,.017).applyQuaternion(rig.mag.quaternion).add(rig.mag.position);
    h.position.lerp(wristFP,take);h.position.x-=.139*away;h.position.y-=.116*away;
    h.rotation.x+=(rig.mag.rotation.x-.099)*take;h.rotation.y=.15*slide
  }
  h.scale.set(1.1,1.09,1.08);
  h.position.y-=.22*p.toss;
  h.rotation.z-=.16*p.toss;
  rig.left.fingers.rotation.y=.39*away+.08*take;
  b.position.set(0,-.135,rig.skin?.105:.084);
  b.rotation.set(-.26,0,.025);b.scale.set(1.13,1.08,1.12);
  if(rig.skin&&progress>0&&progress<1){
    // Keep the support hand on the angled grip while the right hand
    // pulls out the ribbed magazine, seats it and returns to the trigger.
    const tilt=easeMotion(progress/.245)*easeMotion((1-progress)/.238);
    r.rotation.set(.138+.166*tilt,.324+.164*tilt,-.065,'YXZ');
    r.rotateZ(1.51*tilt);
    r.position.set(.305* Math.min(1,W/H/1.45)-.227*tilt,-.255+.097*tilt,-.717-.125*tilt);
    const mag=rig.mag;
    mag.position.set(.021*slide,-.102-.237*slide,-.123+.087*slide);
    mag.rotation.x=-.15-.24*slide;
    wristFP.set(.023,-.117,.012).applyQuaternion(mag.quaternion).add(mag.position);
    b.position.lerp(wristFP,take);b.position.x+=.189*away;b.position.y-=.061*away;
    b.rotation.x+=(mag.rotation.x+.26)*take;
    b.rotation.y=-.35*away;
    b.scale.z+=.365*take;
    rig.right.fingers.rotation.y=-.33*away
  }else rig.right.fingers.rotation.y=0;
  rig.right.trigger.rotation.y=p.kick*.18;
  rig.right.trigger.position.z=p.kick*.009;
  attachArm(h,0);attachArm(b,1)
}


// One open housing for reflex optics, and an actual hollow tube for magnifiers.
// Nothing opaque spans the sight line, even when an attachment is fitted.
function buildSight(parent,skin,scope){
  const height=skin ? .189 : .239;
  const magnified=scope>0||scope<0&&(skin?.frame===2||skin?.frame===4);
  const color=skin?skin.paint[1]:[0x248ac0,0xbd4025,0x7659ac][cfg.gun];
  const housing=group(parent,0,height,0),g=group(housing);
  const body=0x141f30,alloy=0x758797,trim=0xb4bcc0;
  const foot=skin?.084:.101;
  box(g,body,0,(foot-height-.054)/2,0,.117,height-foot-.054,.169);
  box(g,color,0,-.075,0,.137,.021,.184);
  for(const s of [-1,1]){
    box(g,alloy,.067*s,-.079,0,.012,.018,.166);
    for(const z of [-.058,.058]){
      cyl(g,body,s*.075,-.079,z,.009,.009,8).rotation.z=PI/2;
      cyl(g,trim,s*.081,-.079,z,.004,.005,6).rotation.z=PI/2
    }
  }
  const radius=.061;
  let glass;
  if(magnified){
    for(const [z,r,len,c] of [[0,.071,.18,body],[.08,.076,.046,color],[-.094,.075,.041,color],[.056,.074,.012,alloy]]){
      const o=mesh(g,new T.CylinderGeometry(r,r,len,48,1,true),c,0,0,z);o.rotation.x=PI/2
    }
    const inner=mesh(g,new T.CylinderGeometry(radius,radius,.217,48,1,true),0x0b101b,0,0,-.004);
    inner.rotation.x=PI/2;inner.scale.y=-1;
    for(const z of [.106,-.114]){
      for(const side of [-1,1]){
        const lip=mesh(g,new T.RingGeometry(radius,.077,48),body,0,0,z);lip.rotation.y=side>0?0:PI
      }
      ring3(g,.073,.002,alloy,0,0,z)
    }
    for(let j=0;j<36;j++){
      const a=2*PI*j/36;
      box(g,j%4?body:alloy,.076*Math.sin(a),.076*Math.cos(a),.083,.006,.005,.034).rotation.z=-a
    }
    cyl(g,body,0,.084,0,.026,.036,16);cyl(g,alloy,0,.096,0,.027,.004,16);
    glass=new T.CircleGeometry(radius,48)
  }else{
    const outline=[[-.063,-.058],[.063,-.058],[.063,.034],[.042,.055],[-.042,.055],[-.063,.034]];
    const inner=outline.map(([x,y])=>new T.Vector2(x,y));
    const shape=new T.Shape(inner.map(v=>v.clone().multiplyScalar(1.18)));
    shape.holes.push(new T.Path(inner));
    const geo=new T.ExtrudeGeometry(shape,{depth:.05,bevelSize:.0018,bevelThickness:.002,bevelSegments:2});
    mesh(g,geo,body,0,0,-.025);
    for(let j=0;j<outline.length;j++){
      const a=outline[j],b=outline[(j+1)%outline.length];
      beam(g,j===3?alloy:color,[a[0]*1.113,a[1]*1.113,.028],[b[0]*1.113,b[1]*1.113,.028],.006);
      beam(g,trim,[a[0]*1.02,a[1]*1.02,.027],[b[0]*1.02,b[1]*1.02,.027],.0014)
    }
    for(const s of [-1,1]){
      box(g,color,s*.075,-.031,0,.012,.06,.071);
      for(let i=0;i<4;i++)box(g,alloy,.08*s,-.012-i*.01,.035,.008,.003,.006)
    }
    glass=new T.ShapeGeometry(new T.Shape(inner))
  }
  cyl(g,body,-.082,-.012,-.007,.022,.029,20).rotation.z=PI/2;
  cyl(g,alloy,-.096,-.012,-.007,.019,.007,16).rotation.z=PI/2;
  cyl(g,body,-.101,-.012,-.007,.014,.004,12).rotation.z=PI/2;
  box(g,trim,-.104,-.012,-.007,.003,.003,.018).rotation.x=.7;
  for(const s of [-1,1]){
    cyl(g,alloy,s*.045,-.076,.09,.009,.016,12).rotation.x=PI/2;
    cyl(g,body,s*.045,-.076,.099,.004,.006,6).rotation.x=PI/2
  }
  for(let j=0;j<5;j++)box(g,j===4?ice:0x455667,-.018+j*.009,-.075,.095,.004,.008,.004);
  polished(g);
  const material=new T.MeshBasicMaterial({color:0x76cbec,transparent:true,opacity:.104,depthWrite:false,side:T.DoubleSide});
  const lens=mesh(housing,glass,material,0,0,magnified?.101:.02);
  lens.castShadow=false;lens.renderOrder=6;
  return {height,housing,lens,scope,magnified,radius,target:null}
}
function renderOptic(){
  const s=rig.sight;
  if(!s.magnified)return;
  if(rig.ads<.91){
    if(s.target)s.detail.visible=false;
    return
  }
  if(!s.target){
    const size=detail<2?384:256;
    s.target=new T.WebGLRenderTarget(size,size,{depthBuffer:true,stencilBuffer:false});
    s.camera=new T.PerspectiveCamera(12,1,cam.near,cam.far);
    s.detail=mesh(s.housing,new T.CircleGeometry(s.radius,48),
      new T.MeshBasicMaterial({map:s.target.texture,toneMapped:false}),0,0,.1);
    s.detail.castShadow=false
  }
  // Match magnification to the actual glass radius on screen.
  const lensFov=2*Math.atan((s.radius/(-rig.root.position.z-.1))*Math.tan((66-(s.scope===2?40:34))*PI/360)/Math.tan(gunCam.fov*PI/360))*180/PI;
  const c=s.camera;c.fov=lensFov;c.updateProjectionMatrix();
  c.position.copy(cam.position);c.quaternion.copy(cam.quaternion);
  s.detail.visible=true;
  const prev=renderer.getRenderTarget();
  renderer.setRenderTarget(s.target);renderer.clear();renderer.render(scene,c);renderer.setRenderTarget(prev)
}
function sightReticle(x,y){
  ctx.save();ctx.translate(x,y);
  ctx.shadowColor='#060a13';ctx.shadowBlur=2;
  if(rig.sight.magnified){
    const span=Math.min(94,H/scale*.124);
    for(let i=0;i<4;i++){
      ctx.rotate(PI/2);
      line(6,0,span,0,'#0c1923',1.4);
      for(let j=1;j<=4;j++)line(j*12,-3,j*12,3,'#10171a',1.3)
    }
  }else{
    ctx.beginPath();ctx.arc(0,0,11,.23*PI,1.77*PI);ctx.strokeStyle='rgba(255,70,49,.86)';ctx.lineWidth=1.7;ctx.stroke()
  }
  ctx.beginPath();ctx.arc(0,0,2.4,0,PI*2);ctx.fillStyle='#ff4028';ctx.fill();
  rect(-.85,-.85,1.7,1.7,'#ffdba6');
  if(hit>0)for(let i=0;i<4;i++){ctx.rotate(PI/2);line(11,11,17,17,yellow,2.3)}
  ctx.restore()
}
