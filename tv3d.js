/* 3D-stua til Kanal Runar. Selve TV-bildet er vanlig HTML som legges bak et hull i 3D-bildet. */
import * as T from './three.module.min.js';
export async function start(TV){
const $=i=>document.getElementById(i),rolig=matchMedia('(prefers-reduced-motion:reduce)').matches;
const stue=document.querySelector('.stue'),plass=document.querySelector('.tv'),skjerm=$('skjerm');
const lerret=document.createElement('canvas');lerret.className='rom3d';lerret.setAttribute('aria-hidden','true');
const r=new T.WebGLRenderer({canvas:lerret,antialias:true,alpha:true,powerPreference:'high-performance'});
r.setPixelRatio(Math.min(devicePixelRatio||1,1.75));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.1;r.setClearColor(0,0);
await Promise.all(['40px "Bowlby One"','40px VT323'].map(f=>document.fonts.load(f).catch(()=>{})));
const s=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,80);
/* ---- hjelpere ---- */
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.75,...o}),mat=m=>m.isMaterial?m:M(m);
const add=(g,m,x=0,y=0,z=0,p=s)=>{const q=new T.Mesh(g,mat(m));q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;p.add(q);return q};
const box=(w,h,d,m,x,y,z,p)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,p),kule=(a,m,x,y,z,p,n=24)=>add(new T.SphereGeometry(a,n,n*.7|0),m,x,y,z,p),syl=(a,b,h,m,x,y,z,p,n=36)=>add(new T.CylinderGeometry(a,b,h,n),m,x,y,z,p);
const tex=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t};
const rund=(w,h,a,sh=new T.Shape())=>{const x=w/2,y=h/2;sh.moveTo(-x+a,-y);sh.lineTo(x-a,-y);sh.quadraticCurveTo(x,-y,x,-y+a);sh.lineTo(x,y-a);sh.quadraticCurveTo(x,y,x-a,y);sh.lineTo(-x+a,y);sh.quadraticCurveTo(-x,y,-x,y-a);sh.lineTo(-x,-y+a);sh.quadraticCurveTo(-x,-y,-x+a,-y);return sh};
/* bildeskjermens buede omriss */
const buet=(w,h,sh=new T.Shape(),n=4.6)=>{for(let i=0;i<=96;i++){const a=i/96*Math.PI*2,c=Math.cos(a),d=Math.sin(a),x=Math.sign(c)*Math.abs(c)**(2/n)*w/2,y=Math.sign(d)*Math.abs(d)**(2/n)*h/2;i?sh.lineTo(x,y):sh.moveTo(x,y)}return sh};
const ut=(sh,d,m,x,y,z,p,b=.05,seg=4)=>add(new T.ExtrudeGeometry(sh,{depth:d,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:seg,curveSegments:16}),m,x,y,z,p);
/* ---- lys og speilinger ---- */
{const e=new T.Scene();e.background=new T.Color('#3a2430');const g=(c,i,w,h,x,y,z)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,.1),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));q.position.set(x,y,z);q.lookAt(0,0,0);e.add(q)};g('#fff1d8',7,3,4,-6,4,5);g('#ffb35c',5,2,2,6,2,4);g('#9fd8ff',3,4,2,2,6,-2);g('#ff9a5c',1.4,9,2,0,-5,3);s.environment=new T.PMREMGenerator(r).fromScene(e,.05).texture;s.environmentIntensity=.42}
const himmel=new T.HemisphereLight('#ffe9c8','#6a2f3a',.95);s.add(himmel);
const hoved=new T.SpotLight('#ffe0b0',190,30,.62,.7,1.7);hoved.position.set(-5.5,7.5,8.5);hoved.target.position.set(.4,-.6,-.6);hoved.castShadow=true;hoved.shadow.mapSize.set(2048,2048);hoved.shadow.bias=-.0006;hoved.shadow.normalBias=.02;hoved.shadow.radius=5;s.add(hoved,hoved.target);
const glod=new T.PointLight('#ff9a4a',14,9,1.8),skinn=new T.PointLight('#7fd8ff',16,9,1.6);s.add(glod,skinn);skinn.position.set(-.5,-.1,1.7);
/* ---- rommet ---- */
const GY=-2.42,rom=new T.Group();s.add(rom);
const tapet=tex(512,512,(x,w)=>{x.fillStyle='#f3ac1f';x.fillRect(0,0,w,w);const c=(X,Y,a,f)=>{x.fillStyle=f;x.beginPath();x.arc(X,Y,a,0,7);x.fill()};for(const[X,Y]of[[128,128],[384,128],[128,384],[384,384]]){c(X,Y,126,'#e88a12');c(X,Y,94,'#ffd062');c(X,Y,60,'#d9661a');c(X,Y,28,'#ffe6a6')}x.globalAlpha=.05;for(let i=0;i<4000;i++){x.fillStyle=i%2?'#000':'#fff';x.fillRect(Math.random()*w,Math.random()*w,2,2)}},[22,6.5]);
const veggM=M('#fff',{map:tapet,roughness:.95});const vegg=add(new T.PlaneGeometry(44,13),veggM,0,3.4,-2.75,rom);
box(44,.42,.12,'#fff1cf',0,GY+.2,-2.68,rom);
const parkett=tex(1024,1024,(x,w)=>{for(let i=0;i<8;i++)for(let j=-1;j<4;j++){const X=j*340+(i%2)*170,h=[22,18,26,20][(i*3+j+4)%4];x.fillStyle=`hsl(${h} 48% ${27+((i*7+j*5+20)%5)*2.3}%)`;x.fillRect(X,i*128,338,126);x.globalAlpha=.16;x.strokeStyle='#1a0a05';for(let k=0;k<9;k++){x.beginPath();x.moveTo(X,i*128+8+k*13);x.bezierCurveTo(X+110,i*128+k*13+Math.sin(k*3+i)*9,X+220,i*128+16+k*12,X+338,i*128+8+k*13);x.stroke()}x.globalAlpha=1}},[8.5,3]);
const gulv=add(new T.PlaneGeometry(44,13),M('#fff',{map:parkett,roughness:.42}),0,GY,3.6,rom);gulv.rotation.x=-Math.PI/2;
const teppe=syl(3.5,3.5,.05,M('#fff',{roughness:1,map:tex(512,512,(x,w)=>{['#d8321f','#ff7a2a','#fff1cf','#2bb3aa','#35102a','#f3ac1f'].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(w/2,w/2,w/2-i*42,0,7);x.fill()});x.globalAlpha=.13;for(let i=0;i<9000;i++){x.fillStyle=i%2?'#000':'#fff';x.fillRect(Math.random()*w,Math.random()*w,2,5)}})}),0,GY+.03,1.2,rom,72);teppe.scale.z=.62;
/* ---- TV-en ---- */
const tv=new T.Group();s.add(tv);
const tre=tex(1024,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#9a5426');g.addColorStop(.5,'#7f3f18');g.addColorStop(1,'#8f4b20');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<150;i++){const y=i*h/150;x.strokeStyle=i%3?'rgba(48,16,4,.22)':'rgba(240,150,80,.16)';x.lineWidth=.6+(i*7%5)*.5;x.beginPath();x.moveTo(0,y);for(let X=0;X<=w;X+=24)x.lineTo(X,y+Math.sin(X*.006+i*.05)*9+Math.sin(X*.017+i*.31)*3);x.stroke()}for(const[X,Y]of[[260,150],[790,350]])for(let k=1;k<9;k++){x.strokeStyle='rgba(45,14,4,.25)';x.lineWidth=1.4;x.beginPath();x.ellipse(X,Y,k*9,k*3.4,.05,0,7);x.stroke()}},[.24,.33]);
const treM=new T.MeshPhysicalMaterial({map:tre,roughness:.46,clearcoat:.75,clearcoatRoughness:.16}),krom=M('#e8e2d6',{metalness:1,roughness:.2}),gull=M('#e0a84a',{metalness:1,roughness:.28}),plast=new T.MeshPhysicalMaterial({color:'#1b1216',roughness:.3,clearcoat:1,clearcoatRoughness:.08});
ut(rund(4.7,3.12,.34),1.7,treM,0,0,-1.85,tv,.09,6);
{const k=rund(4.42,2.84,.24);k.holes.push(rund(4.34,2.76,.21,new T.Path()));ut(k,.05,gull,0,0,-.02,tv,.012,2)}
ut(rund(4.32,2.74,.2),.03,M('#2a1722',{roughness:.55}),0,0,-.03,tv,.012,2);
const SX=-.56,SY=.085,SB=3.02,SH=2.265,SZ=.05;
/* hullet: skriver gjennomsiktig, slik at HTML-skjermen bak vises */
const hull=new T.Mesh(new T.ShapeGeometry(buet(SB,SH)),new T.MeshBasicMaterial({color:0,opacity:0,transparent:true,blending:T.NoBlending,toneMapped:false}));hull.position.set(SX,SY,SZ);hull.renderOrder=1;tv.add(hull);
{const k=buet(SB+.36,SH+.24,undefined,5.4);k.holes.push(buet(SB,SH,new T.Path()));ut(k,.12,plast,SX,SY,.03,tv,.055,6)}
const glassM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{lys:{value:1},blink:{value:0},t:{value:0}},
vertexShader:'varying vec3 n,v;varying vec2 u;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);v=normalize(w.xyz-cameraPosition);gl_Position=projectionMatrix*viewMatrix*w;}',
fragmentShader:`varying vec3 n,v;varying vec2 u;uniform float lys,blink,t;
float rekt(vec2 p,vec2 b,float e){vec2 d=abs(p)-b;return 1.-smoothstep(-e,e,max(d.x,d.y));}
void main(){vec3 N=normalize(n),R=reflect(v,N);vec2 p=R.xy/max(.18,R.z);
float vindu=rekt(p-vec2(-.72,.52),vec2(.34,.36),.02)*(1.-rekt(p-vec2(-.72,.52),vec2(.018,.5),.006))*(1.-rekt(p-vec2(-.72,.52),vec2(.5,.018),.006));
float lampe=exp(-dot(p-vec2(.75,.3),p-vec2(.75,.3))*26.);float f=pow(1.-max(dot(-v,N),0.),3.);
vec3 c=vec3(.95,.97,1.)*vindu*.2+vec3(1.,.66,.3)*lampe*.42+vec3(.5,.55,.7)*f*.5;c+=vec3(.8,.95,1.)*blink*exp(-pow((u.y-.5)*mix(60.,2.,blink),2.));gl_FragColor=vec4(c*lys,0.);}`});
{const g=new T.PlaneGeometry(SB,SH,40,30),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/(SB/2),b=p.getY(i)/(SH/2);p.setZ(i,.13*(1-a*a*.62)*(1-b*b*.62));}g.computeVertexNormals();const q=new T.Mesh(g,glassM);q.position.set(SX,SY,.02);q.renderOrder=3;tv.add(q)}
const skrift=(w,h,W,H,f,x,y,z,p=tv)=>{const q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex(W,H,f),transparent:true,roughness:.5}));q.position.set(x,y,z);p.add(q);return q};
/* panel med knapper */
const PX=1.68,klikk=[];const kl=(m,n)=>{m.userData.k=n;klikk.push(m);return m};kl(hull,'skjerm');
ut(rund(.86,2.5,.13),.03,M('#c8bda6',{metalness:.75,roughness:.38}),PX,.02,.0,tv,.012,2);
skrift(.86,.86,512,512,(x,w)=>{x.translate(w/2,w/2);for(let i=0;i<11;i++){x.save();x.rotate(i*Math.PI*2/11);x.fillStyle='#21101a';x.font='46px VT323';x.textAlign='center';x.fillText(i,0,-205);x.restore()}},PX,.74,.047);
const knott=(y,a,n)=>{const g=new T.Group();g.position.set(PX,y,.05);tv.add(g);const o=add(new T.CylinderGeometry(a*.92,a,.16,48),krom,0,0,.08,g);o.rotation.x=Math.PI/2;const u=add(new T.CylinderGeometry(a*.74,a*.8,.16,48),plast,0,0,.2,g);u.rotation.x=Math.PI/2;for(let i=0;i<20;i++){const v=i/20*Math.PI*2,q=box(.03,.03,.16,plast,Math.cos(v)*a*.77,Math.sin(v)*a*.77,.2,g);q.rotation.z=v}box(.045,a*.62,.03,M('#d8321f',{emissive:'#d8321f',emissiveIntensity:.35}),0,a*.4,.285,g);const c=add(new T.CylinderGeometry(a*.3,a*.3,.02,32),krom,0,0,.285,g);c.rotation.x=Math.PI/2;for(const q of[o,u])kl(q,n);return g};
const kanalK=knott(.74,.29,'kanal'),lydK=knott(.02,.21,'lyd');
skrift(.8,.13,480,80,(x,w,h)=>{x.fillStyle='#21101a';x.font='44px "Bowlby One"';x.textAlign='center';x.fillText('KANAL',w/2,58)},PX,1.18,.047);const lydS=skrift(.8,.12,480,72,(x,w)=>{x.fillStyle='#21101a';x.font='38px "Bowlby One"';x.textAlign='center';x.fillText('LYD',w/2,50)},PX,-.29,.047);
for(let i=0;i<8;i++)box(.62,.026,.03,plast,PX,-.44-i*.062,.05,tv);
const strK=kl(ut(rund(.3,.17,.05),.05,M('#d8321f',{roughness:.35}),PX-.12,-1.06,.04,tv,.02,3),'strom');const led=kule(.035,M('#7dff8a',{emissive:'#4dff6a',emissiveIntensity:3}),PX+.24,-1.06,.06,tv,12);
skrift(1.3,.147,900,102,(x,w)=>{const g=x.createLinearGradient(0,0,0,102);g.addColorStop(0,'#fff0c4');g.addColorStop(1,'#c98f3a');x.fillStyle=g;x.font='64px "Bowlby One"';x.textAlign='center';x.fillText('KANAL RUNAR',w/2,76)},SX,-1.262,.05);
for(const k of[-1,1])for(const z of[-.35,-1.5]){const b=syl(.085,.045,.95,treM,k*1.85,-1.95,z,tv,20);b.rotation.set(z>-1?-.16:.16,0,k*.16);const h=syl(.05,.045,.13,gull,k*1.935,-2.36,z+(z>-1?.07:-.07),tv,20);h.rotation.copy(b.rotation)}
/* antenne */
const ant=new T.Group();ant.position.set(.85,1.56,-.95);tv.add(ant);{const h=add(new T.SphereGeometry(.26,32,16,0,7,0,Math.PI/2),plast,0,0,0,ant);h.scale.y=.7}
const pinner=[-1,1].map(k=>{const g=new T.Group();g.position.y=.14;g.rotation.z=-k*.62;ant.add(g);const l=k<0?1.35:1.55;syl(.012,.02,l,krom,0,l/2,0,g,10);kule(.045,'#d8321f',0,l,0,g,14);return g});
/* ---- Ursus ---- */
const KATT=false; /* sett til true for å få Ursus tilbake på TV-en */
const katt=new T.Group();katt.visible=KATT;katt.position.set(-1.25,1.54,-.5);tv.add(katt);const pels=M('#59707e',{roughness:1}),lysP=M('#7f98a5',{roughness:1});
const kropp=kule(1,pels,0,.31,0,katt);kropp.scale.set(.66,.33,.4);const hodeK=new T.Group();hodeK.position.set(-.5,.47,.26);katt.add(hodeK);const hk=kule(.27,pels,0,0,0,hodeK);hk.scale.set(1.08,.93,.92);kule(.12,lysP,0,-.09,.2,hodeK).scale.set(1.25,.75,.7);
const pot=[-1,1].map(k=>{const p=kule(.1,lysP,-.42+k*.17,.07,.44,katt);p.scale.set(.85,.65,1.5);return p});
const oyne=[];for(const k of[-1,1]){const o=add(new T.ConeGeometry(.115,.22,4),pels,k*.165,.25,-.01,hodeK);o.rotation.set(0,Math.PI/4,-k*.28);const i=add(new T.ConeGeometry(.06,.14,4),'#d99a9a',k*.16,.235,.05,hodeK);i.rotation.copy(o.rotation);const e=kule(.062,new T.MeshPhysicalMaterial({color:'#ffab2e',emissive:'#ff8a10',emissiveIntensity:.35,roughness:.1,clearcoat:1}),k*.11,.03,.215,hodeK);const p=kule(.03,'#0a0508',k*.11,.03,.262,hodeK,14);p.scale.set(.6,1.25,.6);oyne.push([e,p,k*.11]);for(let j=0;j<3;j++){const w=box(.24,.004,.004,'#f4f7fa',k*.24,-.09+j*.025,.2,hodeK);w.rotation.z=k*(j-1)*.14;w.castShadow=false}}
kule(.028,'#d98a8a',0,-.045,.285,hodeK,12).scale.set(1.2,.8,.7);
{const n=3400,g=new T.ConeGeometry(.013,.085,4);g.translate(0,.03,0);const f=new T.InstancedMesh(g,M('#ffffff',{roughness:1}),n),m=new T.Matrix4(),Q=new T.Quaternion(),U=new T.Vector3(0,1,0),c=new T.Color();for(let i=0;i<n;i++){const v=new T.Vector3().setFromSphericalCoords(1,Math.acos(1-2*(i+.5)/n*.9),i*2.39996),p=new T.Vector3(v.x*.64,v.y*.31+.31,v.z*.38);const d=new T.Vector3(v.x*.5+1.7,v.y*.75-.25,v.z*.8+Math.sin(i)*.35).normalize();Q.setFromUnitVectors(U,d);m.compose(p,Q,new T.Vector3(1,.7+(i%5)*.13,1));f.setMatrixAt(i,m);f.setColorAt(i,c.set(['#56707d','#627c89','#5b7482','#6f8995'][i%4]))}f.castShadow=true;katt.add(f);
 const n2=1100,f2=new T.InstancedMesh(g,M('#ffffff',{roughness:1}),n2);for(let i=0;i<n2;i++){const v=new T.Vector3().setFromSphericalCoords(1,Math.acos(1-2*(i+.5)/n2),i*2.39996);const s0=v.z>.55&&v.y<.55?0:.62;Q.setFromUnitVectors(U,new T.Vector3(v.x*1.2,v.y*.6+.1,v.z*.5-.95).normalize());m.compose(new T.Vector3(v.x*.275,v.y*.235,v.z*.235),Q,new T.Vector3(s0,s0,s0));f2.setMatrixAt(i,m);f2.setColorAt(i,c.set(['#56707d','#627c89','#5b7482','#6f8995'][i%4]))}hodeK.add(f2)}
