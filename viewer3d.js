// Visore 3D: animazione Blender (GLB) con orbita libera
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

export function mountViewer(el, url, opts={}){
  const W=()=>el.clientWidth, H=()=>el.clientHeight;
  const r=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:!!opts.capture});
  r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(W(),H());
  r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=0.9;
  r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  el.appendChild(r.domElement);
  const sc=new THREE.Scene();sc.background=new THREE.Color(0x07090c);sc.fog=new THREE.Fog(0x07090c,6,14);
  const pm=new THREE.PMREMGenerator(r);sc.environment=pm.fromScene(new RoomEnvironment(),0.04).texture;sc.environmentIntensity=0.35;
  const cam=new THREE.PerspectiveCamera(32,W()/H(),0.05,50);
  const ctl=new OrbitControls(cam,r.domElement);ctl.enableDamping=true;ctl.dampingFactor=0.08;ctl.enablePan=false;
  ctl.minDistance=1.2;ctl.maxDistance=9;ctl.maxPolarAngle=Math.PI*0.53;
  // luci come in Blender: key calda, rim blu, fill
  sc.add(new THREE.HemisphereLight(0x8a95a8,0x0a0c10,0.35));
  const key=new THREE.DirectionalLight(0xfff2e6,1.9);key.position.set(2.5,4,2.5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:0.5,far:12});key.shadow.bias=-0.0004;key.shadow.radius=4;sc.add(key);
  const rim=new THREE.DirectionalLight(0x4f8dff,3.2);rim.position.set(-3,2.2,-3);sc.add(rim);
  const fill=new THREE.DirectionalLight(0xc8d4ff,0.5);fill.position.set(-2,1,3);sc.add(fill);
  // pavimento lucido che sfuma
  const fc=document.createElement('canvas');fc.width=fc.height=256;const g=fc.getContext('2d');
  const gr=g.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'rgba(22,26,32,1)');gr.addColorStop(.55,'rgba(12,15,19,.92)');gr.addColorStop(1,'rgba(7,9,12,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(3.2,64),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(fc),transparent:true,roughness:.85,metalness:0,color:0x3a404a}));
  floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;sc.add(floor);
  let mixer=null,clock=new THREE.Clock(),playing=true,speed=1,raf=0,disposed=false,dur=0;
  const ready=new GLTFLoader().loadAsync(url).then(gl=>{
    const root=gl.scene;
    root.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;
      const ca=o.geometry.attributes.color;
      if(ca&&o.isSkinnedMesh){o.geometry.setAttribute('mask',ca);o.geometry.deleteAttribute('color');
        const m=new THREE.MeshStandardMaterial({color:0xb9bdc4,roughness:.62,metalness:0});
        m.onBeforeCompile=s=>{
          s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 mask;varying vec2 vMask;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMask=mask.rg;');
          s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vMask;')
           .replace('#include <color_fragment>','#include <color_fragment>\nfloat mP=pow(clamp(vMask.x,0.,1.),.6);float mS=pow(clamp(vMask.y,0.,1.),.6)*.45;float mm=max(mP,mS);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,0.,.01),min(1.,mm*1.25));')
           .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.1,.0,.02)*mm;');
        };o.material=m;}
    });
    sc.add(root);
    // posa del primo fotogramma (non quella di riposo) per inquadrare e mettere il pavimento a z=0 di Blender
    mixer=new THREE.AnimationMixer(root);gl.animations.forEach(a=>{mixer.clipAction(a).play();dur=Math.max(dur,a.duration)});
    mixer.setTime(0);root.updateMatrixWorld(true);
    const box=new THREE.Box3().setFromObject(root,true),c=box.getCenter(new THREE.Vector3()),sz=box.getSize(new THREE.Vector3());
    floor.position.set(c.x,0.001,c.z);api.minY=box.min.y;
    ctl.target.copy(c);const R=Math.max(sz.x,sz.y,sz.z)*0.5;c.y-=sz.y*0.04;ctl.target.copy(c);const vf=cam.fov*Math.PI/360;const hf=Math.atan(Math.tan(vf)*(cam.aspect||0.75));const d=R/Math.tan(Math.min(vf,hf))/1.0;
    const views={tre:[1.0,0.45,0.95],lato:[1.35,0.2,0],fronte:[0,0.25,1.35],alto:[0.35,1.35,0.35]};
    api.view=(n)=>{const v=views[n]||views.tre;cam.position.set(c.x+v[0]*d,c.y+v[1]*d,c.z+v[2]*d);ctl.update()};
    api.view(opts.view||'tre');
    return api;
  });
  const api={ready,
    play(){playing=true},pause(){playing=false},toggle(){playing=!playing;return playing},
    setSpeed(v){speed=v},seek(t){if(mixer){mixer.setTime(t);r.render(sc,cam)}},get duration(){return dur},
    render(){ctl.update();r.render(sc,cam)},canvas:r.domElement,
    dispose(){disposed=true;cancelAnimationFrame(raf);ro.disconnect();r.dispose();el.innerHTML=''}};
  const ro=new ResizeObserver(()=>{cam.aspect=W()/H();cam.updateProjectionMatrix();r.setSize(W(),H())});ro.observe(el);
  const loop=()=>{if(disposed)return;raf=requestAnimationFrame(loop);const dt=clock.getDelta();if(mixer&&playing)mixer.update(dt*speed);ctl.update();r.render(sc,cam)};
  if(!opts.noLoop)loop();
  return api;
}
