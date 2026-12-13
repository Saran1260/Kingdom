// Every attraction camera tracks the live princess, including moving ride seats.
export function experiencePose(id,kind,mode,elapsed,seconds,aspect,avatar,landmark,yaw=0,scale=1){
 const p=Math.max(0,Math.min(1,elapsed/Math.max(1,seconds)));
 const s=Math.max(.4,Math.min(1.2,scale));
 const portrait=Math.min(1.55,Math.max(1, .85/Math.max(.4,aspect)));
 const target={x:avatar.x,y:avatar.y+.91*s,z:avatar.z};
 const min=2.6*s*portrait,max=7.4*s*portrait;
 const base=mode==='seat'?3.7:kind==='ride'?5.0:5.7;
 const radius=Math.max(min,Math.min(max,base*s*portrait*(mode==='cinema'?1+.12*Math.cos(p*2*Math.PI):1)));
 const phi=mode==='seat'?1.35:1.23+.12*Math.sin(p*2*Math.PI);
 const theta=mode==='seat'?yaw+.45:.65+2*Math.PI*p;
 return {target,radius,phi,theta,min,max};
}
