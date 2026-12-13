// Original short ambient loops, synthesized on-device; no external music files.
export function startWorldMusic(context,design,world){
 const out=context.createGain();out.gain.value=.12;out.connect(context.destination);let step=0;
 const interval=60000/design.tempo;
 function voice(midi,time,length,volume,type){const o=context.createOscillator(),g=context.createGain();o.type=type;o.frequency.value=440*2**((midi-69)/12);g.gain.setValueAtTime(0,time);g.gain.linearRampToValueAtTime(volume,time+.035);g.gain.exponentialRampToValueAtTime(.0001,time+length);o.connect(g);g.connect(out);o.start(time);o.stop(time+length+.03);}
 function tick(){if(context.state!=='running'||document.hidden)return;let t=context.currentTime+.04,n=design.notes[step%design.notes.length];voice(n,t,Math.min(1.7,interval/1000*1.35),.22,['sine','triangle','sine','sine','triangle','triangle'][world]);if(step%4===0)voice(n-12,t,Math.min(2.8,interval/1000*3.5),.11,'sine');step++;}
 tick();let id=setInterval(tick,interval);return()=>{clearInterval(id);out.disconnect();};
}
