
'use strict';
const T=THREE,$=id=>document.getElementById(id),V=T.Vector3;
const {sin,cos,PI,abs,min,max,round,floor,atan2}=Math, tau=PI*2;
const clamp=(x,a,b)=>min(b,max(a,x)),mix=(x,y,t)=>x+(y-x)*t;
let seed=178;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.12,370);
const gl=new T.WebGLRenderer({canvas:$('road'),antialias:true});
let quality=1;
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
 gl.setPixelRatio(min(devicePixelRatio,1.25,Math.sqrt(1750000/innerWidth/innerHeight))*quality);
 gl.setSize(innerWidth,innerHeight,false);
}
resize();onresize=resize;
scene.fog=new T.FogExp2(0xdac3a1,.0071);
const sun=new T.DirectionalLight(0xffebc2,1.05);sun.position.set(-6,9,-4);
const rim=new T.DirectionalLight(0xffda91,.48);rim.position.set(5,3,-9);scene.add(rim,sun,new T.HemisphereLight(0xfff9ee,0x928a80,.96));
const basic=o=>new T.MeshBasicMaterial(o),lit=o=>new T.MeshLambertMaterial(o);
const box=new T.BoxGeometry(),plane=new T.PlaneGeometry();
function mesh(g,m,parent=scene){const obj=new T.Mesh(g,m);parent.add(obj);return obj}
function texture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 paint(c.getContext('2d'),w,h);return new T.CanvasTexture(c);
}
function grad(c,h,...colors){let g=c.createLinearGradient(0,0,0,h);
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
scene.background=texture(1024,512,(c,w,h)=>{
 c.fillStyle=grad(c,300,'#848d8b','#d0cbb8','#f9e9c8','#decfae');c.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){
 let x=rand()*w,y=rand()*190,r=10+rand()*100;
 let g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,i%2?'#fff9db22':'#50595a13');g.addColorStop(1,'#ffffff00');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
});
const path=new T.CatmullRomCurve3([[0,0],[3,-68],[86,-185],[94,-344],[-60,-510],[-35,-657],[220,-790],[480,-683],[520,-442],[394,-240],[485,20],[306,219],[60,178],[0,80]].map(([x,z])=>new V(x,0,z)),true);
path.arcLengthDivisions=3000;const L=round(path.getLength());
const wrap=s=>(s%L+L)%L,angle=a=>atan2(sin(a),cos(a));
const pts=Array.from({length:L},(_,i)=>{
 const p=path.getPointAt(i/L),d=path.getTangentAt(i/L),a=tau*i/L;
 p.y=6*sin(3*a)+2*sin(7*a);p.a=atan2(d.x,-d.z);return p});
function heading(s){let n=wrap(s),i=floor(n),a=pts[i].a;return a+angle(pts[(i+1)%L].a-a)*(n-i)}
function point(s,x=0,h=0,out=new V()){
 let n=wrap(s),i=floor(n),a=heading(s);out.copy(pts[i]).lerp(pts[(i+1)%L],n-i);
 out.x+=x*cos(a);out.z+=x*sin(a);out.y+=h;return out}
const slope=s=>(pts[floor(wrap(s+2))].y-pts[floor(wrap(s-2))].y)/4;
function grain(c,w,h,scale){const im=c.getImageData(0,0,w,h),d=im.data;
 for(let i=0;i<d.length;i+=4){let v=(rand()+rand()-1)*scale;d[i]+=v;d[i+1]+=v;d[i+2]+=v}c.putImageData(im,0,0)}
