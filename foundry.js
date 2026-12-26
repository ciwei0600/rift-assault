
'use strict';
// Each serial is one unique combination of finish, chassis and relief pattern.
const finishes=[
 ['极冰',0x1452ba,0xadbdd1,0x5deeff],['蔷薇',0xf34791,0xffcbdb,0xff87ef],
 ['曜金',0xd99020,0xffeda1,0xffc83b],['碧潮',0x077f87,0xabfdea,0x46ffe0],
 ['暮紫',0x6924cf,0xe1ccff,0xd696ff],['赤焰',0xcb1929,0xff9473,0xff492b],
 ['月白',0xe3f0ff,0x6e819b,0x98cdff],['苍翠',0x229853,0xc2de85,0x7fff75],
 ['铁锈',0xb85725,0xffc594,0xff9139],['暗夜',0x32354f,0x979ecc,0x977aff],
 ['樱雪',0xfdb4c5,0xfff4ea,0xff76a6],['雷鸣',0xe0b717,0xaaaaa4,0xfaff2c]
];
const framesM=['猎隼','折翼','游龙','重锋','神射'],patternsM=['星芒','逐光','回响','碎晶','脉冲','天穹'];
const grades=['次品','优品','极品'],gradeColors=['#9abbcf','#52f0fa','#ffcf60'],poolSize=360;
const collectionKey='rift-m7-1',metalBlack=0x121a28;
let collection={owned:[],equipped:0},training=null,market=null;
try{
  const saved=JSON.parse(localStorage.getItem(collectionKey));
  if(Array.isArray(saved?.owned)){
    collection.owned=[...new Set(saved.owned.filter(n=>Number.isInteger(n)&&n>=1&&n<=poolSize))];
    if(saved.equipped===-1||collection.owned.includes(saved.equipped))collection.equipped=saved.equipped
  }
}catch{}
function edition(n){
  if(!n)return {n:0,name:'M7 · 冰龙',paint:finishes[0],frame:0,pattern:0,grade:2,serial:'00000'};
  const k=n-1,p=k%12,f=Math.floor(k/12)%5,m=Math.floor(k/60);
  return {n,name:finishes[p][0]+'·'+framesM[f]+patternsM[m],paint:finishes[p],frame:f,pattern:m,grade:(k*7+3)%10<6?0:(k*7+3)%10<9?1:2,serial:String(10000+((n*2311)%89999)).padStart(5,'0')}
}
function activeFinish(){return cfg.gun===0?(training?training.skin:collection.equipped):-1}
function gunName(){return activeFinish()<0?guns[cfg.gun]:edition(activeFinish()).name}
function drawEdition(){
  const left=[];
  for(let i=1;i<=poolSize;i++)if(!collection.owned.includes(i))left.push(i);
  if(!left.length)return null;
  const id=left[Math.floor(Math.random()*left.length)];
  const next={...collection,owned:[...collection.owned,id]};
  localStorage.setItem(collectionKey,JSON.stringify(next));collection=next;return id
}
function polished(g,finish=null){
  bake(g);
  const mat=g.children.at(-1).material;
  mat.metalness=.57;mat.roughness=.23;
  const design=finish?.n?finish:null;
  mat.customProgramCacheKey=()=>design?'rifle-coat-2':'brushed-metal-2';
  const uniforms={coat:{value:new T.Color(design?.paint[1]??0)},edgeTone:{value:new T.Color(design?.paint[3]??0)},etch:{value:design?.pattern??0},tier:{value:design?.grade??0}};
  mat.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 brushed;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n brushed=position;');
    sh.fragmentShader='varying vec3 brushed;\n'+sh.fragmentShader;
    if(design){
      Object.assign(sh.uniforms,uniforms);
      sh.fragmentShader='uniform vec3 coat,edgeTone; uniform float etch,tier;\n'+sh.fragmentShader;
      sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        if(distance(diffuseColor.rgb,coat)<.005){
          vec2 uv=vec2(brushed.z+brushed.x*.78,brushed.y)*11.;
          float u=uv.x,v=uv.y;
          float motif;
          if(etch<.5)motif=abs(fract(u*.68)-.5)*1.8+v*.9;
          else if(etch<1.5)motif=.86*u+.54*v+.17*sin(v*3.);
          else if(etch<2.5)motif=length(fract(uv*.53)-.5)*3.1;
          else if(etch<3.5)motif=abs(fract(u*.8+v*.46)-.5)+abs(fract(v*.65-u*.36)-.5);
          else if(etch<4.5)motif=v+.33*sin(3.*u)+.075*cos(11.*u);
          else motif=max(abs(fract(v*.7)-.5)*1.7,abs(fract(u*.6)-.5)*2.);
          float width=max(.018,fwidth(motif));
          float lineMask=1.-smoothstep(.013,.042+width,abs(fract(motif+.13)-.5));
          float darkBand=smoothstep(.46,.55,fract(motif));
          diffuseColor.rgb*=.54+.6*darkBand;
          diffuseColor.rgb=mix(diffuseColor.rgb,edgeTone,lineMask*(.22+.2*tier));
          if(tier>1.5)diffuseColor.rgb+=.31*lineMask*vec3(1.,.74,.29);
        }
      `)
    }
    sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 rr=reflect(-normalize(vViewPosition),normal);
    float shine=pow(max(0.,1.-abs(rr.y+.32*rr.x-.35)),21.)+.52*pow(max(0.,1.-abs(rr.x-.58)),32.);
    float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
    float grain=fract(sin(dot(floor(brushed*vec3(850.,1740.,126.)),vec3(6.2,38.27,82.4)))*3324.39);
    float panel=smoothstep(.60,.64,cos(rr.y*11.+rr.z*2.1))*smoothstep(-.1,.71,rr.y);
    float shade=.78+.12*grain+.086*sin(brushed.y*188.+brushed.z*9.);
    outgoingLight=outgoingLight*shade+diffuseColor.rgb*(.16+.77*shine+.44*rim+.35*panel)+vec3(.32,.38,.46)*(shine+.23*rim+.24*panel);
    #include <opaque_fragment>`)};
  bake(g,true)
}
function dragonTag(p,color){
  const tag=group(p,-.088,-.012,-.041),g=group(tag,0,-.034,0);
  const c=unlit(color),pale=unlit(0xcaffff);
  ring3(tag,.012,.0025,0xebd295,0,0,0).rotation.y=PI/2;
  ring3(tag,.011,.002,0xc7d9df,0,-.016,0);
  for(let i=0;i<9;i++){
    const a=i*.49,r=.027-i*.0019;
    const q=mesh(g,new T.IcosahedronGeometry(.012-i*.0007),i%3?color:c,0,-.042+r*Math.cos(a)-i*.003,r*Math.sin(a));
    q.scale.y=1.4
  }
  mesh(g,new T.DodecahedronGeometry(.02),color,0,-.01,-.012).scale.z=1.39;
  for(const s of [-1,1]){
    beam(g,pale,[.01*s,0,-.006],[.015*s,.029,.012],.005);
    box(g,pale,.017*s,-.005,-.022,.004,.004,.009);
    for(let j=0;j<3;j++){
      const x=.028+s*.003+j*.007,y=.017-j*.021;
      const wing=mesh(g,new T.ConeGeometry(.018,.064,4),j===1?c:color,s*x,y-.031,.018+j*.008);
      wing.rotation.set(.55,-.25,-s*.65);wing.scale.z=.33;
      beam(g,pale,[s*.009,-.036,.001],[s*(x+.019),y,.038+j*.006],.002)
    }
  }
  for(const s of [-1,1]){
    const wingMat=new T.MeshBasicMaterial({color,transparent:true,opacity:.52,side:T.DoubleSide});
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute([0,-.034,0,s*.044,.003,.034,s*.06,-.026,.051,0,-.034,0,s*.06,-.026,.051,s*.065,-.055,.054],3));
    geo.computeVertexNormals();mesh(tag,geo,wingMat,0,-.034,0);
    mesh(g,new T.OctahedronGeometry(.011),pale,s*.015,-.077,.01).scale.y=1.8
  }
  polished(g);tag.name='drake';return tag
}
function makeM7(root,id,inGame=false){
  const e=edition(id),[,color,metal,glow]=e.paint,f=e.frame,m=e.pattern;
  const g=group(root),mag=group(root,0,-.102,-.123),bolt=group(root),black=metalBlack,steel=0x526173,brass=0xdab16a;
  const tail=[.484,.388,.502,.437,.554][f];
  const light=unlit(glow),tip=[-.88,-.804,-.926,-.86,-1.01][f];
  mag.rotation.x=-.15;
  const tube=(c,z,r,len,y=0)=>{const b=cyl(g,c,0,y,z,r,len,16);b.rotation.x=PI/2;return b};
  function shell(parent,c,x,w,points){
    const path=new T.Shape(points.map(([z,y])=>new T.Vector2(-z,y)));
    const geo=new T.ExtrudeGeometry(path,{depth:w,bevelSize:.002,bevelThickness:.002,bevelSegments:1});
    mesh(parent,geo,c,x-w/2,0,0).rotation.y=PI/2
  }
  // Forged receiver, cutouts and reciprocating bolt
  shell(g,black,0,.094,[[-.614,.044],[-.59,-.038],[-.24,-.049],[-.19,-.096],[-.06,-.091],[-.017,-.046],[.185,-.033],[.211,.061],[-.589,.068]]);
  shell(g,color,0,.105,[[-.247,.018],[-.215,-.06],[-.112,-.085],[-.03,-.043],[.126,-.038],[.192,-.003],[.186,.023]]);
  box(g,metal,0,.053,-.206,.106,.024,.796);
  box(g,steel,0,.073,-.214,.07,.013,.762);
  for(let j=0;j<45;j++)box(g,j%5?black:steel,0,.083,.153-j*.0166,.072,.009,.012);
  tube(steel,(tip-.42)/2,.024,-tip-.42);
  tube(f===3?color:black,tip+.069,f===4?.054:.044,.139);
  for(let j=0;j<6;j++)tube(j%2?metal:color,tip+.012+j*.022,.046+(f===4?.01:0),.009);
  tube(black,tip,.032,.012);
  for(const s of [-1,1]){
    const x=s*.055;
    shell(g,metal,x,.012,[[-.624,.052],[-.612,-.028],[-.55,-.057],[-.253,-.051],[-.192,-.019],[-.249,.043]]);
    shell(g,black,s*.063,.006,[[-.599,.025],[-.56,-.026],[-.262,-.022],[-.232,.008],[-.278,.028]]);
    for(let j=0;j<7;j++){
      const z=-.565+j*.044;
      box(g,j%3===1?steel:color,s*.068,0,z,.01,.035,.027).rotation.x=.41;
      box(g,e.grade>0?light:metal,s*.074,.006,z,.003,.004,.022).rotation.x=.41
    }
    box(g,metal,x,.028,-.013,.014,.027,.347);
    box(g,steel,s*.063,.028,-.011,.005,.013,.311);
    box(g,brass,s*.068,.028,-.021,.005,.007,.253);
    box(bolt,black,.071*s,.029,.033,.007,.017,.138);
    box(bolt,metal,.079*s,.031,.091,.026,.021,.028);
    for(let j=0;j<5;j++){
      const z=-.18+j*.084;
      cyl(g,black,s*.058,-.022,z,.009,.018,8).rotation.z=PI/2;
      cyl(g,brass,s*.069,-.022,z,.0045,.006,6).rotation.z=PI/2
    }
    for(let j=0;j<7;j++){
      const z=-.17+j*.038;
      const bar=box(g,j%2?metal:light,s*.061,-.006,z,.006,.004,.025);
      bar.rotation.x=[.48,-.54,j%2?.52:-.52,.84,Math.sin(j)*.8,.12][m];
      if(m===3||m===5)box(g,metal,s*.061,-.014,z,.005,.003,.025).rotation.x=-bar.rotation.x
    }
    beam(g,color,[x,.004,.145],[x,.018,.285],.018);
    // Chamfered rail strips, raised vent bridges and captive hex screws.
    for(let j=0;j<3;j++){
      const z=-.575+j*.115;
      box(g,steel,.062*s,.052,z+.038,.011,.013,.11);
      box(g,black,.07*s,.053,z+.038,.008,.008,.082);
      cyl(g,metal,s*.076,.053,z-.011,.007,.012,8).rotation.z=PI/2;
      cyl(g,black,s*.083,.053,z-.011,.003,.007,6).rotation.z=PI/2
    }
    box(g,black,.056*s,.052,-.014,.012,.012,.318);
    for(let j=0;j<13;j++)box(g,metal,.063*s,.052,.129-.0075*j,.008,.011,.004);
    for(let j=0;j<8;j++)box(g,steel,s*.074,-.033,-.559+j*.039,.008,.008,.027);
    beam(g,black,[.065*s,-.023,-.582],[.065*s,-.023,-.265],.006);
    beam(g,metal,[.065*s,-.045,-.535],[.065*s,-.045,-.273],.005);
    box(g,steel,s*.053,-.06,-.135,.009,.021,.123);
    for(let j=0;j<8;j++)box(g,black,s*.058,-.059,-.177+j*.011,.006,.015,.005).rotation.x=-.47;
    for(const z of [.25,tail-.045]){
      box(g,steel,s*.044,.039,z,.009,.026,.029);
      cyl(g,black,s*.053,.039,z,.008,.011,6).rotation.z=PI/2;
      cyl(g,metal,s*.059,.039,z,.003,.006,6).rotation.z=PI/2
    }
    // Ribbed box magazine with a skeletal pressure cage
    box(mag,color,.044*s,-.083,0,.013,.201,.152);
    for(let j=0;j<12;j++){
      const y=-.007-j*.016;
      box(mag,j%3?metal:steel,.053*s,y,.015,.011,.01,.112);
      box(mag,color,.055*s,y,-.056,.01,.012,.04)
    }
    beam(mag,metal,[x,-.018,.076],[x,-.205,.076],.011);
    beam(mag,metal,[x,-.122,.076],[x,-.215,-.058],.01);
    if(f===2||f===3)cyl(mag,color,s*.057,-.118,0,.102,.049,16).rotation.z=PI/2;
    for(let j=0;j<3+m;j++){
      const z=-.569+j*.034;
      beam(g,e.grade===2?light:color,[s*.043,-.045,z],[s*(.069+.005*f),-.074,z+.024],.009)
    }
  }
  // Profile cuts vary with chassis.
  for(const s of [-1,1]){
    if(f===3||f===1){
      shell(g,black,s*.061,.016,[[.191,.036],[.243,-.04],[tail,-.116],[tail,.04]]);
      for(let j=0;j<4;j++)box(g,color,.074*s,-.008,.259+j*.034,.007,.052,.017).rotation.x=-.49
    }
    if(f===4||f===2){
      const l=f===4?.185:.116;
      box(g,metal,.039*s,.013,-.619-l*.5,.02,.065,l);
      for(let j=0;j<5;j++)box(g,black,.052*s,.014,-.635-l*j/5,.009,.037,.013).rotation.x=.28
    }
    if(e.grade===2&&id){
      for(let j=0;j<4;j++){
        const vane=mesh(g,new T.ConeGeometry(.025,.147-j*.016,4),j%2?color:metal,.067*s,.021+j*.01,.254+j*.039);
        vane.rotation.x=1.02+j*.061;vane.scale.x=.5
      }
    }
  }
  box(mag,black,0,-.099,0,.09,.204,.149);box(mag,metal,0,-.21,0,.116,.022,.174);
  box(mag,black,0,-.221,0,.082,.012,.112);
  // Hollow angled foregrip, trigger and stock
  beam(g,steel,[0,-.044,-.449],[0,-.171,-.369],.042,.029);
  beam(g,metal,[0,-.171,-.369],[0,-.05,-.343],.043,.018);
  beam(g,black,[0,-.165,-.37],[0,-.043,-.396],.034,.023);
  beam(g,black,[0,-.035,.067],[0,-.222,.133],.073,.095);
  for(let j=0;j<6;j++)box(g,j===1?color:steel,0,-.099-j*.016,.087+j*.005,.078,.007,.093).rotation.x=-.29;
  beam(g,metal,[0,-.106,-.049],[0,-.106,.061],.023,.01);
  beam(g,steel,[0,-.044,.026],[0,-.088,.014],.01);

  tube(black,.301,.036,.23,.026);
  box(g,color,0,.05,(tail+.22)/2,.094,.048,tail-.22);
  box(g,black,0,-.04,tail,.083,.223,.038).rotation.x=-.085;
  for(const s of [-1,1]){
    const x=s*.032;
    beam(g,metal,[x,-.021,.189],[x,-.139,tail],.026);
    beam(g,steel,[x,.023,.264],[x,-.128,tail],.014);
    beam(g,color,[x,-.128,tail-.01],[x,.04,tail-.099],.021);
    if(f===3||f===4)box(g,metal,x,.077,tail-.088,.032,.022,.179)
  }
  polished(g,e);polished(mag,e);polished(bolt);
  const labelMat=materialMap(768,86,(c,w,h)=>{
    c.fillStyle='#131d29';c.fillRect(0,0,w,h);
    c.fillStyle='#8498ae';c.fillRect(0,0,w,4);c.fillRect(0,h-4,w,4);
    c.fillStyle='#ecf3fa';c.font='bold 53px Arial';c.fillText('M7   //   '+e.serial,22,63);
    c.fillStyle='#eacc7b';for(let i=0;i<24;i++)c.fillRect(431+i*12,18,3+(i%5),48)
  });
  labelMat.roughness=.3;labelMat.metalness=.35;
  for(let s of [-1,1])mesh(g,new T.PlaneGeometry(.151,.017),labelMat,.064*s,.052,-.072).rotation.y=PI/2*s;
  const tag=dragonTag(g,glow),chamber=group(g);
  const flare=unlit(0xff8223);
  for(let side of [-1,1]){
    box(chamber,flare,side*.073,.028,.011,.003,.026,.154);
    box(chamber,hot,side*.076,.028,.011,.004,.014,.126);
    for(let k=0;k<3;k++)box(chamber,steel,side*.08,.028,.046+k*.01,.004,.021,.005)
  }
  chamber.visible=false;
  const badge=group(g);
  if(id){
    const ribs=3+m;
    for(const s of [-1,1])for(let j=0;j<ribs;j++){
      const z=-.58+j*.285/ribs;
      const v=mesh(badge,new T.OctahedronGeometry(.021),j%2?metal:color,.072*s,.032,z);
      v.scale.set(.62,1+f*.18,1.7);v.rotation.x=(m-2.5)*.37;
      if(e.grade===2)beam(badge,light,[s*.074,.027,z],[s*.09,.07,z+.043],.006)
    }
    polished(badge)
  }
  if(!inGame)buildSight(g,e,-1);
  return {gun:g,mag,bolt,tag,chamber,tip,skin:e}
}

