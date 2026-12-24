import bpy, math, random
from mathutils import Vector
random.seed(31)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
def mat(n,c,rough=.8):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough
 return m
snow=mat('Snow',(.76,.84,.9)); concrete=mat('Concrete',(.24,.29,.31)); steel=mat('Weathered steel',(.12,.16,.18),.55); glass=mat('Dark glass',(.08,.17,.21),.2); trim=mat('Trim',(.42,.45,.43)); wood=mat('Crate',(.28,.19,.12))
def cube(n,loc,dim,m):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=n;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m);return o
def hut(x,y):
 cube('foundation',(x,y,.18),(8.4,6.4,.36),concrete)
 for dx in [-4,4]:cube('side wall',(x+dx,y,1.8),(.25,6,3.2),concrete)
 cube('rear wall',(x,y+3,1.8),(8,.25,3.2),concrete)
 for dx in [-2.65,2.65]:cube('front wall',(x+dx,y-3,1.8),(2.7,.25,3.2),concrete)
 cube('lintel',(x,y-3,2.95),(2.6,.3,.9),steel)
 cube('roof',(x,y,3.55),(8.5,6.5,.35),steel)
 cube('snow roof',(x,y,3.78),(8.4,6.4,.15),snow)
 for dx in [-2.7,2.7]:
  cube('window frame',(x+dx,y-3.15,1.95),(1.6,.18,1.1),trim)
  cube('window',(x+dx,y-3.26,1.95),(1.38,.06,.9),glass)
 for i in range(17):cube('roof seam',(x-4+i*.5,y,3.88),(.035,6.4,.04),steel)
 for i in range(3):cube('vent',(x+2,y+1+i*.4,4),(.7,.25,.35),steel)
 for i in range(4):cube('crate',(x-2.5+i*.8,y+1.7,.65),(.65,.7,.9),wood)
hut(-8,0);hut(8,5);hut(0,17)
for i in range(30):
 x=random.choice([-1,1])*random.uniform(3,5);y=random.uniform(-12,24)
 cube('road bollard',(x,y,.5),(.16,.16,1),steel)
bpy.ops.export_scene.gltf(filepath='output/blender-test.glb',export_format='GLB')