const asphalt=texture(1024,1024,(c,w,h)=>{
 c.fillStyle='#77756e';c.fillRect(0,0,w,h);
 for(let i=0;i<3200;i++){
 c.fillStyle=i%2?'#211e1710':'#ddd7c60d';c.fillRect(rand()*w,rand()*h,rand()*12,rand()*140)}
 for(let x of [74,198,312,426,598,712,826,950]){
 let g=c.createLinearGradient(x-52,0,x+52,0);g.addColorStop(0,'#18181900');g.addColorStop(.5,'#18181937');g.addColorStop(1,'#18181900');c.fillStyle=g;c.fillRect(x-52,0,104,h)}
 c.fillStyle='#efb635';for(let x of [498,516])c.fillRect(x,0,10,h);
 c.fillStyle='#eee9d8';for(let x of [34,981])c.fillRect(x,0,9,h);
 for(let x of [266,750])for(let y of [0,512])c.fillRect(x,y,9,205);
 for(let i=0;i<30000;i++){c.fillStyle='#534f4560';c.fillRect(rand()*w,rand()*h,rand()*4,rand()*5)}
 for(let i=0;i<26;i++){let x=rand()*w,y=rand()*h;c.beginPath();c.moveTo(x,y);
 for(let j=0;j<24;j++)c.lineTo(x+=rand()*14-6,y+=rand()*10);c.strokeStyle='#29282288';c.stroke()}
 for(let i=0;i<900;i++){let x=rand()**4*460;c.fillStyle=i%2?'#cb892b':'#a5541d';c.fillRect(i%3?x:w-x,rand()*h,3+rand()*7,4)}
 for(let i=0;i<4200;i++){
 let x=rand()*w,y=rand()*h;c.fillStyle='#fff5cb12';c.fillRect(x,y,rand()*16,1)}
 grain(c,w,h,69);
});asphalt.wrapT=T.RepeatWrapping;asphalt.anisotropy=4;
const roadMat=basic({map:asphalt,vertexColors:true});
const facade=texture(512,512,(c,w,h)=>{c.scale(2,2);
 c.fillStyle='#ad9c85';c.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){
 c.fillStyle='#635f56';c.fillRect(x,y,32,2);c.fillStyle=rand()<.2?'#968e72':'#394348';c.fillRect(x+5,y+5,21,20);
 c.fillStyle='#ffffff49';c.fillRect(x+5,y+5,20,5);c.fillRect(x+15,y+5,1,20)}
 c.fillStyle='#323231';c.fillRect(0,211,256,45);c.fillStyle='#efc788';c.font='bold 17px Arial';c.fillText('NORTHVALE   /   MOTORS',14,236);grain(c,w,h,29)});
const tree=texture(512,512,(c,w,h)=>{
 function branch(x,y,a,len,n){
 const X=x+sin(a)*len,Y=y-cos(a)*len;
 c.strokeStyle='#35271c';c.lineWidth=n*n*.45;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
 if(n>0){for(let k=-1;k<=1;k++)branch(X,Y,a+k*.63+rand()*.4-.2,len*(.62+rand()*.18),n-1)}
 else for(let j=0;j<45;j++){
 let dx=rand()*56-28,dy=rand()*52-26,r=rand()*6+1;
 c.fillStyle=`hsl(40,85%,${clamp(50-Y*.085-dy*.6+rand()*23,14,83)}%)`;
 c.beginPath();c.arc(X+dx,Y+dy,r,0,tau);c.fill()}}
 c.translate(256,512);c.scale(.65,.81);c.translate(-256,-512);branch(256,512,0,138,6);
});
const arrow=texture(256,256,(c,w,h)=>{
 c.fillStyle='#161812aa';c.fillRect(0,0,w,h);c.shadowColor='#ffae00';c.shadowBlur=25;
 for(let [width,col] of [[53,'#ffb41188'],[32,'#ffce36'],[17,'#fffbd5']]){
 c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(64,21);c.lineTo(184,128);c.lineTo(64,235);c.stroke()}
});
const reverse=arrow.clone();reverse.repeat.x=-1;reverse.offset.x=1;reverse.needsUpdate=true;
const halo=texture(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'#fff9c7aa');g.addColorStop(.25,'#ffcc5844');g.addColorStop(1,'#ffc90000');c.fillStyle=g;c.fillRect(0,0,128,128)});
const types={halo:[plane,basic({map:halo,blending:T.AdditiveBlending,transparent:true,depthWrite:false})],solid:[box,lit({})],wall:[box,lit({map:facade})],leaf:[plane,basic({map:tree,side:T.DoubleSide,alphaTest:.42})],
 bush:[new T.DodecahedronGeometry(),lit({})],glow:[box,basic({})]};
