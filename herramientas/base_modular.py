# Kit de módulos de la base espacial. Blender: Z arriba, unidades en metros.
import bpy,math,sys
bpy.ops.wm.read_factory_settings(use_empty=True)
def M(n,c,met=.4,em=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=met;p.inputs['Roughness'].default_value=.55
    p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=em;return m
casco=M('casco',(.5,.54,.6),em=.08);osc=M('oscuro',(.05,.07,.1));nar=M('naranja',(.8,.2,.01),em=.15);cel=M('celda',(.01,.04,.18),.6,.4);luz=M('luz',(.1,.8,1),0,1)
def nodo(n,p=None):
    e=bpy.data.objects.new(n,None);bpy.context.scene.collection.objects.link(e);e.parent=p;return e
def fin(m,p):
    o=bpy.context.object;o.data.materials.append(m);o.parent=p;return o
def box(p,m,c,d,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c,rotation=rot);o=fin(m,p);o.scale=d
def cil(p,m,c,r,h,n=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h,location=c);fin(m,p)
def isla(p):
    cil(p,osc,(0,0,-.32),15,.6,32);cil(p,casco,(0,0,-2),11,2.8,8);cil(p,osc,(0,0,-6),3,5,8)
    for i in range(12):
        a=math.tau*i/12;box(p,luz,(14.4*math.cos(a),14.4*math.sin(a),.08),(.5,.5,.16))
P=nodo('mod_puente')  # de x=0 a x=14
box(P,osc,(7,0,-.17),(14.6,4,.3))
for s in(-1,1):
    box(P,nar,(7,s*1.9,1.1),(14,.12,.12));box(P,casco,(7,s*1.4,-1),(14,.3,.3))
    for i in range(8):box(P,casco,(i*2,s*1.9,.55),(.12,.12,1.1))
G=nodo('mod_gen');isla(G)
cil(G,casco,(0,0,1.6),2.6,3.2,12);cil(G,luz,(0,0,2.2),2.7,.5,12);cil(G,nar,(0,0,3.4),1.8,.4,12)
A=nodo('anim_gen',G)
for a in range(4):
    t=a*math.pi/2+math.pi/4;x,y=9*math.cos(t),9*math.sin(t)
    cil(A,osc,(x,y,1.6),.2,3.2,8)
    box(A,cel,(x,y,3.4),(5,3.6,.12),(.35,0,0));box(A,casco,(x,y,3.32),(5.3,.18,.18),(.35,0,0))
T=nodo('mod_tal');isla(T)
for x in(-8,8):
    for y in(-7,7):box(T,casco,(x,y,3),(.6,.6,6))
for y in(-7,0,7):box(T,nar,(0,y,6.1),(16.6,.5,.4))
box(T,casco,(0,5,6.4),(16.6,4.6,.2));box(T,casco,(0,8,1.6),(14,.3,3.2));box(T,luz,(0,7.8,2.4),(5,.1,1.2))
for x in(-5,5):
    box(T,casco,(x,6,.9),(4,1.8,.18));box(T,nar,(x-1,6,1.25),(1,.8,.5))
    for k in(-1.7,1.7):box(T,osc,(x+k,6,.4),(.25,1.5,.8))
for i in range(3):box(T,nar if i%2 else casco,(10,-3+i*3,1),(2,2,2))
C=nodo('anim_tal',T)
box(C,nar,(0,0,5.6),(1.2,14,.35));cil(C,osc,(0,2,4.4),.12,2.2,8);box(C,casco,(0,2,3.2),(1,1,.4))
R=nodo('mod_tor');isla(R);cil(R,casco,(0,0,1.5),4,3,8);cil(R,nar,(0,0,3.1),4.2,.3,8)
H=nodo('anim_tor',R)
box(H,casco,(0,0,4.4),(4,3.6,2));box(H,osc,(-2.2,0,4.4),(1,3,1.4));box(H,luz,(2.05,0,5),(.1,1.6,.3))
N=nodo('anim_canon',H);N.location=(0,0,4.4)
for s in(-1,1):
    box(N,osc,(4,s*1.1,0),(5,.5,.5));box(N,nar,(6.6,s*1.1,0),(.5,.7,.7));box(N,casco,(1.6,s*2,0),(2.4,.5,1.2))
bpy.ops.export_scene.gltf(filepath=sys.argv[1],export_yup=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=sys.argv[2],compress=True)
