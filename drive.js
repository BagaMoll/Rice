// Traffic uses signed speed, unwrapped route distance and a small pool of meshes.
const traffic=[],props=[],solid=lit({});
function blocks(parts){
 const m=new T.InstancedMesh(box,solid,parts.length);m.frustumCulled=false;
 parts.forEach(([x,y,z,w,h,d,col],i)=>{
  dummy.position.set(x,y,z);dummy.rotation.set(0,0,0);dummy.scale.set(w,h,d);dummy.updateMatrix();
  m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,tint.setHex(col))});return m}
for(let i=0;i<28;i++){
 const color=[0x696963,0xa38d76,0x643329,0xd1cabe,0x424d54][i%5];
 const parts=[[0,.56,0,1.96,.77,4.2,color],[0,1.18,.1,1.65,.52,2.45,0x293338],[0,1.47,.1,1.74,.09,2.53,color]];
 for(let a of [-1,1]){
  parts.push([a*.67,.76,2.11,.44,.18,.04,0xfe2710],[a*.65,.7,-2.11,.5,.18,.05,0xfff1cf]);
  for(let z of [-1.34,1.34])parts.push([a*.9,.31,z,.26,.6,.65,0x131415])}
 const m=blocks(parts);scene.add(m);m.visible=false;
 const x=[-5.8,2,-2,5.8][i%4];traffic.push({m,x,v:Math.sign(x)*(12+rand()*9),start:92+i*94,s:0})}
const cone=new T.CylinderGeometry(.06,.32,.85,8),orange=lit({color:0xff6110});
for(let i=0;i<55;i++){
 const board=i%3===1,m=blocks(board?[[0,.57,0,.1,1.12,.12,0x454545],[0,1,0,1.35,.63,.1,0xffac11],[0,1,.07,1,.12,.05,0x252627]]:[[0,.06,0,.7,.12,.7,0x232328],[0,.55,0,.38,.14,.38,0xffffff]]);
 if(!board)mesh(cone,orange,m).position.y=.49;
 m.visible=false;scene.add(m);props.push({m,s:44+i*50,x:i%2?6.9:-6.9,fly:0})}
function gap(d){return wrap(d+L/2)-L/2}
function obstacles(dt){
 for(let o of traffic){
  const before=gap(o.s-p.s);o.s+=o.v*dt;
  const d=gap(o.s-p.s),dx=abs(o.x-p.x);
  if(abs(d)<4.4&&dx<2.08&&!o.hit){
   p.v*=.52;p.dx=(p.x<o.x?-1:1)*6;o.hit=true;impact();
  }else if(before>=0&&d<0&&abs(d)<4&&dx<3.3&&!o.hit&&p.v>24)award('NEAR MISS',125);
  if(abs(d)>8)o.hit=false;
 }
 for(let o of props){if(o.fly){o.fly+=dt;continue}
  if(abs(gap(o.s-p.s))<2.45&&abs(o.x-p.x)<1.55){o.fly=.01;impact(true);p.v*=.985}}
}
function award(text,value){
 score+=value;nos=min(1,nos+value*.00062);notice=text+'  +'+value;until=time+1.1;
 if(mode===2){save.cash+=value;save.bounty+=value;store()}}
function style(dt){
 const slip=cars.slice(1).some(a=>!a.finish&&a.s-p.s>5&&a.s-p.s<27&&abs(a.x-p.x)<1.9);
 if(slip)p.v+=dt*3;
 const kind=drift&&abs(steer)>.32?'DRIFT':slip&&p.v>19?'SLIPSTREAM':p.v>61?'TOP SPEED':'';
 if(kind!==combo){combo=kind;chain=0;tick=0}
 if(kind&&(tick+=dt)>.55){tick=0;award(kind,25+min(75,++chain*5))}}
