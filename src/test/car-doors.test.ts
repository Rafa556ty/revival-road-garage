import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';

const source = readFileSync('public/game/lobby-v1.js', 'utf8');
const code = source.replace(/import[\s\S]*?from "\.\/[^\"]+";/g, '').replace(/export /g, '');
const api = new Function('Std','Mesh','Cyl','Basic','V3','M4','Quat','BufGeo','BufAttr','Euler','Group','Box3','CanvasTex','SRGB','Plane','Box', `const SHOWROOM_Z = -23.4; ${code}; return {buildDoor,findDoorParts,DOOR_TUNE};`)(THREE.MeshStandardMaterial,THREE.Mesh,THREE.CylinderGeometry,THREE.MeshBasicMaterial,THREE.Vector3,THREE.Matrix4,THREE.Quaternion,THREE.BufferGeometry,THREE.BufferAttribute,THREE.Euler,THREE.Group,THREE.Box3,THREE.CanvasTexture,THREE.SRGBColorSpace,THREE.PlaneGeometry,THREE.BoxGeometry);

describe('Portas individuais', () => {
 it('mantém a soleira preta na carroceria durante toda a abertura', () => {
  const player = new THREE.Group();
  const env = {zmin:-1,zmax:.5,ymin:.16,ymax:.9,xmin:-1,xmax:-.7,hingeX:-.95};
  const door = api.buildDoor({player, cabinOnly:[]},[],{doorFront:-1,body:1,sill:.22},'scissor',[-.4,.98,.1],null,env,api.DOOR_TUNE.revuelto);
  const sill = player.getObjectByName('fixed-black-door-sill') as THREE.Mesh;
  expect(sill.parent).toBe(player);
  expect((sill.material as THREE.MeshStandardMaterial).color.getHex()).toBe(0x08090b);
  sill.geometry.computeBoundingBox();
  expect(sill.geometry.boundingBox!.min.x).toBeGreaterThan(env.xmin + .15);
  expect(sill.geometry.boundingBox!.max.y - sill.geometry.boundingBox!.min.y).toBeLessThan(.03);
  player.updateMatrixWorld(true);
  const before = sill.matrixWorld.clone();
  for (const t of [0,.25,.5,.75,1,0]) { door.set(t); player.updateMatrixWorld(true); expect(sill.matrixWorld.equals(before)).toBe(true); }
  door.dispose();
  expect(player.getObjectByName('fixed-black-door-sill')).toBeUndefined();
 });
 it('mantém o pequeno vidro traseiro fora da porta da Revuelto', () => {
  const player = new THREE.Group();
  const skin = new THREE.Mesh(new THREE.BoxGeometry(.08,.7,1.4),new THREE.MeshStandardMaterial());
  skin.position.set(-.95,.5,-.2); player.add(skin);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(.02,.15,.2),new THREE.MeshStandardMaterial({transparent:true,opacity:.4}));
  glass.position.set(-.9,.8,.3); player.add(glass); player.updateMatrixWorld(true);
  const found = api.findDoorParts({player,playerWheels:[]},[-.4,.98,.1],{body:1,height:1.2,sill:.15},'scissor',api.DOOR_TUNE.revuelto);
  expect(found).not.toBeNull();
  expect(found.parts.some((p: {mesh: THREE.Mesh})=>p.mesh === glass)).toBe(false);
  expect(glass.geometry.index?.count).toBe(36);
 });
 it('não corta bancos nem pinças de freio para a porta da Ferrari', () => {
  const player = new THREE.Group();
  for (const name of ['seat','CalipersFerrari_Calliper','uv1MAT_Carpaint_Red1']) {
   const mesh = new THREE.Mesh(new THREE.BoxGeometry(.08,.5,1),new THREE.MeshStandardMaterial());
   mesh.name=name; mesh.position.set(-.85,.55,-.1); player.add(mesh);
  }
  player.updateMatrixWorld(true);
  const found = api.findDoorParts({player,playerWheels:[]},[-.32,.9,.02],{},'butterfly',api.DOOR_TUNE.laferrari);
  expect(found.parts.map((p: {mesh: THREE.Mesh})=>p.mesh.name)).toEqual(['uv1MAT_Carpaint_Red1']);
 });
 it.each(['chiron','chiron-ss300'])('preserva o banco e leva o forro na %s', (key) => {
  const player = new THREE.Group();
  const skin = new THREE.Mesh(new THREE.BoxGeometry(.05,.6,1.2),new THREE.MeshStandardMaterial());
  skin.position.set(-.94,.6,-.2); player.add(skin);
  const card = new THREE.Mesh(new THREE.BoxGeometry(.04,.4,.8),new THREE.MeshStandardMaterial());
  card.name='CSR2_Interior'; card.position.set(-.76,.6,-.2);player.add(card);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(.25,.6,.6),new THREE.MeshStandardMaterial());
  seat.name='CSR2_Interior';seat.position.set(-.4,.6,-.1);player.add(seat);
  player.updateMatrixWorld(true);
  const found=api.findDoorParts({player,playerWheels:[]},[-.38,.97,.03],{body:.96,height:1.2,sill:.22},'swing',api.DOOR_TUNE[key]);
  expect(found).not.toBeNull();
  expect(found.parts.some((p: {mesh: THREE.Mesh})=>p.mesh===card)).toBe(true);
  expect(found.parts.some((p: {mesh: THREE.Mesh})=>p.mesh===seat)).toBe(false);
  const original=card.geometry;
  const seatMatrix=seat.matrixWorld.clone();
  const door=api.buildDoor({player,cabinOnly:[]},found.parts,{doorFront:found.env.zmin,body:.96,sill:.22},'swing',[-.38,.97,.03],null,found.env,api.DOOR_TUNE[key]);
  const cardLeaf=door.pivot.children.find((o: THREE.Object3D)=>o.name==='CSR2_Interior:door') as THREE.Mesh;
  player.updateMatrixWorld(true);
  const closed=cardLeaf.matrixWorld.clone();
  door.set(1);player.updateMatrixWorld(true);
  expect(cardLeaf.matrixWorld.equals(closed)).toBe(false);
  expect(seat.matrixWorld.equals(seatMatrix)).toBe(true);
  door.set(0);player.updateMatrixWorld(true);
  expect(cardLeaf.matrixWorld.equals(closed)).toBe(true);
  door.dispose();expect(card.geometry).toBe(original);
 });
});
