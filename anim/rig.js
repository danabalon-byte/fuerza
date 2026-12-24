import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z), DEG=Math.PI/180;
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
R.setSize(720,720); R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFSoftShadowMap; document.body.appendChild(R.domElement);
const S=new THREE.Scene();
function grad(stops,radial){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
 const G=radial?g.createRadialGradient(256,256,0,256,256,256):g.createLinearGradient(0,0,0,512);stops.forEach(s=>G.addColorStop(...s));g.fillStyle=G;g.fillRect(0,0,512,512);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
S.background=grad([[0,'#3a4a61'],[.5,'#252f40'],[.68,'#1b2433'],[1,'#252f42']]);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(6,6),new THREE.MeshBasicMaterial({map:grad([[0,'rgba(128,150,185,1)'],[.3,'rgba(108,131,168,.95)'],[.65,'rgba(66,84,115,.55)'],[1,'rgba(40,52,75,0)']],true),transparent:true,depthWrite:false}));
floor.rotation.x=-Math.PI/2;floor.position.y=-.012;S.add(floor);
const sh=new THREE.Mesh(new THREE.PlaneGeometry(8,8),new THREE.ShadowMaterial({opacity:.38,color:0x0a1430}));sh.rotation.x=-Math.PI/2;sh.position.y=-.01;S.add(sh);
S.add(new THREE.HemisphereLight(0xdfe8ff,0x3a4660,1.25));
const key=new THREE.DirectionalLight(0xffffff,1.9);key.position.set(-1.3,3.2,2.6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);
Object.assign(key.shadow.camera,{left:-2,right:2,top:2.5,bottom:-1.5});key.shadow.radius=4;key.shadow.bias=-.0004;key.shadow.normalBias=.015;S.add(key);
const rim=new THREE.DirectionalLight(0x8fb0ff,1.0);rim.position.set(2,2,-2.5);S.add(rim);
const cam=new THREE.PerspectiveCamera(30,1,.05,30);
let B={},rest={},model,mesh,ex;
const WP=b=>b.getWorldPosition(new THREE.Vector3());
function setWorldQ(b,q){const p=b.parent.getWorldQuaternion(new THREE.Quaternion());b.quaternion.copy(p.invert().multiply(q));b.updateMatrixWorld(true);}
function rot(n,axis,a){const b=B[n];const q=new THREE.Quaternion().setFromAxisAngle(axis,a*DEG).multiply(b.getWorldQuaternion(new THREE.Quaternion()));setWorldQ(b,q);}
function aim(n,child,dir){const b=B[n];const cur=WP(B[child]).sub(WP(b)).normalize();const q=new THREE.Quaternion().setFromUnitVectors(cur,dir.clone().normalize()).multiply(b.getWorldQuaternion(new THREE.Quaternion()));setWorldQ(b,q);}
function ik(u,l,e,T,pole){const s=WP(B[u]),a=WP(B[l]).distanceTo(s),b=WP(B[e]).distanceTo(WP(B[l]));
 const d=T.clone().sub(s),len=Math.min(d.length(),a+b-1e-4),uu=d.normalize(),x=(a*a-b*b+len*len)/(2*len),h=Math.sqrt(Math.max(0,a*a-x*x));
 const p=pole.clone().addScaledVector(uu,-pole.dot(uu)).normalize();const mid=s.clone().addScaledVector(uu,x).addScaledVector(p,h);
 aim(u,l,mid.clone().sub(s));aim(l,e,s.clone().addScaledVector(uu,len).sub(mid));}
function pelvisAt(p){const b=B.pelvis;b.parent.updateMatrixWorld(true);b.position.copy(b.parent.worldToLocal(p.clone()));b.updateMatrixWorld(true);}
function curl(side,a){const hand=WP(B['hand_'+side]);const idx=WP(B['index_01_'+side]),pk=WP(B['pinky_01_'+side]);const ax=pk.clone().sub(idx).normalize();
 for(const f of ['index','middle','ring','pinky'])for(const k of ['01','02','03'])rot(`${f}_${k}_${side}`,ax,side==='r'?a:-a);}
