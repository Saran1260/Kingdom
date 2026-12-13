// Side activities deliberately never grant puzzle keys, stars, or daily completion.
const a=(id,landmark,title,action,kind,seconds,description)=>({id,landmark,title,action,kind,seconds,description});
export const activities=[[
 a('blossom-show','Grand blossom fountain','Blossom Fountain','Start fountain show','show',10,'Watch the illuminated water jets and drifting blossom petals.'),
 a('blossom-ride','Blossom carousel','Blossom Carousel','Board the flower ride','ride',14,'Ride a rotating flower seat beneath the illuminated blossom canopy.'),
 a('wish','Wishing tree','Wishing Tree','Make a wish','wish',7,'Write a private wish and watch it light up the tree.'),
 a('tea','Blossom shrine','Tea Gazebo','Enjoy tea by the bench','rest',10,'Walk into the gazebo, enjoy the tea table and take a quiet break with the bunny and fairy.'),
 a('petal','Blossom gate','Petal Gate','Walk through the petals','walk',7,'Follow a trail of falling petals beneath the blossom arch.'),
 a('lanterns','Lantern garden','Blossom Lantern Show','Release magical lights','show',15,'Watch lantern lights spiral above the new garden plaza and collect a park stamp.'),
 // Keep the historical 0:sakura stamp. Old market tokens stay in the save.
 a('sakura','Dream Swing','Dream Swing','Ride the Dream Swing','ride',16,'Step onto the flower swing and glide beneath a golden crescent. Drag to look around or take a photo.'),
],[
 a('berry-show','Chocolate Cascade','Strawberry Fountain','Start syrup show','show',10,'Watch golden and pink streams dance around the fountain.'),
 a('carousel','Cupcake Carousel','Cupcake Carousel','Board the carousel','ride',14,'Ride a moving cupcake seat for a full carousel turn.'),
 a('wheel','Candy Ferris Wheel','Candy Ferris Wheel','Board the wheel','ride',16,'Ride an upright candy cabin above the café town.'),
 a('dessert','Bistro Terrace','Café Terrace','Enjoy a dessert','rest',10,'Relax on the terrace with a magical sweet treat.'),
 a('berries','Berry Patch','Berry Hunt','Collect strawberries','collect',0,'Find three glowing berry tokens on the promenade.'),
 a('market','Sweet Market','Sweet Market','Open dessert surprise','show',7,'Discover a glowing dessert display and earn a festival stamp.'),
 ],[
 a('love-boat','Heart lake','Heart Lake Boat Ride','Board the love boat','ride',16,'Ride around the heart-shaped lake with a princess-focused camera.'),
 a('love-swing','Rose swing','Rose Garden Swing','Ride the swing','ride',13,'Relax on the moving golden swing surrounded by roses.'),
 a('love-fountain','Heart fountain','Heart Fountain','Start water show','show',10,'Watch the animated water jets around the heart sculpture.'),
 a('love-gazebo','Moon gazebo','Moonlight Gazebo','Rest on the rose bench','rest',10,'Sit at the lantern-lit gazebo and enjoy the garden.'),
 a('love-letter','Love letter box','Love Letter Postbox','Post a private letter','wish',7,'Write a personal message, watch the letter float and save it locally.'),
 a('love-arch','Rose arch','Rose Arch Walk','Walk through the arch','walk',7,'Walk beneath the roses and golden heart arch.'),
 a('love-roses','Rose garden','Rose Treasure Hunt','Collect three gems','collect',0,'Discover three glowing gems along the garden trail.'),
 a('love-lantern','Lantern plaza','Floating Lantern Festival','Release lanterns','show',15,'Watch glowing lanterns rise above the romantic plaza.'),
]];
export const activitiesFor=w=>activities[w]||[];
export const getActivity=(w,id)=>activitiesFor(w).find(x=>x.id===id);
export const tokenFractions=w=>w===0?[.17,.48,.82]:w===2?[.11,.43,.76]:[.12,.51,.86];
export function stampActivity(state,w,id){if(!getActivity(w,id))return state;const key=`${w}:${id}`;if(state.activityStamps?.[key])return state;return {...state,activityStamps:{...state.activityStamps,[key]:true}};}
export function collectActivityToken(state,w,i){if(!activitiesFor(w).some(a=>a.kind==='collect')||!Number.isInteger(i)||i<0||i>=3)return state;const key=`${w}:${i}`;if(state.parkTokens?.[key])return state;const next={...state,parkTokens:{...state.parkTokens,[key]:true}};return tokenFractions(w).every((_,j)=>next.parkTokens[`${w}:${j}`])?stampActivity(next,w,activitiesFor(w).find(a=>a.kind==='collect').id):next;}
export const tokenCount=(state,w)=>tokenFractions(w).filter((_,i)=>state.parkTokens?.[`${w}:${i}`]).length;
export function nearestFraction(points,x,z){if(!points.length)return 0;let best=0,dist=Infinity;points.forEach((p,i)=>{const d=(p.x-x)**2+(p.z-z)**2;if(d<dist){dist=d;best=i;}});return best/Math.max(1,points.length-1);}