for(let i of [-1,1])types[i]=[plane,basic({map:i<0?reverse:arrow,transparent:true,depthWrite:false,side:T.DoubleSide})];
const sectors=[],dummy=new T.Object3D(),tint=new T.Color();
function sector(start,end){
 const group=new T.Group(),batches={},xyz=[],uv=[],colors=[],idx=[];
 function put(type,s,x,y,w,h,d,color,turn=0,pitch=0){
 point(s,x,y,dummy.position);dummy.rotation.set(pitch,-heading(s)+turn,0,'YXZ');
 dummy.scale.set(w,h,d);dummy.updateMatrix();
 (batches[type]??=[]).push([dummy.matrix.clone(),color]);}
 for(let s=start;s<=end;s++){
 for(let x of [-8.5,8.5]){
 const p=point(s,x);xyz.push(p.x,p.y,p.z);uv.push(x<0?0:1,s/18);
 const shade=.83+.12*sin(s*.32+x*.15)+.05*sin(s*1.4);colors.push(shade,shade,shade)}
 let i=(s-start)*2;if(s<end)idx.push(i,i+1,i+2,i+2,i+1,i+3);
 if(s===end)break;
 const cross=abs(s%360-160)<7,curve=angle(heading(s+36)-heading(s));
 for(let side of [-1,1]){
 if(s%4===0){
 put('solid',s,side*28,-.7,40,1,5,0x69643b,0,slope(s));
 if(cross){put('solid',s,side*23,-.14,30,.22,5,0x706e67,0,slope(s));continue}
 put('solid',s,side*8.62,.23,.45,.52,4.3,0x8b8679,0,slope(s));
 put('solid',s,side*8.65,.74,.13,.16,4.3,0xaca99b,0,slope(s));
 put('solid',s,side*8.65,.51,.13,1,.16,0x45433d);
 if(abs(curve)>.13||s<55||s>L-12)put(s>55&&s<L-12&&curve<0?-1:1,s,side*8.56,1.95,4.2,2.65,1,0xffffff,-side*1.19);
 put('bush',s,side*10,.45,2,1+rand(),2.6,rand()<.5?0x64652b:0x994514);
 }
 if(cross)continue;
 if(s%7===0){let h=10+rand()*10,x=side*(11+rand()*4);
 const col=[0xffd678,0xd56730,0xffad42,0x567349,0xffefb0][floor(rand()*5)];
 put('leaf',s,x,h*.46,h*1.05,h,1,col,-side*.32);
 put('leaf',s,x,h*.46,h,h,1,col,-side*1.46)}
 if(s%27===8){let x=side*9;
 put('solid',s,x,4,.15,8,.15,0x393d39);put('solid',s,x-side*1.4,8,2.9,.12,.14,0x464a48);
 put('solid',s,x-side*2.7,7.93,1,.22,.48,0x262c2b);put('halo',s,side*6.3,7.65,3,3,1,0xffffff);put('glow',s,x-side*2.7,7.8,.9,.06,.42,0xffecaf)}
 if(s%26===0 && (side>0||s%500>200)){
 let h=11+rand()*26;put('solid',s,side*16,1,1,3,25,0x817a6e);put('wall',s,side*28,h*.5-2,17,h,23,0xc8bdaa);
 put('solid',s,side*28,h-2,17.4,.55,23.5,0x504d46)}
 }
 }
 const g=new T.BufferGeometry();g.setIndex(idx);
 for(let [name,data,n] of [['position',xyz,3],['uv',uv,2],['color',colors,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,n));
 mesh(g,roadMat,group);
 for(let [key,list] of Object.entries(batches)){
 const m=new T.InstancedMesh(...types[key],list.length);m.frustumCulled=false;
 list.forEach(([mat,color],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,tint.setHex(color))});group.add(m)}
 scene.add(group);sectors.push({group,mid:(start+end)/2});
}
for(let s=0;s<L;s+=100)sector(s,min(s+100,L));
const blob=texture(128,128,c=>{
 let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.58,'#ffffffdf');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)});
