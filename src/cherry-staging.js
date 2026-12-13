import {frameDistance} from './camera-motion.js';
// The local front of every stage is +Z. Values in world units, no UI state.
export const CHERRY_STAGES={
 'blossom-show':{radius:3.05,height:3.1,stop:3.70},
 'blossom-ride':{radius:3.3,height:4.0,stop:3.45},
 wish:{radius:1.9,height:4.0,stop:2.65},
 tea:{radius:2.65,height:4.55,stop:3.25},
 petal:{radius:3.6,height:3.8,stop:1.75},
 lanterns:{radius:2.5,height:3.65,stop:3.15},
 sakura:{radius:2.55,height:4.55,stop:1.38}
};
export const faceYaw=(from,to)=>Math.atan2(to.x-from.x,to.z-from.z);
export function petBeside(p,yaw){return {x:p.x+Math.cos(yaw)*.72-Math.sin(yaw)*.44,z:p.z-Math.sin(yaw)*.72-Math.cos(yaw)*.44};}
export function cherryStage(id,center,route,rotation=0){
 const cfg=CHERRY_STAGES[id];const out=id==='petal'||id==='tea'||id==='sakura'?rotation:faceYaw(center,route);const ux=Math.sin(out),uz=Math.cos(out);
 const entry={x:center.x+ux*cfg.stop,z:center.z+uz*cfg.stop};const exit={x:center.x-ux*1.75,z:center.z-uz*1.75};
 // On the public approach, just behind and to the side of the visitor. Never on the moving seat.
 const pet={x:entry.x+ux*.5-uz*.66,z:entry.z+uz*.5+ux*.66};
 if(id==='sakura'){
   // Outside the moving deck's swept volume and in front of the planters.
   pet.x=center.x+ux*2.49-uz*1.38;
   pet.z=center.z+uz*2.49+ux*1.38;
 }
 return {entry,exit,pet,out,...cfg};
}
export function stageCamera(id,kind,mode,elapsed,seconds,aspect,avatar,landmark,yaw=0,scale=1,stage,approached=true){
 const cfg=CHERRY_STAGES[id];const st=stage||cherryStage(id,landmark,avatar);const s=Math.max(.4,Math.min(1.2,scale));
 if(id==='sakura' && approached && mode==='cinema'){
   // Fit local corners, even on a narrow phone. Keep a steady horizon as the seat moves.
   const angle=.18+.14*Math.sin(2*Math.PI*elapsed/seconds), phi=1.31;
   const target={x:landmark.x,y:2.08,z:landmark.z}, points=[];
   for(const x of [-2.5,2.5])for(const [y,z] of [[4.45,.35],[3.7,-.35],[.08,1.55],[.08,-1.55]])points.push([x,y-2.08,z]);
   points.push([-1.38,-2.08,2.65],[1,-1.68,1.95]);
   const radius=frameDistance(points,aspect,40,phi,angle,0,aspect>1.6?.73:.84);
   return {target,radius,phi,theta:st.out+angle,min:3.8,max:Math.max(28,radius*1.2)};
 }
 if(id==='sakura' && approached && mode==='seat'){
   return {target:{x:avatar.x,y:avatar.y+.93,z:avatar.z},radius:Math.max(3.95,2.06/aspect),phi:1.31,theta:st.out+.17,min:2.8,max:12};
 }
 if(mode==='free')return {target:{x:avatar.x,y:avatar.y+.95*s,z:avatar.z},radius:5.8,phi:1.2,theta:yaw+Math.PI,min:2.8,max:28};
 if(mode==='seat'&&kind==='ride')return {target:{x:avatar.x,y:avatar.y+.95*s,z:avatar.z},radius:3.5,phi:1.20,theta:yaw+.55,min:2.6,max:8};
 if(!approached){return {target:{x:avatar.x+Math.sin(yaw)*.8,y:avatar.y+1.15,z:avatar.z+Math.cos(yaw)*.8},radius:aspect<.85?7.5:6.1,phi:1.22,theta:yaw+Math.PI,min:3.8,max:18};}
 const p=Math.max(0,Math.min(1,elapsed/Math.max(1,seconds)));
 // A controlled cinematic arc from the public approach, never an orbit through the fountain.
 const theta=st.out+.40+.17*Math.sin(p*2*Math.PI),phi=1.16;
 const target={x:(avatar.x+landmark.x)*.5,y:Math.max(1.1,cfg.height*.47),z:(avatar.z+landmark.z)*.5};
 const points=[];
 // Fit both the attraction silhouette and the princess (including feet) with room for HUD.
 for(const dx of [-cfg.radius,cfg.radius])for(const dz of [-cfg.radius,cfg.radius])for(const y of [.05,cfg.height])points.push([landmark.x+dx-target.x,y-target.y,landmark.z+dz-target.z]);
 for(const dx of [-.42*s,.42*s])for(const dz of [-.42*s,.42*s])for(const y of [avatar.y,avatar.y+1.95*s])points.push([avatar.x+dx-target.x,y-target.y,avatar.z+dz-target.z]);
 const radius=Math.max(7.2,frameDistance(points,aspect,40,phi,theta,0,.79));
 return {target,radius,phi,theta,min:3.8,max:Math.max(28,radius*1.18)};
}
