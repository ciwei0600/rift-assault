'use strict';
// All soldiers share their meshes. Keep only the transforms per guard.
let batches, fx, collisionGrid;
const identityRotation=new T.Quaternion(), depthAxis=V(0,0,1), fxMatrix=new T.Matrix4();
const scratchMove=V(),scratchRay=new T.Ray(),scratchPoint=V(),scratchBox=new T.Box3();
const pixelBudgets=[1600000,1180000,850000,610000,448000];
let detail=1,frameSum=0,samples=0,goodFrames=0,settle=1,lastResize=0;
function batch(geometry,material,capacity){
  let o=new T.InstancedMesh(geometry,material,capacity);
  o.instanceMatrix.setUsage(T.DynamicDrawUsage);
  o.count=0;o.frustumCulled=false;o.castShadow=false;
  scene.add(o);return o
}
function createBatches(){
  const lead=foes[0];
  const sources=[lead.body,...lead.legs].map(g=>g.children.find(o=>o.material?.vertexColors));
  const eyes=lead.body.children.find(o=>o.material===red);
  batches=sources.map(o=>{
    let b=batch(o.geometry,o.material,foes.length);b.receiveShadow=true;return b
  });
  batches.push(batch(eyes.geometry,red,foes.length*2),batch(lead.muzzle.geometry,hot,foes.length));
  const floor=batch(new T.CircleGeometry(.48,12),new T.MeshBasicMaterial({transparent:true,opacity:.29,depthWrite:false,color:0x1a1115}),foes.length);
  batches.push(floor);
  for(let f of foes){
    f.parts=[f.body,...f.legs].map(g=>g.children.find(o=>o.material?.vertexColors));
    f.parts.push(...f.body.children.filter(o=>o.material===red));
    f.root.removeFromParent();
  }
  const particles=batch(shard,unlit(0xffffff),256),beams=batch(cube,unlit(0xffffff),96);
  for(let b of [particles,beams]){
    b.setColorAt(0,ice.color);b.instanceColor.setUsage(T.DynamicDrawUsage)
  }
  const pool=n=>Array.from({length:n},()=>({pos:V(),vel:V(),q:new T.Quaternion(),size:V(),until:-1}));
  fx={sparks:pool(256),traces:pool(96),particles,beams,particle:0,trace:0};
  fx.baseRotation=new T.Quaternion().setFromAxisAngle(V(1,0,0),-Math.PI/2);
  fx.baseScale=V(1,1,.74);
  fx.blasts=Array.from({length:8},()=>{
    let o=mesh(scene,new T.SphereGeometry(1,16,12),new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide}),0,0,0);
    o.material.forceSinglePass=true;o.visible=o.castShadow=false;return {o,until:-1}
  });
  fx.blast=0;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
}
function rebuildGrid(){
  collisionGrid=new Map();
  const extent=Math.ceil(arena.radius/4);
  for(let x=-extent;x<=extent;x++)for(let z=-extent;z<=extent;z++)collisionGrid.set(x*100+z,[]);
  for(const b of solids){
    const x0=Math.floor((b.min.x-1.32)/4),x1=Math.floor((b.max.x+1.32)/4);
    const z0=Math.floor((b.min.z-1.32)/4),z1=Math.floor((b.max.z+1.32)/4);
    for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)collisionGrid.get(100*x+z)?.push(b)
  }
}
function nearby(pos){return collisionGrid.get(Math.floor(pos.x/4)*100+Math.floor(pos.z/4))||solids}
function syncBatches(){
  for(let b of batches)b.count=0;for(let b of raid.uniforms)b.count=0;
  for(let f of foes){
    if(f.boss||!f.root.visible)continue;
    f.root.updateMatrixWorld();
    const suit=raid.uniforms[f.kind];suit.setMatrixAt(suit.count++,f.body.matrixWorld);
    for(let i=0;i<5;i++){
      let b=batches[Math.min(i,3)];b.setMatrixAt(b.count++,f.parts[i].matrixWorld)
    }
    if(f.muzzle.visible)batches[4].setMatrixAt(batches[4].count++,f.muzzle.matrixWorld);
    const p=f.root.position;
    fxMatrix.compose(scratchPoint.set(p.x,.019,p.z),fx.baseRotation,fx.baseScale);
    batches[5].setMatrixAt(batches[5].count++,fxMatrix)
  }
  for(let b of batches)b.instanceMatrix.needsUpdate=true;for(let b of raid.uniforms)b.instanceMatrix.needsUpdate=true;
  syncFX(fx.sparks,fx.particles,true);syncFX(fx.traces,fx.beams,false);
  for(let b of fx.blasts){
    const life=b.until-t;b.o.visible=life>0;
    if(life>0){b.o.scale.setScalar(b.r*(1-(life/.39)**2));b.o.material.opacity=life*.87}
  }
}
function clearFX(){
  for(let list of [fx.sparks,fx.traces,fx.blasts])for(let e of list)e.until=-1
}
function spark(point,c,n=6,speed=3){
  for(let i=0;i<n;i++){
    const e=fx.sparks[fx.particle++%fx.sparks.length];
    e.pos.copy(point);e.color=c.color;e.birth=t;e.until=t+.19+Math.random()*.23;
    e.vel.set(Math.random()-.5,Math.random(),Math.random()-.5).multiplyScalar(speed)
  }
}
function streak(a,b,material,width){
  const e=fx.traces[fx.trace++%fx.traces.length];
  e.pos.lerpVectors(a,b,.5);e.color=material.color;e.until=t+.066;
  e.size.set(width,width,e.vel.subVectors(b,a).length());
  e.q.setFromUnitVectors(depthAxis,e.vel.normalize())
}
function syncFX(list,batch,isSpark){
  batch.count=0;
  for(let e of list){
    if(e.until<=t)continue;
    if(isSpark){
      const age=t-e.birth,fade=Math.exp(-3.4*age);
      scratchPoint.copy(e.pos).addScaledVector(e.vel,age);scratchPoint.y-=7*age*age;
      fxMatrix.compose(scratchPoint,identityRotation,e.size.set(.7*fade,1.7*fade,.7*fade))
    }else fxMatrix.compose(e.pos,e.q,e.size);
    batch.setMatrixAt(batch.count,fxMatrix);batch.setColorAt(batch.count++,e.color)
  }
  if(batch.count){batch.instanceColor.needsUpdate=true;batch.instanceMatrix.needsUpdate=true}
}
function fitBuffer(){
  const ratio=Math.min(devicePixelRatio||1,Math.sqrt(pixelBudgets[detail]/(W*H)));
  renderer.setDrawingBufferSize(W,H,ratio);
  // Leave the HUD at native resolution while adapting only the 3D scene.
  samples=frameSum=goodFrames=0;settle=.85
}
function framePacing(dt){
  if(settle>0){settle-=dt;return}
  if(dt<=0||dt>.09)return;
  frameSum+=dt;samples++;
  if(frameSum<.85)return;
  const interval=frameSum/samples;
  frameSum=samples=0;
  if(interval>.0215&&detail<pixelBudgets.length-1){
    detail++;fitBuffer()
  }else if(interval<.01695&&detail>0){
    if(++goodFrames>=12){detail--;fitBuffer()}
  }else goodFrames=0
}


// Let THREE cull distant streets independently. Keep dynamic doors, crates and
// material-mapped signs separate from static geometry.
function partitionBase(root){
  const sectors=new Map(),objects=[];
  root.updateWorldMatrix(true,true);
  root.traverse(o=>{
    if(!o.isMesh||o.material.map||o.material.transparent||o.material.vertexColors)return;
    if(!o.material.isMeshBasicMaterial&&!o.material.isMeshStandardMaterial)return;
    objects.push(o)
  });
  for(const o of objects){
    const m=o.matrixWorld.elements,key=Math.floor(m[12]/32)*100+Math.floor(m[14]/32);
    if(!sectors.has(key))sectors.set(key,group(root));
    const parent=sectors.get(key);
    if(o.parent!==root)o.matrixWorld.decompose(o.position,o.quaternion,o.scale);
    parent.add(o)
  }
  for(const cluster of sectors.values()){
    bake(cluster,true);bake(cluster)
  }
}
