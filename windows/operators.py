"""Build six segmented hard-surface suits, game meshes and roster portraits in Blender 4.2."""
import bpy,bmesh,math,json,sys
from mathutils import Vector,Euler,Matrix
from pathlib import Path
root=Path(__file__).parent.parent
sys.path.insert(0, str(root))
from portrait_privacy import strip_metadata
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
colors=[('413C3B','F4A832','FFBB38'),('EDF6FF','8FA8CE','33DEFF'),('C9F3E5','187975','41FFBA'),('344457','D78737','FF9622'),('282740','805AB7','DF73FF'),('461C2B','D63C32','FF624A')]
names=['Red Wolf','Wyvern','Tide','Bastion','Nightfall','Wildfire']
D='151B26';K='070E18';S='69768A';W='EBFCFF'
materials={}
def material(c):
    if c not in materials:
        light=c.startswith('+')
        rgb=tuple((x/255)**2.2 for x in bytes.fromhex(c.lstrip('+')))+(1,)
        m=bpy.data.materials.new(c);m.diffuse_color=rgb;m.use_nodes=True
        bs=m.node_tree.nodes.get('Principled BSDF')
        bs.inputs['Base Color'].default_value=rgb
        bs.inputs['Metallic'].default_value=.63 if not light else .12
        bs.inputs['Roughness'].default_value=.29
        if light:
            bs.inputs['Emission Color'].default_value=rgb
            bs.inputs['Emission Strength'].default_value=4
        materials[c]=m
    return materials[c]
def part(c,loc,dims,bevel=.009,rot=(0,0,0),form=0):
    bm=bmesh.new()
    if form==1:bmesh.ops.create_uvsphere(bm,u_segments=16,v_segments=10,radius=.5)
    elif form==2:bmesh.ops.create_cone(bm,cap_ends=True,segments=12,radius1=.5,radius2=.5,depth=1)
    else:bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts:
        if form==3:
            v.co.x*=1+.56*v.co.z
            v.co.y*=1+.32*v.co.z
        v.co=Vector(a*b for a,b in zip(v.co,dims))
    if form!=1 and bevel:
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(bevel,min(dims)*.28),segments=1,affect='EDGES')
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    data=bpy.data.meshes.new(key);bm.to_mesh(data);bm.free()
    obj=bpy.data.objects.new(key,data);coll.objects.link(obj);obj.location=Vector(loc)+anchor+Vector((index*1.67,0,0));obj.rotation_euler=rot;data.materials.append(material(c))
    objects.append((key,obj,anchor,c))
    if form==1:
        for p in data.polygons:p.use_smooth=True
def orb(c,p,d,rot=(0,0,0)):part(c,p,d,0,rot,1)
def plate(c,p,d,rot=(0,0,0)):part(c,p,d,.018,rot,3)
def disc(c,p,d):part(c,p,d,.004,(math.pi/2,0,0),2)
def joint(k,x,y,z):
    global key,anchor
    key=k;anchor=Vector((x,y,z))
