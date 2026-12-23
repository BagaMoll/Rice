const modes=['SPRINT','CIRCUIT','FREE ROAM'],routes=['RIVERSIDE   /   1.76 KM','NORTHVALE   /   2 LAPS','NORTHVALE   /   OPEN ROAD'];
let mode=0,goal=1760,lap,lapStart,best,perfect,pitch,countdown,previous,score,chain,tick,combo,notice,until,view=0,clock=0;
const home=()=>state==='menu'||state==='garage';
const save={model:0,engine:0,nitro:0,handling:0,wing:0,color:0,cash:0,bounty:0};
try{Object.assign(save,JSON.parse(localStorage.getItem('rush-save')))}catch{}
function store(){try{localStorage.setItem('rush-save',JSON.stringify(save))}catch{}}
const colors=['#2767c4','#ed4723','#f9ab15','#e0e3e6','#333744','#47a48e'];
colors.forEach((v,i)=>{let el=document.createElement('button');el.style.setProperty('--paint',v);el.title=['Cobalt','Ember','Gold','Pearl','Graphite','Jade'][i];el.onclick=()=>{save.color=i;store();refresh()};$('colors').append(el)});
$('model').onclick=()=>{save.model=1-save.model;store();refresh()};
function refresh(){
 $('model').innerHTML=save.model?'&lsaquo; &nbsp; 02 / FALCON RS &nbsp; &rsaquo;':'&lsaquo; &nbsp; 01 / VORTEX GT &nbsp; &rsaquo;';
 p.body.scale.set(save.model?1.055:1,save.model?.89:1,save.model?.94:1);
 p.wing.scale.x=save.model?.78:1;

 $('mode').textContent=modes[mode];$('route').textContent=routes[mode];$('cash').textContent=save.cash.toLocaleString('en-US');
 p.paint.color.set(colors[save.color]);p.wing.visible=!save.wing;
 [...$('colors').children].forEach((el,i)=>el.classList.toggle('active',i===save.color));
 $('upgrades').replaceChildren();
 for(let key of ['engine','nitro','handling','wing']){
 let el=document.createElement('button'),wing=key==='wing',level=save[key],price=500*(1+level);
 el.className='upgrade';el.innerHTML=key.toUpperCase()+(wing?'':`  ${level}/3`)+`<span>${wing?(level?'STOCK':'GT'):level===3?'MAX':'$ '+price}</span>`;
 el.disabled=!wing&&(level===3||save.cash<price);el.style.opacity=el.disabled?.55:1;
 el.onclick=()=>{if(wing)save.wing=1-level;else{save.cash-=price;save[key]++}store();refresh()};$('upgrades').append(el)}
}
function screen(next){
 state=next;keys.clear();let shop=next==='garage';$('home').hidden=!home();$('overlay').hidden=!['pause','finish'].includes(next);
 $('choices').hidden=$('logo').hidden=shop;$('garageTitle').hidden=$('upgrades').hidden=!shop;
 $('garage').textContent=shop?'BACK':'GARAGE';$('count').textContent=$('feed').textContent='';
 if(home()){refresh();boost=drift=false;p.x=0;p.s=0;p.v=p.dx=pitch=0;for(let m of smoke)m.life=0}
 soundUpdate()}
$('prev').onclick=()=>{mode=(mode+2)%3;refresh()};$('next').onclick=()=>{mode=(mode+1)%3;refresh()};
$('garage').onclick=()=>screen(state==='garage'?'menu':'garage');
function start(){
 sound();goal=[1760,L*2,Infinity][mode];lap=lapStart=score=chain=tick=until=pitch=time=steer=lag=0;
 perfect=drift=boost=false;nos=.65;best=Infinity;countdown=3;combo=notice='';lastHit=-1;
 for(let a of cars)Object.assign(a,{x:a.sx,s:a.ss,v:0,dx:0,finish:0,lane:a.sx,cool:3+a.id,burst:0,switchAt:0});
 if(mode!==2){point(goal,0,.034,finishLine.position);finishLine.rotation.set(-PI/2+slope(goal),-heading(goal),0,'YXZ')}
 for(let o of traffic){o.s=o.start;o.hit=false}for(let o of props)o.fly=0;
 for(let m of smoke)m.life=0;
 order.sort((a,b)=>b.s-a.s);screen('count');beep(460);hud()}
function panel(done){
 $('title').textContent=done?'FINISH':'PAUSED';$('help').hidden=done;$('result').hidden=!done;
 $('resume').textContent=done?'NEXT RACE':'RESUME';$('restart').textContent=done?'GARAGE':'RESTART';
 document.querySelector('.panel small').textContent=modes[mode];screen(done?'finish':'pause')}
