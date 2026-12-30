import bpy, math, os, sys
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.fps=12
bpy.ops.import_scene.gltf(filepath=os.path.abspath('pip.glb'))
# The model and STEP transforms came from Three.js/Claymation; render its GLB in Blender CPU for broad browser playback.
print("IMPORTED", [(o.name,o.type) for o in bpy.context.scene.objects],flush=True)
def mat(name,color,rough=.8):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*color,1);bs.inputs['Roughness'].default_value=rough
 return m
def tactile(m, strength=.12, scale=58):
 if not m.use_nodes:return
 ns=m.node_tree.nodes;ls=m.node_tree.links;bs=next((n for n in ns if n.type=='BSDF_PRINCIPLED'),None)
 if not bs:return
 tc=ns.new('ShaderNodeTexCoord');noise=ns.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=scale;noise.inputs['Detail'].default_value=2;noise.inputs['Roughness'].default_value=.62
 bump=ns.new('ShaderNodeBump');bump.inputs['Strength'].default_value=strength;bump.inputs['Distance'].default_value=.032
 ls.new(tc.outputs['Generated'],noise.inputs['Vector']);ls.new(noise.outputs['Fac'],bump.inputs['Height']);ls.new(bump.outputs['Normal'],bs.inputs['Normal'])
for m in list(bpy.data.materials):
 if m.name.startswith('clay #'): tactile(m,.17,58)
def disc(name,radius,depth,z,color):
 bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=radius,depth=depth,location=(0,0,z))
 o=bpy.context.object;o.name=name;o.data.materials.append(color)
 bev=o.modifiers.new('Soft hand-finished edge','BEVEL');bev.width=.065;bev.segments=4; o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 return o
stage=mat('unbleached paper platform',(.68,.49,.29));tactile(stage,.08,95)
disc('small set base',2.05,.20,-.11,stage)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.218));o=bpy.context.object;o.data.materials.append(mat('fern studio backdrop',(.155,.28,.25)))
# Tiny off-centre clay stones frame the character and provide scale.
for x,y,sz in [(-1.52,.3,.10),(-1.37,.44,.073),(1.47,.3,.12),(1.62,.24,.07)]:
 bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=sz,location=(x,y,sz*.36))
 o=bpy.context.object;o.scale=(1.4,.86,.58);o.data.materials.append(mat('warm pebble',(.78,.62,.43)))
 for p in o.data.polygons:p.use_smooth=True
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def light(name,pos,power,color,size):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.color=color;d.shape='DISK';d.size=size;o=bpy.data.objects.new(name,d);s.collection.objects.link(o);o.location=pos;aim(o,(0,0,.8))
light('warm key',(-3,-4,6),610,(1,.86,.69),4.2)
light('cool bounce',(4,-2,3),235,(.75,.91,1),3.3)
light('rim',(1,3,5),420,(1,.86,.63),3)
s.world=bpy.data.worlds.new('Studio');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.44,.51,.53,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.32
cam=bpy.data.cameras.new('Macro camera');o=bpy.data.objects.new('Macro camera',cam);s.collection.objects.link(o);o.location=(2.8,-7.7,3.8);aim(o,(0,0,1.15));cam.type='ORTHO';cam.ortho_scale=4.25;s.camera=o
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=32;s.cycles.use_denoising=False;s.render.resolution_x=640;s.render.resolution_y=480;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.film_transparent=False
s.view_settings.view_transform='AgX'
s.render.threads_mode='FIXED';s.render.threads=8
s.frame_start=0;s.frame_end=23
# GLTF clip uses seconds and imported keys are checked at scene frame rate.
for a in bpy.data.actions:print('ACTION',a.name,a.frame_range[:],flush=True)
s.render.filepath=os.path.abspath('frames/frame-')
bpy.ops.render.render(animation=True)
