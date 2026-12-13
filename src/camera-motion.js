// Pure camera helpers. Sensor readings remain on the device.
export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
export const angleDelta = (value, baseline) => ((value - baseline + 540) % 360) - 180;
export const validTilt = (event) => Number.isFinite(event.beta) && Number.isFinite(event.gamma);
export function tiltOffset(beta, gamma, baseline, screenAngle=0) {
  const b = angleDelta(beta, baseline.beta), g = angleDelta(gamma, baseline.gamma);
  const r = screenAngle * Math.PI / 180;
  const horizontal = g * Math.cos(r) + b * Math.sin(r);
  const vertical = b * Math.cos(r) - g * Math.sin(r);
  const dead = v => Math.sign(v) * Math.max(0, Math.abs(v)-1.5);
  return { yaw: clamp(dead(horizontal)*0.85,-35,35)*Math.PI/180,
    pitch: clamp(dead(vertical)*0.55,-18,18)*Math.PI/180 };
}
export function followDelta(current, avatar, height=.9) {
  return {x:avatar.x-current.x,y:height-current.y,z:avatar.z-current.z};
}
export const smoothFactor = (dt,speed=8) => 1-Math.exp(-Math.max(0,dt)*speed);

// Fit the entire island, not the decorative sea or sky.
export const WORLD_RADIUS = 22;
export const PAN_RADIUS = 19;
export const MIN_POLAR = .10;
export const MAX_POLAR = 1.32;
export function overviewDistance(aspect, fov=40,scale=1) {
  const halfV=fov*Math.PI/360, halfH=Math.atan(Math.tan(halfV)*Math.max(.2,aspect));
  return WORLD_RADIUS * scale / Math.sin(Math.min(halfV,halfH)) * 1.04;
}
export function zoomBounds(aspect, following,scale=1) {
  const fit=overviewDistance(aspect,40,scale);
  return {min:following?4.5:6,max:following?Math.min(32,fit):fit};
}
export function boundedTarget(x,z,radius=PAN_RADIUS) {
  const length=Math.hypot(x,z), scale=length>radius?radius/length:1;
  return {x:x*scale,z:z*scale};
}
export function groundStep(theta,right,forward,distance=3) {
  return {x:(Math.cos(theta)*right-Math.sin(theta)*forward)*distance,
          z:(-Math.sin(theta)*right-Math.cos(theta)*forward)*distance};
}

// Fit actual projected terrain bounds at the chosen camera angle, not a large sphere.
export function frameDistance(points,aspect,fov=40,phi=.58,theta=.30,targetY=.6,padding=.90){
 const sin=Math.sin,cos=Math.cos, tv=Math.tan(fov*Math.PI/360)*padding,th=tv*Math.max(.2,aspect);
 let distance=0;for(const [x,y,z] of points){const dy=y-targetY;const right=x*cos(theta)-z*sin(theta);const up=-x*cos(phi)*sin(theta)+dy*sin(phi)-z*cos(phi)*cos(theta);const depth=x*sin(phi)*sin(theta)+dy*cos(phi)+z*sin(phi)*cos(theta);distance=Math.max(distance,depth+Math.abs(right)/th,depth+Math.abs(up)/tv);}
 return distance+.2;
}

// Chase camera uses the model's +Z forward direction. Orbit mode keeps the old centered target.
export function chaseTarget(avatar,heading,ahead=1.35,height=1.25){
 return {x:avatar.x+Math.sin(heading)*ahead,y:avatar.y+height,z:avatar.z+Math.cos(heading)*ahead};
}
export function chaseYaw(current,heading,dt){
 const desired=heading+Math.PI;
 const delta=Math.atan2(Math.sin(desired-current),Math.cos(desired-current));
 return current+delta*smoothFactor(dt,7);
}
