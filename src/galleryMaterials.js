import * as THREE from 'three'

// Shared, seamless microtextures keep the original poster images untouched.
export function createGallerySurfaces(textures) {
  const maps={}
  for(const kind of ['plaster','wood','stone','linen']) {
    const size=128,data=new Uint8Array(size*size*4)
    let seed=41
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const noise=seed/4294967296-.5,u=x/size*Math.PI*2,v=y/size*Math.PI*2
      let value=235+noise*14
      if(kind==='wood')value=213+18*Math.sin(u*15+1.3*Math.sin(v)+.6*Math.sin(v*3))+noise*9
      if(kind==='stone')value=239-12*Math.pow(.5+.5*Math.sin(u*2+Math.sin(v)*2),12)+noise*7
      if(kind==='linen')value=219+((x%4<2)?9:-9)+((y%4<2)?7:-7)+noise*5
      const i=(y*size+x)*4;data[i]=data[i+1]=data[i+2]=value;data[i+3]=255
    }
    const map=new THREE.DataTexture(data,size,size);map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(kind==='wood'?3:8,kind==='wood'?1:8);map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;textures.push(map);maps[kind]=map
  }
  const cache=new Map()
  return (color,kind='plaster')=>{
    const key=color+kind
    if(!cache.has(key))cache.set(key,new THREE.MeshStandardMaterial({color,map:maps[kind],bumpMap:maps[kind],bumpScale:kind==='wood'?.025:kind==='linen'?.018:.012,roughness:kind==='stone'?.38:kind==='wood'?.5:.9,metalness:0}))
    return cache.get(key)
  }
}
