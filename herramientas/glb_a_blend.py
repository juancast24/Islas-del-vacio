"""Convierte cada GLB en un archivo .blend. Uso: blender -b --python herramientas/glb_a_blend.py"""
import bpy,os,glob
raiz=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(f'{raiz}/blender',exist_ok=True)
for ruta in sorted(glob.glob(f'{raiz}/modelos/**/*.glb',recursive=True)):
    nombre=os.path.splitext(os.path.basename(ruta))[0]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=ruta)
    bpy.ops.wm.save_as_mainfile(filepath=f'{raiz}/blender/{nombre}.blend',compress=True)
    print('LISTO',nombre,sum(1 for o in bpy.data.objects if o.type=='MESH'),'mallas')
