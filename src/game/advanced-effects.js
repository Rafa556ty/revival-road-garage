import {Mesh,ConeGeometry,ShaderMaterial,Color,PlaneGeometry,AdditiveBlending} from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {effectsForQuality} from '../../public/game/graphics-effects-policy.js';
export class AdvancedEffects {
 constructor(owner){this.owner=owner;this.beams=[];this.reflector=null;this.level='original';}
 setLevel(level){
  this.dispose();this.level=level;const policy=effectsForQuality(level,this.owner.software);
  if(policy.planar){
   const mirror=new Reflector(new PlaneGeometry(22,70),{textureWidth:policy.reflectionSize,textureHeight:policy.reflectionSize,color:0x667788,clipBias:.003});
   mirror.name='quality-wet-road-reflection';mirror.rotation.x=-Math.PI/2;mirror.position.y=.025;
   mirror.material.transparent=true;mirror.material.depthWrite=false;
   mirror.material.uniforms.uOpacity={value:0};
   mirror.material.fragmentShader='uniform float uOpacity;\n'+mirror.material.fragmentShader.replace('vec4( blendOverlay( base.rgb, color ), 1.0 )','vec4( blendOverlay( base.rgb, color ), uOpacity )');
   mirror.visible=false;this.owner.scene.add(mirror);this.reflector=mirror;
  }
  if(policy.volumetric){
   for(const x of [-.75,.75]){
    const geo=new ConeGeometry(1.5,20,12,1,true);geo.translate(0,-10,0);geo.rotateX(Math.PI/2);
    const mat=new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,uniforms:{strength:{value:0},tint:{value:new Color(0xcce7ff)}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform float strength;uniform vec3 tint;varying vec2 vUv;void main(){float a=pow(vUv.y,2.0)*strength*.08;gl_FragColor=vec4(tint,a);}',side:2});
    const beam=new Mesh(geo,mat);beam.name='quality-headlight-volume';beam.position.set(x,.65,-1.6);beam.visible=false;this.beams.push(beam);
   }
  }
 }
 update(wet,night,tunnel){
  const o=this.owner;
  if(this.reflector){this.reflector.visible=wet>.05&&o.camView!=='cockpit';this.reflector.position.x=o.camX||0;this.reflector.position.z=-22;this.reflector.material.uniforms.uOpacity.value=wet*.22;}
  for(const beam of this.beams){if(o.player&&beam.parent!==o.player)o.player.add(beam);beam.visible=!!o.player&&(night>.05||tunnel>.05);beam.material.uniforms.strength.value=Math.max(night,tunnel)*(this.level==='best'?1:.6);}
 }
 dispose(){for(const beam of this.beams){beam.removeFromParent();beam.geometry.dispose();beam.material.dispose();}this.beams=[];if(this.reflector){this.reflector.removeFromParent();this.reflector.geometry.dispose();this.reflector.dispose();this.reflector=null;}}
}
