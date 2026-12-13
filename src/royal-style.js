// Retain the licensed rig; refine its existing mesh materials without touching skinning.
export function rainbowProfile(phase){return phase==='night'?{opacity:.105,saturation:.16,span:.70}:{opacity:phase==='evening'?.32:.45,saturation:.68,span:.94};}
export function refineRoyalMaterials(T,root){
 root.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(root),height=Math.max(.01,bounds.max.y-bounds.min.y);
 root.traverse(o=>{if(!o.isMesh)return;const refine=m=>{if(!m)return m;const n=m.clone(),rest=o.matrixWorld.clone(),hairName=/hair|ponytail|fringe/i.test(`${o.name} ${m.name}`);if('roughness'in n)n.roughness=Math.min(.83,Math.max(.40,n.roughness));if('metalness'in n)n.metalness=Math.min(.22,n.metalness);
 if(n.isMeshStandardMaterial){n.onBeforeCompile=shader=>{shader.uniforms.royalRest={value:rest};shader.uniforms.royalBottom={value:bounds.min.y};shader.uniforms.royalHeight={value:height};shader.uniforms.royalHair={value:hairName?1:0};shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 royalPos; varying float royalY; uniform mat4 royalRest; uniform float royalBottom, royalHeight;').replace('#include <begin_vertex>','#include <begin_vertex>\nroyalPos=position;royalY=((royalRest*vec4(position,1.)).y-royalBottom)/royalHeight;');shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 royalPos; varying float royalY; uniform float royalHair;').replace('#include <color_fragment>',`#include <color_fragment>
 vec3 baseRoyal=diffuseColor.rgb;
 // A conservative saturated-gold mask in the hair region; avoid the pale skin and crown tip.
 float goldHair=smoothstep(.08,.25,baseRoyal.g-baseRoyal.b)*smoothstep(.02,.10,baseRoyal.r-baseRoyal.g)*smoothstep(.44,.60,royalY)*(1.-smoothstep(.91,.98,royalY));
 float hairMask=max(royalHair,goldHair*.98);
 vec3 ebony=vec3(.047,.026,.031)+baseRoyal*vec3(.09,.065,.10);
 vec3 base=mix(baseRoyal,ebony,hairMask);
 float pinkMask=smoothstep(.025,.11,baseRoyal.r-baseRoyal.g)*smoothstep(.008,.065,baseRoyal.b-baseRoyal.g)*smoothstep(.01,.08,baseRoyal.r-baseRoyal.b)*(1.-hairMask);
 vec3 silk=baseRoyal*vec3(1.10,.73,.94)+vec3(.035,.006,.025);
 #ifdef USE_MAP
 vec2 q=vMapUv*vec2(45.,68.);float lace=max(0.,cos(q.x+sin(q.y)*.7)*cos(q.y));float stitch=pow(lace,8.);
 float skirt=1.-smoothstep(.44,.58,royalY);float hem=exp(-abs(royalY-.055)*90.);
 silk=mix(silk,vec3(.83,.51,.17),clamp(stitch*.58*skirt+hem*.75,0.,.85));
 #endif
 diffuseColor.rgb=mix(base,clamp(silk,0.,1.),pinkMask*.94);`);};n.customProgramCacheKey=()=> 'royal-silk-090';}return n;};o.material=Array.isArray(o.material)?o.material.map(refine):refine(o.material);});
}
// Additional small jewel on the existing tiara, attached to a named head bone if present.
export function attachRoyalJewel(T,holder,root){
 let head=null;root.traverse(o=>{if(o.isBone&&/head/i.test(o.name)&&!/end|tip/i.test(o.name)&&!head)head=o;});if(!head)return false;
 holder.updateMatrixWorld(true);const gem=new T.Mesh(new T.OctahedronGeometry(.025,0),new T.MeshStandardMaterial({color:0xffb7db,metalness:.22,roughness:.25,emissive:0x722d52,emissiveIntensity:.12}));gem.position.set(0,1.742,.112);gem.scale.set(.84,1.35,.72);holder.add(gem);holder.updateMatrixWorld(true);head.attach(gem);return true;
}
