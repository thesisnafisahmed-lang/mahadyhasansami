// Small flying game: the drone waters a dry rice field. It flies itself until the visitor takes over.
function droneGame(cv,ui){
  const g=cv.getContext('2d'),img=new Image(),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const GAP=24,N=110,WW=GAP*N,ROWS=6,mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t|0),rgb=a=>`rgb(${a})`,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
  let W=0,H=0,S=1,wet=new Float32Array(N),d={x:260,y:0,vx:0,vy:0,a:0},cam=0,drops=[],splash=[],auto=true,dir=1,aim=null,keys={},t=0,last=0,small=false,emit=0,seen=false,done=0,start=0,score=-1;
  const size=()=>{W=cv.clientWidth;H=cv.clientHeight;if(!W)return;const r=Math.min(devicePixelRatio||1,2);cv.width=W*r;cv.height=H*r;g.setTransform(r,0,0,r,0,0);small=W<560;S=H*(small?.42:.5)/655;if(!d.y)d.y=H*.3;draw()};
  const horizon=()=>H*.56,ground=k=>horizon()+(H-horizon())*(.1+.9*Math.pow((k+1)/ROWS,1.35));
  const dry=()=>{wet.fill(0);done=0;start=0;score=-1;ui.msg('')};
  function step(dt){
    t+=dt;const half=655*S/2;let ax=0,ay=0;
    if(auto){ // go to the driest side, end to end
      if(d.x>WW-half*.12)dir=-1;if(d.x<half*.12)dir=1;ax=dir*330;ay=(H*(small?.35:.29)+Math.sin(t*.9)*H*.035-d.y)*7}
    else{const l=keys.ArrowLeft,r=keys.ArrowRight;
      if(aim&&!l&&!r){ax=clamp((aim.x+cam-d.x)*5,-900,900);ay=clamp((aim.y-d.y)*6,-600,600)}else{ax=((r?1:0)-(l?1:0))*820;ay=((keys.ArrowDown?1:0)-(keys.ArrowUp?1:0))*620}}
    d.vx=(d.vx+ax*dt)*Math.exp(-dt*2);d.vy=(d.vy+ay*dt)*Math.exp(-dt*2.6);d.x+=d.vx*dt;d.y+=d.vy*dt;
    if(d.x<half*.1||d.x>WW-half*.1){d.x=clamp(d.x,half*.1,WW-half*.1);d.vx=0}d.y=clamp(d.y,H*(small?.33:.22),H*.38);
    d.a+=(clamp(d.vx/1500,-.17,.17)-d.a)*Math.min(1,dt*6);cam+=(clamp(d.x-W/2+d.vx*.25,0,Math.max(0,WW-W))-cam)*Math.min(1,dt*3.5);
    // spray leaves the nozzle under the tray
    const nx=d.x-Math.sin(d.a)*272*S-8*S,ny=d.y+Math.cos(d.a)*272*S;
    emit+=dt*300;for(;emit>=1;emit--){const f=Math.random()-.5;drops.push({x:nx,y:ny,vx:d.vx*.55+f*H*.62,vy:H*(.55+Math.random()*.25),k:Math.random()*ROWS|0})}
    for(const p of drops){p.vy+=H*1.3*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const y=ground(p.k)-H*.05;
      if(p.y>y){p.hit=1;const c=p.x/GAP|0;for(let j=-1;j<2;j++)if(c+j>=0&&c+j<N)wet[c+j]=Math.min(1,wet[c+j]+(j?.012:.03));if(Math.random()<.35)splash.push({x:p.x,y,l:.35,k:p.k})}}
    drops=drops.filter(p=>!p.hit);for(const s of splash)s.l-=dt;splash=splash.filter(s=>s.l>0);
    let n=0;for(const w of wet)if(w>.55)n++;const pc=Math.round(n/N*100);if(!start&&pc>0)start=t;if(pc!=score){score=pc;ui.score(pc)}
    if(pc==100&&!done){done=t;ui.msg(auto?'The whole field is green.':`Whole field watered in ${Math.round(t-start)} seconds.`)}
    if(done&&auto&&t-done>5)dry();
  }
  const tree=(x,y,s)=>{g.beginPath();g.arc(x,y-s*.6,s*.55,0,7);g.arc(x-s*.45,y-s*.35,s*.42,0,7);g.arc(x+s*.5,y-s*.36,s*.4,0,7);g.fill();g.fillRect(x-s,y-s*.3,s*2,s*.32)};
  const palm=(x,y,s)=>{g.lineWidth=s*.07;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+s*.1,y-s*.6,x+s*.04,y-s*1.2);g.stroke();for(let i=0;i<7;i++){const a=-2.9+i*.45;g.beginPath();g.moveTo(x+s*.04,y-s*1.2);g.quadraticCurveTo(x+Math.cos(a)*s*.35,y-s*1.38+Math.sin(a)*s*.25,x+Math.cos(a)*s*.6,y-s*1.05+Math.sin(a)*s*.22);g.stroke()}};
  function draw(){
    if(!W)return;const hz=horizon();let q=g.createLinearGradient(0,0,0,hz);q.addColorStop(0,'#c9b7b0');q.addColorStop(.45,'#f0b48f');q.addColorStop(1,'#fbdca6');g.fillStyle=q;g.fillRect(0,0,W,hz+2);
    const sx=W*.2-cam*.03,sy=hz-H*.13;q=g.createRadialGradient(sx,sy,0,sx,sy,H*.42);q.addColorStop(0,'#fff3c4');q.addColorStop(.1,'#ffdf96');q.addColorStop(1,'#ffdf9600');g.fillStyle=q;g.fillRect(0,0,W,hz);g.fillStyle='#fff7dc';g.beginPath();g.arc(sx,sy,H*.05,0,7);g.fill();
    g.fillStyle='#fff3dd66';for(let i=0;i<6;i++){const w=H*(.3+rnd(i)*.4),x=((i*310-cam*.08+t*5)%(W+700)+W+700)%(W+700)-350,y=H*(.07+rnd(i+9)*.24);g.beginPath();g.ellipse(x,y,w*.6,H*.012,0,0,7);g.ellipse(x+w*.15,y-H*.013,w*.33,H*.014,0,0,7);g.fill()}
    // far trees and village move slower than the field
    g.fillStyle='#8a7a6b';for(let i=0;i<70;i++){const x=i*46-cam*.16;if(x>-60&&x<W+60)tree(x,hz+2,H*(.035+rnd(i)*.03))}
    for(let i=0;i<34;i++){const x=i*88-cam*.3,s=H*(.055+rnd(i+40)*.04);if(x<-90||x>W+90)continue;
      if(i%7==3){g.fillStyle='#d9c8a6';g.fillRect(x-s*.7,hz-s*.65,s*1.4,s*.68);g.fillStyle='#bf4329';g.beginPath();g.moveTo(x-s*.95,hz-s*.6);g.lineTo(x-s*.6,hz-s*1.05);g.lineTo(x+s*.6,hz-s*1.05);g.lineTo(x+s*.95,hz-s*.6);g.fill();g.fillStyle='#14343b';g.fillRect(x-s*.12,hz-s*.42,s*.26,s*.45)}
      else if(i%5==1){g.strokeStyle='#3f5a4c';palm(x,hz+3,s*1.5)}else{g.fillStyle='#4f6a55';tree(x,hz+3,s)}}
    const px=d.x-cam,c0=Math.max(0,(cam/GAP|0)-2),c1=Math.min(N-1,((cam+W)/GAP|0)+2);
    g.fillStyle='#cfae72';g.fillRect(0,hz,W,H-hz);for(let c=c0;c<=c1;c++)if(wet[c]>.02){g.fillStyle=`rgba(94,104,52,${wet[c]*.85})`;{const a=Math.round(c*GAP-cam);g.fillRect(a,hz,Math.round((c+1)*GAP-cam)-a,H-hz)}}
    // rice, back row first; blades bend away from the rotor wind
    for(let k=0;k<ROWS;k++){const y=ground(k),h0=H*(.045+k*.021);
      if(k==3){g.fillStyle='#14343b30';g.beginPath();g.ellipse(px,y,250*S,H*.018,0,0,7);g.fill()}
      g.lineWidth=1.3+k*.35;g.lineCap='round';
      for(let c=c0;c<=c1;c++){const w=wet[c],r=rnd(c*7+k*31),x=(c+(k%2)*.5+r*.5)*GAP-cam,dx=x-px,wind=Math.exp(-(dx*dx)/(H*H*.07))*Math.sign(dx||1)*.75,sway=Math.sin(t*1.7+c*.5+k)*.09+wind+(1-w)*(r-.5)*.7,h=h0*(.62+w*.5+r*.12),sh=.82+k*.036;
        g.strokeStyle=rgb(mix([190,146,74],[62+r*34|0,134+r*26|0,54],w).map(v=>v*sh|0));g.beginPath();for(let b=-2;b<3;b++){const e=sway+b*.24;g.moveTo(x+b*1.6,y);g.quadraticCurveTo(x+b*2.2,y-h*.6,x+b*2+Math.sin(e)*h,y-Math.cos(e)*h)}g.stroke();
        if(w>.8&&r>.45){g.fillStyle='#f0cf6d';g.beginPath();g.ellipse(x+Math.sin(sway)*h,y-Math.cos(sway)*h,1.4+k*.25,3+k*.5,sway,0,7);g.fill()}}
      g.strokeStyle='#ffffffcc';g.lineWidth=1.4;for(const s of splash)if(s.k==k){const u=1-s.l/.35;g.beginPath();g.ellipse(s.x-cam,s.y,2+u*8,1+u*2.5,0,3.3,6.1);g.stroke()}
      g.strokeStyle='#f3fbffdd';g.lineWidth=1.6;g.beginPath();for(const p of drops)if(p.k==k){g.moveTo(p.x-cam,p.y);g.lineTo(p.x-cam-p.vx*.016,p.y-p.vy*.016)}g.stroke()}
    // the drone photo, with live rotors
    g.save();g.translate(px,d.y+Math.sin(t*3.1)*H*.006);g.rotate(d.a);g.scale(S,S);
    const n=[-8,272],m=g.createLinearGradient(0,n[1],0,n[1]+230);m.addColorStop(0,'#ffffffb0');m.addColorStop(1,'#ffffff00');g.fillStyle=m;g.beginPath();g.moveTo(n[0]-3,n[1]);g.lineTo(n[0]+3,n[1]);g.lineTo(n[0]+105,n[1]+230);g.lineTo(n[0]-105,n[1]+230);g.fill();
    const rot=(x,y,R,ph)=>{g.fillStyle='#14343b26';g.beginPath();g.ellipse(x,y,R,R*.1,0,0,7);g.fill();g.fillStyle='#1d2628b0';const c=Math.cos(t*47+ph)*R;g.beginPath();g.ellipse(x,y,Math.abs(c)+6,R*.045,0,0,7);g.fill()};
    rot(-189,-123,92,1);rot(116,-123,92,2);if(img.complete&&img.naturalWidth)g.drawImage(img,-327.5,-327.5,655,655);rot(-290,-69,112,0);rot(293,-69,112,3);g.restore();
  }
  const loop=n=>{const dt=Math.min(.04,(n-last)/1000);last=n;if(seen&&(!still||!auto)){step(dt);draw()}requestAnimationFrame(loop)};
  const take=()=>{if(auto){auto=false;dry();ui.auto(false)}},at=e=>{const r=cv.getBoundingClientRect();aim={x:e.clientX-r.left,y:e.clientY-r.top-H*.05}};
  cv.onpointerdown=e=>{take();at(e);cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(e.buttons||(!auto&&e.pointerType=='mouse'))at(e)};cv.onpointerup=cv.onpointercancel=e=>{if(e.pointerType!='mouse')aim=null};cv.onpointerleave=()=>aim=null;
  cv.onkeydown=e=>{if(e.key.startsWith('Arrow')){take();aim=null;keys[e.key]=1;e.preventDefault()}};cv.onkeyup=e=>delete keys[e.key];cv.onblur=()=>keys={};
  const hold=(b,k)=>{b.onpointerdown=e=>{take();aim=null;keys[k]=1;b.setPointerCapture(e.pointerId)};b.onpointerup=b.onpointercancel=()=>delete keys[k];b.onkeydown=e=>{if(e.key==' '||e.key=='Enter'){take();aim=null;keys[k]=1;e.preventDefault()}};b.onkeyup=b.onblur=()=>delete keys[k];b.oncontextmenu=e=>e.preventDefault()};
  hold(ui.left,'ArrowLeft');hold(ui.right,'ArrowRight');ui.again.onclick=()=>dry();ui.fly.onclick=()=>{if(auto)take();else{auto=true;aim=null;keys={};dry();ui.auto(true)}};
  const io=new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting});io.observe(cv);const ro=new ResizeObserver(size);ro.observe(cv);img.onload=draw;img.src='drone.webp';for(let i=0;i<22;i++)wet[i]=still?1:0;size();requestAnimationFrame(loop);
}