const examineLength=18.2;
const posesM=[
 // time, x, y, distance, elevation in screen plane, yaw, roll
 [0,.344,-.222,.61,0,.328,-.074],
 [1.2,.164,-.174,.714,.52,.88,-.44],
 [2.7,.052,-.108,.74,.84,1.34,-1.33],
 [3.9,.058,-.09,.72,.92,1.49,-2.74],
 [5.1,.11,-.108,.672,.77,1.41,.21],
 [8.3,.085,-.077,.706,.65,1.33,.14],
 [9.72,.076,-.052,.744,.032,1.55,-.12],
 [10.84,.092,-.031,.82,.018,1.51,-.17],
 [12.15,.111,-.102,.692,1.36,1.44,-.04],
 [13.68,.045,-.054,.655,1.53,1.5,.07],
 [15.92,.072,-.099,.716,1.43,1.62,-.093],
 [17.18,.151,-.151,.824,.67,1.11,.4],
 [18.2,.344,-.222,.61,0,.328,-.074]
];
function inspectM7(){
  const p=player,r=rig.root;
  rig.tag.rotation.x=Math.sin(t*3.7)*.21+p.kick;
  rig.chamber.visible=false;
  if(!p.inspect){rig.wasOpen=false;return}
  const sec=examineLength-p.inspect;
  let i=1;while(i<posesM.length-1&&sec>posesM[i][0])i++;
  const a=posesM[i-1],b=posesM[i],k=easeMotion((sec-a[0])/(b[0]-a[0])),v=j=>a[j]+(b[j]-a[j])*k;
  const mix=easeMotion(Math.min(sec,examineLength-sec)),pitch=v(4);
  r.position.lerp(V(v(1),v(2)+.008*Math.cos(sec*2),-v(3)*Math.max(1,1.6*H/W)),mix);
  const q=new T.Quaternion().setFromEuler(new T.Euler(.021*Math.sin(sec),v(5),-pitch,'ZXY'));
  q.multiply(new T.Quaternion().setFromAxisAngle(depthAxis,v(6)));
  r.quaternion.slerp(q,mix);
  rig.tag.rotation.x-=pitch*.83+.29*Math.sin(sec*5);
  const slide=easeMotion((sec-11.5)*2.8)*easeMotion((15.37-sec)*3);
  rig.bolt.position.z=.136*slide;rig.chamber.visible=slide>.53;
  rig.chamber.scale.z=.76+.21*Math.sin(sec*20);
  if(!rig.wasOpen&&slide>.53)play('reload');
  rig.wasOpen=slide>.53
}
function makeRange(){
  cases=[];cuttable=[];caseToast=null;
  raid={uniforms:[],stage:0,bosses:[],rooms:[],gates:[],prizes:[],read:null};
  scene.background=new T.Color(0x27323e);scene.fog=new T.FogExp2(0x576379,.012);
  scene.add(new T.HemisphereLight(0xe8f6ff,0x7b8998,1.98));
  const sun=new T.DirectionalLight(0xfff1da,1.75);sun.position.set(4,9,6);scene.add(sun);
  const base=group(scene),charcoal=0x263141,steel=0x697480,paintLine=0xffbd3e,roof=unlit(0xe2f7ff);
  const wall=(x,y,z,w,h,d)=>{
    box(base,charcoal,x,y,z,w,h,d);
    solids.push(new T.Box3(V(x-w/2,0,z-d/2),V(x+w/2,20,z+d/2)))
  };
  wall(0,4,-31,24,8,.4);wall(0,4,18,24,8,.4);
  for(const s of [-1,1])wall(s*12,4,-6,.4,8,49);
  box(base,0x303944,0,7.7,-6,24,.32,49);
  for(let row=0;row<16;row++){
    const z=16.5-3*row;
    for(let x=-10.5;x<=10.5;x+=3){
      box(base,(row%2?0x414b54:0x475159),x,-.11,z,2.985,.22,2.984);
      if(Math.abs(x)<10&&row%3!==2)box(base,roof,x,7.48,z,2.84,.05,2.85)
    }
    for(let s of [-1,1]){
      box(base,steel,s*11.73,3.5,z,.23,6.93,2.92);
      box(base,charcoal,s*11.45,2,z,.4,4,.22);
      box(base,0x344351,s*11.54,1.84,z,.24,2.97,2.47);
      box(base,paintLine,s*11.32,.56,z,.06,.083,2.9);
      box(base,ice,s*11.31,4.13,z,.09,.05,2.12);
      if(row%2===0)beam(base,steel,[s*11,4.5,z],[s*9,7.5,z],.23)
    }
    if(row%2===0)box(base,charcoal,0,7.2,z,24,.34,.3)
  }
  for(let z of [-29.8,8.2,15]){
    box(base,steel,0,5.34,z,24,.8,.5);
    box(base,roof,0,5.02,z+.28,23,.055,.052)
  }
  for(let j=0;j<6;j++){
    const x=-10+j*4;
    box(base,paintLine,x,.008,-10,.04,.011,39);
    box(base,metalBlack,x,1.51,6.2,.24,3,.42);
    solids.push(new T.Box3(V(x-.12,0,6),V(x+.12,3,6.4)));
    for(let i=0;i<6;i++)box(base,paintLine,x,.51+i*.24,6.42,.207,.11,.04).rotation.z=.42
  }
  for(let j=0;j<5;j++){
    const x=-8+j*4,dist=[20,10,5,15,35][j],z=12-dist;
    const f=soldier(scene,x,z);f.spawn=V(x,0,z);foes.push(f);
    sign(scene,'0'+(j+1)+'   /   '+dist+' M',x,4.31,8.53,3.46,.82,'#e7f3ff','#182432');
    sign(scene,'0'+(j+1),x,2.8,-30.72,3.36,2.1,'#8295a6','#2a3441');
    box(base,steel,x,.011,z,2.17,.02,1.5);
    box(base,ice,x,.025,z+.72,2.17,.014,.024);
    box(base,metalBlack,x,4.32,8.23,3.97,1.12,.45)
  }
  for(let i=0;i<46;i++)box(base,paintLine,-11.25+.5*i,.013,9.4,.32,.02,.083);
  sign(scene,'M7    /    TEST LAB',0,6.2,-30.72,9,1.49);
  bake(base);bake(base,true)
}

