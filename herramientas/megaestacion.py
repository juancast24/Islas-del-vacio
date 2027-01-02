import bpy,bmesh,json,math,sys
from mathutils import Vector,Matrix
SRC,BLEND,GLB,COL=sys.argv[1:5]
bpy.ops.wm.open_mainfile(filepath=SRC)
S=bpy.context.scene
for o in list(S.objects):
    if o.type!='MESH':bpy.data.objects.remove(o)
base=list(S.objects)
for o in base:  # el modelo original tiene el eje norte-sur invertido respecto al juego
    o.data=o.data.copy();o.data.transform(Matrix.Scale(-1,4,(0,1,0))@o.matrix_world);o.data.flip_normals();o.parent=None;o.matrix_world=Matrix()
def mat(n):return bpy.data.materials[n]
def empty(n,loc,parent=None):
    e=bpy.data.objects.new(n,None);S.collection.objects.link(e);e.location=loc
    if parent:e.parent=parent;e.location=Vector(loc)-world(parent)
    return e
def world(o):return o.location+(world(o.parent) if o.parent else Vector())
def obj(bm,m,parent):
    me=bpy.data.meshes.new('p');bm.to_mesh(me);bm.free();me.materials.append(mat(m))
    o=bpy.data.objects.new('p',me);S.collection.objects.link(o)
    if parent:me.transform(Matrix.Translation(-world(parent)));o.parent=parent
    return o
# coordenadas siempre globales (Blender: Z arriba)
def box(c,d,m,p=None,rz=0):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1,matrix=Matrix.LocRotScale(Vector(c),Matrix.Rotation(rz,3,'Z'),Vector(d)));return obj(bm,m,p)
def cyl(a,b,r,m,p=None,n=10):
    a,b=Vector(a),Vector(b);v=b-a;bm=bmesh.new()
    bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r,depth=v.length,matrix=Matrix.LocRotScale((a+b)/2,v.to_track_quat('Z','Y'),None));return obj(bm,m,p)
# --- paneles solares del modelo: pasan a alas que siguen al sol ---
alas={s:empty(f'anim_solar_{"E" if s>0 else "O"}',(s*260,0,-140)) for s in(1,-1)}
for o in base:
    bm=bmesh.new();bm.from_mesh(o.data);bm.verts.ensure_lookup_table();seen=set();mov={1:[],-1:[]}
    for v in bm.verts:
        if v in seen:continue
        st=[v];isl=[];seen.add(v)
        while st:
            a=st.pop();isl.append(a)
            for e in a.link_edges:
                b=e.other_vert(a)
                if b not in seen:seen.add(b);st.append(b)
        P=[o.matrix_world@a.co for a in isl];c=sum(P,Vector())/len(P)
        if all(abs(q.x)>195 and abs(q.y)>9 and abs(q.z+140)<8 for q in P):mov[1 if c.x>0 else -1]+=isl
    for s,vs in mov.items():
        if not vs:continue
        keep=set(vs);cp=bm.copy();cp.verts.ensure_lookup_table();idx={v.index for v in keep}
        bmesh.ops.delete(cp,geom=[v for v in cp.verts if v.index not in idx],context='VERTS')
        cp.transform(o.matrix_world);obj(cp,o.data.materials[0].name,alas[s])
    bmesh.ops.delete(bm,geom=[v for s in mov.values() for v in s],context='VERTS');bm.to_mesh(o.data);bm.free()
# --- centrifuga inferior (gira al reves que el conjunto: anula par giroscopico) ---
Z=-215;R=115;ce=empty('anim_centrifuga',(0,0,Z))
cyl((0,0,Z-9),(0,0,Z+9),19,'casco_gris',ce,20)
for z in(Z-11,Z+11):cyl((0,0,z-1.5),(0,0,z+1.5),22,'aislante_oro',None,20)
N=24
for i in range(N):
    a,b=(math.tau*i/N,math.tau*(i+1)/N);m=(a+b)/2
    A=Vector((R*math.cos(a),R*math.sin(a),Z));B=Vector((R*math.cos(b),R*math.sin(b),Z))
    cyl(A.lerp(B,.08),A.lerp(B,.92),8,'casco_blanco',ce,12);cyl(A,B,4,'casco_gris',ce,8)
    u=Vector((math.cos(m),math.sin(m),0))
    for k in(-6,0,6):
        t=Vector((-u.y,u.x,0))*k;box(u*(R*math.cos(math.pi/N)+7.9)+t+Vector((0,0,Z)),(.5,2.4,1.6),'ventana',ce,m)
    if i%6==0:
        cyl(u*18+Vector((0,0,Z)),u*(R-6)+Vector((0,0,Z)),2.6,'estructura',ce)
        for k in(-1,1):cyl(u*18+Vector((0,0,Z+k*8)),u*(R-6)+Vector((0,0,Z)),.6,'viga',ce,6)
# --- compuertas de hangar (2 hojas por hangar, frente y=-35) ---
for n,x in(('A',135),('B',-135)):
    for s,l in((-1,'I'),(1,'D')):
        d=empty(f'anim_puerta_{n}_{l}',(x+s*17,-36.5,13))
        box((x+s*17,-36.5,13),(34,1,25.6),'casco_gris',d)
        for k in range(5):box((x+s*17,-37.1,3+k*5),(33,.3,.5),'estructura',d)
        box((x+s*1.2,-37.15,13),(1.2,.3,25),'marca_amarilla',d)
    box((x,-36.5,26.6),(140,2.4,1.4),'viga');box((x,-36.5,-.6),(140,2.4,1),'viga')
    for k in range(-3,4):box((x+k*10,0,.08),(.5,56,.12),'marca_amarilla')
    for k in(-1,1):
        for j in range(4):box((x+k*28,-20+j*11,1),(3,3,2),'aislante_oro' if j%2 else 'casco_gris')
    cyl((x-33,0,24),(x+33,0,24),.7,'viga');box((x,0,23),(4,3,2),'marca_amarilla')
