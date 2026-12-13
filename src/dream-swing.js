// Local +Z faces the approach. The two hangers turn about one horizontal axle.
// A second pin at each end keeps the broad cushion level below the hangers.
const AXLE = 3.58, DECK = .53, PIN = .99, LENGTH = AXLE - PIN;
const HALF_SPAN = .89;
const ease = t => { t = Math.max(0, Math.min(1,t)); return t*t*(3-2*t); };
export const BOARD_TIME = 2;
export function swingAngle(elapsed, seconds) {
  const t = elapsed - BOARD_TIME, duration = seconds - BOARD_TIME;
  if (t <= 0 || t >= duration) return 0;
  return -.50 * Math.sin(8*Math.PI*t/duration) * ease(t/1.6) * ease((duration-t)/1.6);
}

// Stand on the cushion. The current layered gown and Idle/Walk clips have no seated pose.
export function placeRider(run, avatar) {
  const {g, stage, elapsed, a} = run;
  g.userData.swing.setAngle(swingAngle(elapsed, a.seconds));
  g.userData.rideAnchor.getWorldPosition(avatar.position);
  const step = ease((elapsed-.24)/1.04);
  if (step < 1) {
    avatar.position.x = stage.entry.x*(1-step) + avatar.position.x*step;
    avatar.position.z = stage.entry.z*(1-step) + avatar.position.z*step;
    avatar.position.y = .13 + (DECK-.13)*ease((elapsed-.20)/.33) + .075*Math.sin(step*Math.PI);
  }
  avatar.rotation.y = g.rotation.y + Math.PI*(1-ease((elapsed-1.16)/.84));
}