const X=V(1,0,0),mix=(a,b,t)=>a+(b-a)*t,vm=(a,b,t)=>a.clone().lerp(b,t),ease=t=>t*t*(3-2*t);
function reset(){for(const n in B){B[n].quaternion.copy(rest[n].q);B[n].position.copy(rest[n].p);}model.updateMatrixWorld(true);}
const H=()=>rest.pelvisW;
// r = lado derecho (x negativo), el que mira a la camara
const POSES={
 quad(k,br){
  const bend=ease(Math.min(1,k/.7)), grab=ease(Math.max(0,(k-.35)/.65));
  pelvisAt(H().clone().add(V(.035*bend,-.012*bend,0)));
  rot('spine_02',X,.6*br);
  aim('thigh_l','calf_l',V(-.02,-1,.015));aim('calf_l','foot_l',V(0,-1,-.03));
  const th=V(.01,-1,mix(0,-.10,bend));aim('thigh_r','calf_r',th);
  const a=mix(178,24,bend)*DEG; // direccion de la pierna desde la rodilla
  aim('calf_r','foot_r',V(0,Math.cos(a),-Math.sin(a)));
  aim('foot_r','ball_r',vm(V(0,-.45,.9),V(0,.9,-.4),bend));
  const ankle=WP(B.foot_r), hang=V(-.25,.86,.02), hold=ankle.clone().add(V(-.055,.055,.035));
  ik('upperarm_r','lowerarm_r','hand_r',vm(hang,hold,grab),V(-.4,0,-1));
  aim('hand_r','middle_01_r',vm(V(0,-1,0),V(.25,-.75,-.55),grab));curl('r',10+35*grab);
  aim('upperarm_l','lowerarm_l',vm(V(.28,-.96,0),V(.52,-.74,.40),bend));aim('lowerarm_l','hand_l',vm(V(.12,-1,.05),V(.34,-.30,.88),bend));
  aim('hand_l','middle_01_l',vm(V(.05,-1,.1),V(.2,-.2,1),bend));
  rot('Head',X,3*bend);
 },
 child(k,br){
  const e=ease(k), kz=.08;
  const hipQ=V(0,.50,kz-.03), hipC=V(0,.31,kz-.355);
  pelvisAt(vm(hipQ,hipC,e));
  rot('pelvis',X,mix(78,74,e));
  rot('spine_01',X,mix(3,13,e)+.5*br);rot('spine_02',X,mix(3,13,e)+br);rot('spine_03',X,mix(1,9,e));
  for(const [s,x] of [['l',.11],['r',-.11]]){
   ik('thigh_'+s,'calf_'+s,'foot_'+s,V(x,.07,kz-.43),V(0,-.1,1));
   aim('foot_'+s,'ball_'+s,V(0,-.22,-1));}
  for(const [s,x] of [['l',.19],['r',-.19]]){
   ik('upperarm_'+s,'lowerarm_'+s,'hand_'+s,V(x,.04,mix(.56,.80,e)),V(x>0?.25:-.25,1,-.2));
   aim('hand_'+s,'middle_01_'+s,V(0,-.04,1));}
  rot('neck_01',X,mix(-22,4,e));rot('Head',X,mix(-12,10,e));
 }
};
const EX={
 quad:{cam:{pos:V(-4.0,1.3,1.3),at:V(0,.9,0)},mat:false,bones:{thigh_r:1},side:1},
 child:{cam:{pos:V(-3.7,1.2,.9),at:V(0,.28,.12)},mat:true,bones:{spine_01:1,spine_02:1,spine_03:.45},side:-1}
};
function paint(){const g=mesh.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,n=g.attributes.normal,p=g.attributes.position;
 const col=new Float32Array(p.count*3),base=new THREE.Color(0xd9dbe0),hi=new THREE.Color(0xf0a93e),names=mesh.skeleton.bones.map(b=>b.name);
 // eje "frente" en coordenadas de enlace
 const v=V(0,0,0),nm=V(0,0,0),m3=new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
 for(let i=0;i<p.count;i++){let w=0;for(let k=0;k<4;k++){const nb=names[si.getComponent(i,k)];w+=(ex.bones[nb]||0)*sw.getComponent(i,k);}
  nm.fromBufferAttribute(n,i).applyMatrix3(m3).normalize();
  const face=THREE.MathUtils.smoothstep(nm.z*ex.side,-.45,.35);
  const c=base.clone().lerp(hi,THREE.MathUtils.smoothstep(w,.15,.85)*face);col.set([c.r,c.g,c.b],i*3);}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));}
window.init=async name=>{
 const gl=await new GLTFLoader().loadAsync('m.glb');model=gl.scene;S.add(model);model.updateMatrixWorld(true);ex=EX[name];ex.name=name;
 model.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.isSkinnedMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;}});
 for(const n in B)rest[n]={q:B[n].quaternion.clone(),p:B[n].position.clone()};rest.pelvisW=WP(B.pelvis);
 model.traverse(o=>{if(o.isSkinnedMesh){const main=o.material.name==='M_Main';o.geometry=o.geometry.clone();
   o.material=new THREE.MeshStandardMaterial({roughness:.55,metalness:.05,color:main?0xffffff:0x9aa0ad,vertexColors:main});if(main){mesh=o;paint();}}});
 if(ex.mat){const m=new THREE.Mesh(new THREE.BoxGeometry(.72,.012,1.9),new THREE.MeshStandardMaterial({color:0x2b6786,roughness:.8}));m.position.set(0,-.006,.12);m.receiveShadow=true;S.add(m);}
 return {facing:WP(B.ball_r).sub(WP(B.foot_r)).toArray(),r:WP(B.thigh_r).toArray(),h:rest.pelvisW.toArray()};
};
// ciclo de 18 s: 3 s de entrada, 12 s sosteniendo con respiracion, 3 s de salida
window.joints=()=>Object.fromEntries(['pelvis','spine_03','neck_01','Head','upperarm_r','lowerarm_r','hand_r','calf_r','foot_r'].map(n=>[n,WP(B[n]).toArray().map(x=>+x.toFixed(2))]));
window.frame=f=>{const t=f/30,k=t<3?t/3:t>15?(18-t)/3:1,br=Math.sin(2*Math.PI*t/4.5)*(k>=1?1:0)*Math.min(1,(t-3),(15-t));
 reset();POSES[ex.name](k,br);
 const sway=7*DEG*Math.sin(2*Math.PI*t/18),d=ex.cam.pos.clone().sub(ex.cam.at).applyAxisAngle(V(0,1,0),sway);
 cam.position.copy(ex.cam.at).add(d);cam.lookAt(ex.cam.at);R.render(S,cam);return R.domElement.toDataURL('image/jpeg',.95);};
