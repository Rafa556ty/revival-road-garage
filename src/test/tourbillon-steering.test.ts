import { describe,expect,it } from 'vitest';
import {readFileSync} from 'node:fs';
const code=readFileSync('public/game/tourbillon-steering.js','utf8').replace(/export /g,'');
const {isTourbillonRim,TOURBILLON_WHEEL,splitTourbillonTriangles}=new Function(`${code};return {isTourbillonRim,TOURBILLON_WHEEL,splitTourbillonTriangles}`)();
describe('Volante da Tourbillon',()=>{
 it('mantém centro e instrumentos fixos',()=>{const [x,y,z]=TOURBILLON_WHEEL.center;expect(isTourbillonRim(x,y,z)).toBe(false);expect(isTourbillonRim(x,y+.08,z)).toBe(false)});
 it('inclui as duas laterais do aro e exclui a coluna',()=>{const [x,y,z]=TOURBILLON_WHEEL.center;expect(isTourbillonRim(x+.18,y,z)).toBe(true);expect(isTourbillonRim(x-.18,y,z)).toBe(true);expect(isTourbillonRim(x,y-.3,z)).toBe(false)});
 it('leva a base achatada do aro sem mover o centro',()=>{const [x,y,z]=TOURBILLON_WHEEL.center;expect(isTourbillonRim(x,y-.13,z)).toBe(true)});
 it('cada triângulo fica apenas na parte móvel ou na parte fixa',()=>{const c=TOURBILLON_WHEEL.center;const points=[[c[0]+.18,c[1],c[2]],[c[0]-.18,c[1],c[2]],c];const p={count:9,getX:(i:number)=>points[Math.floor(i/3)]![0],getY:(i:number)=>points[Math.floor(i/3)]![1],getZ:(i:number)=>points[Math.floor(i/3)]![2]};expect(splitTourbillonTriangles(p)).toEqual({moving:[0,1],fixed:[2]})});
});
