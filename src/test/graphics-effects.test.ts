import {readFileSync} from 'node:fs';
import {describe,it,expect} from 'vitest';
const code=readFileSync('public/game/graphics-effects-policy.js','utf8').replace(/export /g,'');
const effectsForQuality=new Function(`${code};return effectsForQuality`)();
describe('Efeitos conforme a escolha gráfica',()=>{
 it('não ativa efeitos adicionais no original',()=>expect(effectsForQuality('original')).toMatchObject({planar:false,volumetric:false}));
 it('ativa luz volumétrica mas não reflexão planar no médio',()=>expect(effectsForQuality('medium')).toMatchObject({planar:false,volumetric:true}));
 it('ativa ambos na qualidade máxima',()=>expect(effectsForQuality('best')).toMatchObject({planar:true,volumetric:true}));
 it('protege renderização por software em qualquer qualidade',()=>{for(const q of ['original','medium','best'])expect(effectsForQuality(q,true)).toMatchObject({planar:false,volumetric:false})});
});
