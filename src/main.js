import {EFFECTS,DEFAULT_EFFECTS,INTENSITIES,PRESETS,normalizeEffects} from './effect-settings.js';
import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { environment, weatherFor } from './environment.js';
import { getPuzzle, hint } from './puzzles.js';
import { Puzzle } from './puzzle-ui.js';
import { KeyCollection, KeyArt } from './mini-ui.js';
import { ExpertGame, clearExpert } from './expert-ui.js';
import { miniConfig } from './minigames.js';
import { levelInfo } from './advanced-config.js';
import {
  worlds,
  initial,
  dayIndex,
  status,
  recover,
  submit,
  dateLabel,
  finale,
  questionUnlocked, unlockMini, keyCount, openKeyTreasure,
} from './rules.js';
import { mountWorld } from './world.js';
import {designFor} from './world-design.js';
import {startWorldMusic} from './world-music.js';
import {activitiesFor,getActivity,stampActivity,collectActivityToken,tokenCount} from './activities.js';

const h = React.createElement;
// Dedicated local QA build; never enable this in the final release.
const TEST_ALL_LEVELS = true;
const STORAGE_KEY = 'hmk-qa-expert-all85-v1';
const OLD_STORAGE_KEY = 'hmk-qa-expert-level1-v1';
const btn = (text, fn, disabled = false, cls = '') =>
  h('button', { onClick: fn, disabled, className: cls }, text);
const IST_TIME_ZONE='Asia/Kolkata';
function istParts(ms){
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone:IST_TIME_ZONE,hour:'2-digit',minute:'2-digit',year:'numeric',month:'2-digit',day:'2-digit',hour12:false}).formatToParts(new Date(ms));
  const pick=t=>parts.find(p=>p.type===t)?.value||'00';
  return {hour:+pick('hour'),minute:+pick('minute'),year:pick('year'),month:pick('month'),day:pick('day')};
}

