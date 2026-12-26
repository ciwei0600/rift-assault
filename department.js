'use strict';
const team=[
  ['突击','玫瑰镜','捏碎玫瑰镜，疾跑 8 秒','C 上膛后再按，间隔 2 秒发射三次','B 飞行　Shift 滑铲','#ffbd45'],
  ['工程','轨道护盾','护盾补至 80 点，持续充能 9 秒','F 按住锯开补给箱和集装箱','Q 召唤白色机甲','#74e8ff'],
  ['医疗','潮汐修复','立即回复 60 点生命，持续治疗 8 秒','每秒再回复 5 点生命','F 按住锯切掩体','#6dffd1'],
  ['防御','堡垒壁垒','增加 120 点护盾，持续减伤 10 秒','生效期间受到的伤害减半','F 按住锯切掩体','#ffab55'],
  ['侦察','夜幕追猎','15 秒内主武器伤害提高 50%','Z 移形　J 静默护甲','F 按住锯切掩体','#d591ff'],
  ['火力','烈焰超载','主武器 9 秒不耗弹，射速提升','启动时立即补满弹匣','F 按住锯切掩体','#ff7060'],
  ['重装爆破','蜂群护航','部署炸弹无人机拦截威胁','Z 炸弹机械狗','J 爆破护甲','#ffda47']
];
const photos=['assets/op0.png','assets/op1.png','assets/op2.png','assets/op3.png','assets/op4.png','assets/op5.png',''];
const stockPhotos=photos.slice();
function teamLobby(){
  const id=cfg.op,[role,skill,desc,sub,extra,tint]=team[id];
  $('screen').classList.toggle('custom',id>1||funds.levels[id]>1||!!kitBits(id));
  $('recruit').src=photos[id];$('recruit').style.background='radial-gradient(ellipse at 57% 44%,'+tint+'65,#101d30 65%)';
  $('profile').innerHTML='<b>'+operators[id]+'</b>'+role+'　/　'+skill+'<br><small>'+shortSkills(id)+'<br>Y　驾驶机甲 · 限时 60 秒</small>';
  return '<div><div class="pick-label">特战部门<small>选择干员　·　升级皮肤</small></div><div class="picks"><button id="department" type="button"><img src="'+photos[id]+'"><span><b>'+operators[id]+'　/　'+role+'</b><small>'+skill+'</small></span><strong>干员 / 皮肤　❯</strong></button></div></div>'
}
function showTeam(){
  updatePortraits();skinControls();
  $('departmentPage').hidden=false;
  $('roster').innerHTML=team.map(([role,skill,desc,sub,extra,tint],id)=>
    '<article style="--tint:'+tint+'"><button data-op="'+id+'" aria-pressed="'+(cfg.op===id)+'"><img src="'+photos[id]+'"><em>0'+(id+1)+'　'+role+'</em><div><b>'+operators[id]+'</b><strong>'+(id===6&&!funds.gold?'兑换 500 万':cfg.op===id?'当前出战':'选择')+'</strong><small>'+mechNames[id]+'机甲'+(id===6?'　·　生命 '+(180+20*soulLevel())+'　火力 ×'+((17+soulLevel())/10):'')+'</small><span>'+shortSkills(id)+'</span></div></button>'+skinButton(id)+'</article>'
  ).join('')+'<article style="--tint:#61caff">'+partnerCard()+skinButton(7)+'</article>'
}
function setupTeam(){
  $('roster').onclick=e=>{
    const upgrade=e.target.closest('[data-skin]');
    if(upgrade){if(!upgrade.disabled)buyUpgrade(Number(upgrade.dataset.skin));return}
    const btn=e.target.closest('[data-op]');if(!btn)return;
    const id=Number(btn.dataset.op);
    if(id===6&&!funds.gold){buyUpgrade(8);return}cfg.op=id;
    try{localStorage.setItem(saveName,JSON.stringify(cfg))}catch{}
    $('departmentPage').hidden=true;lobby();play('click')
  };
  $('teamBack').onclick=()=>$('departmentPage').hidden=true
}
function activateTeam(p){
  const id=cfg.op;
  p.effect=[0,9,8,10,15,9,9][id];
  if(id===6){p.shield=Math.min(420,p.shield+150);launchPet(1)}
  if(id===1){p.chargeNext=t+1;p.shield=Math.max(p.shield,80)}
  if(id===2){p.hp=Math.min(100,p.hp+60);p.healAt=t+1;p.heals=8}
  if(id===3)p.shield=Math.min(280,p.shield+120);

  if(id===5){p.ammo=MAG;p.reload=p.shot=0}
  play('boost');report(team[id][1]+'　·　已启动')
}
function fitSuit(parent,key,id=cfg.op,bits=kitBits(id)){
  if(bits)applyPrize(parent,key,id,bits);
  if(id===6){soulSuit(parent,key);return}
  const cacheKey=id+':'+key+':'+(bits&128);
  if(suitLib.world!==scene){suitLib.world=scene;suitLib.meshes.clear()}
  if(suitLib.meshes.has(cacheKey)){parent.add(suitLib.meshes.get(cacheKey).clone());return}
  const [verts,parts]=suitData[id===7?1:id][key],positions=[],colors=[],smooth=[];
  for(const [color,indices] of parts){
    const c=new T.Color('#'+color.replace('+',''));
    if(bits&128)prizePalette(c,color,id);
    if(id===7&&['EDF6FF','8FA8CE','+33DEFF'].includes(color))c.set(color==='EDF6FF'?0x1b4d72:0x75ddff);
    if(color.startsWith('+'))c.multiplyScalar(2.25);
    for(const i of indices){
      positions.push(verts[i*3]*.0001,verts[i*3+1]*.0001,verts[i*3+2]*.0001);
      colors.push(c.r,c.g,c.b);smooth.push(i)
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const normals=g.attributes.normal,average=new Map(),v=V();
  for(let i=0;i<smooth.length;i++){
    if(!average.has(smooth[i]))average.set(smooth[i],V());
    average.get(smooth[i]).add(v.fromBufferAttribute(normals,i))
  }
  average.forEach(n=>n.normalize());
  for(let i=0;i<smooth.length;i++){
    const fn=v.fromBufferAttribute(normals,i),nn=average.get(smooth[i]);
    if(fn.dot(nn)>.71)fn.lerp(nn,.86).normalize();
    normals.setXYZ(i,fn.x,fn.y,fn.z)
  }
  const material=new T.MeshStandardMaterial({vertexColors:true,metalness:.32,roughness:.44});
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 suitLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n suitLocal=position;');
    shader.fragmentShader='varying vec3 suitLocal;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      vec3 grain=fract(floor(suitLocal*460.)*vec3(.1327,.1591,.1713));
      grain+=dot(grain,grain.zxy+25.3);
      float fleck=fract((grain.x+grain.z)*grain.y);
      float fabric=1.-smoothstep(.02,.11,dot(diffuseColor.rgb,vec3(.33)));
      diffuseColor.rgb*=.91+fleck*.16;
      roughnessFactor+=fabric*.29+fleck*.14-.07;
    `).replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor*=1.-fabric*.83;').replace('#include <opaque_fragment>',`
      vec3 eyeDir=normalize(vViewPosition);
      float edge=pow(max(0.,1.-max(0.,dot(normal,eyeDir))),3.);
      vec3 refl=reflect(-eyeDir,normal);
      float gleam=pow(max(0.,dot(refl,normalize(vec3(.49,.71,.42)))),12.);
      float strip=pow(max(0.,1.-abs(refl.y-.34+refl.x*.19)),17.);
      outgoingLight+=diffuseColor.rgb*(.23+gleam*.6);
      outgoingLight+=(.042*strip+.11*gleam+.064*edge)*vec3(.73,.86,1.)*(1.-fabric*.63);
      #include <opaque_fragment>
    `)
  };
  const part=mesh(parent,g,material,0,0,0);suitLib.meshes.set(cacheKey,part)
}

const suitLib={world:null,meshes:new Map()};
const unitTrim=[0xefad37,0xdce6ef,0x41a88d,0xde8840,0x966ccb,0xbd4245,0xf7bf31];
const mechNames=['金骸','白翼','潮卫','重垒','夜枭','熔甲','金锯'];
function tacticalRig(parent,heavy){
  const g=group(parent),trim=unitTrim[cfg.op],strap=0x242932,canvas=cfg.op===1?0x596878:0x373c3c;
  for(const s of [-1,1]){
    beam(g,strap,[s*.245,.672,-.189],[s*.303,.155,-.182],.047,.043);
    box(g,iron,s*.275,.431,-.21,.063,.07,.022);
    box(g,strap,s*.275,.43,-.226,.036,.036,.013);
    for(let j=0;j<3;j++){
      const x=s*(.127+j*.083);
      box(g,canvas,x,.089,.221,.079,.166,.088);
      box(g,strap,x,.119,.264,.081,.063,.028);
      cyl(g,iron,x,.111,.283,.009,.009,8).rotation.x=PI/2
    }
    for(let j=0;j<4;j++)box(g,strap,s*.291,.37+j*.066,.423,.088,.015,.016);
    box(g,strap,s*.181,.52,.438,.038,.369,.043);
    for(let y of [.426,.626])box(g,iron,s*.181,y,.463,.053,.031,.014);
    if(heavy)for(let i=0;i<3;i++){
      cyl(g,iron,s*.249,.288,.218+i*.036,.023,.27);
      cyl(g,trim,s*.249,.422,.218+i*.036,.026,.052)
    }
  }
  box(g,strap,-.221,.623,.311,.126,.167,.112);
  cyl(g,iron,-.227,.716,.31,.024,.077);
  beam(g,0x15181c,[-.227,.743,.31],[-.272,.965,.357],.012);
  if(cfg.op===2){
    box(g,white,.003,.529,.472,.152,.157,.034);
    for(const [w,h] of [[.122,.038],[.038,.122]])box(g,crimson,0,.53,.495,w,h,.018)
  }
  if(cfg.op===3||cfg.op===5)for(let i=0;i<3;i++){
    const x=(i-1)*.073;
    cyl(g,iron,x,.47,.478,.034,.204);
    cyl(g,trim,x,.515,.478,.036,.077);
    cyl(g,strap,x,.597,.478,.022,.049)
  }
  if(cfg.op===4)for(let s of [-1,1])beam(g,trim,[s*.17,.534,.404],[s*.34,.781,.392],.022);
  bake(g)
}
