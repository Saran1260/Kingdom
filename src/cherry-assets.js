// Local Kenney CC0 geometry, with Sakura-specific palette adaptations.
// Each asset loads once per mounted scene; procedural objects remain visible until replacement succeeds.
export const CHERRY_ASSETS={
 treeA:'nature/tree_detailed',treeB:'nature/tree_oak',treeC:'nature/tree_default',treeD:'town/tree-high-round',treeE:'forest/tree-high',treeF:'forest/tree',
 flowerA:'nature/flower_purpleA',flowerB:'nature/flower_redA',bush:'nature/plant_bushDetailed',rock:'nature/rock_smallA',rocks:'forest/rocks-low',
 lamp:'town/lantern',fountain:'town/fountain-round-detail',stall:'town/stall-red',door:'town/wall-door',window:'town/wall-window-shutters',wall:'town/wall',roof:'town/roof-point'};
export function createCherryAssets(T){
 let closed=false;const cache=new Map(),resources=new Set();let loader;
 const url=id=>new URL('../art/kenney/'+CHERRY_ASSETS[id]+'.glb',import.meta.url).href;
 function release(root){const geo=new Set(),mat=new Set(),tex=new Set();root.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)for(const m of [].concat(o.material)){mat.add(m);for(const v of Object.values(m))if(v?.isTexture)tex.add(v);}});geo.forEach(x=>x.dispose());mat.forEach(x=>x.dispose());tex.forEach(x=>x.dispose());}
 function load(id){if(!CHERRY_ASSETS[id])return Promise.reject(Error('Unknown local asset '+id));if(!cache.has(id)){loader??=import('three/addons/loaders/GLTFLoader.js').then(({GLTFLoader})=>new GLTFLoader());cache.set(id,loader.then(l=>l.loadAsync(url(id))).then(({scene})=>{if(closed){release(scene);throw Error('World disposed');}resources.add(scene);scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return scene;}));}return cache.get(id);}
 // Normalize each mesh to an explicit local footprint. No world-coordinate or animation changes.
 function fitted(template,{x=0,y=0,z=0,w,h,d,turn=0,axis=false,shadow=true}){
  const outer=new T.Group(),oriented=new T.Group(),model=template.clone(true);oriented.add(model);outer.add(oriented);
  if(axis)model.rotation.y=-Math.PI/2;
  const b=new T.Box3().setFromObject(oriented),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
  if(![s.x,s.y,s.z].every(v=>Number.isFinite(v)&&v>0.00001))throw Error('Invalid local asset bounds');
  const scale=[w/s.x,h/s.y,d/s.z];if(scale.some(v=>!Number.isFinite(v)||v<=0))throw Error('Invalid local asset scale');
  oriented.scale.set(...scale);oriented.position.set(-c.x*scale[0],-b.min.y*scale[1],-c.z*scale[2]);outer.position.set(x,y,z);outer.rotation.y=turn;outer.traverse(o=>{if(o.isMesh)o.castShadow=shadow;});return outer;
 }
 function install(parent,specs,fallback=[]){const items=[...specs];return Promise.all(items.map(s=>load(s.id))).then(templates=>{if(closed)return false;const group=new T.Group();group.name='Kenney Sakura models';for(let i=0;i<items.length;i++)group.add(fitted(templates[i],items[i]));parent.add(group);fallback.forEach(o=>o.visible=false);parent.userData.kenneyReady=true;return true;}).catch(e=>{if(!closed)console.warn('Cherry asset fallback:',e.message);return false;});}
 return {install,dispose(){closed=true;resources.forEach(release);resources.clear();cache.clear();}};
}
export function treeAsset(index){const id=['treeA','treeB','treeA','treeC','treeB','treeD','treeA','treeE','treeB','treeF'][index%10];const broad=id==='treeA'||id==='treeB';return {id,w:broad?3.3:2.05,h:broad?3.85:4.05,d:broad?3.15:2.0,turn:index*2.399};}
export function cottageAssets(){return [
 {id:'door',x:0,y:.25,z:1.28,w:1.10,h:2.14,d:.18,axis:true},
 ...[-1,1].map(k=>({id:'window',x:k*.99,y:.25,z:1.28,w:.88,h:2.14,d:.18,axis:true})),
 ...[-1,1].map(k=>({id:'window',x:k*1.39,y:.25,z:0,w:2.52,h:2.14,d:.18,axis:true,turn:k*Math.PI/2})),
 {id:'wall',y:.25,z:-1.28,w:2.9,h:2.14,d:.18,axis:true,turn:Math.PI},
 {id:'roof',y:2.42,w:3.5,h:1.44,d:3.25},
 ];}