# --- radar giratorio y brazo robotico ---
ra=empty('anim_radar',(75,152,40))
cyl((75,152,15),(75,152,40),1.2,'viga');box((75,152,40),(22,1.4,5),'casco_blanco',ra);box((75,151,40),(20,.4,3.6),'estructura',ra)
h=empty('anim_brazo_base',(44,44,2));cyl((44,44,0),(44,44,2),3,'estructura')
cyl((44,44,2),(44,44,5),2,'casco_blanco',h)
co=empty('anim_brazo_codo',(44,30,22),h)
cyl((44,44,5),(44,30,22),1.1,'casco_blanco',h);cyl((42,30,22),(46,30,22),1.8,'aislante_oro',h)
cyl((44,30,22),(44,16,14),.9,'casco_blanco',co)
for k in(-1,1):box((44+k*.9,14.8,13.3),(.4,2.6,.4),'marca_amarilla',co)
# --- escala humana: barandas de 1.1 m, puestos, bancos ---
def baranda(a,b):
    a,b=Vector(a),Vector(b);n=max(1,int((b-a).length/3))
    for i in range(n+1):cyl(a.lerp(b,i/n),a.lerp(b,i/n)+Vector((0,0,1.1)),.07,'viga',None,5)
    for z in(.55,1.1):cyl(a+Vector((0,0,z)),b+Vector((0,0,z)),.07,'marca_amarilla',None,5)
for s in(-1,1):
    for k in(-1,1):
        baranda((s*50,k*6.6,0),(s*100,k*6.6,0));baranda((k*49,s*10,0),(k*49,s*49,0));baranda((s*10,k*49,0),(s*49,k*49,0))
for i in range(-2,3):  # puestos del centro de mando (game z=-145)
    x=i*6;box((x,145,.45),(2.4,1,.9),'casco_gris');box((x,145.4,1.35),(2,.12,.8),'pantalla');box((x,143.4,.5),(.7,.7,.15),'pintura_roja');box((x,143,1),(.7,.12,.9),'pintura_roja')
for x in(-18,18):  # bancos del taller
    for y in(-125,-140):
        box((x,y,.9),(6,2,.18),'casco_gris')
        for k in(-2.7,2.7):box((x+k,y,.4),(.25,1.6,.8),'estructura')
        box((x-1.5,y,1.2),(1,.8,.5),'pintura_roja')
for a in range(4):  # propulsores de actitud (RCS)
    u=Matrix.Rotation(a*math.pi/2+math.pi/4,3,'Z');c=u@Vector((66,0,-8))
    cyl(c*.6,c,.8,'viga');box(c,(4,4,4),'casco_gris')
    for d in((3,0,0),(0,3,0),(0,-3,0),(0,0,-3)):cyl(c+u@Vector(d)*.6,c+u@Vector(d),.9,'estructura',None,8)
# --- colisiones: cajas por pieza fija, en coordenadas del juego ---
cajas=[]
for o in S.objects:
    if o.type!='MESH' or o.parent:continue
    bm=bmesh.new();bm.from_mesh(o.data);seen=set()
    for v in bm.verts:
        if v in seen:continue
        st=[v];seen.add(v);P=[]
        while st:
            a=st.pop();P.append(o.matrix_world@a.co)
            for e in a.link_edges:
                b=e.other_vert(a)
                if b not in seen:seen.add(b);st.append(b)
        lo=[min(p[i] for p in P) for i in range(3)];hi=[max(p[i] for p in P) for i in range(3)]
        d=[hi[i]-lo[i] for i in range(3)]
        if max(d)<1.5 or hi[2]<-12 or lo[2]>40:continue
        c=[(hi[i]+lo[i])/2 for i in range(3)]
        cajas.append([round(v,2) for v in(c[0],c[2],-c[1],d[0],d[2],d[1])])
    bm.free()
json.dump(cajas,open(COL,'w'),separators=(',',':'))
# unir por material y grupo (menos llamadas de dibujo)
G={}
for o in [o for o in S.objects if o.type=='MESH']:G.setdefault((o.parent,o.data.materials[0]),[]).append(o)
for l in G.values():
    if len(l)>1:
        with bpy.context.temp_override(active_object=l[0],selected_editable_objects=l):bpy.ops.object.join()
bpy.ops.wm.save_as_mainfile(filepath=BLEND,compress=True)
bpy.ops.export_scene.gltf(filepath=GLB,export_format='GLB',export_yup=True,export_animations=False)
# prueba: puntos donde se camina deben quedar libres
for n,x,z in [('plaza',20,20),('pasN',0,-80),('pasS',0,80),('puenteE',75,0),('puenteO',-75,0),('mando',10,-125),('comms',90,-125),('taller',8,135),('hangarA',135,10),('hangarB',-135,10),('entradaA',135,33)]:
    m=[c for c in cajas if abs(x-c[0])<c[3]/2+.7 and abs(z-c[2])<c[5]/2+.7 and c[1]+c[4]/2>1.2 and c[1]-c[4]/2<2.2]
    f=[c[1]+c[4]/2 for c in cajas if abs(x-c[0])<c[3]/2 and abs(z-c[2])<c[5]/2 and c[1]+c[4]/2<=1.2]
    print(n,'piso',max(f,default=None),'bloquea',m[:3])
print('cajas',len(cajas))