result=[];collections=[]
for index,(A,B,L) in enumerate(colors):
    coll=bpy.data.collections.new(names[index]);scene.collection.children.link(coll);collections.append(coll)
    objects=[];E='+'+L
    joint('head',0,.054,.846)
    orb(D,(0,0,.035),(.411,.396,.445))
    orb(A if index else 'B3A18A',(0,-.02,.124),(.426,.435,.327))
    plate(D,(0,.099,-.056),(.316,.225,.26))
    plate(B,(0,-.196,.071),(.294,.067,.151))
    for i in [-1,0,1]:part(E,(0,-.234,.06+i*.029),(.17-.028*abs(i),.008,.009))
    for s in [-1,1]:
        part(D,(s*.199,0,.019),(.209,.198,.082),.017,(0,math.pi/2,0),2)
        part(B,(s*.235,0,.019),(.139,.139,.039),.005,(0,math.pi/2,0),2)
        part(K,(s*.257,0,.019),(.088,.088,.019),.005,(0,math.pi/2,0),2)
        part(E,(s*.266,0,.019),(.057,.057,.015),.002,(0,math.pi/2,0),2)
        plate(A,(s*.152,.108,-.049),(.095,.21,.21),(.22,s*.22,-s*.19))
        part(B,(s*.15,.17,-.097),(.042,.155,.046),.01,(.46,0,s*.33))
        if index==1 or index==4:
            plate(A if index==1 else B,(s*.16,.001,.216),(.065,.131,.292),(.36,s*.34,0))
            part(E,(s*.158,.075,.211),(.019,.018,.186),(.004),(.36,s*.34,0))
        elif index==2 or index==5:
            part(D,(s*.174,-.098,.196),(.046,.05,.227),.01,(-.23,s*.15,0))
            part(E,(s*.188,-.065,.301),(.039,.04,.032))
    if index==0:
        orb(B,(0,.161,.02),(.322,.171,.291))
        plate(B,(0,.18,-.09),(.222,.115,.135))
        for s in [-1,1]:
            orb(K,(s*.071,.237,.042),(.122,.043,.071),(0,-s*.25,0))
            part(E,(s*.072,.257,.043),(.062,.009,.012),.002,(0,-s*.22,0))
            plate(B,(s*.076,.231,.092),(.17,.069,.055),(0,-s*.34,0))
            plate(B,(s*.11,.205,-.025),(.078,.061,.074),(0,s*.45,0))
        plate(K,(0,.245,-.015),(.041,.02,.055))
        for i in range(-3,4):part('FFC768',(i*.026,.239,-.096),(.021,.034,.071-abs(i)*.006))
        for i in range(-4,5):part('CEBCA4',(i*.037,.015,.237-i*i*.003),(.038,.231,.097),.01,(.33,0,0),3)
    else:
        orb(K,(0,.14,.044),(.392,.209,.255))
        orb(['','956335','1D827D','AA4121','403365','AB2F25'][index],(0,.167,.059),(.357,.176,.198))
        for s in [-1,1]:
            part(A,(s*.108,.185,.156),(.224,.139,.075),.018,(0,-s*.22,-s*.22))
            part(E,(s*.079,.251,.084),(.163,.019,.017),.004,(0,-s*.16,-s*.21))
        plate(B,(0,.179,-.079),(.186,.123,.141),(.18,0,0))
        for i in range(3):part(K,(0,.245-i*.003,-.047-i*.032),(.128-i*.015,.013,.014))
        if index==3:
            plate(A,(0,.017,.225),(.386,.379,.147))
            for i in range(-2,3):part(B,(i*.065,.14,.255),(.029,.196,.083),.006,(.21,0,0))
        if index==4:
            for i in [-1,0,1]:
                disc(K,(i*.107,.239,.064),(.108,.108,.071));disc(E,(i*.107,.281,.064),(.068,.068,.022))
        if index==5:
            for s in [-1,1]:
                disc(D,(s*.129,.213,-.085),(.122,.122,.121));disc(B,(s*.129,.271,-.085),(.113,.113,.031));disc(K,(s*.129,.29,-.085),(.076,.076,.013))
    joint('chest',0,0,0)
    plate(D,(0,0,.397),(.59,.381,.59))
    part(D,(0,0,.712),(.277,.276,.216),.015,form=2)
    for i in range(4):plate(A,(0,.193,.142+i*.071),(.358+i*.036,.1,.082))
    for s in [-1,1]:
        plate(A,(s*.172,.164,.508),(.347,.202,.293),(-.16,-s*.19,-s*.22))
        part(B,(s*.157,.286,.573),(.306,.049,.046),.01,(0,-s*.33,-s*.22))
        part(E,(s*.186,.291,.543),(.149,.024,.013),.003,(0,-s*.33,-s*.22))
        part(A,(s*.263,.017,.659),(.144,.431,.127),.02,(-.22,s*.3,0))
        for j in range(3):part(S,(s*.297,.214,.409+j*.047),(.099,.054,.021),.006,(0,-s*.17,0))
        for j in [0,1]:
            part(D,(s*(.177+.099*j),.198,.269),(.096,.109,.195),.014,(0,0,-s*.27))
            part(B,(s*(.177+.099*j),.252,.29),(.072,.018,.046))
        part(A,(s*.259,-.272,.488),(.226,.248,.458),.033,(0,-s*.15,0))
        for j in range(4):part(B,(s*.26,-.403,.345+j*.066),(.178,.034,.034),.007,(0,-s*.15,0))
    part(D,(0,-.277,.491),(.381,.24,.51),.045)
    plate(A,(0,-.392,.482),(.35,.074,.454))
    for s in [-1,1]:part(B,(s*.101,-.436,.491),(.055,.046,.332),.01,(0,s*.22,0))
    for j in range(3):part(E,(0,-.442,.367+j*.054),(.152-j*.028,.016,.018))
    disc(D,(0,.259,.507),(.171,.171,.06))
    if index==0:
        for j in range(17):
            a=j*2.4;r=.067*j/16
            orb(B,(r*math.cos(a),.323-r*.5,.507+r*math.sin(a)),(.048,.036,.083),(0,-a,0))
    elif index==2:
        for w,h in [(.131,.038),(.038,.131)]:part(E,(0,.297,.507),(w,.017,h))
    else:
        disc(B,(0,.295,.507),(.136,.136,.033));disc(E,(0,.314,.507),(.087,.087,.013))
    for s in [-1,1]:
        joint('left' if s<0 else 'right',.38*s,0,.606)
        orb(D,(0,0,-.129),(.28,.298,.489))
        for j in range(3 if index==3 else 2):
            plate(A,(s*(.034+.023*j),0,.044-.099*j),(.336,.375,.173),(.06,-s*.21,0))
            part(B,(s*(.052+.026*j),.183,.057-.099*j),(.252,.028,.031),.005,(0,s*.13,0))
        part(E,(s*.04,-.195,.031),(.211,.025,.026))
        part(B,(s*.172,-.009,-.074),(.039,.209,.122),.009,(0,s*.19,0))
        side='L' if s<0 else 'R'
        joint('fore'+side,.38*s,0,.244)
        part(D,(0,0,-.156),(.187,.209,.334),.031)
        plate(A,(.021*s,0,-.141),(.224,.242,.232))
        part(B,(.118*s,0,-.125),(.037,.147,.206))
        for j in range(3):part(E,(.139*s,0,-.08-.048*j),(.009,.11,.013))
        if not index and s==1:
            part(B,(0,-.143,-.149),(.128,.128,.312),.009,form=2)
            part(K,(0,-.143,-.31),(.094,.094,.02),.004,form=2)
        part(D,(0,0,-.329),(.156,.174,.157),.035)
        for j in range(4):part(S,(s*.062,.061-j*.041,-.37),(.07,.033,.088),.011)
        joint('thigh'+side,.172*s,0,.013)
        plate(D,(0,0,-.214),(.306,.319,.481))
        plate(A,(s*.048,.032,-.201),(.229,.297,.31),(.08,-s*.09,0))
        part(B,(s*.146,0,-.223),(.057,.099,.285))
        for i in range(3):part(S,(s*.15,-.07,-.156-.056*i),(.052,.079,.03))
        joint('shin'+side,.172*s,.012,-.424)
        orb(D,(0,0,-.016),(.256,.257,.213))
        plate(B,(0,.092,-.035),(.246,.185,.212),(.14,0,0))
        plate(A,(0,0,-.222),(.255,.264,.353))
        part(D,(0,-.109,-.226),(.162,.093,.281))
        part(B,(0,-.157,-.209),(.08,.022,.225))
        part(E,(0,-.171,-.202),(.05,.012,.122))
        part(D,(0,.052,-.4),(.244,.399,.152),.032)
        part(S,(0,.052,-.463),(.251,.401,.046))
        part(A,(0,.173,-.382),(.232,.178,.111),.024)
    joint('chest',0,0,0)
    part(D,(0,0,.058),(.614,.401,.119),.023)
    for i in range(-2,3):part(B if not i else S,(i*.121,.209,.05),(.105,.066,.101))
    # Export local geometry per joint in the renderer's Y-up coordinate system.
    out={}
    for k,obj,origin,c in objects:
        g=out.setdefault(k,[[],[]]);offset=len(g[0])//3
        transform=obj.rotation_euler.to_matrix()
        for v in obj.data.vertices:
            p=(transform@v.co)+obj.location-origin-Vector((index*1.67,0,0))
            g[0].extend(round(d*10000) for d in (p.x,p.z,-p.y))
        obj.data.calc_loop_triangles()
        g[1].append([c,[i+offset for tri in obj.data.loop_triangles for i in tri.vertices]])
    result.append(out)
