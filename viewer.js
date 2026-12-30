// Shows one CAD model exported from SolidWorks. Drag or use the arrow keys to turn it.
// el: .view element, src: model json, o: {yaw, pitch, fit, tick(parts,dt), setup(parts)}
async function cadView(el,src,o){
  const T=THREE,data=await (await fetch(src)).json(),mats={},geos=[];
  const unzip=async b=>new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  for(const p of data.parts){const gs=[];for(const g of p.g){
    const u=await unzip(g.b),n=g.n,pos=new Float32Array(n*3),nor=new Int8Array(n*3),idx=new Uint32Array(g.t);
    for(let k=0;k<3;k++){let v=0;for(let i=0;i<n;i++){const q=2*(k*n+i);v=(v+u[q]+u[q+1]*256)&65535;pos[i*3+k]=p.o[k]+v*p.s;nor[i*3+k]=(u[6*n+k*n+i]<<24>>24)*2}}
    let v=0,b=9*n,t=g.t;for(let i=0;i<t;i++){v+=u[b+i]|u[b+t+i]<<8|u[b+2*t+i]<<16|u[b+3*t+i]<<24;idx[i]=v}
    const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(nor,3,true));G.setIndex(new T.BufferAttribute(idx,1));
    mats[g.c]=mats[g.c]||new T.MeshStandardMaterial({color:new T.Color(g.c).convertSRGBToLinear(),roughness:.55,metalness:.12,side:T.DoubleSide});gs.push([G,mats[g.c]])}geos.push(gs)}
  const root=new T.Group(),parts=data.inst.map(([i,m])=>{const a=new T.Group(),s=new T.Group();a.matrixAutoUpdate=false;a.matrix.fromArray(m);a.add(s);for(const [g,t] of geos[i])s.add(new T.Mesh(g,t));root.add(a);return s});
  const box=new T.Box3().setFromObject(root),c=box.getCenter(new T.Vector3()),R=box.getSize(new T.Vector3()).length()/2;root.position.sub(c);
  const spin=new T.Group();spin.add(root);const scene=new T.Scene();scene.add(spin,new T.HemisphereLight('#ffffff','#8a7f6a',.55));
  const L=(x,y,z,i)=>{const l=new T.DirectionalLight('#fff',i);l.position.set(x,y,z);scene.add(l)};L(3,5,4,.8);L(-5,2,3,.22);L(0,3,-5,.35);
  const cam=new T.PerspectiveCamera(26,1,R/50,R*20),gl=new T.WebGLRenderer({antialias:true,alpha:true});gl.outputEncoding=T.sRGBEncoding;gl.setPixelRatio(Math.min(devicePixelRatio||1,2));
  const cv=gl.domElement;let yaw=o.yaw,pitch=o.pitch,zoom=1,dirty=true,seen=false,last=0,intro=1,go=false,first=true;
  const size=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;gl.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true};
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const show=()=>{dirty=false;const k=R*o.fit*Math.max(1,1.45/cam.aspect)/zoom;spin.rotation.set(0,yaw+intro*1.7,0);cam.position.set(0,Math.sin(pitch)*k,Math.cos(pitch)*k);cam.lookAt(0,0,0);gl.render(scene,cam)};
  const draw=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;if(first&&cv.width>300&&!seen){first=false;show()}if(seen){if(still)intro=0;if(go&&intro>.002){intro*=Math.exp(-dt*1.9);dirty=true}if(o.tick&&!still){o.tick(parts,dt);dirty=true}
    if(dirty)show()}requestAnimationFrame(draw)};
  const turn=(a,b)=>{yaw+=a;pitch=Math.max(-.5,Math.min(1.5,pitch+b));dirty=true},mag=f=>{zoom=Math.max(.6,Math.min(5,zoom*f));dirty=true};
  let px,py,on=false;cv.onpointerdown=e=>{on=true;px=e.clientX;py=e.clientY;cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(on){turn((e.clientX-px)*.008,e.pointerType=='touch'?0:(e.clientY-py)*.006);px=e.clientX;py=e.clientY}};cv.onpointerup=cv.onpointercancel=()=>on=false;
  cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label',el.dataset.name+', 3D model. Use the arrow keys to turn it.');
  cv.onkeydown=e=>{const k={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(k){turn(...k);e.preventDefault()}};
  const io=new IntersectionObserver(e=>{const x=e[e.length-1];seen=x.isIntersecting;go=go||x.intersectionRatio>.3;dirty=true},{threshold:[0,.31]});io.observe(el);const ro=new ResizeObserver(size);ro.observe(el);size();
  el.append(cv);el.classList.add('live');requestAnimationFrame(draw);
  return{parts,mag,turn,redraw(){dirty=true},reset(){yaw=o.yaw;pitch=o.pitch;zoom=1;intro=0;dirty=true}}
}
