import {buildDreamSwing} from './dream-swing.js';
import {buildCherryAttraction} from './cherry-park.js';
// All landmarks are constructed from real Three.js meshes, not background images.
export function buildLandmarks(T,design,api){
 const {group,box,cyl,ball,cone,mesh,mat,castle,house,tree,arch,fountain,waterFeature,bridge,cafeTerrace,flower}=api;
 const interactive=[], animated=[];const gold=0xf1c777,cream=0xfff1dc;
 const torus=(x,y,z,r,t,c,p,g=0)=>mesh('Torus',[r,t,8,32],c,x,y,z,p,g);
 const gem=(x,y,z,r,c,p)=>mesh('Octahedron',[r,0],c,x,y,z,p,.25);
 function crystal(g,x,z,s=1){let m=gem(x,s*.85,z,s,design.accent,g);m.scale.set(.55,1.45,.55);return m;}
 function gift(g,x,z,s,c){box(x,s*.47,z,s,s*.94,s,c,g);box(x,s*.96,z,s*1.06,.12*s,s*1.06,c,g);box(x,s*.99,z,s*.17,.06,s*1.07,gold,g);box(x,s*.99,z,s*1.07,.065,s*.17,gold,g);box(x,s*.47,z,s*.17,s*.96,s*1.01,gold,g);box(x,s*.47,z,s*1.01,s*.96,s*.17,gold,g);for(let k of [-1,1]){let t=torus(x+k*s*.15,s*1.12,z,s*.17,.05*s,gold,g);t.scale.set(1,.55,1);t.rotation.z=k*.4;} }
 function balloon(g,x,z,h,c){cyl(x,h*.5,z,.014,.014,h,cream,g,6);let b=ball(x,h+.25,z,.4,c,g);b.scale.y=1.27;animated.push({obj:b,base:b.position.y,kind:'bob'});cone(x,h-.18,z,.07,.14,c,g);}
 function sign(g,label,y,z){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#542b49';ctx.roundRect(4,4,504,120,24);ctx.fill();ctx.strokeStyle='#ffdf99';ctx.lineWidth=7;ctx.stroke();ctx.fillStyle='#fff2cf';ctx.font='bold 38px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,256,65,475);const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(2.7,.675),new T.MeshBasicMaterial({map:tex,transparent:true}));m.position.set(0,y,z);g.add(m);}
 function pavilion(g,royal=false){cyl(0,.16,0,1.85,2,.32,cream,g,32);for(let i=0;i<6;i++){let a=i*Math.PI/3;cyl(Math.cos(a)*1.5,1.55,Math.sin(a)*1.5,.10,.14,2.7,gold,g,10);}cyl(0,2.95,0,1.83,1.9,.22,gold,g,24);cone(0,3.65,0,2.05,1.4,design.roof,g,24);ball(0,4.4,0,.15,gold,g,.3);if(royal)gem(0,4.65,0,.25,design.accent,g);}
 function strawberry(g,x,y,z,s){let b=ball(x,y,z,s,0xd83e59,g);b.scale.set(.85,1.12,.85);for(let i=0;i<12;i++){let a=i*2.399,beta=.55+(i%4)*.62;ball(x+Math.sin(beta)*Math.cos(a)*s*.83,y+Math.cos(beta)*s*1.08,z+Math.sin(beta)*Math.sin(a)*s*.83,.035*s,0xffdc9b,g);}for(let i=0;i<5;i++){let a=i*1.257;let l=ball(x+Math.cos(a)*s*.25,y+s,z+Math.sin(a)*s*.25,s*.26,0x548e58,g);l.scale.set(1,.25,1);} }
 function heart(g,x,y,z,s,c,flat=false){const sh=new T.Shape();sh.moveTo(0,-.95);sh.bezierCurveTo(-.45,-.55,-1.5,.12,-.95,.78);sh.bezierCurveTo(-.65,1.2,-.17,1.02,0,.58);sh.bezierCurveTo(.17,1.02,.65,1.2,.95,.78);sh.bezierCurveTo(1.5,.12,.45,-.55,0,-.95);const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelSegments:2,steps:1}),mat(c,.12));m.position.set(x,y,z);m.scale.setScalar(s);if(flat)m.rotation.x=-Math.PI/2;m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
 function cake(g){for(const [r,y,h,c] of [[1.85,.43,.65,0xf1a4c5],[1.35,1.1,.68,cream],[.86,1.75,.65,0xce82bf]]){cyl(0,y,0,r,r,h,c,g,36);cyl(0,y+h*.43,0,r*1.04,r*1.03,.13,0xfff4e5,g,36);for(let i=0;i<12;i++){let a=i*Math.PI/6;ball(Math.cos(a)*r*.94,y+h*.41,Math.sin(a)*r*.94,.11,i%2?0xf4a7cc:gold,g);}}for(let i=0;i<5;i++){let a=i*1.257,x=Math.cos(a)*.55,z=Math.sin(a)*.55;cyl(x,2.28,z,.055,.055,.45,gold,g,8);let flame=ball(x,2.59,z,.09,0xffcf56,g,1.3);flame.scale.y=1.5;animated.push({obj:flame,base:flame.position.y,kind:'bob'});} }
 for(const [kind,x,z] of design.landmarks){let g=group(x,0,z),label=kind;
 switch(kind){
 case 'lanternGarden':case 'blossomFountain':case 'blossomCarousel':buildCherryAttraction(T,kind,g,api,animated);label=kind==='blossomFountain'?'Grand blossom fountain':kind==='lanternGarden'?'Lantern garden':'Blossom carousel';break;
 case 'shrine': pavilion(g);for(let i=0;i<3;i++)box(0,.045+i*.055,2.25-i*.28,2.35,.09+i*.11,.49,cream,g);for(const side of [-1,1]){for(let i=0;i<7;i++){const y=2.43+Math.sin(i/6*Math.PI)*.22;ball(side*(.26+i*.20),y,1.43,.15,i%2?0xffd2e2:0xe99bc6,g);}const lamp=ball(side*1.22,1.94,.98,.14,0xffdca2,g,.7);lamp.scale.y=1.35;}sign(g,'TEA GAZEBO',2.82,1.54);label='Blossom shrine';break;
 case 'dreamSwing':buildDreamSwing(T,g);label='Dream Swing';break;
 case 'cottage':{let h=house(x,z,'village');h.rotation.y=x<0?.35:-.35;g.add(h);h.position.set(0,0,0);label='Village cottage';break;}
 case 'wishing':{let h=tree(x,z,1.25);g.add(h);h.position.set(0,0,0);for(let i=0;i<6;i++){let a=i*1.047;box(Math.cos(a)*.65,1.6,Math.sin(a)*.65,.12,.32,.04,gold,g,.25);}label='Wishing tree';break;}
 case 'pond':{let h=waterFeature(x,z);g.add(h);h.position.set(0,0,0);for(let i=0;i<4;i++)flower(Math.cos(i*1.57)*1.65,Math.sin(i*1.57)*1.65,0xf7b6d4,g);label='Lotus pond';break;}
 case 'blossomArch':case 'roseArch':{let h=arch(x,z);g.add(h);h.position.set(0,0,0);label=kind==='roseArch'?'Rose arch':'Blossom gate';break;}
 case 'cafe':case 'bakery':{let h=house(x,z,'cafe');g.add(h);h.position.set(0,0,0);h.scale.setScalar(kind==='cafe'?1.6:1.1);strawberry(g,0,kind==='cafe'?6.1:4.4,0,.52);sign(g,kind==='cafe'?'STRAWBERRY CAFÉ':'SWEET BAKERY',kind==='cafe'?3.7:2.6,kind==='cafe'?2.65:1.8);label=kind==='cafe'?'Strawberry café':'Sweet bakery';break;}
 case 'berry':{cyl(0,.2,0,1.6,1.75,.4,cream,g,24);strawberry(g,0,2,0,1.5);box(0,.6,1.2,.65,1.05,.13,0x99415c,g);label='Strawberry cottage';break;}
 case 'terrace':{let h=cafeTerrace(x,z);g.add(h);h.position.set(0,0,0);label='Café terrace';break;}
 case 'chocolate':{for(let i=0;i<3;i++){cyl(0,.25+i*.6,0,1.3-i*.38,1.4-i*.38,.25,0x9a5d42,g,24);cyl(0,.42+i*.6,0,1.17-i*.38,1.17-i*.38,.08,0xce8e5d,g,24);}strawberry(g,0,1.9,0,.33);for(let i=0;i<6;i++){let a=i*1.047;let b=ball(Math.cos(a)*.7,1.1,Math.sin(a)*.7,.09,0xc88959,g);animated.push({obj:b,base:1.1,kind:'bob'});}label='Chocolate fountain';break;}
 case 'berryGarden':for(let i=0;i<6;i++)strawberry(g,(i%3-1)*.7,.35,(Math.floor(i/3)-.5)*.9,.25);label='Strawberry garden';break;
 case 'heartLake':heart(g,0,.10,0,2.8,0xd9b0c2,true);heart(g,0,.28,0,2.55,design.water,true);for(let i=0;i<7;i++)flower(Math.cos(i*.9)*2.8,Math.sin(i*.9)*2.6,0xe875a2,g);label='Heart lake';break;
 case 'gazebo':pavilion(g,true);heart(g,0,3.25,1.62,.5,0xd85e91);label='Moon gazebo';break;
 case 'letter':box(0,.5,0,.95,.95,.7,0xb05e82,g);box(0,1,0,1.1,.16,.8,gold,g);heart(g,0,.72,.37,.22,0xffc5d6);label='Love letter box';break;
 case 'roseGarden':for(let i=0;i<9;i++){let a=i*2.4;flower(Math.cos(a)*(i%3)*.55,Math.sin(a)*(i%3)*.55,0xd74f82,g);}label='Rose garden';break;
 case 'cave':{for(let i=0;i<9;i++){let a=i*Math.PI/8;let b=mesh('Dodecahedron',[1.08,0],0x7d8cbd,Math.cos(a)*2.3,Math.sin(a)*2.7+.5,0,g);b.scale.set(1,.95,1.45);crystal(g,Math.cos(a)*2.75,1.1,.45);}box(0,1.35,-.55,2.2,2.7,.25,0x424568,g);gem(0,2.3,.4,.58,design.accent,g);label='Crystal cave';break;}
 case 'crystalTower':for(let i=0;i<6;i++){let a=i*1.05;crystal(g,Math.cos(a)*.85,Math.sin(a)*.85,.75+i*.12);}label='Crystal tower';break;
 case 'moonPool':{let h=waterFeature(x,z);g.add(h);h.position.set(0,0,0);let moon=torus(0,1.5,0,.8,.22,0xf9e2a3,g,.5);moon.rotation.z=.65;gem(0,1.5,0,.37,design.accent,g);label='Moon pool';break;}
 case 'crystalGarden':for(let i=0;i<6;i++)crystal(g,Math.cos(i*1.05)*.85,Math.sin(i*1.05)*.85,.3+(i%3)*.2);label='Crystal garden';break;
 case 'palace':case 'birthdayPalace':{let h=castle(x,z,kind==='birthdayPalace');g.add(h);h.position.set(0,0,0);if(kind==='birthdayPalace'){for(let j of [-1,1]){balloon(g,j*3.6,1.7,3.2,design.accent);gift(g,j*2.9,2.2,.8,0xe895cb);}}else{for(let j of [-1,1]){cyl(j*3.3,2.1,2.4,.05,.06,4.2,gold,g);box(j*3.3,3.65,2.4,.8,1.1,.06,0x94539b,g);}}label=kind==='palace'?'Royal palace':'Birthday palace';break;}
 case 'vault':pavilion(g,true);box(0,1.25,.5,1.5,2.2,.25,0x94689e,g);gem(0,1.4,.66,.28,gold,g);label='Royal treasure vault';break;
 case 'royalFountain':{let h=fountain(x,z);g.add(h);h.position.set(0,0,0);cyl(0,1.26,0,.4,.28,.3,gold,g,12);for(let i=0;i<5;i++){let a=i*1.257;cone(Math.cos(a)*.35,1.55,Math.sin(a)*.35,.11,.35,gold,g,5);}label='Crown fountain';break;}
 case 'royalGarden':for(let i=0;i<3;i++){cyl((i-1)*.85,.7,0,.09,.13,1.3,0x8e745f,g);ball((i-1)*.85,1.5,0,.55,0x6d9a77,g);}label='Royal garden';break;
 case 'bannerGate':case 'ribbonGate':for(let j of [-1,1]){cyl(j*1.25,1.25,0,.17,.22,2.5,gold,g);box(j*1.25,1.7,0,.55,1.1,.1,design.roof,g);}box(0,2.65,0,2.9,.23,.35,gold,g);if(kind==='ribbonGate'){let top=new T.Group();top.position.y=2.78;g.add(top);gift(top,0,0,.45,design.roof);}else gem(0,2.95,0,.32,gold,g);label='Ceremonial gate';break;
 case 'gifts':for(let i=0;i<5;i++)gift(g,(i%3-1)*1.05,Math.floor(i/3)*.95, .8+(i%3)*.13,[0xe880b5,0xb98cda,0xeca16f][i%3]);label='Gift plaza';break;
 case 'cake':cake(g);label='Birthday cake plaza';break;
 case 'balloons':for(let i=0;i<5;i++)balloon(g,Math.cos(i*1.3)*.65,Math.sin(i*1.3)*.65,2.1+(i%3)*.5,[0xf5a5d4,0xbfa1ed,gold][i%3]);label='Balloon garden';break;
 }
 g.userData.landmark=label;interactive.push(g);
 }
 return {interactive,animated};
}
