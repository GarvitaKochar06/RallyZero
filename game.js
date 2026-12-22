'use strict';
const $=id=>document.getElementById(id);
const {advance,move,index,rng,shot,clamp}=Arena;
const training=window.TRAINING, models=training.policies.map(m=>atob(m.bytes));
const names=['Idle','Rookie','Vector','Nova'];
const action=(level,s,p)=>{
  const k=index(s,p);
  return ((models[level].charCodeAt(k>>2)>>(2*(k%4)))&3)-1;
};
const court=makeCourt($('court'));
let mode='ready',beforePause='play',watching=false,level=2,inspect=3;
let scores=[0,0],rally=0,best=0,delay=0,step=0,s,left,right,prev;
let replay=[], recording=[], playhead=0, afterReplay;
let muted=true,audio,pressed=new Set(),target=null,drag=false;
const say=text=>$('message').textContent=text;
function sound(f,d=.09){
  if(muted||!audio)return;
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
  o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.65,t+d);
  g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g).connect(audio.destination);o.start();o.stop(t+d);
}
function score(){
  $('a').textContent=scores[0];$('b').textContent=scores[1];
  $('rally').textContent='RALLY '+String(rally).padStart(2,'0');
}
function positions(){
  return {x:s.dir>0?20-s.t:s.t,y:s.y,left,right};
}
function serve(){
  left=right=12;target=null;rally=0;step=0;
  s={y:scores[0]+scores[1]?9+Math.floor(Math.random()*7):12,t:10,dir:(scores[0]+scores[1])%2?-1:1,v:Math.random()<.5?-1:1};
  prev=positions();court.clear();score();recording=[{...prev,dir:s.dir}];
}
function reset(){
  scores=[0,0];best=0;replay=[];$('replay').hidden=true;mode='ready';serve();say('');
  $('go').textContent=watching?'▶  Watch match':'▶  Start match';
  $('leftName').textContent=watching?'ROOKIE':'YOU';
  $('pilot').innerHTML=portrait(watching?1:4);$('rival').innerHTML=portrait(level);
  $('rightName').textContent=names[level].toUpperCase();
  $('tips').innerHTML=watching?'AI exhibition':'Move <kbd>W</kbd><kbd>S</kbd> or drag';
  $('setupInfo').textContent=level===0?'Untrained baseline · The paddle holds still.':
    ''+training.policies[level].n.toLocaleString('en-US')+' training shots. Switching rivals resets the score.';
  for(const id of ['watch','human'])$(id).setAttribute('aria-pressed',String((id==='watch')===watching));
  mark('levels',level);
}
function toggle(){
  if(!$('lab').hidden||$('rules').open)return;
  if(mode==='replay'){finishReplay();return}
  if(mode==='play'||mode==='count'||mode==='goal'){
    beforePause=mode;mode='paused';say('PAUSED');$('go').textContent='▶  Resume';return;
  }
  if(mode==='paused'){
    mode=beforePause;say(mode==='goal'?'POINT':'');
  }else{
    reset();mode='count';delay=1.5;sound(500);
  }
  $('go').textContent='Ⅱ  Pause';
}
function tick(){
  prev=positions();
  const reaction=rally?Math.max(5,14-Math.floor(rally/2)):10;
  if(!watching){
    const direction=Number(pressed.has('s')||pressed.has('arrowdown'))-Number(pressed.has('w')||pressed.has('arrowup'));
    left=move(left,direction*2 || (target===null?0:clamp(target-left,-2,2)));
  }else if(s.dir<0&&s.t<=reaction)left=move(left,action(1,s,left));
  if(s.dir>0&&s.t<=reaction)right=move(right,action(level,s,right));
  const v=s.v;
  advance(s);
  if(v!==s.v){sound(360);court.burst(positions().x,s.y,'#b3a0ff')}
  recording.push({...positions(),dir:s.dir});
  if(recording.length>320)recording.shift();
  if(s.t)return;
  const side=s.dir>0?1:0;
  const diff=s.y-(side?right:left);
  court.burst(side?20:0,s.y,side?'#ff548b':'#4cfaff');
  if(Math.abs(diff)<=2){
    rally++;best=Math.max(best,rally);score();sound(580+rally*18);
    s.v=diff||Math.sign(s.v);s.dir*=-1;s.t=20;
    return;
  }
  replay=recording;$('replay').hidden=false;
  scores[1-side]++;score();sound(180,.36);
  const winner=side?$('leftName').textContent:$('rightName').textContent;
  if(scores[1-side]===5){
    mode='end';say(winner==='YOU'?'YOU WIN':winner+' WINS');
    $('go').textContent='↻  Rematch';$('tips').textContent='Best rally · '+best;
  }else{mode='goal';delay=1;say(winner==='YOU'?'YOUR POINT':winner+' +1')}
}
function finishReplay(){
  mode=afterReplay.mode;say(afterReplay.message);
  $('go').textContent=afterReplay.go;
  $('replay').hidden=false;court.clear();
}
$('replay').onclick=()=>{
  if(!replay.length)return;
  if(mode==='play'||mode==='count')toggle();
  afterReplay={mode,message:$('message').textContent,go:$('go').textContent};
  mode='replay';playhead=0;say('');court.clear();
  $('go').textContent='Exit replay';$('replay').hidden=true;
};
let last=performance.now();
function render(now){
  const dt=Math.min(.09,(now-last)/1000);last=now;
  if(mode==='replay'&&!$('arena').hidden){
    playhead+=dt/.055;
    if(playhead>=replay.length-1)finishReplay();
    else{
      const i=Math.floor(playhead),p=replay[i],q=replay[i+1];
      const mix=k=>p[k]+(q[k]-p[k])*(playhead-i);
      court.frame(mix('x'),mix('y'),mix('left'),mix('right'),dt,p.dir,now);
    }
  }else if(!$('arena').hidden){
    if(mode==='count'||mode==='goal'){
      delay-=dt;
      if(mode==='count')say(String(Math.ceil(delay*2)));
      if(delay<=0){
        if(mode==='goal')serve();
        mode='play';say('');sound(780);
      }
    }
    const speed=Math.max(.029,.061-.003*rally)*(watching?.72:1);
    if(mode==='play'){
      step+=dt;
      while(step>=speed&&mode==='play'){step-=speed;tick()}
    }
    const p=positions(),fraction=(mode==='play'||mode==='paused')?Math.min(1,step/speed):1;
    const lerp=k=>prev[k]+(p[k]-prev[k])*fraction;
    court.frame(lerp('x'),lerp('y'),lerp('left'),lerp('right'),mode==='paused'?0:dt,mode==='play'?s.dir:0,now);
  }
  requestAnimationFrame(render);
}
function pause(){if(mode==='replay')finishReplay();if(['play','goal','count'].includes(mode))toggle();pressed.clear();target=null}
$('sound').onclick=()=>{
  muted=!muted;
  if(!muted){audio??=new AudioContext();audio.resume();sound(660)}
  $('sound').textContent=muted?'Sound off':'Sound on';$('sound').setAttribute('aria-label',muted?'Enable sound':'Mute sound');
};
$('go').onclick=()=>{toggle();$('go').blur()};
$('reset').onclick=reset;
$('watch').onclick=()=>{if(!watching){watching=true;reset()}};
$('human').onclick=()=>{if(watching){watching=false;reset()}};
$('help').onclick=()=>{pause();$('rules').showModal()};
$('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await $('game').requestFullscreen()}
  catch{$('game').classList.toggle('expanded')}
};
window.addEventListener('keydown',e=>{
  if(!$('lab').hidden||$('rules').open)return;
  const k=e.key.toLowerCase();
  if(k===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)toggle()}
  if(['w','s','arrowup','arrowdown'].includes(k)){e.preventDefault();target=null;pressed.add(k)}
  if(k==='escape')$('game').classList.remove('expanded');
});
window.addEventListener('keyup',e=>pressed.delete(e.key.toLowerCase()));
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function pointer(e){
  const box=$('court').getBoundingClientRect();
  target=clamp(Math.round(((e.clientY-box.top)*688/box.height-174)/19.2),2,22);
}
$('court').onpointerdown=e=>{drag=true;$('court').setPointerCapture(e.pointerId);pointer(e)};
$('court').onpointermove=e=>{if(drag)pointer(e)};
$('court').onlostpointercapture=()=>{drag=false};
function route(){
  const lab=location.hash==='#training';
  if(lab)pause();
  $('arena').hidden=lab;$('lab').hidden=!lab;
  $('labTab').setAttribute('aria-pressed',String(lab));$('arenaTab').setAttribute('aria-pressed',String(!lab));
  window.scrollTo(0,0);
}
$('labTab').onclick=()=>location.hash='training';
$('arenaTab').onclick=()=>location.hash='arena';
window.addEventListener('hashchange',route);
function mark(id,selected){
  [...$(id).children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i===selected)));
}
const logs=training.history,rate=h=>(100*h.hits/training.count).toFixed(1)+'%';
function inspectLevel(i){
  inspect=i;mark('checkpoints',i);const record=logs.find(h=>h.n===training.policies[i].n);
  $('hero').innerHTML=portrait(i);
  $('inspect').textContent=names[i]+' / '+record.n.toLocaleString('en-US');
  $('rate').textContent=rate(record);$('meter').innerHTML='<i style="width:'+rate(record)+'"></i>';
  $('hits').textContent=record.hits.toLocaleString('en-US')+' returns from 5,000 shots';
  $('verified').textContent='';
}
// Five original pilots, drawn in helmet, visor and armour layers.
function portrait(i){
  const [shell,shade,light,glass]=[
    ['#abb9ce','#46516b','#ecf5ff','#fff2a9'],
    ['#83ed4b','#266824','#ddff90','#ffed68'],
    ['#ff9523','#b23613','#ffe56d','#78ffff'],
    ['#fb3d91','#86209f','#ffabe7','#faff71'],
    ['#23dfed','#1b5398','#b4ffff','#ffffff']
  ][i];
  const accessory=[
    '<path d="M65 29V6h5v23" fill="#687695"/><path d="M61 3h13v10H61z" fill="#ff6849"/>',
    '<path d="M20 31 5 8l29 10 28-4L86 3l-8 34Z" fill="'+shell+'"/><path d="m12 14 14 7-5 5zm57 5 11-9-5 15" fill="'+shade+'"/>',
    '<path d="M32 21 38 5 84 1 62 24 86 17 72 36" fill="'+shell+'"/><path d="m38 5 46-4-39 9-9 11" fill="'+light+'"/>',
    '<path d="M18 38 3 19 2 1l17 19 20 3L51 1l7 19 15-2L94 0l-6 27-22 16" fill="'+shell+'"/><path d="M94 0 77 28 65 29 82 15M2 1l8 23 12 2" fill="'+light+'"/>',
    '<path d="M19 32 11 9l26 11L63 8l16 25" fill="'+shade+'"/><path d="M35 20 59 4 50 21" fill="'+light+'"/>'
  ][i];
  const eyes=['M21 46h10v4H21zm19 0h11v4H40z','M19 42h11v11H19zm21 0h12v11H40z','M17 42l38 2-7 7H23z','M17 40l14 8-3 5-10-6zm20 9 18-10-4 10-12 5z','M16 43h39l-6 7H23z'][i];
  return '<svg aria-hidden="true" viewBox="0 0 96 90"><g fill="'+shade+'"><path d="m2 90 7-17 26-12h27l26 9 8 20"/><path fill="'+shell+'" d="M0 88 9 71l17-5-5 14-11 10zm54 2 10-18 16-6 12 9 4 15"/><path fill="'+light+'" d="m64 72 16-6 12 9-14-4-19 10M0 88l9-17 17-5-14 9"/><path fill="#101127" d="m17 90 9-22 40-6-17 28"/>'+accessory+
  '<path d="M12 34 24 18l34-5 19 14 2 33-20 15-32 2-13-15z"/><path fill="'+shell+'" d="m12 34 12-16 34-5 10 15-6 31-20 14-19-2-10-13z"/><path fill="'+light+'" d="m12 34 12-16 34-5-25 9-9 10z"/><path fill="#13152c" d="m12 36 49-2-4 21-23 7-19-6z"/><path fill="#34304f" d="m15 38 44-2-4 4-36 3z"/><path fill="'+glass+'" d="'+eyes+'"/><path fill="'+shade+'" d="m21 60 13 4 17-6-9 12-15 1z"/><path fill="#141323" d="m59 37 14-6 10 8-2 16-14 7-9-7z"/><path fill="'+shell+'" d="m64 40 11-4 5 5-2 11-11 5-5-5z"/><path fill="'+light+'" d="m68 43 8-3-2 9-8 3z"/><path fill="'+glass+'" d="m67 81 13-5 4 4-20 7z"/></g></svg>';
}
for(const id of ['levels','checkpoints']){
  training.policies.forEach(({n},i)=>{
    const btn=document.createElement('button');
    btn.innerHTML=portrait(i)+'<span>'+names[i]+'<small>'+(n?n/1000+'k shots':'Untrained')+'</small></span>';
    btn.onclick=()=>{if(id==='levels'){if(level!==i){level=i;reset()}}else inspectLevel(i)};
    $(id).append(btn);
  });
}
$('try').onclick=()=>{level=inspect;watching=false;reset();location.hash='arena'};
$('run').onclick=()=>{
  const r=rng(9981);let hits=0;
  for(let i=0;i<training.count;i++){
    const state=shot(r);let p=state.p;
    while(state.t){p=move(p,action(inspect,state,p));advance(state)}
    hits+=Number(Math.abs(state.y-p)<=2);
  }
  $('verified').textContent='Browser test complete · '+hits.toLocaleString('en-US')+' returns ('+rate({hits})+').';
};
$('finalRate').textContent=rate(logs.at(-1));
$('gain').textContent='+'+((logs.at(-1).hits-logs[0].hits)*100/training.count).toFixed(1)+' pp';
$('rows').innerHTML=logs.map(h=>'<tr><td>'+h.n.toLocaleString('en-US')+'</td><td>'+h.hits+'</td><td>'+rate(h)+'</td></tr>').join('');
const points=logs.map(h=>[56+596*h.n/training.episodes,246-220*h.hits/training.count]);
let chart='<defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#55f6e6" stop-opacity=".32"/><stop offset="1" stop-color="#55f6e6" stop-opacity="0"/></linearGradient></defs>';
for(let n=0;n<=5;n++){
  const y=246-n*44;
  chart+='<path d="M56 '+y+'H652" stroke="#303751"/><text x="2" y="'+(y+5)+'">'+(20*n)+'%</text>';
}
for(let n=0;n<5;n++)chart+='<text text-anchor="middle" x="'+(56+n*149)+'" y="276">'+(n?200*n+'k':'0')+'</text>';
chart+='<polygon points="56,246 '+points.join(' ')+' 652,246" fill="url(#fade)"/><polyline points="'+points.join(' ')+'" fill="none" stroke="#55f6e6" stroke-width="3"/>';
points.forEach(([x,y],i)=>chart+='<circle cx="'+x+'" cy="'+y+'" r="4" fill="#55f6e6"><title>'+logs[i].n+' episodes · '+rate(logs[i])+'</title></circle>');
$('chart').innerHTML='<g fill="#bdc6dc" font-family="monospace" font-size="15">'+chart+'</g>';
inspectLevel(3);reset();route();requestAnimationFrame(render);

