export function effectsForQuality(level,software=false){
 return {planar:!software&&level==='best',volumetric:!software&&(level==='medium'||level==='best'),reflectionSize:level==='best'?512:256};
}
