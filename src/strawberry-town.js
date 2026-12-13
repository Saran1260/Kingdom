// Strawberry Café: original architectural set, all built in 3D.
// Local coordinates are metres; entrances face the public piazza.
export function buildStrawberryTown(T,theme,api){
 const {group,box,cyl,ball,cone,mesh,mat}=api;
 const ivory=0xfff3df, cream=0xffe2c2, rose=0xe85870, ruby=0xb82d4d, chocolate=0x764638, mint=0x70af92, gold=0xe2ae67, glass=0xffd39b;
 const interactive=[],animated=[];
 const ring=(x,y,z,r,t,c,p)=>mesh('Torus',[r,t,8,40],c,x,y,z,p);
 function horizontalRing(x,y,z,r,t,c,p){let m=ring(x,y,z,r,t,c,p);m.rotation.x=Math.PI/2;return m;}
 function ellipse(x,y,z,r,c,p,sx,sy,sz){let m=mesh('Sphere',[r,24,16],c,x,y,z,p);m.scale.set(sx,sy,sz);return m;}
 function lathe(profile,c,x,y,z,p){let m=new T.Mesh(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),40),mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m;}
 function tube(points,r,c,p){let m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),40,r,8,false),mat(c));m.castShadow=true;p.add(m);return m;}
 function sign(p,text,y,z,w=3.1){const c=document.createElement('canvas');c.width=768;c.height=192;const ctx=c.getContext('2d');ctx.fillStyle='#76253f';ctx.beginPath();ctx.roundRect(9,9,750,174,45);ctx.fill();ctx.strokeStyle='#f8d899';ctx.lineWidth=9;ctx.stroke();ctx.fillStyle='#fff4d5';ctx.font='bold 60px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,384,95,700);let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;let m=new T.Mesh(new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map:tex,transparent:true}));m.position.set(0,y,z);p.add(m);}
 function berry(p,x,y,z,s){const b=new T.Group();b.position.set(x,y,z);b.scale.setScalar(s);p.add(b);
   const profile=[[0,0],[.15,.03],[.35,.17],[.60,.48],[.76,.83],[.74,1.07],[.57,1.25],[.28,1.34],[0,1.32]];lathe(profile,rose,0,0,0,b);
   for(let j=0;j<5;j++){let a=j*Math.PI*2/5,l=ellipse(Math.cos(a)*.30,1.31,Math.sin(a)*.30,.35,0x40875b,b,1,.19,.48);l.rotation.y=-a;}
   cyl(0,1.45,0,.04,.055,.25,0x40875b,b,10);
   // Seeds follow the actual curved surface in staggered rows.
   const seeds=new T.InstancedMesh(new T.SphereGeometry(.036,8,6),mat(0xffd488),40),dummy=new T.Object3D();for(let row=0;row<4;row++){let [r,h]=[[.43,.29],[.64,.57],[.75,.86],[.61,1.17]][row];for(let j=0;j<10;j++){let a=(j+row*.5)*Math.PI/5;dummy.position.set(Math.cos(a)*r,h,Math.sin(a)*r);dummy.rotation.set(0,-a,0);dummy.scale.set(.70,1.55,.70);dummy.updateMatrix();seeds.setMatrixAt(row*10+j,dummy.matrix);}}b.add(seeds);
   return b;
 }
 function archPanel(p,x,y,z,w,h,color){let sh=new T.Shape();sh.moveTo(-w/2,0);sh.lineTo(-w/2,h-w/2);sh.absarc(0,h-w/2,w/2,Math.PI,0,true);sh.lineTo(w/2,0);sh.closePath();let m=new T.Mesh(new T.ShapeGeometry(sh),mat(color,color===glass?.65:0));m.position.set(x,y,z);p.add(m);return m;}
 function window(p,x,y,z,w=1.05,h=1.25){archPanel(p,x,y,z,w+.16,h+.13,gold);archPanel(p,x,y+.08,z+.025,w,h,glass);box(x,y+h*.40,z+.06,w,.065,.06,cream,p);box(x,y+h*.48,z+.06,.065,h*.92,.06,cream,p);box(x,y-.04,z+.12,w+.25,.13,.26,rose,p);}
 function awning(p,width,y,z){let count=12,step=width/count;for(let j=0;j<count;j++){let x=(j+.5)*step-width/2,c=j%2?ivory:rose;let b=box(x,y,z+.36,step+.015,.09,.90,c,p);b.rotation.x=.22;let scallop=ellipse(x,y-.14,z+.80,step*.53,c,p,1,.60,.22);scallop.castShadow=false;}}
 function paving(p,r,c){cyl(0,.075,0,r,r,.10,c,p,64);horizontalRing(0,.137,0,r-.12,.055,gold,p);}
 function cup(p,x,y,z,s=1,c=cream){lathe([[0,0],[.24,0],[.28,.07],[.32,.52],[.35,.57],[.31,.57],[.25,.09],[0,.09]],c,x,y,z,p).scale.setScalar(s);let r=ring(x+.34*s,y+.30*s,z,.15*s,.045*s,c,p);r.rotation.y=0;cyl(x,y+.54*s,z,.29*s,.29*s,.025*s,chocolate,p,20);cyl(x,y-.02,z,.46*s,.46*s,.05*s,ivory,p,24);}
 function macaron(p,x,y,z,s,c){ellipse(x,y,z,s,c,p,1,.40,1);ellipse(x,y+s*.35,z,s,ivory,p,.94,.18,.94);ellipse(x,y+s*.60,z,s,c,p,1,.40,1);}
 function table(p,x,z){cyl(x,.69,z,.55,.55,.12,ivory,p,32);cyl(x,.34,z,.075,.15,.66,gold,p,12);cup(p,x-.16,.76,z,.42);macaron(p,x+.18,.79,z,.13,rose);for(let side of [-1,1]){box(x+side*.84,.33,z,.42,.12,.42,mint,p);box(x+side*1.02,.57,z,.08,.48,.42,mint,p);for(let a of [-1,1])for(let b of [-1,1])cyl(x+side*.84+a*.14,.15,z+b*.14,.026,.026,.30,gold,p,8);}}
 function umbrella(p,x,z){cyl(x,1.21,z,.042,.055,2.42,gold,p,12);for(let j=0;j<12;j++){let m=mesh('Cylinder',[.10,1.12,.48,4,1,false,j*Math.PI/6,Math.PI/6],j%2?ivory:rose,x,2.28,z,p);m.material.side=T.DoubleSide;}ball(x,2.58,z,.08,gold,p);}
 function centralCafe(g){paving(g,4.2,0xf6d5be); // rounded two-storey French patisserie
   box(0,1.88,-.35,6.15,3.5,4.15,cream,g);box(0,.22,-.35,6.35,.33,4.35,ivory,g);
   for(let x of [-3.02,3.02])for(let z of [-2.36,1.66]){cyl(x,1.95,z,.20,.20,3.85,ivory,g,20);cyl(x,3.55,z,.28,.22,.18,gold,g,20);}
   box(0,3.68,-.35,6.55,.24,4.55,rose,g);box(0,3.90,-.35,6.4,.15,4.4,ivory,g);
   // Mansard roof with rounded raised centre and decorative strawberry finial.
   let roof=mesh('Cylinder',[2.05,3.75,1.23,4],ruby,0,4.55,-.35,g);roof.rotation.y=Math.PI/4;roof.scale.z=.72;
   box(0,5.17,-.35,2.9,.14,2.25,gold,g);berry(g,0,5.24,-.35,.95);
   for(let x of [-2.15,-.95,.95,2.15])window(g,x,2.15,1.77,.78,1.22);
   for(let x of [-2.13,2.13]){window(g,x,.43,1.78,1.26,1.45);box(x,.38,1.99,1.48,.18,.38,ivory,g);for(let j=0;j<4;j++)berry(g,x+(j-1.5)*.25,.47,2.04,.19);}
   archPanel(g,0,.24,1.80,1.46,2.06,gold);archPanel(g,0,.29,1.84,1.28,1.9,ruby);box(0,1.06,1.88,.06,1.45,.06,gold,g);ball(.25,1.02,1.95,.06,gold,g);ball(-.25,1.02,1.95,.06,gold,g);
   awning(g,6.0,2.04,1.82);sign(g,'STRAWBERRY CAFÉ',3.45,1.91,3.4);
   for(let side of [-1,1]){const w=new T.Group();w.rotation.y=side*Math.PI/2;w.position.set(side*3.10,0,-.35);g.add(w);for(let x of [-1.3,0,1.3]){window(w,x,.55,.03,.76,1.16);window(w,x,2.15,.03,.68,1.02);}awning(w,3.7,1.96,.07);}
   const back=new T.Group();back.position.set(0,0,-2.46);back.rotation.y=Math.PI;g.add(back);for(let x of [-2,-.7,.7,2]){window(back,x,.55,.03,.75,1.16);window(back,x,2.15,.03,.75,1.1);}
   for(let k=0;k<3;k++)box(0,.07+k*.065,2.45-k*.15,1.8,.14+k*.13,.50,ivory,g);
 }
 function patisserie(g){paving(g,2.13,cream); // A macaron-shaped shop, not a cottage.
   cyl(0,1.22,0,1.60,1.60,2.26,0xf0b8b2,g,40);for(let i=0;i<3;i++)horizontalRing(0,.32+i*.80,0,1.60,.08,ivory,g);ellipse(0,2.36,0,1.85,0xe995b4,g,1,.33,1);ellipse(0,2.73,0,1.48,ivory,g,1,.13,1);ellipse(0,2.93,0,1.53,0xe995b4,g,1,.26,1);macaron(g,0,3.28,0,.65,mint);archPanel(g,0,.2,1.63,1.0,1.75,ruby);for(let x of [-.86,.86])window(g,x,.6,1.43,.50,.92);awning(g,2.6,1.92,1.6);sign(g,'MACARON HOUSE',2.46,1.85,2.5);
 }
 function gelato(g){paving(g,2.15,0xf3d8b5);lathe([[0,.12],[1.32,.12],[1.49,.45],[1.68,2.04],[1.76,2.17]],0xe7b77e,0,0,0,g);for(let k=0;k<12;k++){let a=k*Math.PI/6;let points=[];for(let j=0;j<=8;j++){let y=.25+j*.22,r=1.35+y*.20,b=a+j*.10;points.push([Math.cos(b)*r,y,Math.sin(b)*r]);}tube(points,.028,0xa97250,g);tube(points.map(([x,y,z],j)=>{let a=k*Math.PI/6-j*.10,r=1.35+y*.20;return [Math.cos(a)*r,y,Math.sin(a)*r];}),.028,0xa97250,g);}
   ellipse(0,2.37,0,1.79,0xf8b0c4,g,1,.63,1);ellipse(.06,3.06,0,1.35,ivory,g,1,.73,1);ellipse(.10,3.76,0,.91,mint,g,1,.90,1);berry(g,.08,4.45,0,.38);archPanel(g,0,.19,1.43,.98,1.65,ruby);sign(g,'GELATO',1.91,1.73,1.65);window(g,-.84,.79,1.28,.49,.90);window(g,.84,.79,1.28,.49,.90);
 }
 // Centrepiece: a porcelain strawberry-syrup fountain, with visibly moving jets.
 function fountain(g){paving(g,2.43,0xf5d3ad);
   lathe([[0,.14],[1.96,.14],[2.05,.28],[2.05,.48],[1.94,.58],[1.76,.58],[1.72,.35],[0,.35]],ivory,0,0,0,g);
   horizontalRing(0,.57,0,1.99,.065,gold,g);horizontalRing(0,.22,0,2.06,.05,rose,g);
   let pool=cyl(0,.41,0,1.76,1.76,.07,0xcf5875,g,56);pool.material=new T.MeshStandardMaterial({color:0xe47591,roughness:.21,metalness:.18,emissive:0x88203a,emissiveIntensity:.18});
   lathe([[0,.41],[.45,.41],[.33,.7],[.24,1.3],[.37,1.66],[.21,2.26],[.30,2.8],[0,2.8]],cream,0,0,0,g);
   const paths=[];
   for(let j=0;j<3;j++){let r=1.20-j*.33,y=.96+j*.78;
     lathe([[0,y-.16],[r*.65,y-.16],[r,y],[r,y+.10],[r*.90,y+.15],[0,y+.08]],ivory,0,0,0,g);horizontalRing(0,y+.12,0,r,.045,gold,g);cyl(0,y+.13,0,r*.89,r*.89,.045,chocolate,g,40);
     for(let k=0;k<8;k++){let a=k*Math.PI/4+j*.22;let path=[];for(let i=0;i<=16;i++){let f=i/16,rr=r*.90+f*.38;path.push([Math.cos(a)*rr,y+.15+.19*Math.sin(Math.PI*f)-f*.65,Math.sin(a)*rr]);}tube(path,.033,j===1?0xc77a49:0xf296ae,g);paths.push({a,r,y});}}
   berry(g,0,3.29,0,.76);
   // Outer arching water jets, visible even from the full-kingdom camera.
   for(let k=0;k<8;k++){let a=k*Math.PI/4;let points=[];for(let i=0;i<=20;i++){let f=i/20,rr=1.65-f*.65;points.push([Math.cos(a)*rr,.51+1.15*Math.sin(Math.PI*f),Math.sin(a)*rr]);}tube(points,.025,0xffb4ca,g);}
   const drops=new T.InstancedMesh(new T.SphereGeometry(.053,8,6),new T.MeshStandardMaterial({color:0xffbad0,emissive:0x8f3450,emissiveIntensity:.42,roughness:.26}),paths.length*5+48);drops.frustumCulled=false;g.add(drops);let d=new T.Object3D();
   const ripples=Array.from({length:4},(_,i)=>{let m=horizontalRing(0,.465,0,.48,.021,0xffd5d9,g);m.material=new T.MeshBasicMaterial({color:0xffdadf,transparent:true,opacity:.6,depthWrite:false});return m;});
   animated.push({tick(t){let n=0;for(let {a,r,y} of paths)for(let k=0;k<5;k++){let f=(t*.0014+k/5)%1,rr=r*.90+f*.38;d.position.set(Math.cos(a)*rr,y+.15+.19*Math.sin(Math.PI*f)-f*.65,Math.sin(a)*rr);d.scale.set(1,1.45,1);d.updateMatrix();drops.setMatrixAt(n++,d.matrix);}for(let k=0;k<8;k++)for(let j=0;j<6;j++){let a=k*Math.PI/4,f=(t*.001+j/6)%1,rr=1.65-f*.65;d.position.set(Math.cos(a)*rr,.51+1.15*Math.sin(Math.PI*f),Math.sin(a)*rr);d.scale.set(.8,1.4,.8);d.updateMatrix();drops.setMatrixAt(n++,d.matrix);}drops.instanceMatrix.needsUpdate=true;ripples.forEach((m,i)=>{let f=(t*.00065+i/4)%1;m.scale.setScalar(.5+f*2.95);m.material.opacity=(1-f)*.65;});}});
   // Small curved benches on the plaza's outer ring, facing the fountain.
   for(let a of [Math.PI*.25,Math.PI*1.25]){let bench=new T.Group();bench.position.set(Math.cos(a)*2.23,0,Math.sin(a)*2.23);bench.rotation.y=Math.PI/2-a;g.add(bench);box(0,.34,0,.75,.10,.26,rose,bench);box(0,.54,.13,.75,.34,.055,ivory,bench);for(let x of [-.28,.28])box(x,.18,0,.09,.29,.20,gold,bench);}
   // Porcelain rosettes and gold edging.
   for(let i=0;i<12;i++){let a=i*Math.PI/6;if([1,2,7,8].includes(i))continue;macaron(g,Math.cos(a)*2.19,.19,Math.sin(a)*2.19,.105,i%2?rose:mint);}
 }
 function cupcake(g,x,y,z,s,c){let p=new T.Group();p.position.set(x,y,z);p.scale.setScalar(s);g.add(p);cyl(0,.28,0,.43,.28,.53,cream,p,16);for(let i=0;i<12;i++){let a=i*Math.PI/6;let b=box(Math.cos(a)*.35,.29,Math.sin(a)*.35,.04,.43,.06,gold,p);b.rotation.y=-a;}for(let i=0;i<3;i++)ellipse(0,.60+i*.23,0,.47-i*.12,c,p,1,.66,1);berry(p,0,1.21,0,.22);return p;}
 function carousel(g){paving(g,2.21,0xf2bc9f);cyl(0,.24,0,1.96,2.04,.25,rose,g,48);horizontalRing(0,.39,0,1.98,.07,gold,g);let spin=new T.Group();g.add(spin);cyl(0,.46,0,1.85,1.85,.15,ivory,spin,48);cyl(0,1.74,0,.16,.24,2.65,gold,spin,20);
   for(let k=0;k<12;k++){let a=k*Math.PI/6,m=mesh('Cylinder',[.22,1.94,.75,6,1,false,a,Math.PI/6],k%2?ivory:ruby,0,3.08,0,spin);m.material.side=T.DoubleSide;let x=Math.cos(a)*1.90,z=Math.sin(a)*1.90;mesh('Sphere',[.085,10,8],0xffe1a0,x,2.73,z,spin,.65);}
   horizontalRing(0,2.72,0,1.94,.075,gold,spin);berry(spin,0,3.50,0,.47);
   const seats=[];for(let k=0;k<5;k++){let a=k*Math.PI*2/5,x=Math.cos(a)*1.18,z=Math.sin(a)*1.18;cyl(x,1.64,z,.042,.042,2.06,gold,spin,10);let seat=cupcake(spin,x,.56,z,.68,[rose,mint,0xffbf75,0xe5b6ec,0xffe6cd][k]);seat.rotation.y=-a;seats.push(seat);}
   const anchor=new T.Object3D();anchor.position.set(0,1.05,0);seats[0].add(anchor);g.userData.rideAnchor=anchor;g.userData.rideScale=.62;animated.push({tick(t){spin.rotation.y=t*.00050;seats.forEach((p,i)=>p.position.y=.58+.10*Math.sin(t*.002+i*1.4));}});sign(g,'CUPCAKE RIDE',.75,2.16,1.7);
 }
 function wheel(g){paving(g,1.70,0xecc2aa);for(let side of [-1,1]){let b=box(side*.69,1.43,0,.17,2.8,.24,gold,g);b.rotation.z=side*.40;box(side*.98,.17,0,.55,.16,.76,rose,g);}let rotor=new T.Group();rotor.position.y=2.54;g.add(rotor);for(let z of [-.22,.22]){ring(0,0,z,1.31,.065,ruby,rotor);ring(0,0,z,1.20,.035,gold,rotor);}ball(0,0,0,.23,gold,rotor);const cabins=[];for(let k=0;k<6;k++){let a=k*Math.PI/3,x=Math.cos(a)*1.29,y=Math.sin(a)*1.29;let b=box(x/2,y/2,0,.06,1.30,.08,gold,rotor);b.rotation.z=a-Math.PI/2;let cabin=new T.Group();cabin.position.set(x,y,0);rotor.add(cabin);cyl(0,-.16,0,.29,.23,.36,[rose,mint,0xf2b3c8][k%3],cabin,14);horizontalRing(0,.035,0,.29,.04,ivory,cabin);for(let side of [-1,1])cyl(side*.24,.11,0,.027,.027,.46,gold,cabin,8);ellipse(0,.38,0,.31,ivory,cabin,1,.30,1);cabins.push(cabin);}
   const anchor=new T.Object3D();anchor.position.set(0,-.04,.04);cabins[0].add(anchor);g.userData.rideAnchor=anchor;g.userData.rideScale=.24;animated.push({tick(t){rotor.rotation.z=t*.00042;cabins.forEach(p=>p.rotation.z=-rotor.rotation.z);}});sign(g,'SWEET WHEEL',.65,1.35,1.55);
 }
 function garden(g){paving(g,1.70,0xd5bb96);for(let j=0;j<3;j++){let x=(j-1)*.85;box(x,.16,0,.71,.27,2.0,0xaa7056,g);box(x,.32,0,.60,.07,1.88,chocolate,g);for(let k=0;k<3;k++){let z=(k-1)*.58;ellipse(x,.40,z,.27,mint,g,1,.30,1);berry(g,x+.12,.45,z,.22);}}sign(g,'BERRY PATCH',1.1,1.12,1.65);cyl(0,.57,1.08,.045,.045,.9,gold,g,8);}
 function terrace(g){paving(g,2.0,0xf4d7c1);for(let x of [-.93,.93]){table(g,x,0);umbrella(g,x,0);}for(let j=0;j<3;j++)macaron(g,(j-1)*.43,.19,-1.43,.21,[rose,cream,mint][j]);for(let x of [-.72,.72]){cyl(x,.19,1.28,.25,.19,.35,cream,g,16);for(let j=0;j<3;j++)berry(g,x+(j-1)*.13,.37,1.28,.22);}}
 function market(g){paving(g,1.65,0xf1d1b7);box(0,.66,0,2.3,1.04,.95,mint,g);box(0,1.2,0,2.48,.16,1.10,ivory,g);for(let x of [-1.05,1.05])for(let z of [-.40,.40])cyl(x,1.66,z,.045,.045,1.3,gold,g,8);for(let i=0;i<10;i++)box((i-4.5)*.25,2.32,0,.26,.13,1.30,i%2?ivory:rose,g);for(let i=0;i<5;i++)macaron(g,(i-2)*.41,1.32,0,.17,[rose,mint,cream][i%3]);sign(g,'SWEET MARKET',2.17,.67,2.1);}
 const builders={grandCafe:centralCafe,macaronShop:patisserie,gelatoTower:gelato,chocoCascade:fountain,berryPatch:garden,bistro:terrace,sweetMarket:market,cupcakeCarousel:carousel,candyWheel:wheel};
 const labels={grandCafe:'Strawberry Grand Café',macaronShop:'Macaron House',gelatoTower:'Gelato Tower',chocoCascade:'Chocolate Cascade',berryPatch:'Berry Patch',bistro:'Bistro Terrace',sweetMarket:'Sweet Market',cupcakeCarousel:'Cupcake Carousel',candyWheel:'Candy Ferris Wheel'};
 for(const [kind,x,z] of theme.landmarks){let g=group(x,0,z);builders[kind](g);g.userData.landmark=labels[kind];interactive.push(g);}
 return {interactive,animated};
}
