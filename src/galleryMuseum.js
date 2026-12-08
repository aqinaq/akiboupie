import * as THREE from 'three'
import { galleryGroups, artworkPlacement, wallTransform, HALL, BENCHES } from './galleryLayout.js'
import { language } from './i18n.js'

// Bold poster gallery: each wall is painted a deep colour that makes its series stand out,
// with large confident lettering, a pale polished floor and a luminous ceiling. Posters hang frameless.
const PAINT = { main:'#3d2f66', dessert:'#6a1d2d', sushi:'#16233f', claude:'#1f3d37' }
const TINT = { main:'#c9b8ff', dessert:'#f3c7a1', sushi:'#ff7a5c', claude:'#ffb39a' }
const CREAM = '#f6efe2'

export function buildGalleryMuseum(scene,{textures,targets,isDisposed,invalidate}) {
  const mats=new Map()
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]}
  const texture=c=>{const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;textures.push(map);return map}
  const mat=(color,extra={})=>{const key=color+JSON.stringify(extra);if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color,roughness:.8,...extra}));return mats.get(key)}
  const mesh=(geo,m,x,y,z,parent)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
  const box=(w,h,d,x,y,z,c,p)=>mesh(new THREE.BoxGeometry(w,h,d),typeof c==='string'?mat(c):c,x,y,z,p)
  const cylinder=(r,h,x,y,z,c,p,segments=48)=>mesh(new THREE.CylinderGeometry(r,r,h,segments),typeof c==='string'?mat(c):c,x,y,z,p)
  const glow=(color,intensity=1.2)=>mat(color,{emissive:color,emissiveIntensity:intensity})
  // Flat text on a transparent plane; `width` is in metres, the canvas keeps an 8:1 ratio.
  const label=(value,{width,color,font,align='left',spacing=0})=>{
    const [c,ctx]=canvas(2048,256);ctx.fillStyle=color;ctx.font=font;ctx.textAlign=align;ctx.textBaseline='middle'
    if('letterSpacing' in ctx)ctx.letterSpacing=`${spacing}px`
    ctx.fillText(value,align==='left'?6:align==='center'?1024:2042,128)
    return new THREE.Mesh(new THREE.PlaneGeometry(width,width/8),new THREE.MeshBasicMaterial({map:texture(c),transparent:true,depthWrite:false}))
  }

  // A wrapped paragraph of wall text; `width` is in metres.
  const paragraph=(value,{width,lines=4,color,font,lineHeight})=>{
    const [c,ctx]=canvas(2048,lineHeight*lines+24);ctx.fillStyle=color;ctx.font=font;ctx.textBaseline='top'
    const words=value.split(' '),rows=[''];for(const word of words){const next=rows.at(-1)?rows.at(-1)+' '+word:word;if((ctx.measureText(next)?.width||0)>2030&&rows.at(-1))rows.push(word);else rows[rows.length-1]=next}
    rows.slice(0,lines).forEach((row,i)=>ctx.fillText(row,6,12+i*lineHeight))
    return new THREE.Mesh(new THREE.PlaneGeometry(width,width*c.height/2048),new THREE.MeshBasicMaterial({map:texture(c),transparent:true,depthWrite:false}))
  }
  // A warm pool of light on the wall behind each poster, as if from its own spot.
  const poolMat=(()=>{const [c,ctx]=canvas(256,256),g=ctx.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(255,236,205,.42)');g.addColorStop(.55,'rgba(255,226,190,.16)');g.addColorStop(1,'rgba(255,220,180,0)');ctx.fillStyle=g;ctx.fillRect(0,0,256,256)
    const m=new THREE.MeshBasicMaterial({map:texture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});mats.set('light-pool',m);return m})()
  const steel=mat('#1d1b1a',{metalness:.6,roughness:.4})

  // A soft studio gradient so the polished floor picks up gentle reflections.
  {const [c,ctx]=canvas(256,128),g=ctx.createLinearGradient(0,0,0,128)
    for(const [s,col] of [[0,'#ffffff'],[.45,'#f1ece4'],[.55,'#b9b2a8'],[1,'#3a3632']])g.addColorStop(s,col)
    ctx.fillStyle=g;ctx.fillRect(0,0,256,128);const env=texture(c);env.mapping=THREE.EquirectangularReflectionMapping;scene.environment=env}

  const hall=new THREE.Group();scene.add(hall)
  const size=HALL*2,height=6.4

  // Pale polished concrete with fine saw-cut joints.
  box(size,.25,size,0,-.15,0,new THREE.MeshStandardMaterial({color:'#d8d2c9',roughness:.32,metalness:0,envMapIntensity:.6}),hall)
  for(let k=-HALL+3.25;k<HALL;k+=3.25){box(size,.01,.025,0,-.022,k,'#b7b0a6',hall);box(.025,.01,size,k,-.022,0,'#b7b0a6',hall)}
  // Outer shell; each wall gets its own paint below.
  for(const s of [-1,1]){box(.35,height,size,s*HALL,height/2,0,'#2a2626',hall);box(size,height,.35,0,height/2,s*HALL,'#2a2626',hall)}
  // White ceiling with a grid of luminous panels, like a museum light ceiling.
  box(size,.2,size,0,height+.1,0,mat('#f7f4ef',{emissive:'#f2ede5',emissiveIntensity:.55}),hall)
  for(let x=-8;x<=8;x+=4)for(let z=-8;z<=8;z+=4){const panel=box(3.7,.04,3.7,x,height-.02,z,glow('#fffaf1',.9),hall);panel.castShadow=false}

  // Lighting: even fill from the light ceiling, one shadow-casting key, and a wall washer per wall.
  const fill=new THREE.PointLight('#fff8ee',30,36,1.5);fill.position.set(0,height-.6,0);hall.add(fill)
  const key=new THREE.SpotLight('#fff6ea',140,30,.95,.75,1.6);key.position.set(0,height-.2,0);key.target.position.set(0,0,0)
  key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.02;key.shadow.bias=-.0001;key.shadow.radius=4;hall.add(key,key.target)

  // Posters cast a soft shadow onto the paint, so they read as prints hung on the wall.
  const shadowMat=(()=>{const [c,ctx]=canvas(256,320);ctx.filter='blur(14px)';ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(34,38,188,252);const m=new THREE.MeshBasicMaterial({map:texture(c),transparent:true,depthWrite:false});mats.set('poster-shadow',m);return m})()

  galleryGroups.forEach((room,ri)=>{
    const t=wallTransform(ri),wall=new THREE.Group();wall.position.set(t.x,0,t.z);wall.rotation.y=t.rotation;hall.add(wall)
    const paint=PAINT[room.id],tint=TINT[room.id],count=room.works.length,front=room.wall==='front'
    // Painted wall and a darker skirting.
    const face=mesh(new THREE.PlaneGeometry(size-.35,height),mat(paint,{roughness:.92}),0,height/2,.005,wall);face.castShadow=false
    box(size-.35,.16,.03,0,.08,.02,new THREE.Color(paint).multiplyScalar(.6).getStyle(),wall)
    // Wall washer: a warm spotlight from the ceiling grazing this wall evenly.
    const washer=new THREE.SpotLight('#fff3e2',90,22,.75,.9,1.4);washer.position.set(0,height-.3,6);washer.target.position.set(0,2.6,0);wall.add(washer,washer.target)

    // Big confident lettering above the posters: series number, title and one line of context.
    const left=front?-(HALL-1.1):-(count-1)/2*2.55-.95
    const number=label(String(ri+1).padStart(2,'0'),{width:8,color:tint,font:'700 120px "Helvetica Neue", Helvetica, Arial, sans-serif',spacing:4});number.position.set(left+4,5.6,.03);wall.add(number)
    const titleWidth=front?7.4:11,title=label(room.title,{width:titleWidth,color:CREAM,font:'800 190px "Helvetica Neue", Helvetica, Arial, sans-serif',spacing:-4});title.position.set(left+.85+titleWidth/2,front?5.68:5.6,.03);wall.add(title)
    const sub=label(`${room.subtitle} — ${String(count).padStart(2,'0')} works`,{width:8,color:tint,font:'400 70px "Helvetica Neue", Helvetica, Arial, sans-serif',spacing:2});sub.position.set(left+4,4.82,.03);wall.add(sub)
    box(.9,.035,.01,left+.45,4.5,.02,tint,wall)
    // Wall text: the series introduction, set like a museum panel to the right of the title.
    const intro=paragraph(language==='en'?room.about.en:room.about.kk,{width:7.4,color:CREAM,font:'400 62px "Helvetica Neue", Helvetica, Arial, sans-serif',lineHeight:86});intro.position.set(front?7.2:6.9,5.05,.03);wall.add(intro)
    // Ceiling track with one spot aimed at every poster.
    const rail=box(size-2.2,.05,.09,0,height-.1,1.6,steel,wall);rail.castShadow=false

    room.works.forEach((work,i)=>{
      const slot=artworkPlacement(ri,i,count),frame=new THREE.Group()
      frame.position.set(slot.x,2.75,.06);wall.add(frame);frame.userData.work=work.index;targets.push(frame)
      const spot=new THREE.Group();spot.position.set(slot.x,height-.3,1.6);spot.rotation.x=Math.atan2(1.6,height-.3-2.75);wall.add(spot)
      cylinder(.025,.2,0,.1,0,steel,spot,8);cylinder(.1,.32,0,-.12,0,steel,spot,20);cylinder(.075,.01,0,-.285,0,glow('#fff1d8',2.2),spot,20)
      new THREE.TextureLoader().load(work.medium||work.src,map=>{
        if(isDisposed()){map.dispose();return}map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;textures.push(map)
        // Frameless: the artwork alone at its true proportions, a soft shadow behind it, a small caption below.
        const ratio=map.image.width/map.image.height,h=Math.min(2.6,2.15/ratio),w=h*ratio
        const art=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,toneMapped:false}),0,0,.03,frame);art.castShadow=false;art.name='poster'
        const shade=mesh(new THREE.PlaneGeometry(w*1.16,h*1.14),shadowMat,.06,-.1,0,frame);shade.castShadow=false;shade.receiveShadow=false
        const pool=mesh(new THREE.PlaneGeometry(w*2.3,h*1.9),poolMat,0,.2,-.03,frame);pool.castShadow=false;pool.receiveShadow=false
        const caption=label(work.title,{width:2.4,color:CREAM,font:'500 120px "Helvetica Neue", Helvetica, Arial, sans-serif',align:'center'});caption.position.set(0,-h/2-.28,.02);frame.add(caption)
        const index=label(`${String(i+1).padStart(2,'0')} / ${String(count).padStart(2,'0')}`,{width:2.4,color:tint,font:'400 84px "Helvetica Neue", Helvetica, Arial, sans-serif',align:'center',spacing:4});index.position.set(0,-h/2-.52,.02);frame.add(index)
        invalidate()
      })
    })
  })

  // Oak gallery benches on black steel legs, one facing each wall.
  for(const b of BENCHES){const bench=new THREE.Group();bench.position.set(b.x,0,b.z);bench.rotation.y=b.hx<1?Math.PI/2:0;hall.add(bench)
    box(2.6,.08,.55,0,.46,0,mat('#b98c5e',{roughness:.55}),bench)
    for(const dx of [-1.05,1.05]){box(.05,.42,.05,dx,.21,-.22,steel,bench);box(.05,.42,.05,dx,.21,.22,steel,bench);box(.05,.04,.5,dx,.42,0,steel,bench)}}

  // Potted trees in the corners.
  for(const [x,z] of [[-12.25,-12.25],[12.25,-12.25],[12.25,12.25],[-12.25,12.25]]){const tree=new THREE.Group();tree.position.set(x,0,z);hall.add(tree)
    cylinder(.38,.7,0,.35,0,mat('#f2eee8',{roughness:.6}),tree,32);cylinder(.34,.04,0,.69,0,'#3b2a20',tree,32);cylinder(.04,1.6,0,1.45,0,'#5a4030',tree,8)
    for(const [dx,dy,dz,r] of [[0,2.45,0,.55],[.32,2.1,.1,.42],[-.3,2.2,-.15,.45],[.05,2.8,.2,.38],[-.15,1.85,.3,.33]]){const leaf=mesh(new THREE.IcosahedronGeometry(r,1),mat('#3f6b3a',{roughness:.85,flatShading:true}),dx,dy,dz,tree);leaf.rotation.set(dx*3,dy,dz*3)}}

  // Lit EXIT sign above the return door.
  {const t=wallTransform(galleryGroups.findIndex(g=>g.wall==='front')),sign=new THREE.Group();sign.position.set(t.x*(1-1.6/(HALL-.175)),5.75,t.z*(1-1.6/(HALL-.175)));sign.rotation.y=t.rotation;hall.add(sign)
    // Hangs from the ceiling just in front of the door, readable from the middle of the hall.
    box(1.1,.32,.1,0,0,.08,'#f4f1ec',sign);for(const dx of [-.4,.4])cylinder(.008,.5,dx,.41,.08,steel,sign,6)
    const [c,ctx]=canvas(512,128);ctx.fillStyle='#14864e';ctx.fillRect(0,0,512,128);ctx.fillStyle='#ffffff';ctx.font='800 72px "Helvetica Neue", Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(language==='en'?'EXIT ←':'ШЫҒУ ←',256,66)
    const face=mesh(new THREE.PlaneGeometry(1,.25),new THREE.MeshBasicMaterial({map:texture(c),toneMapped:false}),0,0,.135,sign);face.castShadow=false}

  // Ceiling services: slot air diffusers, smoke detectors and a security camera in one corner.
  for(const s of [-1,1]){box(.08,.03,20,s*10.6,height-.01,0,'#2a2626',hall);box(20,.03,.08,0,height-.01,s*10.6,'#2a2626',hall)}
  for(const [x,z] of [[-6,-6],[6,6],[6,-6],[-6,6]]){cylinder(.09,.04,x,height-.02,z,'#ffffff',hall,20);cylinder(.012,.01,x+.04,height-.045,z,glow('#ff3b30',2),hall,6)}
  {const cam=new THREE.Group();cam.position.set(HALL-.4,5.9,-(HALL-.4));cam.rotation.y=Math.PI/4;hall.add(cam)
    box(.06,.06,.3,0,0,.15,steel,cam);box(.16,.14,.34,0,-.08,.36,mat('#f2eee8'),cam);cylinder(.05,.04,0,-.08,.54,steel,cam,16).rotation.x=Math.PI/2}

  return {setRoom(){},update(){}}
}
