import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export function createOcean(scene){
const sea=new T.Mesh(new T.PlaneGeometry(200,200,64,64),new T.MeshStandardMaterial({color:0x1689b2,roughness:.28,metalness:.12,flatShading:true}));const oceanUniforms={uTime:{value:0},uStorm:{value:0},uNight:{value:0}};sea.material.flatShading=false;sea.material.onBeforeCompile=shader=>{Object.assign(shader.uniforms,oceanUniforms);shader.vertexShader="varying vec3 vOceanWorld;\n"+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace("#include <worldpos_vertex>","#include <worldpos_vertex>\nvOceanWorld=(modelMatrix*vec4(transformed,1.0)).xyz;");shader.fragmentShader="varying vec3 vOceanWorld; uniform float uTime; uniform float uStorm; uniform float uNight;\n"+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
vec2 p=vOceanWorld.xz;
float ripple=sin(p.x*3.1+p.y*1.7+uTime*2.0)*.5+sin(p.x*1.2-p.y*4.3-uTime*1.5)*.3+sin(p.x*8.0+p.y*6.0+uTime*3.0)*.2;
float swell=sin(p.x*.28+p.y*.19+uTime)*.5+.5;
vec3 viewDir=normalize(cameraPosition-vOceanWorld);
float fresnel=pow(1.0-clamp(viewDir.y,0.0,1.0),3.0);
vec3 deep=mix(vec3(.015,.13,.20),vec3(.008,.025,.055),uNight);
vec3 shallow=mix(vec3(.035,.36,.39),vec3(.025,.075,.12),uNight);
vec3 sky=mix(vec3(.42,.66,.77),vec3(.035,.065,.13),uNight);
float crest=smoothstep(.60,.94,ripple*.45+swell*.55)*(.12+uStorm*.72);float streak=pow(max(0.0,sin(p.x*.9+p.y*.34+uTime*1.5)),12.0)*smoothstep(.15,.65,ripple);crest=clamp(crest+streak*uStorm*.28,0.0,.85);
diffuseColor.rgb=mix(mix(deep,shallow,swell*.65+ripple*.15),sky,fresnel*.55);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.85,.86)*(1.0-uNight*.7),crest);
`);shader.fragmentShader=shader.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
normal=normalize(normal+vec3(cos(p.x*3.1+p.y*1.7+uTime*2.0)*.10,sin(p.x*1.2-p.y*4.3-uTime*1.5)*.10,0.0));
`);};sea.material.needsUpdate=true;sea.rotation.x=-Math.PI/2;sea.position.y=-.7;scene.add(sea);

return {sea,oceanUniforms};
}