function finishRace(){
 time=p.finish;const rank=order.indexOf(p)+1,reward=(5-rank)*300+score;
 save.cash+=reward;save.bounty+=score+500*(5-rank);store();
 $('result').innerHTML=`<strong>${rank} / 4</strong><p>TIME <b>${time.toFixed(2)} s</b></p><p>BEST LAP <b>${best.toFixed(2)} s</b></p><p>BOUNTY <b>+${score+500*(5-rank)}</b></p><p>REWARD <b>$ ${reward}</b></p>`;panel(true)}
function pause(){if(state==='pause')screen(previous);else if(['run','count'].includes(state)){previous=state;panel(false)}}
$('exit').onclick=()=>screen('menu');$('play').onclick=start;$('pause').onclick=pause;
$('restart').onclick=()=>state==='finish'?screen('garage'):start();
$('resume').onclick=()=>{if(state==='finish'){mode=mode?0:1;start()}else pause()};
let audio,master,engine,gain,hiss,squeal,lastHit=-1,oldGear=1,shift=0;
function sound(){
 if(audio){audio.resume();return}if(!window.AudioContext)return;
 audio=new AudioContext();master=audio.createGain();master.connect(audio.destination);master.gain.value=muted?0:.55;
 function channel(hz,type){const f=audio.createBiquadFilter(),g=audio.createGain();f.frequency.value=hz;f.type=type;g.gain.value=0;f.connect(g).connect(master);return {f,g:g.gain}}
 gain=channel(550,'lowpass');engine=['triangle','sawtooth','triangle'].map(type=>{const o=audio.createOscillator();o.type=type;o.connect(gain.f);o.start();return o});
 const n=audio.createBufferSource(),buf=audio.createBuffer(1,audio.sampleRate,audio.sampleRate),samples=buf.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 n.buffer=buf;n.loop=true;hiss=channel(980,'highpass');squeal=channel(1750,'bandpass');squeal.f.Q.value=10;n.connect(hiss.f);n.connect(squeal.f);n.start()}
function beep(hz,crash=false){if(!audio)return;let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
 o.type=crash?'sawtooth':'sine';o.frequency.value=hz;if(crash)o.frequency.exponentialRampToValueAtTime(31,t+.13);
 g.gain.value=.24;g.gain.exponentialRampToValueAtTime(.001,t+.27);o.connect(g).connect(master);o.start();o.stop(t+.28)}
function impact(light=false){if(time-lastHit>.26){beep(light?380:112,true);lastHit=time}}
function soundUpdate(){if(!audio)return;const t=audio.currentTime,on=state==='run';
 if(oldGear!==gear){oldGear=gear;shift=t+.095}
 engine.forEach((o,i)=>o.frequency.setTargetAtTime((30+rpm*17)*[.5,1,2.012][i],t,.038));
 gain.g.setTargetAtTime(on?(t<shift?.021:.092):0,t,.02);hiss.g.setTargetAtTime(on&&boost?.115:0,t,.035);squeal.g.setTargetAtTime(on&&drift?.85:0,t,.035)}
$('audio').onclick=()=>{sound();muted=!muted;if(master)master.gain.value=muted?0:.55;$('audio').setAttribute('aria-pressed',String(!muted))};
onkeydown=e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();if(e.repeat)return;
 if(e.code==='KeyM')return $('audio').click();
 if(home()){
 if(e.code==='Enter')start();if(e.code==='Escape')screen('menu');
 if(e.code==='ArrowLeft')$('prev').click();if(e.code==='ArrowRight')$('next').click();return}
 if(e.code==='KeyR')return start();if(['Escape','KeyP'].includes(e.code))return pause();
 if(e.code==='KeyC')view=(view+1)%3;
 if(state==='run'&&time<.34&&!perfect&&['KeyW','ArrowUp'].includes(e.code)){perfect=true;nos=1;notice='PERFECT START';until=1.8}
 keys.add(e.code)};
onkeyup=e=>keys.delete(e.code);onblur=()=>{keys.clear();if(['count','run'].includes(state))pause()};
let last=0,hudTime=0,frames=0,elapsed=0;
function loop(now){requestAnimationFrame(loop);let delta=(now-last)/1000;
 if(home()&&delta<.031)return;last=now;
 if(['pause','finish'].includes(state))return;
 let dt=min(.15,delta),remaining=dt;clock+=dt;
 if(state==='count'){
 let old=Math.ceil(countdown);countdown-=dt;
 if(countdown<=0){state='run';beep(930)}else if(Math.ceil(countdown)!==old)beep(460)}
 while(remaining>0&&state==='run'){let step=min(remaining,1/90);update(step);remaining-=step}
 draw(dt);if(!home()&&(now-hudTime>32||p.finish)){hudTime=now;hud()}
 if(state!=='run')return;elapsed+=delta;frames++;
 if(elapsed>2){if(frames/elapsed<51&&quality>.7){quality=max(.68,quality-.12);resize()}frames=elapsed=0}}
screen('menu');requestAnimationFrame(loop);
