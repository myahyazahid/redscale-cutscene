import * as T from 'three'

// A single floor decal. Darkness removes light instead of adding solid objects.
export function threshold(scene){
 const old=['slit','shadow0','shadow1'].map(n=>scene.getObjectByName(n))
 const material=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 uniforms:{second:{value:0},locationX:{value:0}},
 vertexShader:`varying vec2 floorUV;
 void main(){floorUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 floorUV;
 uniform float second,locationX;
 float occlusion(float x,float z,float origin,float tilt){
  float softness=.013+.118*z;
  float center=origin+z*tilt;
  float radius=.117+.044*z+.025*exp(-65.*z*z);
  return 1.-smoothstep(radius-softness,radius+softness,abs(x-center));
 }
 void main(){
  float x=(floorUV.x-.5)*3.6;
  float z=(1.-floorUV.y)*1.62;
  float edge=.955+.37*z;
  float width=1.-smoothstep(edge-.024-.13*z,edge+.024+.13*z,abs(x));
  float mask=max(occlusion(x,z,-.45,-.14),second*occlusion(x,z,locationX,.085));
  float falloff=exp(-1.58*z)* (1.-smoothstep(.92,1.58,z));
  float intensity=width*falloff*(1.-mask*.99);
  gl_FragColor=vec4(mix(vec3(1.,.32,.038),vec3(1.,.86,.36),exp(-3.*z)),intensity);
  #include <colorspace_fragment>
 }`
 })
 const pool=new T.Mesh(new T.PlaneGeometry(3.6,1.62),material)
 pool.name='pool';pool.rotation.x=-Math.PI/2;pool.position.set(0,.001,-2.45+.81)
 scene.add(pool)
 return (mode,[visible,x])=>{
 const active=mode!=='original'
 pool.visible=active
 old[0].visible=old[1].visible=!active
 old[2].visible=!active&&visible
 material.uniforms.second.value=+visible
 material.uniforms.locationX.value=x
 }
}