function rangeTick(){
  const p=player;
  p.stock=3;p.skillCD.fill(0);p.ultCD=p.grenCD=0;p.hp=p.maxHp;p.kits=3;
  helper.cool=0;if(!pilot.ride&&!pilot.folding)pilot.used=false;
  if(p.pos.y>6.8){p.pos.y=6.8;p.vy=Math.min(0,p.vy)}
  for(const f of foes){
    if(f.hp<=0&&t>=f.restore){f.hp=f.maxHp;f.root.visible=true;f.burn=0}
    f.root.position.copy(f.spawn)
  }
}
function rangeImpact(f,dmg,head){
  const a=training;
  a.hits++;a.last=Math.round(dmg);a.total+=dmg;a.head=head;a.at=t;
  if(f.hp<=0){a.down++;f.restore=t+.86;f.root.visible=false}
}
function rangeHUD(){
  ctx.save();ctx.scale(scale,scale);
  const w=W/scale,h=H/scale,m=w/2,n=h/2,a=training,p=player;
  if(p.inspect){
    rect(m-144,h-65,288,42,ink);
    label(gunName()+'   /   H  收起检视',m,h-44,17,cyan,'center')
  }else{
    rect(24,24,297,105,ink);rect(24,24,4,105,cyan);
    label('训练靶场    /    '+operators[cfg.op],43,47,18,cyan);
    label('命中 '+a.hits+'    击倒 '+a.down+'    总伤害 '+Math.round(a.total),43,79,15);
    label('Tab 换枪 / 干员     N 重置     Esc 暂停',43,108,14,yellow);
    cross(m,n);
    if(t-a.at<.65)label((a.head?'暴击  ':'')+a.last,m+39,n-30,23,a.head?yellow:cyan);
    rect(w-276,h-91,251,65,ink);
    label(p.knife?knifeNames[chosenKnife()]:gunName()+'   '+p.ammo+' / ∞',w-258,h-67,17);
    label(p.reload?'装填中…':'H 检视   R 装填   3 切刀   T 视角',w-258,h-42,13,cyan);
    rect(w-232,24,208,162,ink);
    specialties[cfg.op].forEach(([name],i)=>label(tacticalKeys[i]+'     '+name,w-213,47+i*26,15,cyan));
    label('Q 机甲   E 磁弹   V 喷气',w-213,151,14);
    label('Y 驾驶   F 电钻   技能无冷却',w-213,172,13,yellow);
    if(notifyTime>0)label(notice,m,n+76,16,yellow,'center')
  }
  ctx.restore()
}

