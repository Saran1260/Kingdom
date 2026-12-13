// Local tree coordinates: trunk spiral and two gently scalloped canopy garlands.
// Pure geometry data, independent of WebGL and of async model loading.
export function serialLightStrands(dim={w:3.8,h:4.2,d:3.6}){
 const {w,h,d}=dim;const out=[];
 const trunk=[];for(let i=0;i<=36;i++){const t=i/36,a=t*Math.PI*5,r=.32-.075*t;trunk.push([Math.cos(a)*r,.24+t*h*.44,Math.sin(a)*r]);}out.push(trunk);
 for(let row=0;row<2;row++){const strand=[];for(let i=0;i<=48;i++){const a=i/48*Math.PI*2+row*.52,r=row?.57:.62;const sway=.025*Math.cos(a*5+row);strand.push([Math.cos(a)*w*(r+sway),h*(.58+row*.18-.055*Math.cos(a*5)),Math.sin(a)*d*(r+sway)]);}out.push(strand);}return out;
}
// Cherry Blossom only: real world-space illumination, independent of optional bloom.
export function createFantasyNight(T,scene,{edges,branches,lamps,trees,parkGroups,nodes,moon,avatar}){
 const root=new T.Group();root.name='Fantasy night illumination';root.visible=false;scene.add(root);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d');const grad=ctx.createRadialGradient(64,64,0,64,64,64);for(const [a,b] of [[0,1],[.10,.9],[.28,.35],[.60,.075],[1,0]])grad.addColorStop(a,`rgba(255,255,255,${b})`);ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);const tex=new T.CanvasTexture(canvas);
 const gold=new T.MeshBasicMaterial({color:new T.Color(0xffb84e).multiplyScalar(1.05),toneMapped:false});const pink=new T.MeshBasicMaterial({color:new T.Color(0xff76c7).multiplyScalar(1.02),toneMapped:false});
 const spriteMats=new Map();function halo(parent,x,y,z,scale,color,opacity){const key=color+':'+opacity;let m=spriteMats.get(key);if(!m){m=new T.SpriteMaterial({map:tex,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});spriteMats.set(key,m);}const s=new T.Sprite(m);s.position.set(x,y,z);s.scale.set(scale,scale,1);parent.add(s);return s;}
 const floorMat=new T.MeshBasicMaterial({map:tex,color:0xffab6c,transparent:true,opacity:.095,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});const floorGeo=new T.PlaneGeometry(1,1);
 function pool(parent,x,z,size){const m=new T.Mesh(floorGeo,floorMat);m.rotation.x=-Math.PI/2;m.position.set(x,.14,z);m.scale.set(size,size,1);parent.add(m);}
 for(const edge of edges){const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(edge.map(v=>v.clone().add(new T.Vector3(0,.018,0)))),200,.021,5,false),gold);root.add(m);}
 for(const [ax,az,bx,bz] of branches){const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);if(len<.1)continue;for(const s of [-1,1]){const m=new T.Mesh(new T.BoxGeometry(.030,.019,len),gold);m.position.set((ax+bx)/2-dz/len*s*.80,.123,(az+bz)/2+dx/len*s*.80);m.rotation.y=Math.atan2(dx,dz);root.add(m);}}
 for(const l of lamps){const p=l.position;halo(root,p.x,1.82,p.z,1.25,0xffba55,.40);pool(root,p.x,p.z,2.5);}
 // Low-cost localized uplighting: glow follows visibility of the source tree.
 // Real local-space fairy-light strands; parented to each tree so they never float
 // when foreground occlusion hides the tree. Shared materials, no extra point lights.
 const treeEffects=[];
 const wireMat=new T.LineBasicMaterial({color:0x946b50,transparent:true,opacity:.44});
 const bulbMats=[0xffcf79,0xff86cd].map((color,i)=>new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,toneMapped:false,blending:T.AdditiveBlending,uniforms:{tint:{value:new T.Color(color)},time:{value:0},phase:{value:i*2.1},pixel:{value:1}},vertexShader:`uniform float time,phase,pixel; varying float twinkle; void main(){vec4 mv=modelViewMatrix*vec4(position,1.);twinkle=.78+.22*sin(time*2.3+phase+position.x*4.+position.y*7.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(105.*pixel/max(1.,-mv.z),5.*pixel,28.*pixel);}`,fragmentShader:`uniform vec3 tint; varying float twinkle; void main(){float r=length(gl_PointCoord-.5)*2.;float core=1.-smoothstep(.13,.37,r);float halo=exp(-r*r*5.)*(1.-smoothstep(.70,1.,r));gl_FragColor=vec4(mix(tint,vec3(1.,.96,.85),core*.8),twinkle*(core*.95+halo*.45)); #include <colorspace_fragment>
}`.replace(' #include','\n#include')}));
 for(const tree of trees){const g=new T.Group();g.name='Sakura serial lights';g.visible=false;tree.add(g);
  const strands=serialLightStrands(tree.userData.serialDimensions);const wire=[],bulbs=[[],[]];
  strands.forEach((strand,k)=>{for(let i=0;i<strand.length;i++){const p=strand[i];if(i>0)wire.push(...strand[i-1],...p);if(i%2===0||i===strand.length-1)bulbs[(i/2+k|0)%2].push(...p);}});
  const geometry=a=>{const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a,3));return geo;};
  g.add(new T.LineSegments(geometry(wire),wireMat));bulbs.forEach((a,i)=>g.add(new T.Points(geometry(a),bulbMats[i])));
  // A faint warm pool under the canopy, not a large floating bloom cloud.
  halo(g,0,2.6,0,2.5,0xff79c5,.065);treeEffects.push(g);
 }
 const ringGeo=new T.TorusGeometry(1,.019,5,48);for(const n of nodes){const m=new T.Mesh(ringGeo,gold);m.position.set(n.position.x,.605,n.position.z);m.rotation.x=-Math.PI/2;m.scale.setScalar(.75);root.add(m);pool(root,n.position.x,n.position.z,1.8);}
 const radii={'blossom-show':2.96,'blossom-ride':2.65,'wish':1.4,'tea':2.1,'petal':1.3,'sakura':1.6,'lanterns':2.35};for(const [id,a] of parkGroups){if(!radii[id])continue;const p=a.position,r=radii[id];const m=new T.Mesh(ringGeo,id==='blossom-show'?pink:gold);m.rotation.x=-Math.PI/2;m.position.set(p.x,.16,p.z);m.scale.setScalar(r);root.add(m);for(let i=0;i<8;i++){const theta=i*Math.PI/4;halo(root,p.x+Math.cos(theta)*r,.26,p.z+Math.sin(theta)*r,.43,i%2?0xff91d4:0xffcf82,.36);}pool(root,p.x,p.z,r*1.9);}
 const moonHalo=halo(root,0,0,0,9,0x95adff,.19);moonHalo.position.copy(moon.position);moonHalo.material.depthTest=true;
 const rim=new T.PointLight(0xff8bd9,0,5,2);const fill=new T.PointLight(0xffd59a,0,5,2);scene.add(rim,fill);
 // Two small moving lights, rather than dozens of expensive point lights.
 function update(t,phase,aura,pixel=1){const night=phase==='night';root.visible=night;rim.intensity=night&&aura?1.65:0;fill.intensity=night&&aura?1.0:0;for(const effect of treeEffects)effect.visible=night;if(!night)return;for(const m of bulbMats){m.uniforms.time.value=t*.001;m.uniforms.pixel.value=Math.min(2,pixel);}moonHalo.position.copy(moon.position);moonHalo.position.multiplyScalar(1.03);const a=avatar.rotation.y;rim.position.set(avatar.position.x-Math.cos(a)*1.05,avatar.position.y+1.45,avatar.position.z+Math.sin(a)*1.05);fill.position.set(avatar.position.x+Math.sin(a)*1.1,avatar.position.y+1.1,avatar.position.z+Math.cos(a)*1.1);}
 return {update};
}