const plate=basic({map:texture(256,96,c=>{
 c.fillStyle='#ece3c6';c.fillRect(0,0,256,96);c.fillStyle='#272a2e';c.font='900 italic 62px Arial';c.textAlign='center';c.fillText('RUSH',128,73)})});
const rubber=lit({color:0x121315}),carbon=lit({color:0x232629}),chrome=lit({color:0xadb4b6});
const env=new T.CubeTexture(Array.from({length:6},(_,i)=>texture(256,256,(c,w,h)=>{
 c.fillStyle=i===2?'#a5adae':i===3?'#282729':grad(c,h,'#919da6','#ffe8c3','#343537','#16181b');c.fillRect(0,0,w,h);
 if(i!==2&&i!==3)for(let j=0;j<65;j++){c.fillStyle='#212222';c.fillRect(j*4,112-rand()*39,7,76)}
}).image));env.needsUpdate=true;
const glass=new T.MeshPhongMaterial({envMap:env,combine:T.MixOperation,reflectivity:.31,color:0x152127,specular:0x748588,shininess:14});
const wheel=new T.CylinderGeometry(.36,.36,.32,20).rotateZ(PI/2);
const ring=new T.TorusGeometry(.099,.027,6,24),pipe=new T.CylinderGeometry(.082,.082,.19,16).rotateX(PI/2);
const rimMat=basic({map:texture(256,256,c=>{
 c.translate(128,128);c.fillStyle='#161619';c.beginPath();c.arc(0,0,125,0,tau);c.fill();c.lineWidth=9;c.strokeStyle='#aaaaa8';c.stroke();
 for(let i=0;i<10;i++){c.rotate(tau/10);c.fillStyle='#b8baba';c.fillRect(-7,-119,15,110)}c.fillStyle='#555';c.fillRect(-16,-16,32,32)}),alphaTest:.5});
