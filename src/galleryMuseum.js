import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { createGallerySurfaces } from './galleryMaterials.js'
import { galleryGroups, artworkPlacement } from './galleryLayout.js'

export function buildGalleryMuseum(scene,{textures,targets,isDisposed,invalidate,eating}) {
  const mats=new Map(), roomLights=[]
  const surface=createGallerySurfaces(textures)
  const mat=(color,extra={})=>{const key=color+JSON.stringify(extra);if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color,roughness:.76,...extra}));return mats.get(key)}
  const mesh=(geo,m,x,y,z,parent)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
  const box=(w,h,d,x,y,z,c,p)=>mesh(new THREE.BoxGeometry(w,h,d),typeof c==='string'?mat(c):c,x,y,z,p)
  const softBox=(w,h,d,x,y,z,c,p,r=.045)=>mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,h/3,w/3,d/3)),typeof c==='string'?mat(c):c,x,y,z,p)
  const ring=(r,t,x,y,z,c,p)=>{const o=mesh(new THREE.TorusGeometry(r,t,8,32),typeof c==='string'?mat(c):c,x,y,z,p);o.rotation.x=Math.PI/2;return o}
  const cylinder=(r,h,x,y,z,c,p)=>mesh(new THREE.CylinderGeometry(r,r,h,32),mat(c),x,y,z,p)
  const text=(value,x,y,z,w,color,p,size=52)=>{const c=document.createElement('canvas');c.width=1536;c.height=192;const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.font=`${size}px Georgia`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,768,96);const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;textures.push(map);const o=mesh(new THREE.PlaneGeometry(w,w/8),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z,p);o.castShadow=false;return o}
  const glow=(color)=>mat(color,{emissive:color,emissiveIntensity:1.4})
  galleryGroups.forEach((room,ri)=>{
    const g=new THREE.Group();g.position.z=-ri*24;scene.add(g)
    const {wall,floor,accent,ink}=room
    box(22,.25,24,0,-.15,0,surface(floor,ri<2?'stone':'wood'),g);box(.35,7,24,-11,3.5,0,surface(wall),g);box(.35,7,24,11,3.5,0,surface(wall),g)
    // Shared threshold, with genuinely open passage into the following room.
    for(const x of [-6.5,6.5])box(9,7,.35,x,3.5,-12,surface(wall),g)
    box(4,2,.35,0,6,-12,wall,g)
    if(ri===3)box(4,5,.35,0,2.5,-12,wall,g)
    if(ri===0)box(22,7,.35,0,3.5,12,wall,g)
    box(22,.2,24,0,7,0,ri===2?'#232b27':'#f1e6d8',g)
    for(const x of [-10.75,10.75]){box(.12,.18,24,x,.18,0,accent,g);box(.12,.12,24,x,5.7,0,accent,g)}
    text(room.title,0,5.95,-11.77,12,ink,g,78)
    text(room.subtitle,0,5.25,-11.76,9,ink,g,30)
    if(ri<3){for(const x of [-2.14,2.14])box(.2,5.1,.55,x,2.55,-11.85,accent,g);box(4.5,.2,.55,0,5,-11.85,accent,g);text('↓  '+galleryGroups[ri+1].title,0,4.55,-11.6,3.8,ink,g,38)}
    // Individual floor treatments: stone inlays, pâtisserie checkerboard,
    // narrow timber boards, and terracotta with a cream circulation runner.
    if(ri<2)for(let x=-10;x<11;x+=2)for(let z=-11;z<12;z+=2)box(1.96,.025,1.96,x,0,z,surface((x+z+11)%4===0?(ri===0?'#d5d0c6':'#f3ddd0'):floor,'stone'),g)
    else for(let x=-10.7;x<11;x+=.7)box(.025,.02,24,x,0,0,ri===2?'#2e2b27':'#825b44',g)
    box(3.1,.027,23.5,0,.02,0,surface(ri===2?'#25302b':ri===1?'#edcbbb':'#e4dac8','linen'),g)
    for(const x of [-1.55,1.55])box(.025,.03,24,x,.04,0,accent,g)
    // Ceiling structure and warm pools of light.
    for(const z of [-8,0,8]){
      if(ri===2)box(22,.22,.25,0,6.6,z,'#181f1c',g)
      else box(18,.08,.13,0,6.65,z,accent,g)
      for(const x of [-5,5]){
        cylinder(.025,1,x,6.45,z,accent,g)
        if(ri===1){const shade=mesh(new THREE.SphereGeometry(.65,24,12,0,Math.PI*2,0,Math.PI/2),mat('#a63e50'),x,5.9,z,g);shade.rotation.z=Math.PI}
        else if(ri===2){mesh(new THREE.SphereGeometry(.48,20,14),glow('#f4c484'),x,5.75,z,g);for(const y of [5.4,5.65,5.9,6.1]){const ring=mesh(new THREE.TorusGeometry(.45,.018,6,24),mat('#574434'),x,y,z,g);ring.rotation.x=Math.PI/2}}
        else {const ring=mesh(new THREE.TorusGeometry(.65,.035,8,40),glow(ri===0?'#fff0d5':'#ffd1a1'),x,5.9,z,g);ring.rotation.x=Math.PI/2}
        if(x===-5){const light=new THREE.PointLight(ri===2?'#ffcd92':'#fff1de',ri===2?48:38,16,2);light.position.set(0,5.35,z);g.add(light);roomLights.push({light,ri})}
      }
    }
    const wash=new THREE.SpotLight(ri===2?'#ffce96':'#fff3d8',240,26,.85,.65,2);wash.position.set(-8,6.5,4);wash.target.position.set(1,0,-3);wash.castShadow=true;wash.shadow.mapSize.set(2048,2048);wash.shadow.normalBias=.018;wash.shadow.bias=-.00008;wash.shadow.radius=3;g.add(wash,wash.target);roomLights.push({light:wash,ri})
    room.works.forEach((work,i)=>{
      const pos=artworkPlacement(i),frame=new THREE.Group();frame.position.set(pos.x,3,pos.z);frame.rotation.y=pos.rotation;g.add(frame);frame.userData.work=work.index;targets.push(frame)
      new THREE.TextureLoader().load(work.src,map=>{
        if(isDisposed()){map.dispose();return}map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;textures.push(map)
        // Fit the artwork first; derive every frame edge from its true dimensions.
        // Equal mat and moulding widths on all four sides, without stretching.
        const ratio=map.image.width/map.image.height,w=Math.min(2.8,3.55*ratio),h=w/ratio
        const matBorder=.1,rim=.06,innerW=w+matBorder*2,innerH=h+matBorder*2
        const outerW=innerW+rim*2,outerH=innerH+rim*2
        softBox(outerW,outerH,.16,0,0,0,ri===2?'#161c18':accent,frame)
        box(innerW,innerH,.08,0,0,.1,ri===2?'#e3d5b8':'#fff1de',frame)
        const art=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,toneMapped:false}),0,0,.151,frame);art.castShadow=false
        text(work.title,0,-outerH/2-.28,.12,Math.min(3,outerW),ink,frame,42)
        text(`${String(i+1).padStart(2,'0')} / ${String(room.works.length).padStart(2,'0')}`,0,-outerH/2-.58,.12,2,ink,frame,26)
        const lightY=outerH/2+.2
        softBox(1.15,.06,.24,0,lightY,.18,mat('#a58a56',{metalness:.75,roughness:.28}),frame)
        box(1,.025,.12,0,lightY-.04,.23,glow('#ffe6bb'),frame)
        invalidate()
      })
    })
    // Furnished islands sit outside the central route and away from the art.
    for(const x of [-4.2,4.2]){
      if(ri===0){softBox(2.2,.22,4.8,x,.65,-1,surface('#645773','linen'),g,.09);for(const z of [-2.5,-1,.5]){softBox(2.12,.07,1.45,x,.8,z,surface('#746581','linen'),g,.04)};for(const z of [-2.8,.8])box(1.8,.55,.2,x,.27,z,'#8c8172',g)}
      if(ri===1){softBox(2.3,.85,4.8,x,.45,-1,surface('#b96370','wood'),g);softBox(2.3,.18,4.8,x,.96,-1,surface('#efd1ba','stone'),g);for(let z=-3;z<1.3;z+=.18)box(.035,.7,.045,x+1.16,.47,z,'#a65361',g)
        cylinder(.65,.08,x,1.3,-1,'#fff0d5',g);cylinder(.09,.3,x,1.13,-1,'#a63e50',g);for(let slice=0;slice<6;slice++){
          const piece=new THREE.Group();piece.position.set(x,1.51,-1);g.add(piece)
          const start=slice*Math.PI/3
          mesh(new THREE.CylinderGeometry(.43,.43,.35,12,1,false,start,Math.PI/3),mat('#75492e'),0,0,0,piece)
          mesh(new THREE.CylinderGeometry(.44,.44,.09,12,1,false,start,Math.PI/3),mat('#fbe4c7'),0,.22,0,piece)
          eating?.attach(piece)
        }
        for(let k=0;k<3;k++){const z=-2.5+k*1.55,c=['#b4be79','#c77f88','#edc783'][k];cylinder(.4,.035,x,1.07,z,'#f5e3c6',g);ring(.38,.018,x,1.1,z,'#d5bd92',g);const sweet=new THREE.Group();sweet.position.set(x,1.21,z);g.add(sweet);cylinder(.3,.06,0,-.06,0,c,sweet);cylinder(.28,.06,0,0,0,'#f5e3c6',sweet);cylinder(.3,.06,0,.06,0,c,sweet);ring(.27,.035,0,.09,0,c,sweet);eating?.attach(sweet)}
      }
      if(ri===2){softBox(2.4,.2,5,x,.85,-1,surface('#9a5b3d','wood'),g,.07);box(1.8,.7,.3,x,.35,-2.8,'#1c2420',g);box(1.8,.7,.3,x,.35,.8,'#1c2420',g)
        for(const z of [-2.4,-.8,.8]){cylinder(.4,.045,x,.98,z,'#ded2b6',g);for(const dx of [-.12,.12]){cylinder(.105,.17,x+dx,1.09,z,'#18281f',g);cylinder(.075,.02,x+dx,1.19,z,'#eea475',g)}ring(.37,.025,x,1.015,z,'#a49b82',g);for(const dx of [.57,.67]){const stick=box(.018,.018,.72,x+dx,1,z,'#e4b887',g);stick.rotation.y=.12}}
      }
      if(ri===3){softBox(2.4,.16,4.8,x,1.1,-1,surface('#734c35','wood'),g,.06);for(const z of [-2.8,.8])for(const dx of [-.9,.9])box(.12,1,.12,x+dx,.5,z,'#734c35',g)
        for(let k=0;k<5;k++){const book=new THREE.Group();book.position.set(x,1.24+k*.105,-1);book.rotation.y=(k%3-1)*.09;g.add(book);const c=['#ba563f','#dfc599','#627465'][k%3];box(.81,.065,1.04,0,0,0,'#e1d5b9',book);for(const y of [-.043,.043])softBox(.86,.018,1.1,0,y,0,c,book);box(.035,.1,1.1,-.42,0,0,c,book)}
        cylinder(.19,.025,x+.65,1.2,-2,'#e6d6bb',g);cylinder(.13,.2,x+.65,1.31,-2,'#d0b99a',g);cylinder(.105,.01,x+.65,1.415,-2,'#493126',g);const handle=ring(.09,.025,x+.81,1.32,-2,'#d0b99a',g);handle.rotation.x=0
        cylinder(.32,.1,x,1.25,.5,'#b9673d',g);cylinder(.03,.65,x,1.58,.5,'#b9673d',g);mesh(new THREE.CylinderGeometry(.13,.43,.36,32,1,true),mat('#cf743f',{side:THREE.DoubleSide,metalness:.35,roughness:.38}),x,1.98,.5,g);cylinder(.35,.015,x,1.805,.5,glow('#ffe0a3'),g)
      }
    }
    if(ri===0||ri===3){ // Tall clerestory panes and angled light on the floor.
      for(const side of [-1,1])for(const z of [-7,3]){
        box(.04,.9,3.6,side*10.8,6.25,z,glow('#e0e7df'),g)
        for(const dz of [-1.8,-.6,.6,1.8])box(.09,1,.05,side*10.7,6.25,z+dz,accent,g)
      }
    }
    if(ri===3){const motif=new THREE.Group();motif.position.set(0,3,-11.72);g.add(motif);for(let j=0;j<12;j++){const spoke=box(.12,2.4,.08,0,0,0,accent,motif);spoke.rotation.z=j*Math.PI/12}}
  })
  return {setRoom(index){for(const {light,ri} of roomLights)light.visible=ri===index}}
}
