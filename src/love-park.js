// Original Love Garden attractions: physical meshes, moving ride anchors and local animation.
export function buildLovePark(T,theme,api){
 const {group,box,cyl,ball,cone,mesh,mat,flower}=api;
 const interactive=[],animated=[],gold=0xe5b96e,ivory=0xfff1df,rose=0xc34b79,blush=0xf2a6b9,leaf=0x4d8058;
 const ring=(g,r,y,c=gold,w=.045)=>{let m=mesh('Torus',[r,w,8,48],c,0,y,0,g,.15);m.rotation.x=Math.PI/2;return m;};
 const shape=new T.Shape();shape.moveTo(0,-1);shape.bezierCurveTo(-.45,-.6,-1.35,.04,-1.02,.60);shape.bezierCurveTo(-.78,1.04,-.27,1.05,0,.61);shape.bezierCurveTo(.27,1.05,.78,1.04,1.02,.60);shape.bezierCurveTo(1.35,.04,.45,-.6,0,-1);shape.closePath();
 const heartGeo=new T.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:2,steps:1,curveSegments:16});
 function heart(g,x,y,z,s,c,flat=false){const m=new T.Mesh(heartGeo,mat(c,.12));m.position.set(x,y,z);m.scale.set(s,s,flat?.5:s);if(flat)m.rotation.x=-Math.PI/2;m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
 function heartOutline(g,x,y,z,s,c,flat=false){const pts=shape.getSpacedPoints(72).map(p=>new T.Vector3(p.x*s,p.y*s,0));const curve=new T.CatmullRomCurve3(pts.slice(0,-1),true);const m=new T.Mesh(new T.TubeGeometry(curve,72,.065,8,true),mat(c,.22));m.position.set(x,y,z);if(flat)m.rotation.x=-Math.PI/2;g.add(m);return m;}
 function roseBush(g,x,z,s=1){const b=ball(x,.34*s,z,.43*s,leaf,g);b.scale.set(1,.8,1);for(let j=0;j<5;j++){let a=j*2.399,xx=x+Math.cos(a)*.3*s,zz=z+Math.sin(a)*.3*s,yy=(.55+.10*(j%3))*s;let f=ball(xx,yy,zz,.13*s,j%2?rose:blush,g);f.scale.y=.7;for(let k=0;k<5;k++){let t=k*1.257;let p=ball(xx+Math.cos(t)*.10*s,yy+.035*s,zz+Math.sin(t)*.10*s,.068*s,j%2?0xe986a8:0xffd8e3,g);p.scale.y=.68;}}}
 function platform(g,r){cyl(0,.065,0,r,r,.13,ivory,g,48);ring(g,r-.1,.14);}
 function lantern(g,x,z,h=2.15){cyl(x,h*.46,z,.045,.075,h*.92,gold,g,10);box(x,h,z,.32,.40,.32,0xffdca0,g,.85);for(let a of [-1,1])for(let b of [-1,1])box(x+a*.17,h,z+b*.17,.035,.48,.035,0x9d6e48,g);cone(x,h+.33,z,.29,.28,rose,g,8);ball(x,h+.49,z,.06,gold,g);}
 function seat(g,z=0){box(0,.42,z,1.50,.16,.65,rose,g);box(0,.78,z-.28,1.5,.56,.11,blush,g);for(let x of [-.65,.65]){box(x,.21,z,.13,.42,.58,gold,g);box(x,.67,z,.12,.12,.65,gold,g);}const a=new T.Object3D();a.position.set(0,.5,z+.04);g.add(a);return a;}
 function add(kind,x,z,r){const g=group(x,0,z);g.userData.landmark=kind;interactive.push(g);return g;}
 for(const [kind,x,z,r] of theme.landmarks){const g=add(kind,x,z,r);
 if(kind==='Heart lake'){
  heart(g,0,.07,0,3.65,ivory,true);heart(g,0,.19,0,3.35,0x61b9bc,true);heartOutline(g,0,.27,0,3.48,gold,true);
  const water=g.children[1];water.material=new T.MeshStandardMaterial({color:0x5eb9ba,roughness:.22,metalness:.12,transparent:true,opacity:.98});
  for(let i=0;i<12;i++){let a=i*Math.PI/6;roseBush(g,Math.cos(a)*4.0,Math.sin(a)*3.75,.60);}
  const boat=new T.Group();g.add(boat);const hull=ball(0,.13,0,.55,rose,boat);hull.scale.set(.93,.38,1.53);box(0,.28,0,.76,.10,1.12,ivory,boat);box(0,.42,-.28,.76,.13,.32,blush,boat);box(0,.62,-.48,.77,.38,.10,rose,boat);for(let side of [-1,1]){box(side*.39,.39,0,.07,.16,1.05,gold,boat);let o=box(side*.56,.35,.12,.06,.06,.76,gold,boat);o.rotation.y=side*.7;}
  const anchor=new T.Object3D();anchor.position.set(0,.50,-.12);boat.add(anchor);g.userData.rideAnchor=anchor;g.userData.rideScale=.72;g.userData.rideYaw=()=>boat.rotation.y;
  const ripples=[];for(let i=0;i<3;i++){const m=ring(g,.55+i*.35,.275,0xbceeee,.018);m.position.z=.45;ripples.push(m);}
  let epoch=null;animated.push({tick(t){if(g.userData.rideActive){epoch??=t;}else epoch=null;const a=epoch===null?0:(t-epoch)*Math.PI*2/16000;boat.position.set(1.48*Math.sin(a),.28+.025*Math.sin(t*.003),.55+1.02*Math.cos(a));boat.rotation.y=Math.atan2(1.48*Math.cos(a),-1.02*Math.sin(a));ripples.forEach((m,i)=>m.scale.setScalar(.8+.25*((t*.0005+i/3)%1)));}});
 }else if(kind==='Rose swing'){
  platform(g,2.35);for(let x of [-1.55,1.55]){cyl(x,1.72,0,.12,.18,3.4,gold,g,16);ball(x,3.42,0,.18,rose,g);for(let j=0;j<5;j++)roseBush(g,x,.1+j*.15,.55);}
  box(0,3.35,0,3.45,.18,.27,gold,g);heartOutline(g,0,3.8,0,.5,rose);const pivot=new T.Group();pivot.position.set(0,3.24,0);g.add(pivot);for(let x of [-.62,.62])cyl(x,-1.28,0,.032,.032,2.56,gold,pivot,8);box(0,-2.58,0,1.50,.15,.66,rose,pivot);box(0,-2.24,-.28,1.50,.54,.12,blush,pivot);for(let x of [-.67,.67])box(x,-2.37,0,.10,.12,.66,gold,pivot);const anchor=new T.Object3D();anchor.position.set(0,-2.49,.03);pivot.add(anchor);g.userData.rideAnchor=anchor;g.userData.rideScale=.82;g.userData.rideYaw=()=>g.rotation.y;
  let epoch=null;animated.push({tick(t){if(g.userData.rideActive)epoch??=t;else epoch=null;pivot.rotation.x=epoch===null?0:Math.sin((t-epoch)*Math.PI*2/2600)*.30;}});
 }else if(kind==='Heart fountain'){
  platform(g,2.65);cyl(0,.28,0,2.02,2.15,.45,ivory,g,48);cyl(0,.53,0,1.83,1.83,.075,0x80cfd2,g,48);ring(g,1.91,.57,gold,.08);cyl(0,.92,0,.28,.45,.86,gold,g,24);cyl(0,1.40,0,.94,.72,.17,ivory,g,32);cyl(0,1.53,0,.83,.83,.07,0xb6e9e9,g,32);heart(g,0,2.14,0,.55,rose);heartOutline(g,0,2.14,.17,.55,gold);
  const drops=Array.from({length:32},(_,i)=>ball(0,0,0,.054,i%3?0xc5f6f8:0xffc6d8,g,.45));drops.forEach(d=>d.castShadow=false);animated.push({tick(t){drops.forEach((m,i)=>{let a=i%8*Math.PI/4,f=(t*.00065+i/32)%1,r=.35+f*1.35;m.position.set(Math.cos(a)*r,.56+Math.sin(f*Math.PI)*(g.userData.showActive?1.9:1.05)+.55*(1-f),Math.sin(a)*r);});}});
 }else if(kind==='Moon gazebo'){
  platform(g,2.55);for(let i=0;i<6;i++){let a=i*Math.PI/3;cyl(Math.cos(a)*1.92,1.57,Math.sin(a)*1.92,.10,.16,2.9,ivory,g,12);ball(Math.cos(a)*1.92,3.02,Math.sin(a)*1.92,.15,gold,g);roseBush(g,Math.cos(a)*2.17,Math.sin(a)*2.17,.65);}cyl(0,3.07,0,2.1,2.2,.24,gold,g,40);cone(0,3.77,0,2.22,1.22,rose,g,40);ball(0,4.45,0,.19,gold,g);heart(g,0,3.10,1.91,.35,blush);g.userData.restAnchor=seat(g,.10);for(let x of [-1.3,1.3])lantern(g,x,.4,1.4);
 }else if(kind==='Love letter box'){
  platform(g,1.25);cyl(0,.52,0,.14,.23,.8,gold,g,16);box(0,1.04,0,1.23,.80,.69,rose,g);box(0,1.47,0,1.34,.16,.80,ivory,g);box(0,1.17,.36,.66,.08,.035,0x532e47,g);heart(g,0,.92,.40,.20,blush);for(let s of [-1,1])roseBush(g,s*.82,.25,.55);
  const letter=new T.Group();g.add(letter);box(0,0,0,.60,.38,.045,ivory,letter);heart(letter,0,0,.034,.10,rose);animated.push({tick(t){letter.visible=!!g.userData.showActive;letter.position.set(0,1.7+.16*Math.sin(t*.004),.4);letter.rotation.y=.30*Math.sin(t*.003);}});
 }else if(kind==='Rose arch'){
  for(let s of [-1,1]){cyl(s*1.35,1.13,0,.13,.23,2.26,gold,g,16);for(let i=0;i<5;i++)roseBush(g,s*1.46,0,.65);}
  const arc=mesh('Torus',[1.35,.11,10,48,Math.PI],gold,0,2.22,0,g);for(let i=0;i<=12;i++){let a=i*Math.PI/12;const b=ball(Math.cos(a)*1.35,2.22+Math.sin(a)*1.35,0,.22,i%2?rose:blush,g);b.scale.set(1,.9,.8);}heart(g,0,3.64,0,.31,rose);heartOutline(g,0,3.64,.12,.31,gold);box(0,.075,0,2.4,.10,3.6,ivory,g);
 }else if(kind==='Rose garden'){
  platform(g,1.9);cyl(0,.22,0,1.58,1.65,.20,leaf,g,32);for(let i=0;i<9;i++){let a=i*2.399,d=.25+(i%3)*.43;roseBush(g,Math.cos(a)*d,Math.sin(a)*d,.84);}heart(g,0,1.04,0,.35,rose);
 }else if(kind==='Lantern plaza'){
  platform(g,2.48);for(let i=0;i<8;i++){let a=i*Math.PI/4;lantern(g,Math.cos(a)*1.93,Math.sin(a)*1.93,2.05);}
  heart(g,0,.65,0,.59,rose);heartOutline(g,0,.65,.13,.59,gold);const lights=[];for(let i=0;i<16;i++){const p=new T.Group();g.add(p);box(0,0,0,.21,.30,.21,0xffd69e,p,.95);cyl(0,-.17,0,.14,.14,.035,gold,p,12);lights.push(p);}animated.push({tick(t){lights.forEach((m,i)=>{let f=(t*.00032+i/16)%1,a=i*2.399+t*.001;m.visible=!!g.userData.showActive;m.position.set(Math.cos(a)*(.45+1.2*f),.45+4.3*f,Math.sin(a)*(.45+1.2*f));});}});
 }
 }
 return {interactive,animated};
}
