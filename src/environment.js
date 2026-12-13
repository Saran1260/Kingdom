// Game weather is fictional, independent of real-world forecasts.
export const phases=['morning','afternoon','evening','night'];
export function istHour(now=Date.now()){const d=new Date(now+19800000);return d.getUTCHours()+d.getUTCMinutes()/60;}
export function timePhase(hour){return hour>=6&&hour<12?'morning':hour>=12&&hour<17?'afternoon':hour>=17&&hour<19?'evening':'night';}
export function environment(mode='auto',now=Date.now()){return phases.includes(mode)?mode:timePhase(istHour(now));}
export const climates=['petals','clear','petals','sparkles','sparkles','sparkles'];
export function weatherFor(world,mode='auto',enabled=true){return !enabled?'clear':['clear','petals','rain','snow','sparkles'].includes(mode)?mode:climates[world]||'clear';}
export const qualitySettings={low:{pixel:1,particles:45,shadows:false},medium:{pixel:1.5,particles:100,shadows:true},high:{pixel:2,particles:180,shadows:true}};

// Original pastel cloud-kingdom palette; local ponds and waterfalls keep their water.
export const skyPalettes = {
 morning: {zenith:'#b48ec8',horizon:'#f5c4d7',below:'#cf9dc7',cloud:'#ffe4ea',mist:'#ecc3df',bank:'#ead2e7',light:'#fff0d8'},
 afternoon: {zenith:'#b9a2df',horizon:'#f5d6ef',below:'#c9abd9',cloud:'#fff1f5',mist:'#e4c9ec',bank:'#e8d3f4',light:'#fff4db'},
 evening: {zenith:'#62447f',horizon:'#efa7c2',below:'#8d629f',cloud:'#f9c4d3',mist:'#dba0c6',bank:'#d5a0c5',light:'#ffd4aa'},
 night: {zenith:'#080e28',horizon:'#24234c',below:'#171d3e',cloud:'#4a527d',mist:'#333858',bank:'#434d75',light:'#e7d5ff'}
};