function rival(a,dt){
 const i=a.id,bend=abs(angle(heading(a.s+48)-heading(a.s)));
 let target=58+i*1.3+sin(time*.61+i)*3-bend*(21-i*3)+clamp((p.s-a.s)*.09,-8,7);
 a.cool-=dt;a.burst-=dt;
 if(a.cool<0&&bend<.17&&a.v>37){a.cool=15-i;a.burst=1+i*.35}
 if(a.burst>0)target+=13;
 let nearest=99;
 for(const b of roadUsers){if(b===a||b.finish)continue;
  let d=gap(b.s-a.s);if(d<=0||d>47||abs(b.x-a.x)>2.45)continue;
  if(d<nearest){nearest=d;
   if(d<10)target=min(target,max(13,b.v-3));
   if(time>a.switchAt){let best=-Infinity;
    for(let lane of [-5.7,-1.9,1.9,5.7]){
     let cost=-abs(lane-a.x)-abs(lane-a.sx)*.23;
     for(let u of roadUsers)if(u!==a&&!u.finish&&abs(gap(u.s-a.s))<50&&abs(u.x-lane)<2.45)cost-=35;
     if(cost>best){best=cost;a.lane=lane}}
    a.switchAt=time+1.25}}}
 a.dx=clamp((a.lane+sin(time*.62+i)*.55-a.x)*3,-6,6);
 a.x+=a.dx*dt;a.v+=clamp(target-a.v,-19*dt,(a.burst>0?17:9+i)*dt);a.s+=a.v*dt;
}
const roadUsers=cars.concat(traffic);
function update(dt){
 time+=dt;const gas=down('KeyW','ArrowUp'),brake=down('KeyS','ArrowDown');
 const input=+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
 steer=mix(steer,input,1-Math.exp(-(9+save.handling)*dt));drift=down('Space')&&p.v>8;
 boost=down('ShiftLeft','ShiftRight','KeyN')&&nos>0&&p.v>0&&!brake;
 nos=clamp(nos+dt*(boost?-.24/(1+.18*save.nitro):down('ShiftLeft','ShiftRight','KeyN')?0:.018),0,1);
 const acc=brake?(p.v>0?-25:-7):gas?12+save.model*1.7+save.engine*.95-.145*p.v:0;
 const old=p.v;
 p.v=clamp(p.v+dt*(acc+(boost?21:0)+(perfect&&time<1.3?8:0)-(drift?10:0)),-11,86+save.engine*2);
 if(!gas&&!brake&&!boost)p.v=Math.sign(p.v)*max(0,abs(p.v)-dt*4);
 const cap=66-save.model*5+save.engine*3;if(p.v>cap&&!boost)p.v=max(cap,p.v-dt*13);
 pitch=mix(pitch,clamp((p.v-old)/dt*.0017,-.04,.035),dt*7);
 const curve=angle(heading(p.s+7)-heading(p.s-7))/14;
 p.dx=mix(p.dx,steer*clamp(p.v*.38,-6,13)-curve*p.v*p.v*.115/(1+save.handling*.17),1-Math.exp(-dt*(drift?3:8+save.handling)));
 p.x+=p.dx*dt;
 if(abs(p.x)>7.08){if(abs(p.dx)>4)impact();p.x=Math.sign(p.x)*7.07;p.dx*=-.25;p.v*=Math.exp(-dt*1.45)}
 p.s=max(-100,p.s+p.v*dt*(1-.05*abs(steer)));
 if(p.s===-100)p.v=max(0,p.v);
 obstacles(dt);if(mode===2){style(dt);return}
 for(let a of cars)if(a!==p&&!a.finish)rival(a,dt);
 for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
 const a=cars[i],b=cars[j];if(a.finish||b.finish)continue;
 let dx=a.x-b.x,ds=a.s-b.s;
 if(abs(dx)<2.23&&abs(ds)<4.53){
 if(!i)impact();if(abs(ds)>3.8&&abs(dx)<1.9){let front=ds>0?a:b,back=ds>0?b:a;
 back.s=front.s-4.54;back.v=min(back.v,front.v*.95)}
 else{let push=(2.24-abs(dx))*(dx>=0?.5:-.5);a.x=clamp(a.x+push,-7,7);b.x=clamp(b.x-push,-7,7)}}}
 style(dt);
 for(let a of cars)if(!a.finish&&a.s>=goal){a.finish=time-(a.s-goal)/max(1,a.v);a.s=goal}
 order.sort((a,b)=>b.s-a.s||a.finish-b.finish);
 if(p.s>=min(goal,(lap+1)*L)){best=min(best,(p.finish||time)-lapStart);lapStart=time;lap++}
 if(p.finish)finishRace();
}