function App() {
  const [state, setState] = useState(() => {
    try {
      const saved=localStorage.getItem(STORAGE_KEY);if(saved)return {...initial(),...JSON.parse(saved)};
      // Migrate approved Level 1 only; old easy-level rewards cannot bypass the new three-trial gate.
      const old=JSON.parse(localStorage.getItem(OLD_STORAGE_KEY)||'{}'),base=initial(),done=old.done?.[1]?{1:old.done[1]}:{},miniDone=old.miniDone?.[1]?{1:true}:{},stars=done[1]||0;
      for(const k of ['locale','weather','timeMode','weatherMode','graphics','miniSound'])if(old[k]!==undefined)base[k]=old[k];
      return {...base,done,miniDone,attempts:old.attempts?.[1]?{1:old.attempts[1]}:{},stars,lifetime:stars};
    } catch {
      return initial();
    }
  });
  const [effectsOpen,setEffectsOpen]=useState(false);
  const selectedEffects=normalizeEffects(state.magicEffects);
  const setEffects=v=>setState(old=>({...old,magicEffects:v}));
  const effectsPanel=()=>h('section',{className:'magic-panel','aria-label':'Magic Effect Studio'},
    h('div',{className:'magic-heading'},h('h3',null,'Magic Effect Studio'),btn('Close',()=>setEffectsOpen(false))),
    h('p',null,'Combine live 3D effects · '+selectedEffects.length+'/13 active'),
    h('label',null,'Intensity ',h('select',{value:state.magicIntensity||'Ultra',onChange:e=>setState(o=>({...o,magicIntensity:e.target.value}))},...INTENSITIES.map(v=>h('option',{key:v},v)))),
    h('div',{className:'magic-grid'},...EFFECTS.map(v=>h('label',{key:v},h('input',{type:'checkbox',checked:selectedEffects.includes(v),onChange:e=>setEffects(e.target.checked?[...selectedEffects,v]:selectedEffects.filter(x=>x!==v))}),v))),
    h('div',{className:'magic-buttons'},btn('Select all',()=>setEffects([...EFFECTS])),btn('Clear all',()=>setEffects([])),btn('Reset',()=>setState(o=>({...o,magicEffects:[...DEFAULT_EFFECTS],magicIntensity:'Ultra'})))),
    h('div',{className:'magic-buttons'},...Object.entries(PRESETS).map(([k,v])=>btn(k,()=>setEffects(v)))),
    h('div',{className:'magic-buttons'},btn('Save my preset',()=>setState(o=>({...o,magicPreset:{effects:selectedEffects,intensity:o.magicIntensity||'Ultra'}}))),btn('Load my preset',()=>setState(o=>({...o,magicEffects:o.magicPreset.effects,magicIntensity:o.magicPreset.intensity})),!state.magicPreset)),
    h('small',null,'Ultra is the default; particle density adapts to graphics quality. Fireworks are off by default.'));
  const [day, setDay] = useState(1);
  const [world, setWorld] = useState(0);
  const [level, setLevel] = useState(1);
  const [tab, setTab] = useState('Map');
  const [message, setMessage] = useState('');
  const [now, setNow] = useState(Date.now());
  const [sceneError, setSceneError] = useState('');
  const [princessStatus,setPrincessStatus]=useState('loading');
  const [followCamera,setFollowCamera]=useState(true);
  const [gyroStatus,setGyroStatus]=useState('off');
  const [worldOnly,setWorldOnly]=useState(()=>window.matchMedia('(max-width:700px)').matches);
  const [celebration,setCelebration]=useState(null);
  const [miniLevel,setMiniLevel]=useState(null);
  const [landmark,setLandmark]=useState(null);
  const [wishToast,setWishToast]=useState(null);
  const [parkOpen,setParkOpen]=useState(false),[parkPick,setParkPick]=useState(null),[parkRun,setParkRun]=useState(null),[wish,setWish]=useState('');
  const wishRef=useRef('');
  const [experienceView,setExperienceView]=useState('cinema');
  const experienceActive=parkRun?.status==='active'&&parkRun.tokenIndex==null;
  const experienceTravel=parkRun?.status==='travelling'&&parkRun.tokenIndex==null;
  const experienceMode=experienceActive||experienceTravel;
  const priorWorldOnly=useRef(null);
  const worldOnlyRef=useRef(worldOnly);worldOnlyRef.current=worldOnly;
  function exitExperience(){worldRef.current?.stopActivity();setParkRun(null);if(priorWorldOnly.current!==null){setWorldOnly(priorWorldOnly.current);priorWorldOnly.current=null;}}
  function chooseExperienceView(mode){worldRef.current?.setExperienceView(mode);setExperienceView(mode);}
  const [controlsHidden,setControlsHidden]=useState(false);
  const hideTimer=useRef(null);
  function revealControls(){setControlsHidden(false);clearTimeout(hideTimer.current);if(worldOnly&&!parkOpen&&!effectsOpen)hideTimer.current=setTimeout(()=>setControlsHidden(true),3000);}
  useEffect(()=>{revealControls();return()=>clearTimeout(hideTimer.current);},[worldOnly,world,tab,parkOpen,effectsOpen,experienceMode]);
  const parkList=activitiesFor(world);
  useEffect(()=>{setParkOpen(false);setParkPick(null);setParkRun(null);setWish('');wishRef.current='';},[world,tab]);
  function pickActivity(id){worldRef.current?.stopActivity();setParkPick(id);setParkRun(null);setParkOpen(true);}
  function startActivity(id,tokenIndex=null){const a=getActivity(world,id);if(!a)return;if(a.kind==='wish'){if(!wish.trim())return;wishRef.current=wish.trim().slice(0,180);}if(worldRef.current?.beginActivity(id,tokenIndex)){if(id!=='sakura')setFollowCamera(true);setParkPick(id);setParkOpen(false);}}
  function parkEvent(event,w){setParkRun(event);if(event.status==='travelling'&&event.tokenIndex==null){priorWorldOnly.current??=worldOnlyRef.current;setWorldOnly(true);setExperienceView('cinema');}if(['complete','cancelled'].includes(event.status)&&priorWorldOnly.current!==null){setWorldOnly(priorWorldOnly.current);priorWorldOnly.current=null;}if(event.status==='complete'){setState(prev=>{let next=event.tokenIndex!=null?collectActivityToken(prev,w,event.tokenIndex):stampActivity(prev,w,event.id);if(event.id==='wish')next={...next,parkWish:wishRef.current};if(event.id==='love-letter')next={...next,loveLetter:wishRef.current};return next;});}}
  function takeParkPhoto(){try{const data=worldRef.current?.capturePhoto();if(!data)return;const a=document.createElement('a');a.href=data;a.download=`magical-kingdom-world-${world+1}.png`;a.click();}catch{setMessage('Photo unavailable on this browser.');}}
  function backToCheckpoint(){worldRef.current?.returnToCheckpoint();setParkRun(null);setParkOpen(false);setParkPick(null);}

  const [worldMusic,setWorldMusic]=useState(false);
  const [worldMusicError,setWorldMusicError]=useState('');
  const musicContext=useRef(null);
  const design=designFor(world);
  async function toggleWorldMusic(){if(worldMusic){setWorldMusic(false);return;}try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Audio unavailable');if(!musicContext.current)musicContext.current=new Audio();await musicContext.current.resume();setWorldMusicError('');setWorldMusic(true);}catch{setWorldMusicError('Audio unavailable');}}
  useEffect(()=>{if(!worldMusic||tab!=='Map'||miniLevel||celebration||!musicContext.current)return;return startWorldMusic(musicContext.current,design,world);},[worldMusic,world,tab,miniLevel,celebration]);
  useEffect(()=>()=>{musicContext.current?.close();},[]);
  useEffect(()=>{setLandmark(null);},[world,tab]);
  useEffect(()=>{if(!landmark)return;const id=setTimeout(()=>setLandmark(null),2300);return()=>clearTimeout(id);},[landmark]);
  useEffect(()=>{if(!wishToast)return;const id=setTimeout(()=>setWishToast(null),9000);return()=>clearTimeout(id);},[wishToast]);
  const istNow=istParts(now);
  const wishMomentActive=istNow.minute===11&&(istNow.hour===11||istNow.hour===23);
  const wishMomentNight=istNow.hour===23;
  const wishMomentLabel=wishMomentNight?'11:11 PM':'11:11 AM';
  const wishMomentKey=`${istNow.year}-${istNow.month}-${istNow.day}-${istNow.hour}-${istNow.minute}`;
  const lastWishMoment=useRef('');
  useEffect(()=>{
    if(!wishMomentActive)return;
    if(lastWishMoment.current===wishMomentKey)return;
    lastWishMoment.current=wishMomentKey;
    const title='11:11 Wish Time ✨';
    const body='Shooting star visible now — go to the Wishing Tree and make a wish.';
    setWishToast({title,body,label:wishMomentLabel});
    try{
      if('Notification' in window){
        if(Notification.permission==='granted')new Notification(title,{body});
        else if(Notification.permission==='default'){
          Notification.requestPermission().then(permission=>{if(permission==='granted')new Notification(title,{body});}).catch(()=>{});
        }
      }
    }catch{}
  },[wishMomentActive,wishMomentKey,wishMomentLabel]);

  const challengeRef=useRef(null);

  useEffect(()=>{
    if(!worldOnly||tab!=='Map')return;
    const prev=document.body.style.overflow;document.body.style.overflow='hidden';
    const escape=e=>{if(e.key==='Escape'){if(experienceMode)exitExperience();else setWorldOnly(false);}};window.addEventListener('keydown',escape);
    return()=>{document.body.style.overflow=prev;window.removeEventListener('keydown',escape);};
  },[worldOnly,tab,experienceMode]);
  const sceneRef = useRef(null);
  const worldRef = useRef(null);

  const isTamil = state.locale === 'ta';
  const tr = (en, ta) => (isTamil ? ta : en);
  const completedCount = Object.keys(state.done).length;
  const currentStatus = status(state, level, day, now, TEST_ALL_LEVELS);
  const gated = !questionUnlocked(state,level);
  const openChallenge=()=>{backToCheckpoint();setWorldOnly(false);if(currentStatus==='available'&&gated)setMiniLevel(level);else requestAnimationFrame(()=>challengeRef.current?.scrollIntoView({behavior:'smooth',block:'start'}));};
  const closeMini=()=>{setMiniLevel(null);setWorldOnly(false);requestAnimationFrame(()=>challengeRef.current?.scrollIntoView({behavior:'smooth',block:'start'}));};

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!celebration) return;
    const id = setTimeout(() => setCelebration(null), 9000);
    return () => clearTimeout(id);
  }, [celebration]);

  useEffect(() => {
    if (tab !== 'Map' || !sceneRef.current) return;
    try {
      setSceneError('');
      setGyroStatus('off');
      const mounted = mountWorld(
        sceneRef.current,
        (picked) => {
          setLevel(picked);
          setMessage('');
        },
        world,
        state.done,
        level,
        {
          timeMode: state.timeMode,
          weatherMode: state.weatherMode,
          weather: state.weather,
          magicEffects:state.magicEffects,magicIntensity:state.magicIntensity,
          graphics: state.graphics,
          followCamera,
          onGyroStatus:setGyroStatus,onPrincessStatus:setPrincessStatus,
          onLandmark:name=>setLandmark({name}),
          parkTokens:state.parkTokens,
          onActivityPick:pickActivity,
          onParkToken:(id,i)=>{setParkPick(id);setParkOpen(false);if(worldRef.current?.beginActivity(id,i))setFollowCamera(true);},
          onActivity:event=>parkEvent(event,world),
          onExperienceView:setExperienceView,
        },
      );
      worldRef.current = mounted;
      return () => {
        mounted.dispose();
        worldRef.current = null;
      };
    } catch (err) {
      console.error(err);
      setSceneError('3D rendering unavailable on this device.');
    }
  }, [tab, world]);

  useEffect(() => {
    worldRef.current?.update({
      done: state.done,
      selected: level,
      timeMode: state.timeMode,
      weatherMode: state.weatherMode,
      weather: state.weather,
          magicEffects:state.magicEffects,magicIntensity:state.magicIntensity,
      graphics: state.graphics,
      followCamera,
      parkTokens:state.parkTokens,
    });
  }, [tab, world, state.done, state.timeMode, state.weatherMode, state.weather, state.graphics, level, followCamera,state.parkTokens,state.magicEffects,state.magicIntensity]);

  const phase = environment(state.timeMode, now);
  const weather = weatherFor(world, state.weatherMode, state.weather !== false);
  const phaseName = {
    morning: tr('Morning', 'காலை'),
    afternoon: tr('Afternoon', 'மதியம்'),
    evening: tr('Evening', 'மாலை'),
    night: tr('Night', 'இரவு'),
  }[phase];
  const weatherName = {
    clear: tr('Clear', 'தெளிவு'),
    petals: tr('Falling petals', 'விழும் இதழ்கள்'),
    rain: tr('Magical rain', 'மாய மழை'),
    snow: tr('Snow', 'பனி'),
    sparkles: tr('Fairy sparkles', 'மாய ஒளி'),
  }[weather];

  const start = [1, 16, 32, 46, 60, 75][world];
  const end = worlds[world][2];
  const shop = [
    ['Ribbon', 5, 'stars'],
    ['Dress', 15, 'stars'],
    ['Crown', 20, 'stars'],
    ['Royal gown', 30, 'stars'],
    ['Fairy wings', 2, 'gems'],
    ['Pet costume', 3, 'gems'],
  ];

  const field = (label, key, values) =>
    h(
      'label',
      { className: 'setting-field' },
      label,
      h(
        'select',
        {
          value: state[key] || 'auto',
          onChange: (e) => setState((prev) => ({ ...prev, [key]: e.target.value })),
        },
        ...values.map(([value, name]) => h('option', { key: value, value }, name)),
      ),
    );

  const levels = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  const selectTestLevel = (n) => { if(!Number.isInteger(n)||n<1||n>85)return;backToCheckpoint();setWorld(worlds.findIndex(w=>n<=w[2]));setLevel(n);setMessage(''); };
  const testLevelPicker = () => h('select',{className:'qa-level-select','aria-label':'Select any of 85 test levels',value:level,onChange:e=>selectTestLevel(+e.target.value)},...worlds.map((w,i)=>h('optgroup',{key:i,label:w[isTamil?1:0]},...Array.from({length:w[2]-(i?worlds[i-1][2]:0)},(_,j)=>{const n=(i?worlds[i-1][2]:0)+j+1;return h('option',{key:n,value:n},`${tr('Level','நிலை')} ${n} · ${levelInfo(n).title}${state.done[n]?' ✓':''}`);}))));


  return h(
    'main',
    { 'data-phase': phase, 'data-map': '3d' },
    h(
      'header',
      null,
      h(
        'div',
        null,
        h('small', null, 'HER MAGICAL KINGDOM / PHASE 4B · SCULPTED ROYAL HEAD PREVIEW v0.9.2'),
        h('h1', null, tr('Her Magical Kingdom', 'அவளின் மாய ராஜ்ஜியம்')),
        h(
          'p',
          null,
          tr(
            'Detailed procedural 3D scene · no static map',
            'மேம்பட்ட 3D உலக மாதிரி · நிலையான பட வரைபடம் இல்லை',
          ),
        ),
      ),
      btn(isTamil ? 'English' : 'தமிழ்', () => setState((prev) => ({ ...prev, locale: isTamil ? 'en' : 'ta' }))),
    ),
    h('div', { className: 'notice' }, 'TEST MODE • All 85 levels unlocked • Separate local test progress'),
    h(
      'section',
      { className: 'stats' },
      ...[
        ['★', state.stars, tr('Stars', 'நட்சத்திரங்கள்')],
        ['◆', state.gems, tr('Diamonds', 'வைரங்கள்')],
        ['♥', state.lives, tr('Lifelines', 'உயிர்க்கோடுகள்')],
        ['🗝', `${keyCount(state)}/85`, tr('Keys','சாவிகள்')],
        ['✦', `${completedCount}/85`, tr('Completed', 'முடிந்தவை')],
      ].map(([icon, value, label]) =>
        h('article', { key: label }, h('span', null, icon), h('strong', null, value), h('small', null, label)),
      ),
    ),
    h(
      'nav',
      null,
      ...['Map', 'Shop', 'Avatar', 'Diary', 'Gifts', 'Keys', 'Settings'].map((name, i) =>
        h(
          'button',
          {
            key: name,
            className: tab === name ? 'active' : '',
            onClick: () => setTab(name),
          },
          isTamil ? ['வரைபடம்', 'கடை', 'அவதாரம்', 'நாட்குறிப்பு', 'பரிசுகள்', 'சாவிகள்', 'அமைப்புகள்'][i] : name,
        ),
      ),
    ),
    tab === 'Map'
      ? h(
          'div',
          { className: 'layout' },
          h(
            'section',
            { className: 'panel' },
            h(
              'div',
              { className: 'bar' },
              h('div', null, h('small', null, `WORLD ${world + 1} / 6`), h('h2', null, worlds[world][isTamil ? 1 : 0])),
              h(
                'select',
                {
                  value: world,
                  onChange: (e) => {
                    const nextWorld = +e.target.value;
                    setWorld(nextWorld);
                    setLevel([1, 16, 32, 46, 60, 75][nextWorld]);
                    setMessage('');
                  },
                },
                ...worlds.map((w, i) => h('option', { key: i, value: i }, w[isTamil ? 1 : 0])),
              ),
            ),
            h('div',{className:'world-theme-strip',style:{'--world-accent':'#'+design.marker.toString(16)}},h('span',null,isTamil?design.moodTa:design.mood),btn(worldMusic?tr('Music: ON','இசை: ஆம்'):tr('Music: OFF','இசை: இல்லை'),toggleWorldMusic),worldMusicError&&h('small',null,worldMusicError)),
            h('div',{className:'qa-picker'},h('strong',null,tr('TEST MODE · All 85 levels','சோதனை · 85 நிலைகள்')),testLevelPicker()),
            h(
              'div',
              { className: 'scene-wrap'+(worldOnly?' world-only':'')+(experienceMode?' experience-mode':'')+(worldOnly&&controlsHidden?' controls-hidden':''),onPointerDownCapture:revealControls,onPointerMoveCapture:e=>{if(e.buttons)revealControls();},onPointerUpCapture:revealControls,onFocusCapture:revealControls },
              h('div', { className: 'scene', ref: sceneRef }, sceneError && h('p', null, sceneError)),
              worldOnly&&controlsHidden&&h('button',{type:'button',className:'reveal-controls',onClick:revealControls,'aria-label':'Show controls'},'☰ Menu'),
              h('div',{key:world,className:'world-arrival','aria-hidden':true},h('small',null,'WORLD '+(world+1)+' / 6'),h('strong',null,isTamil?design.ta:design.name)),
              landmark&&h('div',{className:'landmark-toast',role:'status'},'✦ '+landmark.name),
              wishMomentActive&&h('div',{className:'shooting-star-overlay '+(wishMomentNight?'night':'day'),'aria-hidden':true},h('i',null),h('i',{className:'delay'})),
              wishToast&&h('div',{className:'wish-toast',role:'status','aria-live':'polite'},h('strong',null,wishToast.title),h('small',null,wishToast.label+' · '+wishToast.body)),
              h(
                'div',
                { className: 'scene-hud' },
                h('span', null, (phase === 'night' ? '☾ ' : '☀ ') + phaseName),
                h('span', null, weatherName),
                (world===0||world===2)&&h('span',null,'Princess: '+princessStatus),
                h(
                  'span',
                  null,
                  tr('Local time: ', 'இந்திய நேரம்: ') +
                    new Date(now).toLocaleTimeString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                      hour: '2-digit',
                      minute: '2-digit',
                    }),
                ),
              ),
              h('div',{className:'world-top-actions'},
                btn('Effects',()=>setEffectsOpen(v=>!v)),
                h('button',{type:'button',onClick:()=>setWorldOnly(v=>!v)},worldOnly?tr('Exit world','வெளியேறு'):tr('World only ⛶','உலகம் மட்டும்')),
                worldOnly&&h('select',{'aria-label':'Select world',value:world,onChange:e=>{const w=+e.target.value;setWorld(w);setLevel([1,16,32,46,60,75][w]);setMessage('');}},...worlds.map((w,i)=>h('option',{key:i,value:i},w[isTamil?1:0])))
              ),
              parkList.length>0&&h('div',{className:'park-toolbar'+(worldOnly?' full':'')},h('button',{type:'button',onClick:()=>{setParkOpen(v=>!v);setParkPick(null);}},(world===0?tr('Cherry Park · Play attractions','செர்ரி பூங்கா · விளையாட்டு'):tr(world===2?'Love Park · Play attractions':'Attractions','விளையாட்டு இடங்கள்'))+' · '+parkList.filter(a=>state.activityStamps?.[`${world}:${a.id}`]).length+'/'+parkList.length)),
              parkOpen&&parkList.length>0&&h('section',{className:'park-panel', 'aria-label':'Park attractions'},
                h('div',{className:'park-heading'},h('div',null,h('small',null,'MAGICAL PARK PASS'),h('h3',null,design.name)),h('button',{type:'button',onClick:()=>setParkOpen(false),'aria-label':'Close attractions'},'×')),
                h('p',null,world===0?'Tap a 3D sign or choose an attraction below. Activity stamps are separate from daily puzzles.':'Explore freely. Activity stamps are separate from your daily puzzles.'),
                ...parkList.map(a=>h('div',{key:a.id,className:'park-item'+(parkPick===a.id?' chosen':'')},h('button',{type:'button',className:'park-choice',onClick:()=>setParkPick(a.id)},h('span',null,a.title),h('small',null,state.activityStamps?.[`${world}:${a.id}`]?'STAMPED':a.kind==='ride'?'RIDE':a.kind==='collect'?'HUNT':'EXPERIENCE')),
                  parkPick===a.id&&h('div',{className:'park-detail'},h('p',null,a.description),a.kind==='wish'&&h('textarea',{value:wish,onChange:e=>setWish(e.target.value),maxLength:180,placeholder:world===2?'Write your love letter…':'Write your wish…',rows:2}),a.kind==='wish'&&(world===2?state.loveLetter:state.parkWish)&&h('small',null,(world===2?'Saved letter: ':'Saved wish: ')+(world===2?state.loveLetter:state.parkWish)),
                  a.kind==='collect'?h(React.Fragment,null,h('p',null,`${tokenCount(state,world)}/3 tokens collected · tap glowing tokens in the world or visit them here.`),h('div',{className:'park-token-list'},...[0,1,2].map(i=>h('button',{key:i,type:'button',disabled:!!state.parkTokens?.[`${world}:${i}`],onClick:()=>startActivity(a.id,i)},state.parkTokens?.[`${world}:${i}`]?`Token ${i+1} ✓`:`Find token ${i+1}`)))):h('button',{type:'button',className:'park-start',disabled:a.kind==='wish'&&!wish.trim(),onClick:()=>startActivity(a.id)},a.action+' →')))),
                h('div',{className:'park-panel-actions'},h('button',{type:'button',onClick:takeParkPhoto},'Take 3D photo'),h('button',{type:'button',onClick:backToCheckpoint},'Return to daily checkpoint'))),
              effectsOpen&&effectsPanel(),
              experienceMode&&h('section',{className:'experience-hud'+(parkRun.id==='sakura'?' swing-hud':''),'aria-label':'Live attraction experience'},
                h('div',{className:'experience-title'},h('small',null,experienceTravel?'NOW BOARDING':'LIVE 3D EXPERIENCE'),h('h2',null,getActivity(world,parkRun.id)?.title),h('p',null,experienceTravel?'Princess is on her way…':world===0?'Attraction + princess · drag for 360°':'Princess focus · drag to orbit her')),
                h('div',{className:'experience-actions'},experienceActive&&h(React.Fragment,null,...[['cinema',world===0?'Attraction view':'Princess cinematic'],['free','Princess 360°'],...(getActivity(world,parkRun.id)?.kind==='ride'?[['seat','Princess close-up']]:[])].map(([id,label])=>h('button',{key:id,type:'button',className:experienceView===id?'selected':'',onClick:()=>chooseExperienceView(id)},label)),h('button',{type:'button',onClick:()=>{chooseExperienceView('free');worldRef.current?.zoomCamera(.82);}},'+'),h('button',{type:'button',onClick:()=>{chooseExperienceView('free');worldRef.current?.zoomCamera(1.22);}},'−'),h('button',{type:'button',onClick:takeParkPhoto},'Photo')),btn('Effects',()=>setEffectsOpen(v=>!v)),h('button',{type:'button',onClick:exitExperience},'Exit experience'))),
              !experienceMode&&parkRun&&!parkOpen&&h('div',{className:'park-run',role:'status'},h('div',null,h('strong',null,getActivity(world,parkRun.id)?.title||'Attraction'),h('small',null,parkRun.status==='travelling'?'Princess is travelling…':parkRun.status==='active'?'Enjoy the experience!':parkRun.status==='complete'?(parkRun.tokenIndex!=null?'Token collected!':parkRun.id==='sakura'?'Ride complete · Dream Swing stamped ✓':'Experience complete · stamp earned!'):'Activity stopped')),h('button',{type:'button',onClick:()=>{if(parkRun.status==='active'||parkRun.status==='travelling')worldRef.current?.stopActivity();else setParkRun(null);}},parkRun.status==='active'||parkRun.status==='travelling'?'Stop':'Close'),h('button',{type:'button',onClick:backToCheckpoint},'Checkpoint')),
              worldOnly&&h('div',{className:'qa-world-picker'},h('small',null,'TEST MODE · 85/85 OPEN'),testLevelPicker()),
              worldOnly&&h('div',{className:'world-overlay'},
                h('div',{className:'world-view-buttons'},
                  h('button',{type:'button',onClick:()=>{setFollowCamera(false);worldRef.current?.overviewCamera();}},tr('Full kingdom','முழு ராஜ்ஜியம்')),
                  h('button',{type:'button',className:followCamera?'camera-selected':'',onClick:()=>{setFollowCamera(true);worldRef.current?.centerCamera();}},tr('Third person','பின்தொடர்')),
                  h('button',{type:'button',onClick:()=>{setFollowCamera(true);worldRef.current?.centerCamera(true);}},tr('Princess 360°','இளவரசி 360°')),
                  h('button',{type:'button',onClick:()=>{setFollowCamera(false);worldRef.current?.moveCamera(0,0);}},tr('Explore','சுற்றிப் பார்'))
                ),
                h('div',{className:'world-movement'},
                  h('div',{className:'world-dpad','aria-label':'Move camera'},...[[0,1,'↑','Move forward'],[-1,0,'←','Move left'],[0,-1,'↓','Move backward'],[1,0,'→','Move right']].map(([x,z,label,title])=>h('button',{type:'button',key:label,'aria-label':title,onClick:()=>{setFollowCamera(false);worldRef.current?.moveCamera(x,z);}},label))),
                  (world===0||world===2)&&h('div',{className:'trail-walk'},h('button',{type:'button',onClick:()=>{setFollowCamera(true);worldRef.current?.walkTrail(-1);}},'← Walk back'),h('button',{type:'button',onClick:()=>{setFollowCamera(true);worldRef.current?.walkTrail(1);}},'Walk ahead →')),
                  h('div',{className:'world-zoom'},h('button',{type:'button','aria-label':'Zoom in',onClick:()=>worldRef.current?.zoomCamera(.78)},'+'),h('button',{type:'button','aria-label':'Zoom out',onClick:()=>worldRef.current?.zoomCamera(1.28)},'−'))
                ),
                h('div',{className:'world-bottom-actions'},
                  h('button',{type:'button',onClick:toggleWorldMusic},worldMusic?'Music ON':'Music OFF'),
                  h('button',{type:'button',onClick:()=>{if(['active','waiting'].includes(gyroStatus))worldRef.current?.disableGyro();else worldRef.current?.enableGyro();}},gyroStatus==='active'?'Gyro ON':gyroStatus==='waiting'?'Gyro…':'Gyro OFF'),
                  gyroStatus==='active'&&h('button',{type:'button',onClick:()=>worldRef.current?.calibrateGyro()},'Calibrate'),
                  h('button',{type:'button',onClick:openChallenge},tr('Level ','நிலை ')+level+' · '+tr('Challenge','சவால்'))
                ),
                ['denied','https','unavailable'].includes(gyroStatus)&&h('small',{className:'world-sensor-note'},'Gyro unavailable · use touch controls')
              ),
            ),
            h(
              'div',
              { className: 'scene-controls' },
              field(tr('Lighting', 'ஒளி'), 'timeMode', [
                ['auto', tr('Auto (IST)', 'தானியங்கி (IST)')],
                ['morning', tr('Morning', 'காலை')],
                ['afternoon', tr('Afternoon', 'மதியம்')],
                ['evening', tr('Evening', 'மாலை')],
                ['night', tr('Night', 'இரவு')],
              ]),
              field(tr('Weather', 'வானிலை'), 'weatherMode', [
                ['auto', tr('World default', 'இயல்பானது')],
                ['clear', tr('Clear', 'தெளிவு')],
                ['petals', tr('Petals', 'இதழ்கள்')],
                ['rain', tr('Rain', 'மழை')],
                ['snow', tr('Snow', 'பனி')],
                ['sparkles', tr('Sparkles', 'மாய ஒளி')],
              ]),
              field(tr('Graphics quality', 'காட்சி தரம்'), 'graphics', [
                ['auto', tr('Adaptive', 'தானியங்கி')],
                ['low', tr('Low', 'குறைவு')],
                ['medium', tr('Medium', 'நடுத்தரம்')],
                ['high', tr('High', 'உயர்')],
              ]),
            ),
            h('div',{className:'camera-tools'},
              h('button',{type:'button','aria-pressed':followCamera,className:followCamera?'camera-selected':'',onClick:()=>setFollowCamera(v=>!v)},followCamera?tr('Follow: ON','பின்தொடர்: ஆம்'):tr('Follow: OFF','பின்தொடர்: இல்லை')),
              h('button',{type:'button',onClick:()=>{setFollowCamera(true);worldRef.current?.centerCamera();}},tr('Third person','இளவரசியை மையப்படுத்து')),
              h('button',{type:'button',onClick:()=>{setFollowCamera(false);worldRef.current?.overviewCamera();}},tr('Full kingdom','முழு ராஜ்ஜியம்')),
              h('button',{type:'button',onClick:()=>{setFollowCamera(true);worldRef.current?.centerCamera(true);}},tr('Princess 360°','இளவரசி 360°')),
              h('button',{type:'button',onClick:()=>setWorldOnly(true)},tr('World only ⛶','உலகம் மட்டும்')),
              h('button',{type:'button','aria-pressed':gyroStatus==='active',className:gyroStatus==='active'?'camera-selected':'',onClick:()=>{if(['active','waiting'].includes(gyroStatus))worldRef.current?.disableGyro();else worldRef.current?.enableGyro();}},gyroStatus==='active'?tr('Gyro: ON','கைரோ: ஆம்'):gyroStatus==='waiting'?tr('Gyro: cancel','கைரோ: ரத்து'):tr('Enable gyro','கைரோ இயக்கு')),
              gyroStatus==='active'&&h('button',{type:'button',onClick:()=>worldRef.current?.calibrateGyro()},tr('Calibrate gyro','கைரோ சீரமை'))
            ),
            h('small',{className:'camera-note',role:'status'},({off:followCamera?tr('Camera follows the princess. Turn follow off for full-map exploration.','கேமரா இளவரசியைப் பின்தொடரும். முழு வரைபடத்திற்கு பின்தொடர்வை நிறுத்தவும்.'):tr('Free kingdom exploration. Two fingers to pan and pinch; drag for 360° rotation.','சுதந்திரமாக சுற்றிப் பார்க்கலாம். இளவரசியைப் பின்தொடர இயக்கவும்.'),waiting:tr('Hold your phone comfortably; waiting for motion sensor…','கைபேசியை வசதியாகப் பிடிக்கவும்; சென்சார் காத்திருக்கிறது…'),active:tr('Tilt your phone to look around. Drag and pinch still work.','சுற்றிப் பார்க்க கைபேசியை சாய்க்கவும்.'),denied:tr('Motion permission denied. Touch controls still work.','சென்சார் அனுமதி மறுக்கப்பட்டது.'),https:tr('Gyro requires an HTTPS website. Touch controls still work.','கைரோவுக்கு HTTPS தேவை.'),unavailable:tr('Motion sensor unavailable or blocked in this browser.','சென்சார் கிடைக்கவில்லை.')})[gyroStatus]),
            h('small', null, tr('Drag to orbit 360° · Two fingers to pan/zoom · Tap a checkpoint', 'சுழற்ற இழுக்கவும் · பெரிதாக்கவும் · நிலையைத் தொடவும்')),
            h(
              'div',
              { className: 'levels' },
              ...levels.map((n) =>
                h(
                  'button',
                  {
                    key: n,
                    className: `${status(state, n, day, now, TEST_ALL_LEVELS)}${n === level ? ' selected' : ''}`,
                    onClick: () => {
                      setLevel(n);
                      setMessage('');
                    },
                  },
                  n,
                ),
              ),
            ),
          ),
          h(
            'aside',
            { className: 'panel', ref:challengeRef },
            h('small', null, `${dateLabel(level)} • LEVEL ${level}`),
            h('h2', null, tr('Daily adventure', 'தினசரி சவால்')),
            h('p', { className: 'pill' }, currentStatus),
            currentStatus === 'available' && gated
              ? h('div',{className:'mini-gate',style:{'--gate-color':miniConfig(level).theme.color}},
                  h(KeyArt,{world:miniConfig(level).world,size:90}),
                  h('small',null,tr('STAGE 1 OF 2','படி 1 / 2')),
                  h('h3',null,`${levelInfo(level).title} · ${levelInfo(level).difficulty}`),
                  h('p',null,tr('Complete all three engineering trials to collect your magical key.','இந்த உலகத்தின் மாய விளையாட்டை முடித்து சாவியைப் பெறு.')),
                  btn(tr('Start 3 trials →','விளையாடு →'),()=>{backToCheckpoint();setMiniLevel(level);},false,'mg-primary'),
                  h('p',{className:'mini-locked'},tr('🔒 Stage 2 · Secret question locked','🔒 படி 2 · ரகசிய கேள்வி பூட்டப்பட்டுள்ளது')))
              : currentStatus === 'available'
              ? h(
                  React.Fragment,
                  null,
                  h('p',{className:'question-unlocked'},tr('🗝 Stage 2 of 2 · Secret question unlocked','🗝 படி 2 / 2 · ரகசிய கேள்வி திறந்தது')),
                  h(Puzzle, {
                    key: level,
                    p: getPuzzle(level),
                    ta: isTamil,
                    onResult: (ok) => {
                      const next = submit(state, level, day, Date.now(), ok, TEST_ALL_LEVELS);
                      if (next===state) return;
                      setState(next);
                      if (ok && next.done[level]) {
                        setMessage(tr('Correct! Magic restored.', 'சரி! மாயம் மீண்டது.'));
                        setWorldOnly(true);
                        setFollowCamera(false);
                        setCelebration({level,stars:next.done[level],worldName:worlds[world][isTamil?1:0]});
                        setTimeout(()=>worldRef.current?.overviewCamera(),120);
                      } else setMessage(tr('Try again.', 'மீண்டும் முயற்சிக்கவும்.'));
                    },
                  }),
                  ...[3, 5].map((cost) => {
                    const id = `${level}:${cost}`;
                    const owned = state.hints?.[id];
                    return btn(
                      owned ? hint(getPuzzle(level), cost === 5) : `${tr('Hint', 'குறிப்பு')} · ${cost} ★`,
                      () =>
                        setState((prev) => {
                          if (prev.hints?.[id] || prev.stars < cost) return prev;
                          return {
                            ...prev,
                            stars: prev.stars - cost,
                            hints: { ...prev.hints, [id]: true },
                          };
                        }),
                      !owned && state.stars < cost,
                    );
                  }),
                )
              : currentStatus === 'missed'
                ? btn(
                    tr('Recover with one lifeline', 'ஒரு உயிர்க்கோட்டில் மீட்கவும்'),
                    () => {
                      setState((prev) => recover(prev, level, day));
                      setMessage('Recovery requested');
                    },
                    !state.lives || !!state.recoveryDays[day],
                  )
                : currentStatus === 'cooldown'
                  ? h('p', null, `${Math.ceil((state.attempts[level].until - now) / 1000)} seconds remaining`)
                  : h('p', null, currentStatus === 'completed' ? `★ ${state.done[level]} earned` : 'This checkpoint is not yet available.'),
            h('p', { role: 'status' }, message),
            h('hr'),
            h('h3', null, tr('Fairy guide', 'தேவதை வழிகாட்டி')),
            h('p', null, tr('This prototype focuses on one premium 3D world standard for the rest of the kingdom.', 'இந்த மாதிரி எதிர்கால உலகங்களுக்கான உயர்தர 3D தரத்தை காட்டுகிறது.')),
            h('p', null, `Birthday vault: ${finale(state, TEST_ALL_LEVELS ? 85 : day) ? 'Eligible (demo)' : 'Locked'}`),
          ),
        )
      : h(
          'section',
          { className: 'panel' },
          h('h2', null, tab),
          tab === 'Shop'
            ? shop.map(([name, price, currency]) =>
                h(
                  'div',
                  { className: 'item', key: name },
                  h('span', null, `${name} · ${price} ${currency}`),
                  btn(
                    state.owned.includes(name) ? 'Owned' : 'Buy',
                    () =>
                      setState((prev) => {
                        if (prev.owned.includes(name) || prev[currency] < price) return prev;
                        return {
                          ...prev,
                          [currency]: prev[currency] - price,
                          owned: [...prev.owned, name],
                        };
                      }),
                    state.owned.includes(name) || state[currency] < price,
                  ),
                ),
              )
            : tab === 'Diary'
              ? Object.keys(state.done).map((n) => h('p', { key: n }, `${dateLabel(+n)} — A little magic returned today. (Sample)`))
              : tab === 'Keys'
                ? h(KeyCollection,{state,ta:isTamil,onTreasure:()=>setState(openKeyTreasure)})
              : tab === 'Gifts'
                ? h('p', null, `${Math.floor(completedCount / 10)} / 8 milestone gifts unlocked (demo)`)
                : tab === 'Avatar'
                  ? h('p', null, `Prototype princess and bunny appear in the world. Owned items: ${state.owned.join(', ') || 'none'}. Equipping is planned.`)
                  : h(
                      React.Fragment,
                      null,
                      h('p',null,'All 85 levels are available for QA. No date or recovery restrictions. Mini-game and answer rules remain active.'),
                      h('p', null, `Actual calendar day index: ${dayIndex()}`),
                      btn(state.weather !== false ? tr('Disable weather effects', 'வானிலை விளைவுகளை நிறுத்து') : tr('Enable weather effects', 'வானிலை விளைவுகளை இயக்கு'), () => setState((prev) => ({ ...prev, weather: prev.weather === false }))),
                      h('p', null, tr('Auto lighting follows India time. Weather is fictional, and changing lighting does not unlock puzzles.', 'ஒளி இந்திய நேரத்தைப் பின்பற்றும். வானிலை கற்பனையானது. ஒளியை மாற்றினால் புதிர்கள் திறக்காது.')),
                      btn('Reset test progress', () => {
                        if (confirm('Reset all test progress? Original demo progress is unaffected.')) {
                          clearExpert();setState(initial());
                          setDay(1);
                          setWorld(0);
                          setLevel(1);
                          setMessage('');
                        }
                      }),
                    ),
        ),
    miniLevel!==null && h(ExpertGame,{key:miniLevel,level:miniLevel,ta:isTamil,sound:state.miniSound!==false,onSound:()=>setState(prev=>({...prev,miniSound:prev.miniSound===false})),onBack:closeMini,onWin:()=>setState(prev=>unlockMini(prev,miniLevel,day,Date.now(),TEST_ALL_LEVELS))}),
    celebration && h(
      'div',
      { className: 'victory-overlay', role: 'dialog', 'aria-live': 'assertive' },
      h('div', { className: 'victory-flash' }),
      h('div', { className: 'victory-petals' }, ...Array.from({ length: 18 }, (_, i) => h('i', { key: 'p'+i, style: { '--x': `${5 + i * 5}%`, '--delay': `${(i%6)*0.22}s`, '--duration': `${4.5 + (i%5)*0.55}s` } }))),
      h('div', { className: 'victory-fireworks' }, ...Array.from({ length: 14 }, (_, i) => h('i', { key: 'f'+i, style: { '--x': `${10 + (i*6)%80}%`, '--y': `${10 + (i%4)*15}%`, '--delay': `${(i%7)*0.35}s` } }))),
      h('div', { className: 'victory-card' },
        h('small', null, tr('ROYAL VICTORY CELEBRATION', 'அரசி வெற்றி கொண்டாட்டம்')),
        h('h2', null, tr('Magnificent, Princess!', 'அருமை, இளவரசியே!')),
        h('p', { className: 'victory-level' }, `${tr('Level', 'நிலை')} ${celebration.level} ${tr('completed', 'முடிந்தது')}`),
        h('div', { className: 'victory-stars' }, ...Array.from({ length: celebration.stars }, (_, i) => h('span', { key: i }, '★'))),
        h('p', { className: 'victory-copy' }, tr('A little more magic has returned to your kingdom.', 'உன் ராஜ்ஜியத்துக்கு இன்னும் கொஞ்சம் மாயம் திரும்பிவிட்டது.')),
        h('p', { className: 'victory-copy sub' }, tr('Your magical key and earned stars are saved.', 'உன் மாய சாவியும் நட்சத்திரங்களும் சேமிக்கப்பட்டன.')),
        h('div', { className: 'victory-actions' },
          h('button', { type: 'button', className: 'primary', onClick: () => setCelebration(null) }, tr('Continue to kingdom', 'ராஜ்ஜியத்துக்குத் திரும்பு')),
          h('button', { type: 'button', onClick: () => setCelebration(null) }, tr('Skip', 'தவிர்'))
        )
      )
    ),
    h('footer', null, 'Phase 3A–3F + Phase 4B • Six-world procedural 3D preview • Local testing only • No purchases or cloud services activated'),
  );
}

createRoot(document.getElementById('root')).render(h(App));
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
