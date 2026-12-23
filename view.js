const leaves=new T.InstancedMesh(plane,basic({color:0xffb026,side:T.DoubleSide}),44);leaves.frustumCulled=false;scene.add(leaves);
const smoke=Array.from({length:14},()=>{const m=new T.Sprite(new T.SpriteMaterial({map:blob,transparent:true,depthWrite:false}));scene.add(m);m.life=0;return m});
let smokeClock=0;
function draw(dt){
 for(let b of sectors){let d=wrap(b.mid-p.s);b.group.visible=d<350||d>L-70}
 for(let a of cars){let m=a.root;m.visible=!a.finish||a===p;if(!m.visible)continue;
 point(a.s,a.x,.012,m.position);m.rotation.set(slope(a.s),-heading(a.s),0,'YXZ');
 a.body.rotation.y=-a.dx*.013-(a===p&&drift?steer*.35:0);a.body.rotation.z=-a.dx*.002;
 a.lamp.color.setHex(a===p&&down('KeyS','ArrowDown','Space')?0xff916c:0xff2512)}
 for(let j of p.jets){j.visible=boost;j.scale.y=.3+rand()*.39}
 lag=mix(lag,p.dx*.085,1-Math.exp(-6*dt));
 let speed=abs(p.v),distance=8.1+speed*.011;
 point(p.s-distance,p.x-lag,2.85+speed*.005,cam.position);
 cam.lookAt(point(p.s+10,p.x*.87,.87));
 cam.fov=mix(cam.fov,52+speed*.072+(boost?8:0)+max(0,1.3-cam.aspect)*30,1-Math.exp(-6*dt));cam.updateProjectionMatrix();
 for(let i=0;i<44;i++){
 let d=((i*7.47-p.s-clock*2)%56+56)%56-5;
 point(p.s+d,8*sin(i*77)+sin(clock+i),.2+(i*2.3+800-clock*.8)%7,dummy.position);
 dummy.rotation.set(i+clock*3,i+clock*2,clock+i);dummy.scale.set(.074,.126,1);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix)}
 leaves.instanceMatrix.needsUpdate=true;smokeClock-=dt;
 for(let m of smoke){if(m.life<=0&&(drift||(state==='run'&&time<1&&p.v>2))&&smokeClock<=0){smokeClock=.025;m.life=.34;point(p.s-1.65,p.x+(rand()>.5?1:-1),.3,m.position)}
 m.visible=m.life>0;if(m.visible){m.life-=dt;m.material.opacity=max(0,m.life);m.position.y+=dt; m.scale.setScalar(2-m.life*4)}}
 $('shade').style.opacity=boost?.48:1;
 gear=min(6,1+floor(speed/12));rpm=min(9.9,gear===1?1+speed*.59:4.8+(speed-12*(gear-1))*.29);
 for(let a of cars){
 const braking=a===p&&down('KeyS','ArrowDown','Space');
 for(let f of a.flares){f.visible=braking||home();f.material.opacity=braking?.95:.53}
 for(let j of a.flames){j.visible=a===p?boost:a.burst>0;j.scale.z=.55+rand()*.65}}
 finishLine.visible=!home()&&mode!==2&&goal-p.s<265;
 effects(dt);gl.render(scene,cam);soundUpdate();
}
const map=$('map').getContext('2d'),dial=$('dial').getContext('2d'),comp=$('compass').getContext('2d');
function circle(c,x,y,r,col,width=0,a=0,b=tau){c.beginPath();c.arc(x,y,r,a,b);if(width){c.lineWidth=width;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}}
function label(c,text,x,y,size,col='#fff'){c.fillStyle=col;c.font=`${size}px Race,Arial`;c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y)}
const gold='#ffc152';
function hud(){statusText();
 $('rank').textContent=order.indexOf(p)+1;$('time').textContent=time.toFixed(2);
 order.forEach((a,i)=>{let row=$('ranks').children[i];if(!row){row=document.createElement('div');row.innerHTML='<b></b><span></span><em></em>';$('ranks').append(row)}
 let d=round(a.s-p.s);row.className=a===p?'row me':'row';row.children[0].textContent=i+1;row.children[1].textContent=a.name;row.children[2].textContent=(d>=0?'+':'')+d+' M'});
 const c=dial;c.clearRect(0,0,660,560);c.save();c.translate(384,280);
 circle(c,0,0,256,'#0d1114de');circle(c,0,0,248,'#e4e1d8',6);circle(c,0,0,237,'#777',3);
 const arc=n=>PI*(.77+n*.146);
 circle(c,0,0,226,'#ff5036',11,arc(8),arc(10));circle(c,0,0,226,gold,8,arc(0),arc(min(8,rpm)));
 for(let i=0;i<=50;i++){let a=arc(i/5);c.save();c.rotate(a);c.fillStyle=i>=40?'#ff6643':'#fff';c.fillRect(202,i%5?-2:-4,i%5?10:23,i%5?4:8);c.restore();
 if(i%5===0)label(c,i/5,175*cos(a),175*sin(a),32,i>=40?'#ff8057':'white')}
 c.save();c.rotate(arc(rpm));c.fillStyle='#ff9d27';c.beginPath();c.moveTo(-37,-7);c.lineTo(214,0);c.lineTo(-37,7);c.fill();c.restore();
 circle(c,0,0,17,'#b4ada0');circle(c,0,0,11,'#222');
 c.fillStyle='#17191c';c.fillRect(-44,-106,88,62);label(c,p.v<0?'R':gear,0,-79,55,gold);
 label(c,round(abs(p.v)*3.6),0,88,89,gold);label(c,'KM/H',0,150,26);label(c,'RPM ×1000',0,197,18,'#aaa');
 c.fillStyle='#101714df';c.fillRect(-356,-114,70,313);
 for(let i=0;i<18;i++){c.fillStyle=i<nos*18?'#a6ee3b':'#475339';c.fillRect(-341,140-i*14,40,10)}label(c,'NOS',-321,176,22,'#bbf75a');c.restore();
 const m=map;m.clearRect(0,0,520,520);m.save();m.translate(260,260);circle(m,0,0,244,'#141719dc');circle(m,0,0,242,'#a8a69a',6);m.clip();
 m.translate(0,65);m.rotate(-heading(p.s));const base=p.root.position;
 m.translate(-base.x*2,-base.z*2);m.lineJoin='round';
 for(let i=floor(p.s/65)-4;i<=floor(p.s/65)+4;i++){
 let a=point(i*65,-200),b=point(i*65,200);m.strokeStyle='#696a65';m.lineWidth=11;m.beginPath();m.moveTo(a.x*2,a.z*2);m.lineTo(b.x*2,b.z*2);m.stroke()}
 m.beginPath();for(let i=-210;i<=260;i+=3){let a=pts[floor(wrap(p.s+i))];m.lineTo(a.x*2,a.z*2)}
 m.lineWidth=32;m.strokeStyle='#090a09';m.stroke();m.lineWidth=16;m.strokeStyle='#eeeade';m.stroke();
 for(let i=mode===2?0:3;i>=0;i--){let a=cars[i],v=a.root.position;m.save();m.translate(v.x*2,v.z*2);m.rotate(heading(a.s));
 m.beginPath();m.moveTo(0,-24);m.lineTo(16,17);m.lineTo(0,10);m.lineTo(-16,17);m.closePath();m.lineWidth=6;m.strokeStyle='#111';m.stroke();m.fillStyle=i?'#ccc':gold;m.fill();m.restore()}m.restore();
 comp.clearRect(0,0,720,108);comp.fillStyle='#101416c9';comp.beginPath();comp.roundRect(8,12,704,76,38);comp.fill();
 for(let i=-15;i<=15;i++){comp.fillStyle='#ffffff75';comp.fillRect(360+i*21,38,4,i%5?12:26)}
 let x=360+clamp(angle(heading(p.s+55)-heading(p.s))*350,-295,295);
 label(comp,'▲',x,48,47,gold);circle(comp,360,54,27,'#b4e951',4,PI,tau);
}
const streak=$('streaks').getContext('2d');streak.canvas.width=960;streak.canvas.height=540;
function effects(dt){
 const show=home();
 for(let a of cars){
 if(a!==p&&(show||mode===2||abs(a.s-p.s)>175||a.s<p.s-10))a.root.visible=false;
 if(!a.root.visible)continue;
 a.body.rotation.x=a===p?pitch:0;a.body.rotation.z=-a.dx*.004;
 for(let hub of a.wheels){hub.rotation.order='YXZ';hub.rotation.x-=a.v*dt/.36;hub.rotation.y=hub.position.z<0?(a===p?-steer*.36:-a.dx*.05):0}}
 for(let o of traffic){let d=gap(o.s-p.s);o.m.visible=!show&&d>-12&&d<215;
 if(o.m.visible){point(o.s,o.x,0,o.m.position);o.m.rotation.set(slope(o.s)*Math.sign(o.v),-heading(o.s)+(o.v<0?PI:0),0,'YXZ')}}
 for(let o of props){let d=gap(o.s-p.s),t=o.fly;o.m.visible=!show&&d>-10&&d<135&&t<1.2;
 if(o.m.visible){point(o.s+t*15,o.x+t*4*Math.sign(o.x),max(0,10*t-9*t*t),o.m.position);o.m.rotation.set(11*t,-heading(o.s),t*8)}}
 for(let side of [-1,1])types[side][1].opacity=.83+.17*sin(clock*6);
 streak.clearRect(0,0,960,540);
 if(!show&&(boost||p.v>56)){
 streak.strokeStyle=boost?'#ffeaca70':'#fff8db35';streak.beginPath();
 for(let i=0;i<42;i++){let a=i*4.22,r=.64+(i*.283+clock*1.65)% .48;
 let x=cos(a)*560,y=sin(a)*325;streak.moveTo(480+x*r,270+y*r);streak.lineTo(480+x*(r+.15),270+y*(r+.15))}streak.stroke()}
 if(show){
 const a=.64+.31*sin(clock*.29),dist=innerWidth<innerHeight?10:Math.max(7.65,13.75/cam.aspect);
 cam.position.set(dist*sin(a),1.67+.25*sin(clock*.3),dist*cos(a));cam.lookAt(0,.85,0);
 cam.fov=36+max(0,1.65-cam.aspect)*22;cam.updateProjectionMatrix();
 cam.projectionMatrix.elements[8]=innerWidth<innerHeight?0:-.39;
 cam.projectionMatrix.elements[9]=innerWidth<innerHeight?-.49:-.14;
 }else if(view===2){
 p.root.visible=false;point(p.s+1.7,p.x,1.15,cam.position);cam.lookAt(point(p.s+21,p.x+p.dx*.23,1.02));
 }else if(view===1){point(p.s-10.65,p.x-lag,4.35,cam.position);cam.lookAt(point(p.s+9,p.x,1))}
}
function statusText(){
 $('count').textContent=state==='count'?Math.ceil(countdown):state==='run'&&time<.85?'GO!':'';
 $('feed').textContent=time<until&&time>.82&&state==='run'?notice:'';
 $('points').textContent='STYLE  '+score;
 document.querySelector('.lap').innerHTML=mode===0?'SPRINT<span>'+clamp(floor(p.s/goal*100),0,100)+'%</span>':mode===1?'LAP<span>'+min(2,lap+1)+' / 2</span>':'FREE ROAM';
 $('ranks').hidden=mode===2;$('place').style.display=mode===2?'none':'';
}

const flameShape=new T.ConeGeometry(.088,1,10).rotateX(PI/2).translate(0,0,.5);
for(let a of cars){
 a.flares=[];a.flames=[];
 for(let side of [-1,1]){
 const m=new T.Sprite(new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,color:0xff3010,depthWrite:false}));
 m.position.set(.68*side,.75,2.36);m.scale.set(1.12,.69,1);a.body.add(m);a.flares.push(m);
 const j=mesh(flameShape,basic({color:0x64beff}),a.body);j.position.set(.69*side,.25,2.41);a.flames.push(j);
 const core=mesh(flameShape,basic({color:0xff8e25}),j);core.position.z=.43;core.scale.set(.65,.65,.8)
 }}

const finishLine=mesh(plane,basic({map:texture(512,64,c=>{
 for(let x=0;x<32;x++)for(let y=0;y<4;y++){
 c.fillStyle=(x+y)%2?'#212323':'#eee';c.fillRect(x*16,y*16,16,16)}
})}));finishLine.scale.set(16.9,2,1);