export function buildDreamSwing(T, root) {
  const group = (parent,name,y) => {
    const g = new T.Group(); g.name=name; g.position.y=y; parent.add(g); return g;
  };
  const pivot = group(root,'Dream Swing • axle',AXLE);
  const seat = group(pivot,'Dream Swing • cradle',-LENGTH);
  const anchor = new T.Object3D();
  anchor.name='Cushion surface'; anchor.position.y=DECK-PIN; seat.add(anchor);
  root.userData.rideAnchor=anchor;
  root.userData.rideScale=1;
  const gold=0xffba4e, honey=0xffda87, bronze=0xa65335, rose=0xc12c66, pink=0xff8fba,
        cream=0xffefd0, wood=0x88345a, jade=0x27786b, leaf=0x75b877;
  const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos;
  // Batch ornaments by geometry and moving parent. No per-flower updates or lights.
  const paint=new T.MeshStandardMaterial({roughness:.56,metalness:.06});
  const metal=new T.MeshStandardMaterial({roughness:.36,metalness:.38});
  const light=new T.MeshBasicMaterial({toneMapped:false});
  // Reuse a soft radial falloff for the lanterns and the moving contact shadow.
  const pixels=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const r=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32;
    pixels.set([255,255,255,255*Math.max(0,1-r*r)**3],i*4);
  }
  const soft=new T.DataTexture(pixels,64,64);
  soft.magFilter=T.LinearFilter;soft.needsUpdate=true;
  const halos=group(root,'Lantern light',0);
  const glow=new T.SpriteMaterial({map:soft,color:0xff9649,opacity:.34,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
  const shadow=new T.Mesh(new T.PlaneGeometry(3,1.75),new T.MeshBasicMaterial({
    map:soft,color:0x692040,transparent:true,opacity:.34,depthWrite:false
  }));
  shadow.position.y=.145;shadow.rotation.x=-Math.PI/2;root.add(shadow);
  const sparkle=new T.Shape();
  sparkle.moveTo(0,1);
  for(let i=1;i<8;i++){
    const a=i*TAU/8,r=i%2?.33:1;
    sparkle.lineTo(r*sin(a),r*cos(a));
  }
  sparkle.closePath();
  const geo={
    star:new T.ExtrudeGeometry(sparkle,{depth:.16,bevelEnabled:false}),
    disk:new T.CylinderGeometry(1,1,1,64),
    bead:new T.SphereGeometry(1,9,6), rod:new T.CylinderGeometry(1,1,1,12),
    block:new T.BoxGeometry(), ring:new T.TorusGeometry(1,.031,6,48),
    cap:new T.CylinderGeometry(.34,1,1,8)
  };
  const batches=new Map(), dummy=new T.Object3D(), up=new T.Vector3(0,1,0);
  function add(parent,shape,color,x,y,z,sx,sy,sz,rotation=0,material=paint) {
    const key=parent.id+shape+material.id;
    if(!batches.has(key))batches.set(key,{parent,shape,material,items:[]});
    dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);
    if(rotation.isQuaternion)dummy.quaternion.copy(rotation);
    else if(Array.isArray(rotation))dummy.rotation.set(...rotation);
    else dummy.rotation.set(0,0,rotation);
    dummy.updateMatrix();
    batches.get(key).items.push([dummy.matrix.clone(),new T.Color(color)]);
  }
  const bead=(p,c,x,y,z,w,h=w,d=w,rot=0,m)=>add(p,'bead',c,x,y,z,w,h,d,rot,m);
  function line(p,c,r,from,to,m=metal) {
    const v=new T.Vector3(...from), delta=new T.Vector3(...to).sub(v);
    const mid=v.addScaledVector(delta,.5), h=delta.length();
    add(p,'rod',c,mid.x,mid.y,mid.z,r,h,r,new T.Quaternion().setFromUnitVectors(up,delta.normalize()),m);
  }
  function garland(p,c,r,points,m) {
    for(let i=1;i<points.length;i++)line(p,c,r,points[i-1],points[i],m);
  }
  function flower(p,x,y,z,r,c,a=0) {
    for(let i=0;i<5;i++){
      const b=a+i*TAU/5;
      bead(p,c,x+cos(b)*r*.53,y+sin(b)*r*.53,z,r*.52,r*.39,r*.28,b);
    }
    bead(p,honey,x,y,z+.22*r,r*.32,r*.32,r*.24,0,metal);
  }
  function star(p,x,y,z,r){
    add(p,'star',cream,x,y,z,r*.82,r,r,0,light);
  }
  function lantern(x,y,z,s) {
    const halo=new T.Sprite(glow);
    halo.position.set(x,y,z);halo.scale.setScalar(1.5*s);halos.add(halo);
    const part=(shape,c,dy,w,h,m=metal)=>add(root,shape,c,x,y+dy*s,z,w*s,h*s,w*s,0,m);
    part('rod',wood,-.28,.15,.09); part('rod',gold,-.22,.18,.05);
    part('bead',0xffb249,0,.22,.28,light);
    for(let i=0;i<6;i++){
      const b=i*TAU/6;
      bead(root,0xffe4a2,x+cos(b)*.145*s,y,z+sin(b)*.145*s,.084*s,.223*s,.084*s,0,light);
    }
    part('rod',gold,.21,.18,.05);part('cap',rose,.29,.25,.13,paint);
    part('bead',gold,.38,.058,.069);part('bead',honey,-.36,.046,.085);
  }

  // Rose-stone landing with a starburst mosaic, flush with the path.
  add(root,'disk',bronze,0,.061,0,2.54,.08,2.54);
  add(root,'disk',0xe39ba5,0,.101,0,2.48,.032,2.48);
  add(root,'disk',0xffdbbe,0,.118,0,1.67,.014,1.67);
  for(const r of [1.58,1.73,2.39])add(root,'ring',honey,0,.127,0,r,r,.34,[Math.PI/2,0,0],metal);
  for(let i=0;i<32;i++){
    const a=i*TAU/32;
    bead(root,i%2?cream:gold,2.055*sin(a),.119,2.055*cos(a),.112,.016,.248,[0,a,0]);
    if(i%2===0)bead(root,0xf8b7ae,.91*sin(a),.126,.91*cos(a),.127,.009,.58,[0,a,0]);
  }
  // Braced posts, carved crossbeam and blossom sprays. Keep the centre clear.
  for(const s of [-1,1]){
    const x=s*1.82;
    for(const z of [-.72,.72]){
      line(root,wood,.092,[x,.19,z],[x,2.18,0],paint);
      add(root,'rod',bronze,x,.23,z,.17,.22,.17,0,metal);
      add(root,'rod',honey,x,.34,z,.18,.07,.18,0,metal);
    }
    add(root,'rod',wood,x,1.98,0,.147,3.56,.147);
    for(const y of [.22,.36,.69,2.94,3.26,3.61,3.89])
      add(root,'rod',y===.22?bronze:gold,x,y,0,y<.6?.27:.19,.10,y<.6?.27:.19,0,metal);
    line(root,wood,.09,[x,2.82,0],[1.14*s,3.68,0],paint);
    for(let i=0;i<18;i++){
      const a=i*.55;
      bead(root,i%2?jade:leaf,x+.15*cos(a),.78+i*.13,.15*sin(a),.065,.164,.044,s*(i%2?.84:-.84));
      if(i%3===0)flower(root,x+.114*cos(a),.83+i*.13,.153,.121,i%2?cream:pink,a);
    }
    bead(root,gold,x,4,0,.10,.23,.10,0,metal);
    for(const z of [-1.31,1.31]){
      const lx=s*1.97;
      add(root,'rod',wood,lx,.54,z,.043,.86,.043);
      add(root,'rod',gold,lx,.19,z,.124,.15,.124,0,metal);
      lantern(lx,1.16,z,.86);
    }
    for(const [lx,ly] of [[2.25,2.93],[1.39,2.67]]){
      line(root,gold,.015,[s*lx,3.72,0],[s*lx,ly+.34,0]);lantern(s*lx,ly,0,.94);
    }
    // Vines on the front and rear of the lintel.
    for(let j=0;j<16;j++){
      const q=.52+j*.12, y=3.94+.09*cos(j*.61);
      for(const z of [-.13,.13]){
        bead(root,j%2?leaf:jade,s*q,y,z,.094,.247,.075,s*(j%2?.96:-.78));
        flower(root,s*q,y-.10+.065*sin(j*2),z*1.86,.122+.073*(j%3===0),[pink,cream,rose,0xffb5d0][j%4],j);
      }
      if(j%3===0){
        const h=3.52-.29*(1+cos(j*1.21))*.5;
        line(root,gold,.008,[s*q,3.78,.22],[s*q,h,.22]);
        star(root,s*q,h,.22,.085);
      }
    }
    // A braided floral suspension from the axle to a pinned, two-sided cradle.
    const u=s*HALF_SPAN;
    add(root,'rod',gold,u,AXLE,0,.115,.35,.115,[Math.PI/2,0,0],metal);
    line(pivot,honey,.039,[u,0,0],[u,-LENGTH,0]);
    const vine=[];
    for(let i=0;i<=40;i++){
      const a=i*TAU/10, y=-LENGTH*i/40;
      vine.push([u+.052*cos(a),y,.052*sin(a)]);
      if(i%3===1)bead(pivot,i%2?jade:leaf,u+.058*cos(a),y,.056*sin(a),.041,.103,.031,i%2?.88:-.88);
      if(i%5===2)flower(pivot,u+.036*cos(a),y,.052*sin(a),.101,i%2?pink:cream,a);
    }
    garland(pivot,jade,.017,vine,paint);
    bead(seat,gold,u,0,0,.091,.091,.091,0,metal);
    for(const z of [-.47,.47])line(seat,gold,.031,[u,0,0],[u,DECK-PIN-.06,z]);
    flower(seat,u,DECK-PIN,.50,.136,pink);
  }
  add(root,'block',wood,0,3.76,0,4.82,.23,.29);
  for(const y of [3.65,3.86])add(root,'block',gold,0,y,0,4.95,.047,.34,0,metal);
  // Crescent moon crest and dangling star.
  const moon=new T.Shape();
  moon.moveTo(-.25,.37);
  moon.bezierCurveTo(-.83,-.2,-.05,-.79,.38,-.19);
  moon.bezierCurveTo(-.13,-.49,-.52,.02,-.25,.37);
  geo.moon=new T.ExtrudeGeometry(moon,{depth:.072,bevelThickness:.022,bevelSize:.021,bevelSegments:2,curveSegments:24});
  const crest=new T.MeshStandardMaterial({roughness:.39,metalness:.24});
  add(root,'moon',honey,.04,4.04,.26,1.16,1.16,1,0,crest);
  star(root,.109,4.12,.32,.22);
  line(root,gold,.012,[0,3.65,0],[0,3.20,0]);star(root,0,3.18,0,.17);
  for(let i=0;i<17;i++){
    const x=(i-8)*.1;
    bead(root,cream,x,3.30+.45*x*x,.08,.025,.025,.025,0,light);
  }
  // Cut velvet, gold piping, pearl studs and a low back rail.
  const y=DECK-PIN;
  for(const [dy,w,h,d,c,m] of [[-.151,.97,.068,.593,gold,metal],[-.087,.948,.099,.58,rose,paint],[-.024,.91,.048,.54,pink,paint]]){
    add(seat,'block',c,0,y+dy,0,2*w,h,2*d,0,m);
  }
  for(const z of [-.586,.586]){
    line(seat,honey,.023,[-.94,y-.049,z],[.94,y-.049,z]);
    for(let i=-6;i<=6;i++)bead(seat,cream,i*.129,y-.095,z,.024);
  }
  for(const x of [-.84,.84])line(seat,gold,.031,[x,y,-.555],[x,y+.35,-.555]);
  line(seat,honey,.039,[-.85,y+.35,-.555],[.85,y+.35,-.555]);
  for(let i=-5;i<=5;i++)flower(seat,i*.144,y+.30,-.58,.094,i%2?pink:cream,i);

  for(const {parent,shape,material,items} of batches.values()){
    const mesh=new T.InstancedMesh(geo[shape],material,items.length);
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
    mesh.receiveShadow=material!==light;mesh.castShadow=material!==light;
    parent.add(mesh);
  }
  root.userData.swing={
    setAngle(angle){
      pivot.rotation.x=angle;seat.rotation.x=-angle;
      shadow.position.z=-LENGTH*sin(angle);
      shadow.material.opacity=.34-.47*(1-cos(angle));
    },
    setNight(night){
      halos.visible=night;
      crest.emissive.set(night?0xffa833:0x814810);
      paint.color.set(night?0xffd4ed:0xffffff);
      metal.emissive.set(night?0x5a2c0e:0x130903);
      light.color.set(night?0xfff1d2:0xffd398);
    }
  };
}
