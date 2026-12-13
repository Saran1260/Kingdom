// New physical attractions for Cherry Blossom only. All structures are mesh geometry.
export function buildCherryAttraction(T,kind,g,api,animated){
 const {box,cyl,ball,cone,mesh}=api, gold=0xeab765, cream=0xffeee4, pink=0xe982b1;
 const ring=(r,y,color,thick=.045)=>{const m=mesh('Torus',[r,thick,8,40],color,0,y,0,g,.3);m.rotation.x=Math.PI/2;return m;};
 const petal=(p,x,y,z,r,color,angle)=>{const m=ball(x,y,z,r,color,p);m.scale.set(1.65,.42,.80);m.rotation.y=angle;return m;};
 if(kind==='blossomFountain'){
  cyl(0,.045,0,3.05,3.05,.09,0xf5d8c3,g,48);ring(2.96,.10,gold,.055);for(let i=0;i<12;i++){let a=i*Math.PI/6;const x=Math.cos(a)*2.68,z=Math.sin(a)*2.68;ball(x,.16,z,.10,0xffc5dd,g,.35);}
  cyl(0,.09,0,2.35,2.35,.18,0xf4c9b8,g,48);ring(2.23,.2,gold,.085);
  cyl(0,.29,0,1.97,2.10,.34,cream,g,48);const basinWater=cyl(0,.48,0,1.82,1.82,.10,0x88dbe1,g,48);const waterMat=new T.MeshStandardMaterial({color:0x76c7cf,roughness:.15,metalness:.08,emissive:0x1c656c,emissiveIntensity:.32,transparent:true,opacity:.96});basinWater.material=waterMat;ring(1.89,.55,gold,.075);
  for(const [r,y] of [[1.10,1.10],[.73,1.85],[.40,2.45]]){cyl(0,y-.30,0,.18,.34,.64,gold,g,24);cyl(0,y,0,r,r*.74,.20,cream,g,32);cyl(0,y+.13,0,r*.86,r*.86,.07,0xa5e6e5,g,32);ring(r*.95,y+.14,pink,.055);}
  for(let i=0;i<5;i++){let a=i*2*Math.PI/5;petal(g,Math.cos(a)*.37,2.73,Math.sin(a)*.37,.37,0xffafd2,-a);}
  ball(0,2.85,0,.19,gold,g,.7);
  // Carved ivory basin, rose enamel panels and warm gold ornaments.
  for(let i=0;i<16;i++){const a=i*Math.PI/8;const tile=box(Math.cos(a)*2.04,.30,Math.sin(a)*2.04,.23,.22,.055,0xe5a3b7,g);tile.rotation.y=Math.PI/2-a;ball(Math.cos(a)*2.17,.42,Math.sin(a)*2.17,.052,gold,g,.18);}
  const waterArcs=[];for(let i=0;i<12;i++){const a=i*Math.PI/6,points=[];for(let j=0;j<=18;j++){let f=j/18,r=.28+f*1.42;points.push(new T.Vector3(Math.cos(a)*r,.58+Math.sin(Math.PI*f)*1.42+1.45*(1-f),Math.sin(a)*r));}const jet=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),24,.034,7,false),new T.MeshStandardMaterial({color:0xc8f5ff,emissive:0x65bad8,emissiveIntensity:.35,roughness:.18,transparent:true,opacity:.8,depthWrite:false}));g.add(jet);waterArcs.push(jet);}const jets=[];for(let i=0;i<48;i++){let m=ball(0,0,0,.055,i%3?0xc5fbff:0xffd0eb,g,.55);m.castShadow=false;jets.push(m);}
  const ripples=[ring(.88,.57,0xc7faff,.022),ring(1.35,.57,0xe2ffff,.024),ring(1.72,.57,0xcaf8ff,.018)];
  animated.push({tick(t){const active=g.userData.showActive?1:0;waterArcs.forEach((jet,i)=>jet.material.opacity=.57+.13*Math.sin(t*.003+i)+active*.18);jets.forEach((m,i)=>{const a=(i%12)*Math.PI/6,f=(t*.00065+i/48)%1,r=.22+f*(1.5+active*.22);m.position.set(Math.cos(a)*r,.60+Math.sin(Math.PI*f)*(1.42+active*.55)+1.45*(1-f),Math.sin(a)*r);m.scale.setScalar(.8+active*.6);});ripples.forEach((m,i)=>m.scale.setScalar(.76+((t*.0005+i*.5)%1)*.32));}});
  for(let i=0;i<8;i++){let a=i*Math.PI/4;ball(Math.cos(a)*2.17,.26,Math.sin(a)*2.17,.10,0xffc6de,g,.6);}
  return;
 }
 if(kind==='lanternGarden'){
  cyl(0,.075,0,2.5,2.5,.15,0xf3d8c4,g,40);ring(2.35,.16,gold,.055);const lanterns=[];
  for(let i=0;i<8;i++){const a=i*Math.PI/4,x=Math.cos(a)*1.82,z=Math.sin(a)*1.82;cyl(x,1.25,z,.07,.10,2.5,gold,g,10);let m=mesh('Sphere',[.22,12,10],0xffd89a,x,2.55,z,g,.8);m.scale.y=1.5;cone(x,2.93,z,.26,.2,pink,g,12);lanterns.push(m);}
  for(let j=0;j<5;j++){let a=j*2*Math.PI/5;petal(g,Math.cos(a)*.55,.26,Math.sin(a)*.55,.48,0xffafd2,-a);}ball(0,.45,0,.25,gold,g,.5);
  const lights=[];for(let j=0;j<15;j++){const l=ball(0,0,0,.085,j%2?0xffca75:0xffa6cd,g,.8);lights.push(l);}
  animated.push({tick(t){const active=g.userData.showActive;lights.forEach((l,j)=>{const a=j*2.399+t*.0012,f=(t*.00038+j/15)%1,r=.6+f*1.35;l.visible=!!active;l.position.set(Math.cos(a)*r,.4+f*3.6,Math.sin(a)*r);l.scale.setScalar(.6+.6*Math.sin(Math.PI*f));});lanterns.forEach((m,j)=>m.scale.y=1.5+(active?.25: .05)*Math.sin(t*.003+j));}});return;
 }
 if(kind==='blossomCarousel'){
  cyl(0,.04,0,2.75,2.75,.08,0xffdfca,g,48);ring(2.65,.09,gold,.05);
  cyl(0,.13,0,2.32,2.32,.26,0xe5b5a2,g,40);ring(2.20,.29,gold,.07);
  const spin=new T.Group();g.add(spin);cyl(0,.34,0,1.97,1.97,.19,0xf7c7d7,spin,40);cyl(0,1.63,0,.16,.20,2.62,gold,spin,24);
  const seats=[];for(let i=0;i<5;i++){let a=i*2*Math.PI/5,s=new T.Group();s.position.set(Math.cos(a)*1.30,.38,Math.sin(a)*1.30);s.rotation.y=-a;spin.add(s);cyl(0,.85,0,.035,.035,1.7,gold,s,8);cyl(0,.16,0,.37,.32,.22,cream,s,16);for(let j=0;j<5;j++){let b=j*2*Math.PI/5;petal(s,Math.cos(b)*.32,.28,Math.sin(b)*.32,.23,i%2?0xf5a1c9:0xffcfdf,-b);}box(0,.42,-.23,.45,.33,.12,0xd87da8,s);seats.push(s);}
  cyl(0,2.78,0,2.08,2.16,.18,gold,g,40);cone(0,3.37,0,2.20,1.12,0xf5afcf,g,40);for(let i=0;i<10;i++){let a=i*Math.PI/5;petal(g,Math.cos(a)*1.63,3.05,Math.sin(a)*1.63,.45,i%2?cream:pink,-a);ball(Math.cos(a)*2.06,2.68,Math.sin(a)*2.06,.105,0xffdf94,g,.7);}ball(0,3.99,0,.22,gold,g,.5);
  const anchor=new T.Object3D();anchor.position.set(0,.42,.03);seats[0].add(anchor);g.userData.rideAnchor=anchor;g.userData.rideScale=.62;animated.push({tick(t){spin.rotation.y=t*.00045;seats.forEach((s,i)=>s.position.y=.38+.07*Math.sin(t*.002+i));}});
 }
}
// A readable world-space billboard is attached to the physical attraction and remains tappable.
export function cherrySign(T,g,title,height){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#63334e';ctx.roundRect(4,4,504,120,27);ctx.fill();ctx.strokeStyle='#ffdda2';ctx.lineWidth=7;ctx.stroke();ctx.fillStyle='#fff4df';ctx.font='bold 36px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(title,256,49,470);ctx.font='bold 22px system-ui';ctx.fillStyle='#ffc8df';ctx.fillText('TAP TO EXPERIENCE',256,93);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:false,depthWrite:false}));sprite.position.set(0,height,0);sprite.scale.set(3.3,.825,1);sprite.renderOrder=8;g.add(sprite);return sprite;}
