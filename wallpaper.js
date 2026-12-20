// Sfondo Home: indaco con luci morbide che si muovono in profondità, kettlebell che fluttua,
// parallasse col giroscopio. Nessun puntino.
export function mountWallpaper(host,opts={}){
  const cv=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
  host.appendChild(cv);const g=cv.getContext('2d');
  const img=new Image();img.src=opts.object||'img/kettlebell.png';
  let tilt={x:0,y:0},sm={x:0,y:0},t0=performance.now(),manualT=null,raf=0,alive=true;
  const onOr=e=>{tilt.x=Math.max(-1,Math.min(1,(e.gamma||0)/25));tilt.y=Math.max(-1,Math.min(1,((e.beta||50)-50)/25))};
  addEventListener('deviceorientation',onOr);
  // luci a profondità diverse: [x,y,raggio,colore,profondità]
  const L=[[.18,.30,.75,'62,88,124',.25,.10],[.86,.55,.70,'81,128,143',.55,.16],[.30,.82,.65,'155,114,124',.85,.13],[.70,.15,.55,'191,169,158',.40,.05]];
  function frame(){
    if(!alive)return;
    const W=host.clientWidth,H=host.clientHeight,dpr=Math.min(devicePixelRatio,2);
    if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
    g.setTransform(dpr,0,0,dpr,0,0);
    const t=(manualT!=null?manualT:(performance.now()-t0)/1000);
    sm.x+=(tilt.x-sm.x)*.08;sm.y+=(tilt.y-sm.y)*.08;
    const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#120a30');bg.addColorStop(.55,'#170e3f');bg.addColorStop(1,'#0b0723');
    g.fillStyle=bg;g.fillRect(0,0,W,H);
    // ciclo di "avanzamento": ogni luce si avvicina lentamente (si ingrandisce) e rinasce lontana
    g.globalCompositeOperation='lighter';
    for(let i=0;i<L.length;i++){const [lx,ly,lr,c,d,a]=L[i];
      const ph=((t*.035+i*.25)%1), s=.55+ph*.9, fade=Math.sin(ph*Math.PI);
      const x=W*(lx+(lx-.5)*ph*.35)-sm.x*30*d+Math.sin(t*.13+i)*W*.03, y=H*(ly+(ly-.5)*ph*.25)-sm.y*24*d+Math.cos(t*.11+i*2)*H*.02;
      const r=W*lr*s;const gr=g.createRadialGradient(x,y,0,x,y,r);
      gr.addColorStop(0,`rgba(${c},${a*fade})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(0,0,W,H)}
    g.globalCompositeOperation='source-over';
    if(img.complete&&img.naturalWidth){
      const ratio=img.naturalHeight/img.naturalWidth;
      let w=Math.min(W*.42,220),h=w*ratio,base=H*.85;
      if(opts.slot){const sl=opts.slot();if(sl){const av=sl.bottom-sl.top-36;h=Math.min(h,av);w=h/ratio;base=(sl.top+sl.bottom)/2+h/2}}
      if(h>=80){
      const k=1+Math.sin(t*.25)*.025;
      const cx=W/2-sm.x*14, bob=Math.sin(t*.9)*4;
      g.save();g.translate(cx,base+2);g.scale(k,.16*k);
      const sh=g.createRadialGradient(0,0,0,0,0,w*.6);sh.addColorStop(0,`rgba(4,2,16,${.55-bob*.03})`);sh.addColorStop(1,'rgba(4,2,16,0)');
      g.fillStyle=sh;g.beginPath();g.arc(0,0,w*.6,0,6.283);g.fill();g.restore();
      g.save();g.translate(cx,base-6+bob);g.scale(k,k);g.drawImage(img,-w/2,-h,w,h);g.restore();}
    }
    if(manualT==null)raf=requestAnimationFrame(frame);
  }
  img.onload=()=>{if(manualT!=null)frame()};
  frame();
  return {at(s){manualT=s;cancelAnimationFrame(raf);frame()},dispose(){alive=false;cancelAnimationFrame(raf);removeEventListener('deviceorientation',onOr);cv.remove()},
    askMotion(){try{if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)DeviceOrientationEvent.requestPermission().catch(()=>{})}catch(e){}}};
}
