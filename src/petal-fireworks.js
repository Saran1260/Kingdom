// Petal Gate only: decorative virtual fountain fireworks (no real-world device simulation).
export const FOUNTAIN_POSITIONS = [-1,1].flatMap(side=>[-1.15,0,1.15].map(z=>[side*2.48,z]));
export const SPARKS_PER_FOUNTAIN=96;
export function fountainActive(run){return !!(run?.id==='petal'&&run.started&&run.approachDone&&run.elapsed<run.a.seconds);}
export function fountainBudget(q){return 6*({low:40,medium:64,high:96}[q]||64);}
export function buildPetalFireworks(T,parent){
 const root=new T.Group();root.name='Petal Gate • six fountain fireworks';parent.add(root);
 const effect=new T.Group();effect.visible=false;root.add(effect);
 const gold=new T.MeshStandardMaterial({color:0xd49a48,metalness:.48,roughness:.4});
 const rose=new T.MeshStandardMaterial({color:0x9e456e,metalness:.2,roughness:.53});
 const glowing=new T.MeshBasicMaterial({color:0xffd18a,toneMapped:false});
 const cylinder=new T.CylinderGeometry(.20,.23,.10,20), vessel=new T.CylinderGeometry(.145,.19,.23,20), rim=new T.TorusGeometry(.147,.023,6,20), jewel=new T.SphereGeometry(.045,8,6);
 const add=(p,geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);p.add(m);return m;};
 for(const [x,z] of FOUNTAIN_POSITIONS){const base=new T.Group();base.position.set(x,0,z);root.add(base);add(base,cylinder,gold,0,.06,0);add(base,vessel,rose,0,.225,0);const ring=add(base,rim,gold,0,.345,0);ring.rotation.x=Math.PI/2;const edge=add(base,rim,glowing,0,.115,0);edge.rotation.x=Math.PI/2;edge.scale.setScalar(1.32);for(let i=0;i<5;i++){const a=i*2*Math.PI/5;add(base,jewel,gold,Math.cos(a)*.155,.22+Math.sin(a)*.037,Math.sin(a)*.155);}}
 const positions=[],seeds=[],indices=[],tails=[];const linesPos=[],linesSeed=[],linesIndex=[],linesTail=[];
 // Interleave emitters so every graphics tier retains all six fountains.
 for(let j=0;j<SPARKS_PER_FOUNTAIN;j++)for(let k=0;k<FOUNTAIN_POSITIONS.length;k++){
  const [x,z]=FOUNTAIN_POSITIONS[k],s=((j*73+k*29)%577)/577;
  positions.push(x,.365,z);seeds.push(s);indices.push(k);tails.push(0);
  for(let t=0;t<2;t++){linesPos.push(x,.365,z);linesSeed.push(s);linesIndex.push(k);linesTail.push(t);}
 }
 const geometry=(p,s,i,t)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('seed',new T.Float32BufferAttribute(s,1));g.setAttribute('emitter',new T.Float32BufferAttribute(i,1));g.setAttribute('tail',new T.Float32BufferAttribute(t,1));return g;};
 const uniforms={time:{value:0},pixelScale:{value:1},night:{value:1},envelope:{value:0}};
 const common=`attribute float seed,emitter,tail; uniform float time,pixelScale,night,envelope; varying float alpha;varying vec3 sparkColor; varying float star;
 float hash(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
 void main(){float n=seed*577.+emitter*41.;float life=1.15+hash(n+2.)*.42;float age=mod(time+hash(n+4.)*life,life);float u=age/life;float p=max(0.,age-tail*.072);float a=hash(n+6.)*6.2831853;float spread=.24+hash(n+8.)*.24;float vy=4.9+hash(n+10.)*1.45;vec3 q=position+vec3(cos(a)*spread*p, max(0.,vy*p-3.8*p*p),sin(a)*spread*p);float fade=smoothstep(0.,.045,u)*(1.-smoothstep(.68,1.,u));float tw=.72+.28*sin(n*2.+time*16.);alpha=fade*tw*envelope*(.84+.16*night);sparkColor=mix(vec3(1.,.62,.18),vec3(1.,.29,.67),step(.55,hash(n+11.)));star=step(.87,hash(n+12.));vec4 mv=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp((.055+star*.035)*pixelScale/max(.2,-mv.z),2.,22.);}`;
 const pointsMaterial=new T.ShaderMaterial({uniforms,vertexShader:common,fragmentShader:`varying float alpha,star;varying vec3 sparkColor;void main(){vec2 p=gl_PointCoord-.5;float r=length(p)*2.;float glow=exp(-r*r*5.)*(1.-smoothstep(.62,1.,r));float core=1.-smoothstep(.08,.34,r);float cross=(exp(-abs(p.x)*30.)*exp(-abs(p.y)*6.)+exp(-abs(p.y)*30.)*exp(-abs(p.x)*6.))*star*.42;float a=clamp(glow*.52+core*.83+cross,0.,1.)*alpha;gl_FragColor=vec4(mix(sparkColor,vec3(1.,.96,.85),core*.8),a);}`,transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,toneMapped:false});
 const lineMaterial=new T.ShaderMaterial({uniforms,vertexShader:common,fragmentShader:`varying float alpha;varying vec3 sparkColor;void main(){gl_FragColor=vec4(sparkColor,alpha*.64);}`,transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,toneMapped:false});
 const p=new T.Points(geometry(positions,seeds,indices,tails),pointsMaterial);const l=new T.LineSegments(geometry(linesPos,linesSeed,linesIndex,linesTail),lineMaterial);p.frustumCulled=l.frustumCulled=false;effect.add(l,p);
 return {update(run,quality,phase,viewportHeight,pixelRatio){const active=fountainActive(run);effect.visible=active;if(!active)return;const e=run.elapsed;uniforms.time.value=e;uniforms.night.value=phase==='night'?1:0;uniforms.pixelScale.value=Math.max(1,viewportHeight)*Math.min(2,pixelRatio)/(2*Math.tan(40*Math.PI/360));uniforms.envelope.value=Math.min(1,e*5,Math.max(0,(run.a.seconds-e)*5));const n=fountainBudget(quality);p.geometry.setDrawRange(0,n);l.geometry.setDrawRange(0,n*2);}};
}