const hale=Array.from({length:30},(_,i)=>{const q=kule(.1-.0014*i+Math.sin(i/29*3.14)*.022,pels,0,0,0,katt,12);return q});if(KATT)for(const o of[kropp,hk,...hale])kl(o,'katt');
/* ---- lampe, lavalampe, plante, bilder ---- */
const lampe=new T.Group();lampe.position.set(-3.45,GY,-1.2);rom.add(lampe);syl(.36,.4,.07,gull,0,.04,0,lampe);syl(.03,.03,3.7,gull,0,1.9,0,lampe,12);
const skj=kl(add(new T.CylinderGeometry(.42,.72,.8,40,1,true),new T.MeshStandardMaterial({color:'#ff7a2a',emissive:'#ff6a1a',emissiveIntensity:1.1,side:2,roughness:.9}),0,3.95,0,lampe),'lampe');skj.castShadow=false;for(let i=0;i<30;i++){const v=i/30*7;box(.018,.13,.018,'#ffd27a',Math.cos(i/30*6.283)*.715,3.5,Math.sin(i/30*6.283)*.715,lampe).castShadow=false}glod.position.set(-3.45,GY+3.9,-1.1);
const plante=(x,z,h)=>{const g=new T.Group();g.position.set(x,GY,z);rom.add(g);syl(.42,.3,.62,'#fff1cf',0,.32,0,g);syl(.43,.43,.05,'#2bb3aa',0,.5,0,g);const bl=new T.Shape();bl.moveTo(0,0);bl.bezierCurveTo(.5,.1,.5,.7,0,1.05);bl.bezierCurveTo(-.5,.7,-.5,.1,0,0);const G=new T.ShapeGeometry(bl,10),p=G.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-Math.abs(p.getX(i))*.35-p.getY(i)**2*.25);G.computeVertexNormals();const u=[];for(let i=0;i<13;i++){const a=i*2.4,l=h*(.45+((i*5)%7)/9),st=new T.Group();st.position.y=.6;st.rotation.set(0,a,0);g.add(st);const b=new T.Group();b.rotation.x=.25+((i*3)%5)*.13;st.add(b);syl(.014,.02,l,'#3f7a35',0,l/2,0,b,8);const q=add(G,new T.MeshStandardMaterial({color:['#2f7d3e','#3f9a4a','#256b38'][i%3],side:2,roughness:.55}),0,l,0,b);q.rotation.x=.8;q.scale.setScalar(.62+(i%4)*.1);u.push([b,b.rotation.x,i])}return u};
const blader=[...plante(-5.1,-1.5,1.7),...plante(6.6,-1.6,2.2)];
const bord=new T.Group();bord.position.set(7.9,GY,-1.2);rom.add(bord);syl(.6,.6,.07,treM,0,1.2,0,bord,48);syl(.05,.05,1.2,gull,0,.6,0,bord,12);syl(.35,.38,.05,gull,0,.03,0,bord);syl(.13,.24,.32,gull,0,1.4,0,bord);const lava=syl(.12,.21,.85,new T.MeshPhysicalMaterial({color:'#ff5ab0',transparent:true,opacity:.35,roughness:.05,emissive:'#c2418f',emissiveIntensity:.5}),0,1.98,0,bord);lava.castShadow=false;const lb=[0,1,2,3,4].map(i=>kule(.07+i%3*.02,new T.MeshBasicMaterial({color:'#ffd24a'}),0,1.8,0,bord,16));syl(.06,.13,.2,gull,0,2.5,0,bord);
const last=new T.TextureLoader();[['tv-voss',-4.55,1.75,1.25,.95,.05],['tv-renn',-6.05,1.3,1.15,.88,-.04],['tv-korps',-4.75,.45,1.05,.8,-.03],['tv-svane',6.6,2.6,1.2,.9,.04],['tv-gull',8.1,2.1,1.1,.84,-.05]].forEach(([f,x,y,w,h,v])=>{const g=new T.Group();g.position.set(x,y,-2.66);g.rotation.z=v;rom.add(g);box(w+.18,h+.18,.07,treM,0,0,0,g);box(w+.08,h+.08,.075,'#fff6e2',0,0,.002,g);last.load(`bilder/${f}.jpg`,t=>{t.colorSpace=T.SRGBColorSpace;const q=new T.Mesh(new T.PlaneGeometry(w,h),M('#fff',{map:t,roughness:.4}));q.position.z=.045;g.add(q)},undefined,()=>{})});
/* discokule: kommer ned på kanal 4 og 99 */
const disko=new T.Group();disko.position.set(2.5,7,.3);s.add(disko);{const g=new T.IcosahedronGeometry(.46,4);add(g,new T.MeshStandardMaterial({color:'#ffffff',metalness:.8,roughness:.22,flatShading:true,envMapIntensity:4,emissive:'#8fa3b8',emissiveIntensity:.22}),0,0,0,disko);syl(.012,.012,6,krom,0,3.4,0,disko,6)}
const flekker=Array.from({length:70},(_,i)=>{const q=new T.Mesh(new T.CircleGeometry(.09+(i%4)*.03,14),new T.MeshBasicMaterial({color:['#ff5a45','#ffd24a','#5affd0','#ff6ad0','#7ab0ff'][i%5],transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));q.position.z=-2.7;rom.add(q);return q});
/* støv i lampelyset */
const stov=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(Array.from({length:160},()=>[(Math.random()-.5)*12,GY+Math.random()*6,(Math.random()-.4)*5]).flat()),3)),new T.PointsMaterial({color:'#ffe9b8',size:.022,transparent:true,opacity:.55,depthWrite:false}));s.add(stov);
/* ---- ting som flyr ut av TV-en ---- */
const G={},g1=(n,f)=>G[n]||(G[n]=f()),grp=(...m)=>{const g=new T.Group();m.forEach(q=>g.add(q));return g},ms=(g,m,x=0,y=0,z=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=true;return q};
const FARGE=['#d8321f','#f3ac1f','#2bb3aa','#c2418f','#fff1cf','#2f5fb3'];const fm=c=>g1('m'+c,()=>M(c,{roughness:.45}));
const TING={
 ball:()=>ms(g1('ball',()=>new T.SphereGeometry(.2,28,20)),g1('ballm',()=>M('#fff',{roughness:.4,map:tex(512,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#1a1a1e';for(let j=0;j<4;j++)for(let i=0;i<6;i++){const X=(i+.5*(j%2))*w/6+20,Y=(j+.5)*h/4,k=1/Math.max(.35,Math.sin(Y/h*Math.PI));x.beginPath();for(let a=0;a<5;a++)x.lineTo(X+Math.cos(a*1.257)*17*k,Y+Math.sin(a*1.257)*17);x.fill()}})}))),
 sno:()=>ms(g1('sno',()=>new T.IcosahedronGeometry(.1,3)),g1('snom',()=>M('#ffffff',{roughness:.6,emissive:'#bcd8ea',emissiveIntensity:.25}))),
 blad:i=>ms(g1('blad',()=>{const b=new T.Shape();b.moveTo(0,-.2);b.bezierCurveTo(.16,-.1,.16,.12,0,.24);b.bezierCurveTo(-.16,.12,-.16,-.1,0,-.2);const g=new T.ShapeGeometry(b,8),p=g.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,Math.abs(p.getX(k))*.5);g.computeVertexNormals();return g}),g1('bl'+i%4,()=>M(['#4f9d3a','#e87722','#d8321f','#f3ac1f'][i%4],{side:2}))),
 mynt:()=>{const g=grp(ms(g1('mynt',()=>new T.CylinderGeometry(.16,.16,.035,30)),gull),ms(g1('mynt2',()=>new T.TorusGeometry(.115,.012,8,30).rotateX(Math.PI/2)),gull,0,.02,0));return g},
 plate:i=>grp(ms(g1('pl',()=>new T.CylinderGeometry(.3,.3,.016,48)),g1('plm',()=>M('#141014',{roughness:.28}))),ms(g1('pl2',()=>new T.CylinderGeometry(.11,.11,.02,30)),fm(FARGE[i%4])),ms(g1('pl3',()=>new T.TorusGeometry(.21,.003,5,40).rotateX(Math.PI/2)),fm('#5a5560'),0,.009,0)),
 note:i=>{const m=fm(FARGE[i%4]);return grp(ms(g1('n1',()=>new T.SphereGeometry(.085,16,12).scale(1.25,.85,.8)),m),ms(g1('n2',()=>new T.CylinderGeometry(.014,.014,.42,8)),m,.09,.2,0),ms(g1('n3',()=>new T.BoxGeometry(.17,.06,.03).rotateZ(-.45)),m,.165,.37,0))},
 feil:i=>ms(g1('f1',()=>new T.BoxGeometry(.72,.42,.03)),g1('fm'+i%3,()=>{const t=['FEIL 404','OI SANN!','PRØV IGJEN'][i%3];const m=new T.MeshBasicMaterial({map:tex(360,210,(x,w,h)=>{x.fillStyle='#c8c8c8';x.fillRect(0,0,w,h);x.fillStyle='#1c3fae';x.fillRect(6,6,w-12,44);x.fillStyle='#fff';x.font='34px VT323';x.fillText('Kanal Runar',16,40);x.fillStyle='#111';x.font='46px VT323';x.textAlign='center';x.fillText(t,w/2,110);x.strokeRect(w/2-50,136,100,46);x.font='34px VT323';x.fillText('OK',w/2,170)})});return m})),
 koffert:i=>{const m=fm(['#7c3711','#35102a','#a8541f'][i%3]);return grp(ms(g1('k1',()=>new T.BoxGeometry(.5,.34,.14)),m),ms(g1('k2',()=>new T.TorusGeometry(.08,.016,8,16,Math.PI)),gull,0,.17,0),ms(g1('k3',()=>new T.BoxGeometry(.05,.05,.15)),gull,.13,.06,0),ms(g1('k3',()=>0),gull,-.13,.06,0))},
 klatt:i=>ms(g1('kl',()=>new T.SphereGeometry(.14,20,16)),g1('klm'+i%6,()=>new T.MeshPhysicalMaterial({color:FARGE[i%6],roughness:.12,clearcoat:1}))),
 fly:()=>ms(g1('fly',()=>{const g=new T.BufferGeometry(),a=[0,0,.4,-.24,.05,-.3,0,.02,-.3, 0,0,.4,0,.02,-.3,.24,.05,-.3, 0,0,.4,0,-.13,-.28,0,.02,-.3];g.setAttribute('position',new T.BufferAttribute(new Float32Array(a),3));g.computeVertexNormals();return g}),g1('flym',()=>M('#ffffff',{side:2,emissive:'#fff',emissiveIntensity:.12}))),
 blyant:()=>grp(ms(g1('b1',()=>new T.CylinderGeometry(.035,.035,.5,6)),fm('#f3ac1f')),ms(g1('b2',()=>new T.ConeGeometry(.035,.09,6)),fm('#f0c9a0'),0,.295,0),ms(g1('b3',()=>new T.CylinderGeometry(.037,.037,.06,10)),fm('#e07a8a'),0,-.27,0)),
 rakett:()=>{const g=grp(ms(g1('r1',()=>new T.CapsuleGeometry(.13,.34,8,20)),fm('#f4f7fa')),ms(g1('r2',()=>new T.ConeGeometry(.125,.24,20)),fm('#d8321f'),0,.38,0),ms(g1('r4',()=>new T.ConeGeometry(.09,.36,14).rotateX(Math.PI)),g1('ild',()=>new T.MeshBasicMaterial({color:'#ffb02a'})),0,-.46,0));for(let i=0;i<3;i++){const f=ms(g1('r3',()=>new T.BoxGeometry(.02,.2,.16)),fm('#d8321f'),Math.sin(i*2.09)*.15,-.24,Math.cos(i*2.09)*.15);f.rotation.y=i*2.09;g.add(f)}g.add(ms(g1('r5',()=>new T.SphereGeometry(.055,16,12)),fm('#2f5fb3'),0,.08,.1));return g},
 stjerne:()=>ms(g1('st',()=>{const b=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,k=i%2?.075:.17;b[i?'lineTo':'moveTo'](Math.cos(a)*k,Math.sin(a)*k)}return new T.ExtrudeGeometry(b,{depth:.03,bevelSize:.012,bevelThickness:.012,bevelSegments:2})}),g1('stm',()=>M('#ffd24a',{emissive:'#ffb020',emissiveIntensity:.6,metalness:.4,roughness:.3}))),
 popkorn:()=>{const m=fm('#fff1cf'),m2=fm('#ffd062'),k=g1('pk',()=>new T.SphereGeometry(.06,10,8));return grp(ms(k,m,.04,0,0),ms(k,m,-.04,.02,.02),ms(k,m2,0,.05,-.03),ms(k,m,0,-.03,.04))},
 konfetti:i=>ms(g1('ko',()=>new T.PlaneGeometry(.12,.075)),g1('kom'+i%6,()=>new T.MeshStandardMaterial({color:FARGE[i%6],side:2,roughness:.4}))),
 hjerte:()=>ms(g1('hj',()=>{const b=new T.Shape();b.moveTo(0,-.12);b.bezierCurveTo(-.2,.02,-.12,.16,0,.07);b.bezierCurveTo(.12,.16,.2,.02,0,-.12);return new T.ExtrudeGeometry(b,{depth:.03,bevelSize:.012,bevelThickness:.012,bevelSegments:2})}),fm('#e0315a'))};
/* per kanal: hva som flyr ut, veggfarge, skjermskinn */
const STEM={0:['stjerne konfetti','#ffffff','#ffc46a'],1:['ball sno ball','#fff4dc','#9fe0ff'],2:['blad sno blad','#cfeec0','#ffb27a'],3:['mynt','#c6d2ff','#6a9aff'],4:['plate note note','#ffb0dc','#ff6ac0'],5:['feil','#a8b8ff','#4a78ff'],6:['koffert mynt','#ffe6cf','#ffe08a'],7:['klatt','#ffd9f2','#ff9ad8'],8:['fly blyant fly','#d2f2e0','#8affc0'],9:['rakett stjerne','#c9a8ff','#b07aff'],10:['popkorn','#6a5560','#ffd9a0'],99:['konfetti stjerne plate','#ff9ae0','#ffffff']};
let flygere=[],tid=0;const senter=new T.Vector3();
let FLYR=false; /* ting som flyr ut av TV-en: bare popkornet når siden åpner */
const spytt=(typ,n,fra)=>{if(rolig||!FLYR)return;const l=typ.split(' ');for(let i=0;i<n;i++){const t=l[i%l.length],m=TING[t]((i+tid*7)|0);const o={m,t,liv:0,maks:t=='fly'||t=='rakett'?5.5:4.6,vent:i*.035,v:new T.Vector3((Math.random()-.5)*4.4,1.4+Math.random()*3.2,2.2+Math.random()*3.4),r:new T.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(9),g:t=='blad'||t=='konfetti'?2.1:t=='sno'?3.6:t=='fly'||t=='rakett'||t=='hjerte'?0:6.4,rad:.14,f:Math.random()*6};
 if(fra){m.position.copy(fra);m.position.x+=(Math.random()-.5)*.6;o.v.set((Math.random()-.5)*.8,.9+Math.random()*.8,.5+Math.random()*.4);o.maks=2.4}else m.position.set(SX+(Math.random()-.5)*1.9,SY+(Math.random()-.5)*1.2,.3);
 if(t=='fly'||t=='rakett'){o.v.set((Math.random()-.5)*2,.5+Math.random()*1.2,2.6)}m.scale.setScalar(.01);m.visible=false;s.add(m);flygere.push(o)}
 while(flygere.length>90){const o=flygere.shift();s.remove(o.m)}};
const FW=new T.Vector3(0,0,1),OP=new T.Vector3(0,1,0),hj=new T.Vector3();
const flytt=d=>{flygere=flygere.filter(o=>{if((o.vent-=d)>0)return true;o.m.visible=true;o.liv+=d;const p=o.m.position;
 if(o.t=='fly'||o.t=='rakett'){const a=o.liv*1.5+o.f;hj.set(Math.cos(a)*3.1,.6+Math.sin(a*1.7)*.9+o.liv*.12,2.1+Math.sin(a)*1.9);o.v.lerp(hj.sub(p).multiplyScalar(1.7),d*2.2);p.addScaledVector(o.v,d);hj.copy(o.v).normalize();o.m.quaternion.slerp(new T.Quaternion().setFromUnitVectors(o.t=='fly'?FW:OP,hj),Math.min(1,d*7));if(o.t=='rakett')o.m.children[2].scale.y=.8+Math.random()*.7}
 else{o.v.y-=o.g*d;if(o.t=='blad'||o.t=='konfetti'||o.t=='sno'){o.v.y=Math.max(o.v.y,-1.1);o.v.x+=Math.sin(o.liv*3+o.f)*d*1.6;o.v.z*=1-d*.8}if(o.t=='hjerte')p.x+=Math.sin(o.liv*4+o.f)*d*.3;p.addScaledVector(o.v,d);
 if(p.y<GY+o.rad&&o.v.y<0){p.y=GY+o.rad;o.v.y*=o.t=='ball'?-.74:-.36;o.v.x*=.8;o.v.z*=.72;o.r.multiplyScalar(.55)}if(o.t!='hjerte'){o.m.rotation.x+=o.r.x*d;o.m.rotation.y+=o.r.y*d;o.m.rotation.z+=o.r.z*d}}
 const k=Math.min(1,o.liv*4.5)*Math.min(1,Math.max(0,(o.maks-o.liv)*2.2));o.m.scale.setScalar(Math.max(.001,k));if(o.liv>o.maks){s.remove(o.m);return false}return true})};
/* ---- plassering ---- */
let B=1,H=1,cxp=0,cyp=0,bredde=1;const AV=10.2,mal=()=>{const a=stue.getBoundingClientRect(),b=plass.getBoundingClientRect();B=Math.round(a.width);const smal=innerWidth<=860;H=Math.round(smal?b.bottom-a.top+26:a.height);cxp=b.left-a.left+b.width/2;cyp=b.top-a.top+b.height*.575;bredde=b.width;lerret.style.width=B+'px';lerret.style.height=H+'px';r.setSize(B,H,false)};
const kikk=()=>{/* TV-en (4,7 bred + luft) skal fylle plassholderen */const u=5.0;cam.fov=2*Math.atan(u*H/(2*AV*bredde))*180/Math.PI;cam.aspect=B/H;cam.setViewOffset(B,H,B/2-cxp,H/2-cyp,B,H);cam.updateProjectionMatrix()};
/* legg HTML-skjermen nøyaktig bak hullet */
const hj4=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>new T.Vector3(SX+a*(SB/2+.04),SY+b*(SH/2+.03),SZ)),W0=800,H0=600,P=new T.Vector3();
const legg=()=>{const q=hj4.map(v=>{P.copy(v).applyMatrix4(tv.matrixWorld).project(cam);return[(P.x+1)/2*B,(1-P.y)/2*H]});const[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,D=dx1*dy2-dx2*dy1,g=(dx3*dy2-dx2*dy3)/D,h=(dx1*dy3-dx3*dy1)/D;const a=x1-x0+g*x1,b=x3-x0+h*x3,d=y1-y0+g*y1,e=y3-y0+h*y3;
 skjerm.style.transform=`matrix3d(${a/W0},${d/W0},0,${g/W0},${b/H0},${e/H0},0,${h/H0},0,0,1,0,${x0},${y0},0,1)`};
/* ---- pekeren ---- */
let mx=0,my=0,harMus=false,fx=0,fy=0,kikkes=0,ned=null,over='';const ray=new T.Raycaster(),pk=new T.Vector2();
const treff=e=>{const a=lerret.getBoundingClientRect(),X=e.clientX-a.left,Y=e.clientY-a.top;if(X<0||Y<0||X>a.width||Y>a.height)return'';pk.set(X/a.width*2-1,1-Y/a.height*2);ray.setFromCamera(pk,cam);const h=ray.intersectObjects(klikk,false)[0];return h?h.object.userData.k:''};
addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){harMus=true;mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;if(e.target==lerret){over=treff(e);lerret.style.cursor=over?'pointer':''}else over=''}else if(ned){mx=Math.max(-1,Math.min(1,ned.mx+(e.clientX-ned.x)/160));kikkes=2.5}},{passive:true});
lerret.onpointerdown=e=>{ned={x:e.clientX,y:e.clientY,k:treff(e),mx}};lerret.onpointercancel=()=>ned=null;
let lampePa=1,lampeV=1,purr=0;
lerret.onpointerup=e=>{if(!ned)return;const dx=e.clientX-ned.x,dy=e.clientY-ned.y,k=ned.k;ned=null;if(k=='skjerm'&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))return TV.steg(dx<0?1:-1);if(Math.hypot(dx,dy)>12)return;
 if(k=='skjerm')TV.trykk();if(k=='kanal')TV.steg(1);if(k=='lyd')$('lyd').click();if(k=='strom')TV.strom(!TV.pa);if(k=='lampe'){lampePa=lampePa?0:1;TV.fx&&TV.fx(lampePa?'hopp':'glid')}if(k=='katt'){purr=1.8;katt.getWorldPosition(senter);senter.y+=.6;senter.z+=.4;spytt('hjerte',7,senter);TV.mal&&TV.mal()}};