(root/'assets/suits.js').write_text('const suitData='+json.dumps(result,separators=(',',':'))+';',encoding='utf8')
scene.render.engine='CYCLES';scene.cycles.samples=5;scene.cycles.max_bounces=3;scene.cycles.use_denoising=True
scene.render.resolution_x=600;scene.render.resolution_y=760;scene.render.resolution_percentage=100
scene.render.film_transparent=True;scene.render.image_settings.file_format='PNG'
scene.world=bpy.data.worlds.new('Studio');scene.world.color=(.29,.35,.51)
def aim(o):o.rotation_euler=(Vector((0,0,.55))-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(-1.42,3.27,1.32));cam=bpy.context.object;aim(cam);cam.data.lens=74;scene.camera=cam
for pos,col,watts,size in [((-2,2,3),(1,.91,.81),174,2),((1,1,2),(.44,.75,1),92,2),((1,-1,2),(.56,.8,1),290,1),((-2,-1,.4),(1,.51,.16),100,1)]:
    bpy.ops.object.light_add(type='AREA',location=pos);lamp=bpy.context.object;lamp.data.color=col;lamp.data.energy=watts;lamp.data.size=size;aim(lamp)
bpy.context.preferences.filepaths.save_version=0
scene.render.use_stamp_filename=False
scene.render.filepath='//assets/'
bpy.ops.wm.save_as_mainfile(filepath=str(root/'特战部门.blend'),compress=True)
for i,collection in enumerate(collections):
    for c in collections:c.hide_render=c!=collection
    for obj in collection.objects:obj.location.x-=i*1.67
    scene.render.filepath='//assets/op%d.png'%i
    bpy.ops.render.render(write_still=True)
    strip_metadata(root/'assets'/('op%d.png'%i))
