import {mountRoyalHead} from './royal-head.js';
import {mountRegencyGown} from './regency-gown.js';
import {refineRoyalMaterials,attachRoyalJewel} from './royal-style.js';
// Optional external asset preview. The existing avatar remains visible until loading succeeds.
export const PRINCESS_URL='https://polyfork.dev/cdn/fairy-tale-princess-base.glb';
export function chooseClip(clips,kind){return clips.find(c=>new RegExp(kind==='walk'?'walk|run':'idle|stand','i').test(c.name));}
export function mountRiggedPrincess(T,avatar,report=()=>{}){
 const fallback=[...avatar.children];let closed=false,model,mixer,actions={},active,last;
 report('loading');
 const clear=o=>{o?.traverse(n=>{n.geometry?.dispose();for(const m of (Array.isArray(n.material)?n.material:[n.material]).filter(Boolean)){for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose();}});};
 (async()=>{try{
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');if(closed)return;
 const gltf=await new GLTFLoader().loadAsync(PRINCESS_URL);if(closed){clear(gltf.scene);return;}
 const root=gltf.scene;const box=new T.Box3().setFromObject(root),height=box.max.y-box.min.y;
 if(!Number.isFinite(height)||height<=0)throw new Error('Invalid model bounds');
 const holder=new T.Group();const scale=1.8/height;root.scale.multiplyScalar(scale);root.position.set(-((box.min.x+box.max.x)/2)*scale,-box.min.y*scale,-((box.min.z+box.max.z)/2)*scale);holder.add(root);
 holder.updateMatrixWorld(true);refineRoyalMaterials(T,root);
 let couture=false,garment=null;try{garment=mountRegencyGown(T,holder,root);couture=true;}catch(e){console.warn("Regency garment unavailable",e);}
 let sculpted=false;try{mountRoyalHead(T,holder,root);sculpted=true;if(garment?.head){for(const m of garment.head.children.slice(16))m.visible=false;}}catch(e){console.warn("Sculpted head unavailable",e);attachRoyalJewel(T,holder,root);}
 root.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true;}});
 mixer=new T.AnimationMixer(root);for(const k of ['idle','walk']){const clip=chooseClip(gltf.animations,k);if(clip)actions[k]=mixer.clipAction(clip);}
 model=holder;avatar.add(holder);fallback.forEach(n=>n.visible=false);report(sculpted?(actions.walk&&actions.idle?'sculpted royal rig':'sculpted head · clips unavailable'):(couture?'regency rig · head fallback':'rigged · head fallback'));
 }catch(e){if(!closed){console.warn('Princess preview unavailable',e);report('fallback · model unavailable');}}})();
 return {tick(t,moving){if(!mixer)return;const dt=last===undefined?0:Math.min(.05,Math.max(0,(t-last)/1000));last=t;const next=actions[moving?'walk':'idle']||actions.idle||actions.walk;if(next&&next!==active){active?.fadeOut(.18);next.reset().fadeIn(.18).play();active=next;}mixer.update(dt);},dispose(){closed=true;if(model){mixer?.stopAllAction();mixer?.uncacheRoot(model.children[0]);avatar.remove(model);clear(model);}}};
}
