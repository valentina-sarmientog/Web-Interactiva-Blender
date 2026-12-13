/*
  Visor 3D autónomo para abrir index.html con doble clic.
  No utiliza módulos, CDN, WebGL ni servidor local.
  Dibuja una escena 3D didáctica en Canvas 2D y permite orbitar/zoom.
*/
(() => {
  const viewport = document.getElementById('blenderViewport');
  if (!viewport) return;

  const loading = document.getElementById('viewportLoading');
  const fallback = document.getElementById('viewportFallback');
  if (fallback) fallback.hidden = true;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-label', 'Objeto tridimensional interactivo');
  viewport.insertBefore(canvas, viewport.querySelector('.viewport-hint'));
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    if (loading) loading.textContent = 'Tu navegador no permite mostrar el visor gráfico.';
    return;
  }

  const state = {
    geometry: 'cube', color: '#8878ed', transform: 'position', modifier: 'none',
    values: [0, 0, 0], wire: false, vertices: false, axes: true,
    yaw: -0.72, pitch: 0.48, zoom: 1, dragging: false, lastX: 0, lastY: 0
  };
  const names = { cube: 'Cubo', sphere: 'Esfera', cylinder: 'Cilindro', torus: 'Toro', cone: 'Cono' };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function resize() {
    const rect = viewport.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function baseMesh(type) {
    const v = [], f = [];
    if (type === 'cube') {
      v.push([-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]);
      f.push([0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]);
    } else if (type === 'sphere') {
      const rows = 12, cols = 20;
      for (let r=0;r<=rows;r++) { const p=Math.PI*r/rows; for(let c=0;c<cols;c++){const t=2*Math.PI*c/cols;v.push([Math.sin(p)*Math.cos(t),Math.cos(p),Math.sin(p)*Math.sin(t)]);} }
      for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){const a=r*cols+c,b=r*cols+(c+1)%cols,d=(r+1)*cols+c,e=(r+1)*cols+(c+1)%cols;f.push([a,d,e,b]);}
    } else if (type === 'cylinder' || type === 'cone') {
      const n=32;
      for(let y=0;y<2;y++) for(let i=0;i<n;i++){const a=2*Math.PI*i/n,rad=type==='cone'&&y===1?0.001:0.86;v.push([Math.cos(a)*rad,y?1:-1,Math.sin(a)*rad]);}
      for(let i=0;i<n;i++){const j=(i+1)%n;f.push([i,j,n+j,n+i]);}
      f.push(Array.from({length:n},(_,i)=>i)); f.push(Array.from({length:n},(_,i)=>n+i));
    } else if (type === 'torus') {
      const major=28, minor=12;
      for(let i=0;i<major;i++) for(let j=0;j<minor;j++){const a=2*Math.PI*i/major,b=2*Math.PI*j/minor,r=0.66+0.27*Math.cos(b);v.push([r*Math.cos(a),0.27*Math.sin(b),r*Math.sin(a)]);}
      for(let i=0;i<major;i++) for(let j=0;j<minor;j++){const a=i*minor+j,b=i*minor+(j+1)%minor,c=((i+1)%major)*minor+(j+1)%minor,d=((i+1)%major)*minor+j;f.push([a,b,c,d]);}
    }
    return { vertices:v, faces:f };
  }

  function transformPoint(p, copyOffset=0) {
    let [x,y,z]=p;
    const [a,b,c]=state.values;
    if(state.transform==='scale'){x*=a;y*=b;z*=c;}
    if(state.transform==='rotation'){
      const rx=a*Math.PI/180, ry=b*Math.PI/180, rz=c*Math.PI/180;
      let yy=y*Math.cos(rx)-z*Math.sin(rx), zz=y*Math.sin(rx)+z*Math.cos(rx); y=yy;z=zz;
      let xx=x*Math.cos(ry)+z*Math.sin(ry); zz=-x*Math.sin(ry)+z*Math.cos(ry);x=xx;z=zz;
      xx=x*Math.cos(rz)-y*Math.sin(rz); yy=x*Math.sin(rz)+y*Math.cos(rz);x=xx;y=yy;
    } else if(state.transform==='position'){x+=a;y+=b;z+=c;}
    return [x+copyOffset,y,z];
  }

  function project(p, w, h) {
    const cy=Math.cos(state.yaw), sy=Math.sin(state.yaw), cp=Math.cos(state.pitch), sp=Math.sin(state.pitch);
    const x=p[0]*cy-p[2]*sy, z=p[0]*sy+p[2]*cy;
    const y=p[1]*cp-z*sp, depth=p[1]*sp+z*cp;
    const scale=Math.min(w,h)*0.31*state.zoom;
    const perspective=5/(5+depth*0.12);
    return {x:w/2+x*scale*perspective,y:h/2-y*scale*perspective,depth};
  }

  function drawObject(type, offset, w, h, opacity=1) {
    const mesh=baseMesh(type);
    const pts=mesh.vertices.map(p=>project(transformPoint(p,offset),w,h));
    const faces=mesh.faces.map(face=>({face,depth:face.reduce((s,i)=>s+pts[i].depth,0)/face.length})).sort((a,b)=>a.depth-b.depth);
    faces.forEach(({face},index)=>{
      const p0=pts[face[0]]; if(!p0) return;
      ctx.beginPath(); ctx.moveTo(p0.x,p0.y);
      face.slice(1).forEach(i=>ctx.lineTo(pts[i].x,pts[i].y)); ctx.closePath();
      const shade=0.72+(index%5)*0.055;
      ctx.globalAlpha=opacity;
      ctx.fillStyle=shadeColor(state.color,shade);
      ctx.fill();
      ctx.strokeStyle=state.wire||state.modifier==='wire'?'#211d35':'rgba(255,255,255,.24)';
      ctx.lineWidth=state.wire||state.modifier==='wire'?1.25:0.7;
      ctx.stroke();
    });
    if(state.vertices){
      ctx.globalAlpha=1; ctx.fillStyle='#ffad8e';
      pts.forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,3.3,0,Math.PI*2);ctx.fill();});
    }
  }

  function shadeColor(hex,factor){
    const n=parseInt(hex.replace('#',''),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
    const rr=Math.min(255,Math.round(r*factor)),gg=Math.min(255,Math.round(g*factor)),bb=Math.min(255,Math.round(b*factor));
    return `rgb(${rr},${gg},${bb})`;
  }

  function drawAxes(w,h){
    if(!state.axes)return;
    const origin=project([0,-1.35,0],w,h), ends=[[1.25,-1.35,0],[0,-1.35,1.25],[0,0.0,0]].map(p=>project(p,w,h));
    const colors=['#f07878','#70cfa1','#7ea8f5'], labels=['X','Y','Z'];
    ends.forEach((p,i)=>{ctx.beginPath();ctx.moveTo(origin.x,origin.y);ctx.lineTo(p.x,p.y);ctx.strokeStyle=colors[i];ctx.lineWidth=2;ctx.stroke();ctx.fillStyle=colors[i];ctx.font='bold 12px sans-serif';ctx.fillText(labels[i],p.x+4,p.y-4);});
  }

  function draw(){
    if(!ctx || !canvas.width)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    ctx.clearRect(0,0,w,h);
    const grad=ctx.createRadialGradient(w*.5,h*.42,10,w*.5,h*.5,Math.max(w,h)*.7);
    grad.addColorStop(0,'#34394b');grad.addColorStop(1,'#191b25');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    // Suelo en perspectiva
    ctx.save();ctx.strokeStyle='rgba(180,174,220,.13)';ctx.lineWidth=1;
    for(let i=-6;i<=6;i++){
      const a=project([-6,-1.08,i],w,h),b=project([6,-1.08,i],w,h),c=project([i,-1.08,-6],w,h),d=project([i,-1.08,6],w,h);
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.beginPath();ctx.moveTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.stroke();
    }ctx.restore();
    drawAxes(w,h);
    if(state.modifier==='array'){
      drawObject(state.geometry,-1.7,w,h,.95);drawObject(state.geometry,0,w,h,1);drawObject(state.geometry,1.7,w,h,.95);
    } else if(state.modifier==='subdivision' && state.geometry==='cube'){
      drawObject('sphere',0,w,h,1);
    } else drawObject(state.geometry,0,w,h,1);
    ctx.globalAlpha=1;
  }

  function setView(view){
    const views={front:[0,0],side:[Math.PI/2,0],top:[0,1.48],iso:[-.72,.48]};
    if(views[view]) [state.yaw,state.pitch]=views[view];
    document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));draw();
  }
  function syncName(){const el=document.getElementById('labObjectName');if(el)el.textContent=`${names[state.geometry]} · Modo Objeto`;}
  function updateTransform(){state.values=['labX','labY','labZ'].map(id=>Number(document.getElementById(id).value));['labX','labY','labZ'].forEach((id,i)=>{const out=document.getElementById(id+'Value');if(out)out.textContent=state.values[i];});draw();}
  function setTransform(type){
    state.transform=type;
    const labels={position:'Desplaza el objeto en los ejes X, Y y Z.',rotation:'Gira el objeto alrededor de cada eje, en grados.',scale:'Cambia el tamaño del objeto en cada eje.'};
    const help=document.getElementById('transformHelp');if(help)help.textContent=labels[type];
    document.querySelectorAll('[data-transform]').forEach(b=>b.classList.toggle('active',b.dataset.transform===type));
    ['labX','labY','labZ'].forEach(id=>{const el=document.getElementById(id);if(type==='rotation'){el.min=-180;el.max=180;el.step=5;el.value=0;}else if(type==='scale'){el.min=.2;el.max=2.5;el.step=.1;el.value=1;}else{el.min=-2;el.max=2;el.step=.1;el.value=0;}});updateTransform();
  }

  document.getElementById('labGeometry')?.addEventListener('change',e=>{state.geometry=e.target.value;syncName();draw();});
  document.getElementById('labColor')?.addEventListener('input',e=>{state.color=e.target.value;draw();});
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
  document.querySelectorAll('[data-transform]').forEach(b=>b.addEventListener('click',()=>setTransform(b.dataset.transform)));
  ['labX','labY','labZ'].forEach(id=>document.getElementById(id)?.addEventListener('input',updateTransform));
  document.getElementById('labWireframe')?.addEventListener('change',e=>{state.wire=e.target.checked;draw();});
  document.getElementById('labVertices')?.addEventListener('change',e=>{state.vertices=e.target.checked;draw();});
  document.getElementById('labAxes')?.addEventListener('change',e=>{state.axes=e.target.checked;draw();});
  document.getElementById('labModifier')?.addEventListener('change',e=>{state.modifier=e.target.value;const d={none:'El objeto conserva su geometría original.',subdivision:'Representación didáctica suavizada de la superficie.',wire:'Se resaltan las aristas para observar la estructura de la malla.',array:'Se muestran tres copias alineadas para representar Array.',solidify:'Se representa visualmente una pieza con mayor grosor.'};const el=document.getElementById('modifierDescription');if(el)el.textContent=d[state.modifier];draw();});
  document.getElementById('resetTransform')?.addEventListener('click',()=>{setTransform(state.transform);state.modifier=document.getElementById('labModifier')?.value||'none';draw();});

  canvas.addEventListener('pointerdown',e=>{state.dragging=true;state.lastX=e.clientX;state.lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(!state.dragging)return;const dx=e.clientX-state.lastX,dy=e.clientY-state.lastY;state.lastX=e.clientX;state.lastY=e.clientY;state.yaw+=dx*.008;state.pitch=clamp(state.pitch+dy*.008,-1.52,1.52);draw();});
  canvas.addEventListener('pointerup',()=>state.dragging=false);canvas.addEventListener('pointercancel',()=>state.dragging=false);
  canvas.addEventListener('wheel',e=>{e.preventDefault();state.zoom=clamp(state.zoom*(e.deltaY>0?.9:1.1),.45,2.3);draw();},{passive:false});
  window.addEventListener('resize',resize);
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(viewport);
  setTransform('position');syncName();resize();if(loading)loading.remove();
})();
