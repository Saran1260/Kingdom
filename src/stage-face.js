// A texture on the existing cylinder's top cap (material group 1).
// No sprite, extra mesh, raised label, or additional geometry.
const backgrounds={normal:'#903775',selected:'#b24887',complete:'#79502e'};
export function makeStageFace(T,level){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 texture.anisotropy=4;texture.center.set(.5,.5);texture.rotation=Math.PI;
 const material=new T.MeshBasicMaterial({map:texture,toneMapped:false,fog:true});
 const face={canvas,texture,material,level,state:null};updateStageFace(face,'normal');return face;
}
export function updateStageFace(face,state){
 if(face.state===state)return;face.state=state;
 const ctx=face.canvas.getContext('2d');ctx.fillStyle=backgrounds[state]||backgrounds.normal;ctx.fillRect(0,0,256,256);
 ctx.font='bold 140px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.lineJoin='round';ctx.strokeStyle='#492043';ctx.lineWidth=5;ctx.strokeText(String(face.level),128,132,188);
 ctx.fillStyle='#ffedb3';ctx.fillText(String(face.level),128,132,188);face.texture.needsUpdate=true;
}