function rangePanel(test=null){
  if(!training)training={before:{op:cfg.op,gun:cfg.gun,third,second},skin:collection.equipped};
  release();mode='fitting';
  if(document.pointerLockElement)document.exitPointerLock();
  $('screen').hidden=true;$('labConfig').hidden=false;
  const select=$('labWeapon');
  const option=(key,name)=>'<option value="'+key+'">'+name+'</option>';
  select.innerHTML=option(0,'M7 · 冰龙　 /　参考款')+guns.map((s,i)=>option(-1-i,s)).join('')+
    collection.owned.slice().reverse().map(id=>option(id,'已获得　'+edition(id).name)).join('')+
    Array.from({length:poolSize},(_,k)=>k+1).filter(id=>!collection.owned.includes(id)).map(id=>option(id,grades[edition(id).grade]+'　/　'+edition(id).name)).join('');
  select.value=String(test??(cfg.gun?-1-cfg.gun:training.skin));
  training.op=cfg.op;
  renderOps()
}
function renderOps(){
  $('labOps').innerHTML=operators.map((name,i)=>'<button data-op="'+i+'" aria-pressed="'+(training.op===i)+'">'+name+'</button>').join('')+
    '<p>'+specialties[training.op].map(([name],i)=>tacticalKeys[i]+' '+name).join('　 ')+'</p>'
}
function enterRange(id,op){
  cfg.gun=id<0?-1-id:0;training.skin=id;cfg.op=op;
  $('labConfig').hidden=true;third=second=false;
  begin(true);
  if(mode!=='play'){exitRange();$('error').textContent='靶场加载失败'}
}
function exitRange(){
  release();const old=training.before;cfg.op=old.op;cfg.gun=old.gun;third=old.third;second=old.second;
  training=null;mode='menu';$('labConfig').hidden=true;$('screen').hidden=false;mixMusic();lobby()
}
function disposeStudio(g){
  g.traverse(o=>{
    if(!o.isMesh)return;
    if(o.geometry!==cube)o.geometry.dispose();
    if(o.material.map)o.material.map.dispose();
    if(o.material.vertexColors||o.material.transparent)o.material.dispose()
  })
}
function buildCarousel(){
  const world=new T.Scene(),cam=new T.PerspectiveCamera(39,1,.02,55),ring=group(world),base=group(world),lid=group(world);
  const frame=group(world),steel=0x4c5967,dark=0x121b25,trim=0xd7bd85,bar=unlit(0x4cfadc);
  world.fog=new T.FogExp2(0x0c1a27,.07);
  world.add(new T.HemisphereLight(0xaccfe9,0x49506b,1.18));
  const key=new T.DirectionalLight(0xfff4e5,2.6);key.position.set(2,5,2);world.add(key);
  const rim=new T.DirectionalLight(0x9ed7ff,2.2);rim.position.set(-4,1,-3);world.add(rim);
  const lamp=new T.PointLight(0xc0eaff,7,9);lamp.position.set(0,3.1,.5);world.add(lamp);
  cyl(base,0x070c13,0,-.58,0,8,.28,64);
  for(const [r,y,c] of [[3.52,-.38,dark],[3.45,-.33,steel],[3.39,-.32,dark],[2.56,-.21,steel],[2.48,-.19,dark],[2.03,-.12,steel],[1.99,-.104,dark],[1.87,-.069,steel],[1.69,-.064,0x141d27]]){
    cyl(base,c,0,y,0,r,.086,96)
  }
  for(let j=0;j<156;j++){
    const a=j*2*PI/156;
    box(base,steel,1.96*Math.sin(a),-.027,1.96*Math.cos(a),.023,.051,.134).rotation.y=a;
  }
  for(let j=0;j<24;j++){
    const x=group(base);x.rotation.y=j*PI/12;
    box(x,0x222e3c,0,.003,1.785,.428,.064,.145);
    box(x,j%2?bar:steel,0,.041,1.786,.14,.012,.027);
    for(let s of [-1,1])cyl(x,steel,.15*s,.041,1.786,.02,.021,6);
    box(x,steel,0,-.346,4.96,1.21,.06,2.55);
    if(j<4||j>20)continue;
    box(x,dark,0,1.3,6.1,1.54,4,.31);
    for(let k=0;k<4;k++)box(x,steel,0,k*.64,5.93,1.42,.041,.085);
    if(!(j%2))box(x,bar,0,.12,5.935,.512,.02,.042)
  }
  for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){
    if(j*j+k*k>10)continue;
    const x=j*.413,z=k*.407;
    box(base,(k+j)%2?0x2c3c4c:0x3a4754,x,.008,z,.402,.045,.396);
    box(base,dark,x-.126,.034,z+.112,.103,.012,.022);
    box(base,steel,x+.161,.036,z-.146,.034,.015,.038)
  }
  for(let j=0;j<10;j++){
    const pod=group(ring);pod.rotation.y=j*PI/5+PI/10;
    box(pod,dark,0,-.173,2.93,.715,.212,.761);
    box(pod,steel,0,-.052,2.93,.622,.04,.667);
    const socket=group(pod,0,0,2.93);
    cyl(socket,0x161b24,0,.553,0,.215,1.19,6,.267);
    for(let side=0;side<6;side++){
      const wing=group(socket);wing.rotation.y=side*PI/3;
      const shape=new T.Shape([[-.105,.096],[.105,.096],[.113,1.031],[0,.892],[-.113,1.031]].map(p=>new T.Vector2(...p)));
      const plate=mesh(wing,new T.ExtrudeGeometry(shape,{depth:.019,bevelThickness:.009,bevelSize:.009,bevelSegments:2}),trim,0,0,.209);
      plate.rotation.x=.035;
      beam(wing,0xffe5a4,[0,.903,.261],[.109,1.046,.261],.012);
      beam(wing,0xffe5a4,[0,.903,.261],[-.109,1.046,.261],.012)
    }
    cyl(socket,trim,0,1.152,0,.259,.021,6);
    cyl(socket,dark,0,1.18,0,.233,.049,6);
    cyl(socket,steel,0,1.207,0,.167,.015,6)
  }
  for(let j=0;j<8;j++){
    const vane=group(lid);vane.rotation.y=j*PI/4;
    mesh(vane,new T.CylinderGeometry(1.707,1.707,.088,16,1,false,0,PI/4-.009),j%2?dark:0x25313e,0,.114,0);
    box(vane,steel,.013,.165,.969,.014,.015,1.414);
    box(vane,bar,.15,.168,1.511,.229,.012,.013)
  }
  polished(lid);polished(ring);polished(base);
  const scan=box(world,bar,0,.58,0,3.12,.01,.021);
  const aura=mesh(world,new T.CylinderGeometry(.68,2.13,4.6,48,1,true),new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.54,.76,1.,.095*v.y*(1.+.11*sin(v.x*232.)));}'
  }),0,2.4,0);
  return {world,cam,base,ring,lid,frame,scan,aura,lamp,key,rim}
}
function previewEdition(n){
  const a=market;
  if(a.id!==n){
    disposeStudio(a.frame);a.frame.clear();a.id=n;
    const center=group(a.frame,0,.04,.2);
    a.model=makeM7(center,n)
  }
  const e=a.model.skin,grade=e.grade;
  $('editionCode').textContent='M7    /    '+(n?'NO. '+e.serial:'STANDARD');
  $('editionName').textContent=e.name;
  $('rarity').textContent=n?grades[grade]:'免费参考款';
  $('foundry').style.setProperty('--grade',n?gradeColors[grade]:'#79e9ff');
  $('equipM').textContent=collection.equipped===n&&cfg.gun===0?'已装备':'装备这把枪';
  $('equipM').disabled=collection.equipped===n&&cfg.gun===0;
  $('credit').textContent='虚拟余额　'+(poolSize-collection.owned.length)+' 元';
  $('roll').disabled=collection.owned.length===poolSize;
  $('rackTitle').textContent='我的枪皮　 /　'+collection.owned.length+' 份收藏';
  $('shelf').innerHTML=[0,...collection.owned.slice().reverse()].map(k=>{
    const d=edition(k);
    return '<button data-skinid="'+k+'" aria-pressed="'+(n===k)+'" style="--tone:'+gradeColors[d.grade]+'"><i style="background:#'+d.paint[1].toString(16).padStart(6,'0')+'"></i>'+d.name+'</button>'
  }).join('')+'<button data-skinid="-1">恢复钻石流光</button>';
  const counts=[0,0,0];for(let k=1;k<=poolSize;k++)if(!collection.owned.includes(k))counts[edition(k).grade]++;
  const left=poolSize-collection.owned.length;
  $('rollTip').textContent=left?'不重复抽取　'+counts.map((k,i)=>grades[i]+' '+(k/left*100).toFixed(1)+'%').join('　'):'全系列已集齐'
}
function studioPose(a,time){
  const {cam,ring,base,lid,frame,scan,lamp,aura}=a;
  const sec=a.spinning?time:22.5,display=sec>=21.8;
  const push=easeMotion((sec-10.45)/2.43),turn=easeMotion((sec-5.02)/5.36);
  ring.visible=base.visible=aura.visible=!display;
  lid.visible=sec<11.63;lid.scale.setScalar(1-easeMotion((sec-10.45)/1.18));
  ring.rotation.y=turn*PI*4.8;
  ring.position.y=-1.45*(1-easeMotion(sec/2));
  frame.visible=sec>=11;scan.visible=sec>13.1&&sec<19.7;
  scan.position.z=1.26*Math.sin((sec-13.1)*1.42);
  const rise=easeMotion(sec/3.3);
  lamp.intensity=display?1.35:.12+6*rise;
  a.key.intensity=display?2.6:.25+1.26*rise;
  a.rim.intensity=display?2.2:.22+1.35*rise;
  a.world.fog.density=display?.07:.046;
  a.model.tag.rotation.x=.14*Math.sin(time*3);
  if(!display){
    cam.position.set(1.07*push,3.13+1.04*push,7.93-1.14*easeMotion(sec/5)-4.32*push);
    cam.lookAt(0,.32,.05);frame.position.set(0,.29,0);frame.rotation.set(-PI/2,PI/2,-.04,'XYZ');
    frame.scale.setScalar(2.04)
  }else{
    cam.position.set(0,.12,Math.max(2.17,3.77/cam.aspect));cam.lookAt(0,0,0);
    frame.position.set(0,.102,0);frame.scale.setScalar(1.29);
    frame.rotation.set(-.12+.042*Math.sin(time*.76),1.32+.1*Math.sin(time*.57)+a.drag,-.124,'ZXY')
  }
  const s=$('spinText');
  s.textContent=sec<2?'':sec<5.1?'› › › › ›':sec<10.7?'':sec<13.5?'':sec<16.1?'NO.  '+String(Math.floor((sec*96157)%99999)).padStart(5,'0'):sec<18?'NO.  '+a.model.skin.serial:display?'':grades[a.model.skin.grade]+'　 /　'+a.model.skin.serial;
  $('foundry').classList.toggle('scanMode',sec>13.5&&sec<21.8);
  $('foundry').classList.toggle('spinMode',!display)
}

