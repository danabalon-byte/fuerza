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

const teal=new THREE.MeshStandardMaterial({color:0x22c3b0,roughness:.45,metalness:.2});
function dumbbell(){const g=new THREE.Group();const h=new THREE.Mesh(new THREE.CylinderGeometry(.019,.019,.24,14),teal);g.add(h);
 for(const y of [-.115,.115]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.06,24),teal);w.position.y=y;w.castShadow=true;g.add(w);}S.add(g);return g;}
const bells=[];
function hipsAt(dy,dz){const mid=()=>WP(B.thigh_l).add(WP(B.thigh_r)).multiplyScalar(.5);const want=rest.hips.clone().add(V(0,dy,dz));
 pelvisAt(WP(B.pelvis).add(want.sub(mid())));}
function cycle(t,T){const u=(t%T)/T;if(u<.12)return 0;if(u<.52)return ease((u-.12)/.4);if(u<.62)return 1;if(u<.95)return 1-ease((u-.62)/.33);return 0;}
function feet(w,toe){for(const [s,x] of [['l',1],['r',-1]]){const f=rest.foot[s];
  ik('thigh_'+s,'calf_'+s,'foot_'+s,V(x*w,f.y,f.z),V(x*toe,0,1));
  setWorldQ(B['foot_'+s],new THREE.Quaternion().setFromAxisAngle(V(0,1,0),x*toe*.6).multiply(f.q));}}
const POSE={
 goblet(t){const e=cycle(t,4);
  rot('pelvis',X,38*e); hipsAt(mix(-.012,-.40,e),mix(0,-.22,e)); // bisagra: la columna no se mueve
  rot('neck_01',X,-10*e);rot('Head',X,-6*e);
  feet(.17,.28);
  const c=WP(B.spine_03),q=B.pelvis.getWorldQuaternion(new THREE.Quaternion()).multiply(rest.pelvisQ.clone().invert());
  const bell=c.clone().add(V(0,-.03,.235).applyQuaternion(q));
  bells[0].position.copy(bell);bells[0].quaternion.copy(q);
  for(const [s,x] of [['l',1],['r',-1]]){
   ik('upperarm_'+s,'lowerarm_'+s,'hand_'+s,bell.clone().add(V(x*.085,.055,-.035).applyQuaternion(q)),V(x*.35,-1,-.1));
   aim('hand_'+s,'middle_01_'+s,V(-x*.6,.75,.35).applyQuaternion(q));curl(s,35);}
 },
 rdl(t){const e=cycle(t,3.6);
  rot('pelvis',X,70*e); hipsAt(mix(-.012,-.055,e),mix(0,-.21,e));
  rot('neck_01',X,-12*e);rot('Head',X,-8*e);
  feet(.11,.08);
  [['l',1],['r',-1]].forEach(([s,x],i)=>{
   const d=V(x*.07,-1,mix(.06,-.13,e));aim('upperarm_'+s,'lowerarm_'+s,d);aim('lowerarm_'+s,'hand_'+s,d);
   aim('hand_'+s,'middle_01_'+s,V(0,-1,0));curl(s,55);
   const g=bells[i];g.position.copy(WP(B['hand_'+s]).lerp(WP(B['middle_01_'+s]),.8));g.rotation.set(0,0,Math.PI/2);g.scale.setScalar(.85);});
 }};
const EXN={goblet:{bones:{thigh_l:1,thigh_r:1,pelvis:.75},n:1,at:.82},rdl:{bones:{thigh_l:1,thigh_r:1,pelvis:.85,spine_01:.45},n:2,at:.82}};
let name;
function tint(bn){const g=mesh.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,p=g.attributes.position,col=new Float32Array(p.count*3),base=new THREE.Color(0xd9dbe0),hi=new THREE.Color(0xf0a93e),names=mesh.skeleton.bones.map(b=>b.name);
 for(let i=0;i<p.count;i++){let w=0;for(let k=0;k<4;k++)w+=(bn[names[si.getComponent(i,k)]]||0)*sw.getComponent(i,k);const c=base.clone().lerp(hi,THREE.MathUtils.smoothstep(w,.25,.75));col.set([c.r,c.g,c.b],i*3);}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));}
window.load=async n=>{name=n;
 const gl=await new GLTFLoader().loadAsync('m.glb');model=gl.scene;S.add(model);model.updateMatrixWorld(true);
 model.traverse(o=>{if(o.isBone){B[o.name]=o;rest[o.name]={q:o.quaternion.clone(),p:o.position.clone()};}if(o.isSkinnedMesh){o.castShadow=true;o.frustumCulled=false;o.material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.05});mesh=o;}});
 rest.pelvisW=WP(B.pelvis);rest.pelvisQ=B.pelvis.getWorldQuaternion(new THREE.Quaternion());rest.foot={};rest.hips=WP(B.thigh_l).add(WP(B.thigh_r)).multiplyScalar(.5);
 for(const s of ['l','r']){const w=WP(B['foot_'+s]);rest.foot[s]={y:w.y,z:w.z,q:B['foot_'+s].getWorldQuaternion(new THREE.Quaternion())};}
 model.traverse(o=>{if(o.isSkinnedMesh){mesh=o;tint(EXN[n].bones);}});for(let i=0;i<EXN[n].n;i++)bells.push(dumbbell());
 cam.position.set(-4.1,1.35,1.35);cam.lookAt(0,EXN[n].at,0);};
window.draw=t=>{reset();POSE[name](t);R.render(S,cam);return R.domElement.toDataURL('image/jpeg',.92)};