/* ---- hendelser fra TV-en ---- */
let dult=0,blink=0,kv=0,lv=0,stem=STEM[0],vF=new T.Color('#fff'),sF=new T.Color('#ffc46a');
const settStem=n=>{stem=STEM[n]||STEM[0]};
TV.zap=(k,start)=>{settStem(k.n);kv-=Math.PI*2/11;if(start)return;dult=.35;blink=1;spytt(stem[0],k.n==5?14:26)};
TV.ny=k=>{dult=.12;spytt(stem[0],k.n==5?6:12)};
TV.av=p=>{blink=1};
/* ---- i gang ---- */
stue.prepend(lerret);const panel=plass.querySelector('.panel');stue.insertBefore(skjerm,lerret);document.querySelector('.fjern .bred').append($('lyd'),$('strom'));
const hint=document.createElement('p');hint.className='hint3d';hint.textContent='Vri på knappene, trykk på skjermen og prøv lampa';plass.append(hint);
document.documentElement.classList.add('d3');settStem(TV.na.n);vF.set(stem[1]);sF.set(stem[2]);mal();new ResizeObserver(mal).observe(stue);
let treg=.02,antall=0,niva=0,synlig=true,inn=rolig?1:0,for0=performance.now();new IntersectionObserver(e=>{synlig=e[0].isIntersecting;for0=performance.now()}).observe(lerret);
const c1=new T.Color(),glatt=(a,b,k,d)=>a+(b-a)*(1-Math.exp(-k*d));
const ramme=nu=>{const ekte=(nu-for0)/1000,d=Math.min(.1,Math.max(0,ekte));for0=nu;tid+=d;if(ekte>0&&ekte<1){treg=treg*.95+ekte*.05;if(++antall>70&&treg>.04&&niva<2){niva++;antall=0;treg=.02;r.setPixelRatio(niva==1?1:.75);mal();if(niva==2){hoved.castShadow=false}}}const film=TV.na.film||TV.radio(),disk=TV.pa&&TV.na.n==99;
 inn=Math.min(1,inn+d/1.7);const ie=1-(1-inn)**3;kikkes-=d;
 let zx=mx,zy=my;if(rolig){zx=zy=0}else if(!harMus&&kikkes<0){zx=Math.sin(tid*.5)*.62;zy=Math.sin(tid*.37)*.4}
 fx=glatt(fx,zx,4,d);fy=glatt(fy,zy,4,d);dult*=Math.exp(-5*d);blink*=Math.exp(-7*d);
 const th=fx*.5+(1-ie)*-.75,ph=.035-fy*.17+(1-ie)*.35,av=AV*(film?.95:1)*(1+(1-ie)*.9);cam.position.set(Math.sin(th)*Math.cos(ph)*av,Math.sin(ph)*av,Math.cos(th)*Math.cos(ph)*av-.35);cam.position.y=Math.max(cam.position.y,GY+.4);cam.lookAt(0,-.12,-.35);kikk();
 tv.rotation.z=Math.sin(tid*46)*.02*dult;tv.position.set(Math.sin(tid*61)*.05*dult,Math.abs(Math.sin(tid*30))*.07*dult,0);
 kanalK.rotation.z=glatt(kanalK.rotation.z,kv,9,d);lydK.rotation.z=glatt(lydK.rotation.z,TV.lyd?-2.1:0,9,d);strK.position.z=.04-(TV.pa?.03:0);led.material.emissiveIntensity=TV.pa?3:0;
 pinner.forEach((p,i)=>p.rotation.z=(i?-1:1)*.62+Math.sin(tid*(i?17:14))*.16*dult+Math.sin(tid*.8+i)*.012);
 /* stemning */const mork=film?.32:1;lampeV=glatt(lampeV,lampePa*(film?.35:1),5,d);vF.lerp(c1.set(stem[1]),1-Math.exp(-3*d));sF.lerp(c1.set(stem[2]),1-Math.exp(-4*d));veggM.color.copy(vF).multiplyScalar(.8);himmel.intensity=glatt(himmel.intensity,.95*mork,3,d);hoved.intensity=glatt(hoved.intensity,190*(film?.22:1),3,d);glod.intensity=15*lampeV;skj.material.emissiveIntensity=.08+1.05*lampeV;skinn.color.copy(sF);skinn.intensity=TV.pa?(film?22:9)+blink*60+Math.sin(tid*13)*Math.sin(tid*7.3)*1.6:0;
 glassM.uniforms.blink.value=blink;glassM.uniforms.lys.value=film?.55:1;
 /* disko */disko.position.y=glatt(disko.position.y,disk?2.35:7.5,2.2,d);disko.rotation.y=tid*.8;const dk=Math.max(0,1-(disko.position.y-2.35)/2);flekker.forEach((q,i)=>{q.material.opacity=dk*.5;q.visible=dk>.01;const a=i*2.399+tid*.42;q.position.x=((i*1.37+tid*.55)%18)-9;q.position.y=Math.sin(a)*2.6+1.6});
 /* katten */const mv=harMus&&!rolig?mx:Math.sin(tid*.6)*.5,mh=harMus&&!rolig?my:0;purr=Math.max(0,purr-d);hodeK.rotation.y=glatt(hodeK.rotation.y,mv*.75+.15,3,d);hodeK.rotation.x=glatt(hodeK.rotation.x,(purr?-.3:.05)+mh*.3,3,d);hodeK.rotation.z=glatt(hodeK.rotation.z,purr?.25*Math.sin(tid*5):Math.sin(tid*.4)*.05,5,d);const bl=(tid%4.3<.13)||purr>.1;oyne.forEach(([e,p,x])=>{e.scale.y=bl?.12:1;p.visible=!bl;p.position.x=x+mv*.014});kropp.scale.y=.33+Math.sin(tid*(purr?22:1.7))*(purr?.006:.011);katt.position.y=1.54+dult*.28*Math.abs(Math.sin(tid*9));
 hale.forEach((q,i)=>{const k=i/29,sv=Math.sin(tid*1.6-k*2.2)*(.08+k*.34)+(purr?Math.sin(tid*7-k*3)*.1*k:0);if(k<.4){const u=k/.4;q.position.set(.56+u*.22,.2-.03*u,.05+u*.72)}else{const u=(k-.4)/.6;q.position.set(.78+sv*u,.17-u*1.0+u*u*.12,.77+Math.sin(u*2.2)*.09+u*u*.12)}});
 /* pynt */blader.forEach(([b,a,i])=>b.rotation.x=a+Math.sin(tid*.9+i)*.02+dult*.06*Math.sin(tid*20+i));lb.forEach((q,i)=>{const a=(tid*.12+i*.21)%1;q.position.y=1.68+Math.sin(a*Math.PI)*.56;q.position.x=Math.sin(tid*.5+i*2)*.05;q.scale.set(1,1+Math.sin(tid+i)*.3,1)});stov.rotation.y=Math.sin(tid*.05)*.2;stov.position.y=Math.sin(tid*.2)*.2;
 flytt(d);tv.updateMatrixWorld(true);cam.updateMatrixWorld(true);r.render(s,cam);legg()};
const gaa=nu=>{requestAnimationFrame(gaa);if(synlig&&!document.hidden)ramme(nu)};ramme(performance.now());requestAnimationFrame(gaa);
setTimeout(()=>{FLYR=true;spytt('popkorn',54);FLYR=false},1300);
}
