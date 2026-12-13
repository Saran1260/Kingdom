import * as T from 'three';
import {skyPalettes} from './environment.js';
import {SKY_090,skyLight,bowStrength} from './visual-rebuild.js';

// Real-time, camera-centred spherical atmosphere. No image background or flat sea.
// The cloud pattern is generated in shader space so it wraps continuously through 360°.
export function createAtmosphere(scene,tint=0xf5c4d7, premium=false) {
  const uniforms = {
    zenith:{value:new T.Color()}, horizon:{value:new T.Color()},
    below:{value:new T.Color()}, cloud:{value:new T.Color()},
    mist:{value:new T.Color()}, time:{value:0}, premium:{value:premium?1:0}, lightDir:{value:new T.Vector3()}, bow:{value:0}, night:{value:0}, aurora:{value:0}
  };
  const sky = new T.Mesh(new T.SphereGeometry(190,32,20),new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:`varying vec3 direction;
      void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`varying vec3 direction;
      uniform vec3 zenith,horizon,below,cloud,mist; uniform float time; uniform float premium,bow,night,aurora; uniform vec3 lightDir;
      float hash(vec3 p){p=fract(p*.3183099+vec3(.13,.37,.71));p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float noise3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
        return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
          mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void main(){vec3 d=normalize(direction);float y=d.y;
        vec3 base=mix(horizon,zenith,smoothstep(0.0,.82,y));
        base=mix(base,below,smoothstep(.02,.92,-y));
        vec3 p=d*vec3(5.2,10.0,5.2)+vec3(time*.012,0.0,time*.008);
        float n=noise3(p)*.52+noise3(p*2.13+vec3(4.3,3.7,9.2))*.27+noise3(p*4.4)*.14+noise3(p*8.8)*.07;
        float bank=smoothstep(.32,.76,n);
        float upper=(1.0-smoothstep(.45,.98,y))*.45;
        float lower=smoothstep(-.03,.65,-y)*.72;
        base=mix(base,cloud,bank*max(upper,lower));
        base=mix(base,mist,exp(-abs(y+.13)*5.0)*.30);
        if(premium>.5){
          // Cloud density sampled on a distant sky layer, not geometry floating above the map.
          vec3 cp=vec3(d.x/max(.11,y+.15),.6,d.z/max(.11,y+.15))*2.1+vec3(time*.009,0.,time*.004);
          float c=noise3(cp)*.52+noise3(cp*2.07)*.27+noise3(cp*4.15)*.14+noise3(cp*8.3)*.07;
          float cover=smoothstep(.43,.69,c)*smoothstep(.015,.16,y)*(1.-smoothstep(.68,1.,y));
          vec3 skyBase=mix(horizon,zenith,smoothstep(0.,.70,y));skyBase=mix(skyBase,below,smoothstep(.03,.85,-y));
          float sunAngle=acos(clamp(dot(d,lightDir),-1.,1.));
          skyBase+=vec3(1.,.65,.32)*exp(-sunAngle*sunAngle*11.)*(1.-night)*.13;
          skyBase=mix(skyBase,cloud,cover*(.82-night*.37));
          skyBase=mix(skyBase,cloud,bank*smoothstep(.05,.85,-y)*.44);
          // Primary bow is an angular scattering band around the anti-solar direction.
          float a=acos(clamp(dot(d,-lightDir),-1.,1.))*57.29578;
          vec3 bands=(vec3(a)-vec3(42.,41.,40.1))/vec3(.62,.55,.58);vec3 spectrum=exp(-bands*bands);
          float delta=(a-41.1)/1.20;float band=exp(-delta*delta);
          float fade=smoothstep(.015,.19,y)*(1.-cover*.88)*(.62+.38*noise3(d*9.));
          vec3 arc=mix(spectrum,vec3(.70,.78,.92)*band,night*.85);
          skyBase+=arc*bow*fade;
          // Subtle sapphire / violet nebula and moon halo in Cherry's night sky.
          float neb=pow(max(0.,noise3(d*7.+vec3(3.,1.,7.))-.30),2.);
          skyBase+=night*smoothstep(.02,.40,y)*vec3(.025,.012,.075)*neb;
          skyBase+=night*vec3(.027,.040,.095)*exp(-sunAngle*sunAngle*42.);
          // Layered moving curtains in spherical sky coordinates, no flat ribbon plane.
          float az=atan(d.z,d.x);float wave=.28+.065*sin(az*3.+time*.13)+.04*sin(az*7.-time*.10);float v=(y-wave)/.24;
          float curtain=smoothstep(-.04,.09,v)*(1.-smoothstep(.15,1.,v));
          float folds=.42+.58*pow(.5+.5*sin(az*31.+4.*sin(az*6.+time*.24)+time*.19),3.);
          float veil=.25+.75*noise3(vec3(cos(az)*4.,sin(az)*4.,time*.045));
          vec3 auroraColor=mix(vec3(.035,.46,.24),vec3(.32,.07,.47),smoothstep(.15,.84,v));
          skyBase+=auroraColor*curtain*folds*veil*aurora*.58;
          base=skyBase;
        }
        gl_FragColor=vec4(base,1.0);
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled=false;sky.renderOrder=-1000;scene.add(sky);

  // Actual 3D cloud banks, below the playable terrain, in every viewing direction.
  // One instanced draw per layer, so the surroundings do not swamp mobile GPUs.
  const banks=[];
  const puffGeo=new T.SphereGeometry(1,16,10);
  const dummy=new T.Object3D();
  const color=new T.Color();
  for(let layer=0;layer<2;layer++){
    const clusters=layer===0?18:24, puffs=7;
    const material=new T.MeshBasicMaterial({color:0xffffff, fog:true});
    const bank=new T.InstancedMesh(puffGeo,material,clusters*puffs);
    for(let i=0;i<clusters;i++){
      const a=i*2*Math.PI/clusters+layer*.19;
      const r=(layer===0?28:47)+Math.sin(i*2.4)*3;
      const x=Math.cos(a)*r,z=Math.sin(a)*r;
      const y=(layer===0?-9.2:-15.2)+Math.sin(i*1.7)*1.1;
      for(let j=0;j<puffs;j++){
        const k=i*puffs+j, q=(j-3)*1.8, s=2.5+Math.sin(j*1.5+i)*.65;
        dummy.position.set(x+Math.cos(a+Math.PI/2)*q,y+Math.sin(j*1.8)*.7,z+Math.sin(a+Math.PI/2)*q);
        dummy.rotation.set(0,a,0);dummy.scale.set(s*1.42,s*.52,s*.9);dummy.updateMatrix();bank.setMatrixAt(k,dummy.matrix);
        color.setScalar(.82+.18*((j+i)%5)/4);bank.setColorAt(k,color);
      }
    }
    bank.instanceMatrix.needsUpdate=true;bank.instanceColor.needsUpdate=true;
    bank.computeBoundingSphere();bank.castShadow=false;bank.receiveShadow=false;
    bank.visible=false;scene.add(bank);banks.push(bank);
  }
  function setPhase(phase){
    const p=premium?(SKY_090[phase]||SKY_090.morning):(skyPalettes[phase]||skyPalettes.morning);
    uniforms.night.value=phase==='night'?1:0;uniforms.lightDir.value.set(...skyLight(phase)).normalize();
    for(const k of ['zenith','horizon','below','cloud','mist'])uniforms[k].value.set(p[k]).lerp(new T.Color(tint),premium?0:phase==='night'?.015:.10);
    banks.forEach((bank,i)=>bank.material.color.set(i===0?(p.bank||p.cloud):p.mist));
  }
  function update(camera,time){sky.position.copy(camera.position);uniforms.time.value=time*.001;banks.forEach((bank,i)=>{bank.rotation.y=time*.000006*(i?-.45:1);});}
  setPhase('morning');
  function setBow(enabled,phase,intensity){uniforms.bow.value=premium&&enabled?bowStrength(phase)*({Low:.4,Medium:.65,High:.85,Ultra:1}[intensity]||1):0;}
  function setAurora(enabled,phase,intensity){uniforms.aurora.value=premium&&enabled&&phase==='night'?({Low:.4,Medium:.65,High:.85,Ultra:1}[intensity]||1):0;}
  return {setPhase,update,setBow,setAurora};
}