function car(name,color,x,s,id){
 const wheels=[],wing=new T.Group();const root=new T.Group(),body=new T.Group();scene.add(root);root.add(body);body.add(wing);
 const paint=new T.MeshPhongMaterial({color,envMap:env,combine:T.MixOperation,reflectivity:.17,shininess:28,specular:0xaaaaaa,side:T.DoubleSide});
 const lamp=basic({color:0xff3216}),jets=[];
 function part(mat,x,y,z,w,h,d,g=box){let m=mesh(g,mat,(y>1.1&&z>1.8)?wing:body);m.position.set(x,y,z);m.scale.set(w,h,d);return m}
 function shell(mat,rows){
 const data=[],faces=[];
 rows.forEach(([y,w,f,b],j)=>{
 let k=j*8;for(let [a,z] of [[-.8,f],[.8,f],[1,f+.29],[1,b-.25],[.82,b],[-.82,b],[-1,b-.25],[-1,f+.29]])data.push(a*w,y,z);
 if(j)for(let i=0;i<8;i++){let a=k+i,b=k+(i+1)%8;faces.push(a-8,a,b,b,b-8,a-8)}
 });let n=rows.length*8-8;for(let i=1;i<7;i++)faces.push(n,n+i+1,n+i);
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data,3));g.setIndex(faces);g.computeVertexNormals();mesh(g,mat,body)}
 shell(paint,[[.16,1.04,-2.25,2.16],[.33,1.13,-2.32,2.27],[.67,1.12,-2.26,2.26],[.88,1.09,-2,2.22],[.98,.95,-1.64,2.04]]);
 shell(glass,[[.94,.96,-1.48,1.66],[1.38,.76,-.52,.73],[1.43,.69,-.38,.56]]);
 shell(paint,[[1.38,.77,-.53,.73],[1.45,.68,-.39,.59]]);
 part(carbon,0,.74,2.249,1.87,.32,.055);
 part(rubber,0,.235,2.22,1.77,.23,.15);
 part(carbon,0,.46,2.272,.69,.26,.032);part(plate,0,.46,2.293,.52,.187,1,plane);
 part(chrome,0,.75,2.29,.105,.105,.02).rotation.z=PI/4;
 for(let a of [-1,1]){
 for(let z of [-1.47,1.44]){
 const hub=new T.Group();hub.position.set(a*1,.36,z);root.add(hub);wheels.push(hub);
 const tire=mesh(wheel,rubber,hub);tire.scale.y=1.13;
 const rim=mesh(plane,rimMat,hub);rim.position.x=.184*a;rim.rotation.y=a*PI/2;rim.scale.setScalar(.62)}
 part(basic({color:0xffedcb}),a*.62,.56,-2.305,.47,.12,.055);
 part(carbon,a*.94,.17,-2.12,.27,.115,.45);
 part(carbon,a*1.105,.18,0,.12,.13,2.35);
 part(paint,a*1.085,1.01,-.81,.29,.13,.19);
 part(paint,a*.83,1.16,1.14,.1,.09,1.1).rotation.x=.44;
 part(carbon,a*.65,1.185,1.93,.064,.49,.14).rotation.x=.26;
 part(carbon,a*1.14,1.435,1.98,.044,.19,.49);
 for(let x of [.56,.815])part(lamp,a*x,.748,2.294,1,1,1,ring);
 part(chrome,a*.69,.25,2.31,1,1,1,pipe);part(rubber,a*.69,.25,2.346,.79,.97,.79,pipe);
 part(lamp,a*.96,.36,2.15,.14,.06,.04);
 if(!id)for(let j=0;j<2;j++){
 let m=part(basic({color:j?0xff9e35:0x3dafef,map:blob,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),a*.69,.235,2.5+j*.21,.48-j*.19,.47,1,plane);jets.push(m)}
 }
 part(carbon,0,1.43,1.98,2.28,.077,.38).rotation.x=-.1;
 part(chrome,0,1.46,2.17,2.21,.016,.02);
 for(let i=-2;i<=2;i++)part(carbon,i*.2,.18,2.295,.029,.166,.12);
 const shadow=mesh(plane,basic({map:blob,color:0x050506,transparent:true,depthWrite:false}),root);
 shadow.rotation.x=-PI/2;shadow.position.y=.038;shadow.scale.set(3.96,7,1);
 return {paint,wheels,wing,root,body,lamp,jets,name,id,x,s,sx:x,ss:s,v:26,dx:0,finish:0};
}
const cars=[car('YOU',0x405063,1.95,0,0),car('AXEL',0xc5c6c0,-1.75,1.9,1),car('BLAZE',0xc7381c,4.9,10,2),car('REX',0x3268a4,-4.6,15,3)];
const p=cars[0],order=cars.slice(),keys=new Set();
let time=0,state='ready',steer=0,nos=1,boost=false,drift=false,lag=0,rpm=1,gear=1,muted=false;
const down=(...codes)=>codes.some(k=>keys.has(k));
// Batch rigid parts, preserving the separate animated exhaust sprites.
for(const a of cars){
 const groups=new Map();
 for(const part of a.body.children.slice()){
  if(!part.isMesh||a.jets.includes(part)||part.geometry===plane)continue;
  if(!groups.has(part.material))groups.set(part.material,[]);
  groups.get(part.material).push(part);
 }
 for(const [material,parts] of groups){
  if(parts.length<2)continue;
  const pos=[],norm=[];
  for(const part of parts){
   part.updateMatrix();
   const g=part.geometry.index?part.geometry.toNonIndexed():part.geometry.clone();
   g.applyMatrix4(part.matrix);
   pos.push(...g.attributes.position.array);
   norm.push(...g.attributes.normal.array);
   a.body.remove(part);
   g.dispose();
  }
  const merged=new T.BufferGeometry();
  merged.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  merged.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
  mesh(merged,material,a.body);
 }
}
