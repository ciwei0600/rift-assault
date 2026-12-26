'use strict';
const T=THREE, PI=Math.PI, V=(...a)=>new T.Vector3(...a);
function group(parent,x=0,y=0,z=0){
  const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o;
}
const paints=new Map(), cube=new T.BoxGeometry();
function paint(c){
  if(c.isMaterial)return c;
  if(!paints.has(c))paints.set(c,new T.MeshStandardMaterial({color:c,roughness:.76}));
  return paints.get(c);
}
function mesh(parent,geo,c,x,y,z){
  const o=new T.Mesh(geo,paint(c));parent.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o;
}
function box(p,c,x,y,z,w,h,d){
  const o=mesh(p,cube,c,x,y,z);o.scale.set(w,h,d);return o;
}
function cyl(p,c,x,y,z,r,h,n=12,top=r){
  return mesh(p,new T.CylinderGeometry(top,r,h,n),c,x,y,z);
}
function beam(p,c,a,b,w,h=w){
  let A=V(...a),B=V(...b),mid=A.clone().lerp(B,.5);
  let o=box(p,c,...mid.toArray(),w,h,A.distanceTo(B));
  o.quaternion.setFromUnitVectors(V(0,0,1),B.sub(A).normalize());return o;
}
const white=0xe6e7dc,dark=0x1b2733,iron=0x425362,sand=0xdabe94,gold=0xffb524;
const unlit=c=>new T.MeshBasicMaterial({color:c}),ice=unlit(0x69ffff),red=unlit(0xff461e),hot=unlit(0xffed82);
function materialMap(w,h,draw){
  let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'),w,h);
  let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshStandardMaterial({map});
}
function sign(p,label,x,y,z,w,h,color='#243648',bg='#ded6bc',yaw=0){
  let mat=materialMap(512,160,(c,W,H)=>{
    c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=color;c.font='900 122px Arial';c.textAlign='center';c.fillText(label,256,124,480)
  });
  const a=mesh(p,new T.PlaneGeometry(w,h),mat,x,y,z);a.rotation.y=yaw;a.castShadow=false;
}
// Combine fixed opaque parts into one draw call with vertex colors.
function bake(root,lights=false){
  let pts=[],norm=[],cols=[],parts=[],v=V(),m=new T.Matrix3();
  root.updateWorldMatrix(true,true);
  const inv=root.matrixWorld.clone().invert();
  root.traverse(o=>{
    if(!o.isMesh||o.material.map||!(lights?o.material.isMeshBasicMaterial:o.material.isMeshStandardMaterial))return;
    let mat=inv.clone().multiply(o.matrixWorld);m.getNormalMatrix(mat);
    let {position,normal}=o.geometry.attributes,index=o.geometry.index,c=o.material.color;
    for(let i=0;i<(index?index.count:position.count);i++){
      let j=index?index.getX(i):i;
      v.fromBufferAttribute(position,j).applyMatrix4(mat);pts.push(v.x,v.y,v.z);
      v.fromBufferAttribute(normal,j).applyNormalMatrix(m);norm.push(v.x,v.y,v.z);cols.push(c.r,c.g,c.b);
    }
    parts.push(o)
  });
  if(!parts.length)return;
  parts.forEach(o=>o.removeFromParent());
  let g=new T.BufferGeometry();
  for(let [k,a] of [['position',pts],['normal',norm],['color',cols]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));
  mesh(root,g,lights?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true}),0,0,0)
}
function makeBase(scene,solids){
  cuttable=[];
  const R=arena.radius,theme=arena.theme;
  let seed=673;function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
  scene.background=new T.Color(0xffe4c4);scene.fog=new T.FogExp2([0xffe2c1,0xbad9fc,0x282350][theme],.009);
  let sky=mesh(scene,new T.SphereGeometry(175,32,16),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 v;void main(){vec3 d=normalize(v);float a=pow(max(d.y,0.),.56);
    vec3 c=mix(vec3(1.,.88,.70),vec3(.10,.53,.85),min(1.,a*1.5));
    ${arena.clip==='az3'?'c=mix(vec3(.66,.31,.25),vec3(.043,.067,.12),min(1.,a*1.9));':arena.clip==='valley'?'c=mix(vec3(.87,.93,.82),vec3(.13,.46,.64),a);':theme===2?'c=mix(vec3(.31,.16,.48),vec3(.025,.043,.17),min(1.,a*1.45));':theme===1?'c=mix(vec3(.82,.93,1.),vec3(.17,.33,.65),a);':''}
    float s=max(0.,dot(d,normalize(vec3(.64,.65,-.45))));gl_FragColor=vec4(c+vec3(1.,.83,.48)*(.75*pow(s,18.)+pow(s,550.)),1.);}`
  }),0,0,0);sky.castShadow=false;
  scene.add(new T.HemisphereLight(theme===2?0x98b9ff:0xc6e6ff,theme?0xa599ff:0xe4b191,theme===2?1.29:1.53));
  const sun=new T.DirectionalLight(theme===2?0x958aff:theme?0xdffaff:0xffebc7,theme===2?1.47:2.98);sun.position.set(62,104,-48);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-106,right:106,top:106,bottom:-106,near:1,far:240});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.025;sun.shadow.bias=-.00035;scene.add(sun);
  const base=group(scene);
  let soil=materialMap(512,512,(c,w,h)=>{
    c.fillStyle=arena.clip==='valley'?'#818766':arena.clip==='az3'?'#525964':['#c6a47a','#dbe9f5','#383950'][theme];c.fillRect(0,0,w,h);
    for(let i=0;i<39000;i++){c.fillStyle=rand()>.48?'#75473225':'#ffefc541';c.fillRect(rand()*w,rand()*h,rand()*3+.4,rand()*2+.6)}
    for(let i=0;i<160;i++){c.fillStyle='#74432525';c.fillRect(rand()*w,rand()*h,rand()*9+2,rand()*5)}
  });
  soil.map.wrapS=soil.map.wrapT=T.RepeatWrapping;soil.map.repeat.set(22,22);
  box(base,soil,0,-.12,0,R*2+8,.24,R*2+8);
  function solid(c,x,y,z,w,h,d){
    solids.push(new T.Box3(V(x-w/2,y-h/2,z-d/2),V(x+w/2,y+h/2,z+d/2)));
    return box(base,c,x,y,z,w,h,d);
  }
  for(let i=0;i<56;i++){
    let a=i*2.4,r=R*1.42+14+rand()*21,h=3+rand()*17;
    let rock=mesh(base,new T.DodecahedronGeometry(1,0),theme?0xc3d7ee:[0xba805c,0xb68368,0xc69874][i%3],Math.sin(a)*r,0,Math.cos(a)*r);
    const verts=rock.geometry.attributes.position;
    for(let j=0;j<verts.count;j++){
      const v=V().fromBufferAttribute(verts,j);
      v.multiplyScalar(.93+.12*Math.cos(43*v.x+a)*Math.sin(32*v.z+v.y));verts.setXYZ(j,v.x,v.y,v.z)
    }
    rock.geometry.computeVertexNormals();rock.scale.set(6+rand()*9,h*.83,7);rock.rotation.y=a;
  }
  for(let i=0;i<4;i++){
    const wall=group(base);wall.rotation.y=i*PI/2;wall.translateZ(18-R);
    for(let j=-(R-2)/4;j<=(R-2)/4;j++){
      let x=j*4;
      box(wall,0xb49c82,x,1.55,-18.35,3.96,3.1,.7);
      box(wall,0x796e62,x,2.45,-17.98,4,.25,.06);
      box(wall,0x7e786c,x+1.94,1.62,-17.95,.22,3.24,.3);
      if(j%3===0)box(wall,0xde5b26,x,2.46,-17.93,3.6,.28,.09);
      box(wall,iron,x,3.55,-18.3,.07,1.2,.07)
    }
    for(let h of [3.4,3.75,4.07])box(wall,dark,0,h,-18.3,R*2,.025,.025);
    for(let k=0;k<4;k++){
      let x=k*11-16,h=4+rand()*5;
      box(wall,0xc3ab88,x,h/2,-24,10,h,6);
      box(wall,0x685a50,x,h,-24,10.4,.28,6.4);
      for(let s=-3;s<=3;s+=2)box(wall,0x344855,x+s,h-1.4,-20.98,1.7,1,.12);
    }
  }
  // Utility masts, cables and a dish above the station.
  function mast(x,z,h){
    const o=group(base,x,0,z);
    for(let i=0;i<4;i++){
      let side=group(o);side.rotation.y=i*PI/2;
      for(let j=0;j<h;j+=2){
        let c=(j%6===0)?white:0xa73921;
        box(side,c,.72,j+1,.72,.11,2,.11);
        beam(side,c,[-.72,j,.72],[.72,j+2,.72],.065);
        box(side,c,0,j,.72,1.52,.08,.08);
      }
      box(side,white,0,h-.7,.91,.5,2.6,.23)
    }
    cyl(o,iron,0,h+1,0,.06,3);cyl(o,red,0,h+2.6,0,.12,.25)
  }
  mast(-11,-R-4,16);mast(R+4,4,14);mast(4,R+4,12);
  cyl(base,iron,6,8,-R-5,.55,11);
  let dish=group(base,6,12,-R-5);dish.rotation.set(.26,0,.78);
  mesh(dish,new T.SphereGeometry(5,24,10,0,PI*2,PI*.7,PI*.3),new T.MeshStandardMaterial({color:0xd3c8b4,side:T.DoubleSide}),0,5,0);
  for(let i=0;i<6;i++)beam(dish,iron,[Math.cos(i*PI/3)*4,2,Math.sin(i*PI/3)*4],[0,4.2,0],.07);
  cyl(dish,dark,0,4.2,0,.31,.63);
  // Walkable building with two doorways, slit windows and exterior stairs.
  let plaster=[0xe3c99e,0xc0d8ea,0x393860][theme];
  if(!theme){
  solid(plaster,-11.85,1.5,-1.5,.3,3,9);
  solid(plaster,-8.5,1.5,-5.85,7,3,.3);
  for(let [x,w] of [[-9.8,4.4],[-5.45,.9]])solid(plaster,x,1.5,2.85,w,3,.3);
  solid(plaster,-6.75,2.67,2.85,1.7,.66,.3);
  for(let [z,d] of [[-5,2],[-.8,1],[2.6,.8]])solid(plaster,-5.15,1.5,z,.3,3,d);
  solid(plaster,-5.15,.49,-2.65,.3,.98,2.7);
  solid(plaster,-5.15,2.63,-.65,.3,.74,6.2);
  solid(0x6a6962,-8.5,3.1,-1.5,7.25,.2,9.2);
  solid(sand,-11.86,3.48,-1.5,.27,.56,9);
  solid(sand,-8.5,3.48,-5.94,7,.56,.25);
  box(base,0xe17b26,-8.5,2.895,3.02,7,.19,.05);
  box(base,0xe17b26,-4.97,2.895,-1.5,.06,.19,9);
  sign(base,'A-01',-5.54,1.85,3.11,.87,.5);
  sign(base,'ROOF  ↑',-9.7,1.98,3.02,2.25,.65,'#fff4d2','#335065');
  for(let i=0;i<16;i++){
    let z=9.3-i*.4,h=(i+1)*.2;
    solid(0x948570,-9.5,h/2,z,2.6,h,.4);
    box(base,gold,-9.5,h-.03,z+.201,2.6,.055,.012)
  }
  for(let i=0;i<5;i++)box(base,dark,-10.81,i*.8+.56,9.4-i*1.6,.07,1.05,.07);
  beam(base,gold,[-10.81,1.09,9.4],[-10.81,4.29,3],.09);
  for(let x of [-10.85,-10.35])cyl(base,iron,x,3,-4.9,.08,5);
  sign(base,'01',-4.96,1.55,-5,1.6,1.4,'#f6ebd3','#aa3e1a',PI/2);
  }
  function container(x,z,c){
    const base=group(scene);base.add(solid(c,x,1.35,z,5.6,2.7,2.55));
    for(let s of [-1,1]){
      for(let i=-8;i<=8;i++)box(base,c,x+i*.315,1.35,z+1.29*s,.145,2.56,.068);
      for(let i of [.12,2.59])box(base,iron,x,i,z+1.29*s,5.65,.12,.12);
      for(let j of [-1,-.2,.2,1])box(base,iron,x+2.81*s,1.35,z+j,.06,2.65,.065)
    }
    sign(base,'CARGO',x-1.5,1.8,z+1.34,1.9,.56,'#e4dcbd','#374147');
    registerCover(base,solids.at(-1),true)
  }
  if(!theme){container(11,3,0x31646f);container(7,-14,0xb44729);container(-7,-12,0x436779);container(-12,14,0xca5926)}else if(theme===1){container(11,0,white);container(-7,-10,iron)}else{container(-9,-12,0x783255);container(12,5,0x553282)}
  function crate(x,z,y=0){
    const base=group(scene);base.add(solid(0x827453,x,y+.63,z,1.65,1.26,1.5));
    for(let s of [-1,1]){
      for(let h of [.09,1.18])box(base,0x494838,x,y+h,z,1.72,.15,1.57);
      for(let a of [-.54,.54])box(base,0x3c423c,x+a,y+.63,z+s*.755,.094,1.2,.04)
    }
    box(base,gold,x,y+.84,z+.76,.42,.13,.04);
    registerCover(base,solids.at(-1),false)
  }
  const lanes=[
    [[-4,7],[4,5],[10,6],[11.75,6],[12,-6],[-2,-8],[-3.75,-8],[-14,6],[6,-7],[2,15],[-10,-3]],
    [[-4,7],[4,8],[5.8,8],[-13,6],[-10,12],[-7,-4],[3,-12],[-3,15],[15,-6]],
    [[-4,7],[6,3],[-6,0],[3,-9],[-14,-4],[8,-4],[-5,14],[7,15],[-12,9]]
  ][theme];
  for(const [x,z] of lanes)crate(x,z);
  for(const [x,z] of [lanes[2],lanes[6]])crate(x,z,1.26);
  for(let i=0;i<180;i++){
    let x=rand()*35-17.5,z=rand()*35-17.5;
    box(base,0xae8b67,x,.014,z,rand()*.22,.034,rand()*.14).rotation.y=x
  }
  for(let x of [-2.6,2.6])for(let i=-5;i<=5;i++)box(base,0xe3c394,x,.003,i*3,.1,.008,1.6);
  for(let i=0;i<3;i++)box(base,0xefe3bb,-6.6,.01,6+i*.5,1.2-i*.25,.02,.18);
  if(!theme){
  for(let x of [-11.59,-7.92,-5.48]){
    box(base,0xaba28f,x,1.38,3.01,.13,2.77,.15);
  }
  for(let z of [2.84,-.42,-3.97,-5.7])box(base,0x988d7e,-4.99,1.41,z,.14,2.82,.14);
  for(let j=0;j<1;j++)for(let i=0;i<4;i++){
    box(base,dark,-8,3.34+j*.36,2.9-i*2.35,.05,.55,.05);
  }
  box(base,iron,-8,3.59,-.65,.055,.06,7.2);
  for(let x of [-11.7,-6,-5.35]){
    box(base,0x594f49,x,2.56,3.08,.5,.17,.19);
    box(base,hot,x,2.53,3.183,.397,.062,.03)
  }
  for(let z of [-5.5,2.5]) {
    cyl(base,0x525e61,-5.4,4.4,z,.046,2.5);cyl(base,red,-5.4,5.73,z,.07,.15);
  }

  }
  district(base,solid,theme);
  outposts(base,solid,crate,container);
  buildRaidMap(base,solid);buildTerminal(base,solid,crate,container);partitionBase(base)
}

function soldier(scene,x,z){
  const root=group(scene,x,0,z),body=group(root),cloth=0x645a42,armor=0x353c39,leather=0x292629;
  box(body,cloth,0,1.13,0,.53,.73,.36);
  box(body,armor,0,1.28,.02,.61,.5,.42);
  box(body,0x242d2b,0,1.15,-.23,.46,.62,.24);
  for(let i=-1;i<=1;i++)box(body,0x877a53,i*.17,1.11,.25,.15,.23,.12);
  box(body,leather,0,.88,0,.57,.12,.41);
  cyl(body,leather,0,1.65,0,.208,.36);
  box(body,0x392f28,0,1.63,.11,.32,.25,.18);
  box(body,0x141921,0,1.699,.17,.4,.147,.13);
  for(let s of [-1,1])box(body,red,s*.093,1.696,.238,.14,.047,.01);
  // Steel shell, brim and chin guard
  mesh(body,new T.SphereGeometry(.273,16,8,0,2*PI,0,PI*.48),0x505647,0,1.78,0).scale.y=.86;
  cyl(body,0x303938,0,1.78,.028,.301,.06,16);
  box(body,0xaa3f22,0,1.87,.246,.118,.09,.025);
  const legs=[];
  for(let s of [-1,1]){
    let leg=group(root,s*.167,.87,0);legs.push(leg);
    box(leg,cloth,0,-.37,0,.238,.73,.27);
    box(leg,armor,0,-.43,.11,.206,.245,.14);
    box(leg,leather,0,-.73,.024,.235,.26,.36);
    box(leg,0x413c33,s*.108,-.22,.01,.088,.215,.227);
    for(let y of [-.24,-.59]){
      box(leg,leather,0,y,0,.252,.044,.287);
      box(leg,iron,s*.126,y,0,.027,.058,.092)
    }
    box(leg,0x181e24,0,-.844,.029,.252,.055,.38);
    box(leg,iron,0,-.413,.188,.124,.16,.028);
    bake(leg);
    box(body,cloth,s*.34,1.32,.02,.218,.271,.32).rotation.x=-.18;
    box(body,0xad3119,s*.34,1.25,.06,.228,.102,.31);
    beam(body,cloth,[s*.349,1.28,.03],[s*.365,1.037,.21],.205,.19);
    beam(body,armor,[s*.365,1.04,.21],[.084,1.28,s===1?.33:.62],.16,.164)
  }
  box(body,leather,.088,1.332,.46,.159,.176,.66);
  box(body,iron,.088,1.43,.475,.098,.051,.43);
  box(body,dark,.088,1.22,.5,.113,.275,.15).rotation.x=-.22;
  cyl(body,0x16181b,.088,1.34,.86,.049,.31,8).rotation.x=PI/2;
  bake(body);
  let muzzle=mesh(root,new T.OctahedronGeometry(.14),hot,.088,1.34,1.07);muzzle.visible=false;
  return {root,body,legs,muzzle,hp:100,flash:0,stun:0,dead:0,phase:x+z}
}
const crystal=new T.ShaderMaterial({
  uniforms:{t:{value:0}},
  vertexShader:`varying vec3 nor;varying vec3 pos;varying vec2 coord;
    void main(){nor=normal;pos=position;coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float t; varying vec3 nor;varying vec3 pos;varying vec2 coord;
    void main(){
      float f=sin(dot(nor,vec3(12.,14.,13.))+pos.z*4.+.45*sin(t*1.6));
      vec3 c=mix(vec3(.038,.11,.42),vec3(.20,.91,1.),.5+.5*f);
      c=mix(c,vec3(.67,.40,1.),smoothstep(.45,.95,sin(22.*nor.z+nor.x*5.+pos.z*9.)));
      float k=sin(dot(nor,vec3(4.,8.,6.))+pos.y*14.+.25*t);
      c=mix(c,vec3(.96,.99,1.),smoothstep(.12,.93,k)*.78);
      float lines=min(min(coord.x,coord.y),1.-coord.x-coord.y);
      c+=.26*(1.-smoothstep(.0,.029,lines))+.49*pow(max(0.,sin(pos.z*22.+t*2.7+nor.y)),22.);
      gl_FragColor=vec4(c,1.);}`
});
// Staggered octagonal sections with a separate normal for each cut.
function jewel(p,x,y,z,w,h,d,n){
  let pts=[],uv=[],last;
  for(let i=0;i<=n;i++){
    let ring=[];
    for(let j=0;j<8;j++){
      let a=j*PI/4+PI/8+(i%2)*.23,r=(i===0||i===n)?.84:1+.035*Math.sin(i*33+j*19);
      ring.push([Math.cos(a)*w*r*.53,Math.sin(a)*h*r*.53,(i/n-.5)*d])
    }
    if(last)for(let j=0;j<8;j++){
      let k=(j+1)%8;pts.push(...last[j],...last[k],...ring[j],...ring[j],...last[k],...ring[k]);
      uv.push(0,0,1,0,0,1,0,0,1,0,0,1)
    }
    last=ring
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  return mesh(p,g,crystal,x,y,z);
}
function weapon(s){
  s.add(new T.HemisphereLight(0xe1f8ff,0xbbc3e4,1.88));let l=new T.DirectionalLight(0xfff5dc,2.4);l.position.set(2,5,-1);s.add(l);
  let root=group(s),gun=group(root),mag=group(root,0,-.102,-.123),hand=group(root),bolt=group(root);
  const shell=0xbcccd7,alloy=0x536779,black=0x111b29;
  function tube(c,x,y,z,r,d,n=12){
    const o=cyl(gun,c,x,y,z,r,d,n);o.rotation.x=PI/2;return o
  }
  tube(black,0,0,-.625,.027,.25);
  tube(alloy,0,0,-.739,.042,.13,8);
  for(let i=0;i<3;i++)tube(black,0,0,-.78+i*.038,.044,.016,8);
  tube(ice,0,0,-.645,.034,.018);
  tube(black,0,0,-.37,.062,.49,8);
  jewel(gun,0,0,-.39,.165,.161,.45,10);
  for(let z of [-.6,-.343,-.184]){
    tube(alloy,0,0,z,.083,.023,8);tube(ice,0,0,z+.012,.078,.006,8)
  }
  box(gun,black,0,0,.032,.122,.144,.403);
  jewel(gun,0,-.014,.008,.198,.194,.37,9);
  box(gun,shell,0,-.079,.019,.165,.019,.332);
  box(gun,dark,0,.012,.229,.17,.188,.105);
  jewel(gun,0,.005,.307,.196,.192,.146,3);
  box(gun,alloy,0,.005,.381,.173,.172,.041);
  box(gun,black,0,.005,.41,.166,.183,.032);
  for(let i=0;i<6;i++)box(gun,dark,0,-.065+i*.028,.43,.144,.011,.011);
  for(let side of [-1,1]){
    box(gun,white,side*.064,.052,-.396,.021,.018,.38);
    box(gun,ice,side*.075,.038,-.406,.008,.009,.391);
    for(let i=0;i<8;i++)box(gun,black,side*.077,-.017,-.54+i*.044,.01,.018,.024).rotation.x=.25;
    box(gun,shell,side*.074,.056,.005,.032,.04,.362);
    box(gun,black,side*.088,.049,.023,.012,.028,.292);
    box(gun,ice,side*.095,.048,.024,.004,.009,.249);
    for(let z of [-.146,.175,.235])cyl(gun,dark,side*.091,.053,z,.011,.009,6).rotation.z=PI/2;
    for(let i=0;i<3;i++)box(gun,white,side*.088,-.02,.112+i*.022,.014,.082,.012).rotation.x=-.43;
  }
  box(gun,black,0,.079,-.164,.076,.025,.867);
  for(let i=0;i<36;i++)box(gun,alloy,0,.096,-.58+i*.023,.079,.012,.013);
  box(bolt,alloy,-.11,.02,.064,.064,.02,.025);box(bolt,dark,-.148,.02,.064,.034,.03,.058);
  box(gun,black,0,-.146,.081,.076,.176,.084).rotation.x=-.3;
  box(mag,black,0,-.079,0,.083,.228,.124);
  jewel(mag,0,-.089,0,.111,.21,.14,4);
  box(mag,alloy,0,-.19,0,.118,.032,.162);
  box(mag,ice,0,-.17,0,.112,.01,.152);
  let flame=group(root,0,0,-.85);
  for(let i=0;i<6;i++){
    let o=mesh(flame,new T.OctahedronGeometry(1),i%2?hot:ice,0,0,0);
    o.scale.set(.018,.18,.02);o.rotation.z=i*PI/6;
  }
  flame.visible=false;
  return {root,gun,mag,hand,flame,bolt}
}


let weather;
function district(base,solid,theme){
  const glow=theme===2?violet:theme?ice:amber;
  mapLandmarks(base,solid);
  if(arena.clip==='valley'||arena.clip==='az3'){
    // These sectors have their own landmarks and routes.
  }else if(!theme){
    // Warm market awnings, wind towers and an old radar array.
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const x=s*(12+j*2.3);
        for(const z of [-9,-15])solid(iron,x,2.36,z,.14,4.72,.14);
        const roof=solid(j%2?0xf4d08a:0xac3924,x,4.7,-12,2.3,.09,6.4);
        box(base,roof.material,x,4.52,-8.82,2.29,.34,.11)
      }
      const x=12*s;
      solid(0xbd8753,x,4.6,-16.77,2,9.2,1.68);
      for(let j=0;j<3;j++)box(base,dark,x,8+j*.4,-15.91,1.6,.16,.08);
      for(let j=0;j<4;j++)box(base,0xb66b31,x,9.1+j*.26,-16.77,2.6-.37*j,.31,2.2-.28*j);
      for(let i=0;i<6;i++){
        const a=group(base,21*s,12,-24-i*4);
        box(a,0x2d4358,0,0,0,7.6,.15,3.25).rotation.x=.3
      }
    }
    const dish=group(base,-14,13,-24);dish.rotation.set(1.1,.4,.35);
    mesh(dish,new T.SphereGeometry(6.4,20,9,0,PI*2,2.35,.79),new T.MeshStandardMaterial({color:0xf5e4c7,side:T.DoubleSide}),0,4.55,0);
    for(let i=0;i<6;i++)beam(dish,iron,[4.57*Math.cos(i*PI/3),0,4.57*Math.sin(i*PI/3)],[0,2.76,0],.12);
    cyl(dish,0xcd5232,0,2.86,0,.32,.84);
    cyl(base,iron,-14,12.91,-24,.69,2.31);
    for(let j=-3;j<=3;j++)for(let s of [-1,1]){
      const pole=group(base,8*s,12,-15);
      if(j===0)solid(iron,8*s,6,-15,.19,12,.19);
      const x=j*1.96;
      if(s===1){
        beam(pole,dark,[-8+x-.99,-1.8+.14*x*x/4,0],[-8+x+.99,-1.8+.14*(x+1.96)**2/4,0],.041);
        mesh(pole,new T.ConeGeometry(.49,.87,3),j%2?0xcf4729:0xffc750,-8+x,-2.19+.14*(x+.98)**2/4,0).rotation.z=PI
      }
    }
  }else if(theme===1){
    // Launch canyon and two flanking ice ridges.
    for(const s of [-1,1]){
      const x=10*s,z=s===1?-24:-32;
      solid(iron,x,1.4,z,3.9,2.8,4.4);
      solid(0x88a6b8,x,11.85,z,3.55,18.7,3.68);
      cyl(base,0xe7f4ff,x,13.4,z,2.55,22,20);
      for(const y of [5,7,20.5,24])cyl(base,y===20.5?0xe4442a:0x273f59,x,y,z,2.61,1.07,20);
      cyl(base,white,x,27.7,z,2.56,6.4,20,.065);
      for(let j of [-1,1]){
        cyl(base,0xe6f6ff,x+j*2.38,8.2,z,.82,12,12);
        cyl(base,0xef6328,x+j*2.38,15.24,z,.82,2.15,12,.02)
      }
      for(let j=0;j<7;j++)box(base,iron,x+2.93*s,2+j*3.5,z-1.7,3.83,.32,2.46);
      box(base,0xc84227,x+3.77*s,11.68,z-1.7,.72,23.36,.72);
      sign(base,'09',x,13.94,z+2.57,2.5,3.37,'#132e43','#dbeefa');
      for(let j=0;j<6;j++){
        let x=s*(9.7+Math.cos(j)*2.4),z=6-j*3.6,h=3+Math.cos(j*2)*1.36;
        solid(0xa6d9e6,x,h*.41,z,2.76,h*.82,2.5);
        const iceRock=mesh(base,new T.DodecahedronGeometry(1),j%2?0xc7f4ff:0x86c2dd,x,h*.66,z);
        iceRock.scale.set(2.02,h*.57,1.94);iceRock.rotation.y=j*1.25
      }
      for(let j=0;j<11;j++)box(base,0x437a9a,s*3.1,.017,11-j*2.3,.45,.03,1.37)
    }
    for(let i=0;i<16;i++){
      let a=2*PI*i/16;
      const peak=mesh(base,new T.ConeGeometry(19,35+(i%3)*9,6),0xd5e9fa,Math.sin(a)*110,12,Math.cos(a)*110);peak.rotation.z=Math.sin(i)*.2
    }
  }else{
    // Open-sided dock with a traversable elevated rail and two cargo cranes.
    for(const s of [-1,1]){
      const x=15*s;
      for(let z of [-14,1,9]){
        solid(0x253856,x,5.8,z,.88,11.6,.88);
        box(base,glow,x-.46*s,5.54,z,.071,10,.51)
      }
      for(let j=0;j<2;j++){
        const z=j?-14:1;
        beam(base,0xe96631,[x,14,z],[x*.42,9.24,z],.28);
        box(base,0xcb5a2e,x,12.6,z,1.1,3.35,.84);
        box(base,0xf17735,x*.83,9.25,z,18,.85,1.2);
        box(base,ice,x*.83,8.78,z+.51,17,.09,.09);
        for(let k of [-1,1])box(base,iron,x*.52+k*1.2,7.67,z,.066,3,.066);
        solid(j?0x365c94:0x812768,x*.52,5.83,z,4.4,1.83,2.1);
        sign(base,j?'PORT  12':'NOVA',x*.52,5.83,z+1.07,3.36,.86,'#68ffff','#16142c')
      }
      for(let j=0;j<5;j++){
        const z=-13+j*5.71;
        solid(iron,s*5.32,1.54,z,.55,3.08,.55);
        box(base,ice,s*5.32,1.79,z+.293,.17,2.09,.065)
      }
      solid(0x273651,s*5.32,3.02,-1.65,2.57,.31,23.9);
      for(let j=0;j<16;j++)solid(iron,s*5.32,.099*(16-j),10.5+j*.4,2.54,.198*(16-j),.4);
      box(base,glow,s*4,3.06,-1.65,.09,.097,23.9);
      for(let j=0;j<7;j++){
        const x=s*(28+j*4),h=14+(j*17%24);
        box(base,0x192442,x,h*.5,-95,3.95,h,9);
        for(let y=4;y<h;y+=2)box(base,j%2?0x385a9b:0x633b87,x,y,-90.45,3.09,.44,.15)
      }
    }
    solid(0x202941,0,3.02,-11,8,.31,2.8);
    for(let z of [-12.4,-9.6])box(base,ice,0,3.09,z,8,.08,.084);
    for(let z of [-39,-28,-20]){
      const arc=ring3(base,11.2,.126,violet,0,2.24,z);arc.scale.y=1.17
    }
  }
  const pts=[];
  for(let i=0;i<(theme?680:215);i++)pts.push(Math.sin(i*33)*28,(i*1.36)%17,Math.sin(i*72.8)*28);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  weather=new T.Points(geo,new T.PointsMaterial({color:[0xffc65c,0xffffff,0x7cdcff][theme],size:[.031,.064,.033][theme],transparent:true,opacity:.65,depthWrite:false}));
  scene.add(weather)
}
function driftWeather(){
  const theme=arena.theme,pos=player.pos;
  weather.visible=detail<3&&raid.stage!==5&&!(Math.abs(pos.x)<26&&pos.z<-18&&pos.z>-60&&(!theme||pos.z<-50));
  weather.position.set(pos.x+Math.sin(t*.54)*2,theme===1?-(t*.94%4):Math.sin(t)*.4,pos.z-7)
}