let showroom;
function spinFinish(){
  market.spinning=false;market.start=performance.now();market.drag=0;play('click');
  $('foundry').classList.remove('spinMode','scanMode')
}
function startDraw(){
  if(!market||market.spinning)return;
  let id;
  try{id=drawEdition()}catch{$('rollTip').textContent='本机保存失败，本次未扣款';return}
  if(id===null)return;
  wakeSound();previewEdition(id);
  market.spinning=true;market.cue=-1;market.start=performance.now();market.drag=0;
  $('foundry').classList.add('spinMode');play('reload')
}
function openShop(){
  if(market)return;
  $('foundry').hidden=false;
  if(!showroom){
    showroom=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
    $('turntable').appendChild(showroom.domElement);
    showroom.domElement.onpointerdown=e=>{
      if(!market||market.spinning)return;
      e.target.setPointerCapture(e.pointerId);market.grab=e.clientX
    };
    showroom.domElement.onpointermove=e=>{
      if(!market||market.grab==null)return;
      market.drag+=(e.clientX-market.grab)*.009;market.grab=e.clientX
    };
    showroom.domElement.onlostpointercapture=()=>{if(market)market.grab=null}
  }
  const a=market=Object.assign(buildCarousel(),{drag:0,start:performance.now()});
  previewEdition(Math.max(0,collection.equipped));openPool(1);
  function frame(now){
    if(a!==market)return;
    const sec=(now-a.start)/1000;
    if(a.spinning){
      if(sec>=21.8)spinFinish();
      else{
        const cue=sec<5?0:sec<10.65?1:sec<13.4?2:sec<18?3:4;
        if(cue!==a.cue){if(cue)play(['','boost','reload','click','boost'][cue]);a.cue=cue}
      }
    }
    if(a.width!==innerWidth||a.height!==innerHeight){
      a.width=innerWidth;a.height=innerHeight;
      showroom.setSize(a.width,a.height,false);a.cam.aspect=a.width/a.height;a.cam.updateProjectionMatrix()
    }
    if(a.pool)poolFrame(a,now);else{studioPose(a,sec);showroom.render(a.world,a.cam)}
    requestAnimationFrame(frame)
  }
  frame(performance.now())
}
function closeShop(){
  if(!market)return;
  if(market.pool)exitPool();
  disposeStudio(market.world);market=null;$('foundry').hidden=true;
  $('foundry').classList.remove('spinMode','scanMode');lobby()
}
function equipM7(id){
  if(id>0&&!collection.owned.includes(id))return;
  const next={...collection,equipped:id};
  try{
    localStorage.setItem(collectionKey,JSON.stringify(next));
    collection=next;cfg.gun=0;localStorage.setItem(saveName,JSON.stringify(cfg));
    play('click');closeShop()
  }catch{$('rollTip').textContent='无法在本机保存配装'}
}
function setupFoundry(){
  setupPools();
  $('shopOpen').onclick=openShop;$('labOpen').onclick=()=>rangePanel();
  $('labOps').onclick=e=>{const b=e.target.closest('[data-op]');if(b){training.op=+b.dataset.op;renderOps()}};
  $('labGo').onclick=()=>enterRange(+$('labWeapon').value,training.op);
  $('labBack').onclick=exitRange;
  $('roll').onclick=startDraw;$('skipSpin').onclick=spinFinish;
  $('tryM').onclick=()=>{const n=market.id;closeShop();rangePanel(n)};
  $('equipM').onclick=()=>equipM7(market.id);
  $('shopBack').onclick=closeShop;
  $('shelf').onclick=e=>{
    const b=e.target.closest('[data-skinid]');if(!b||market.spinning)return;
    const k=+b.dataset.skinid;
    if(k===-1)equipM7(-1);else{market.drag=0;previewEdition(k)}
  }
}
