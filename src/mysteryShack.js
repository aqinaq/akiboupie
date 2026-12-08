import * as THREE from 'three'

// A walkable, hand-built curio shop. All textures are local procedural drawings.
export function buildMysteryShack(scene, { textures, targets = [], onOpen = () => {}, works = [], onProject = () => {}, onAdd = () => {} }) {
  const root = new THREE.Group(); root.name = 'Mystery Shack — gift shop'; scene.add(root)
  const mat = (color, extra = {}) => new THREE.MeshToonMaterial({ color, ...extra })
  const ink = mat('#29251f'), brass = mat('#aa8145'), cream = mat('#dfcf9d'), red = mat('#833c32')
  function texture(draw, w = 512, h = 256) {
    const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h
    draw(canvas.getContext('2d'), w, h)
    const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; textures.push(map); return map
  }
  let seed = 831
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 }
  const woodMap = texture((c,w,h) => {
    c.fillStyle = '#f4e5c3'; c.fillRect(0,0,w,h)
    for(let i=0;i<25;i++){const y=random()*h;c.strokeStyle=`rgba(53,35,23,${.08+random()*.13})`;c.lineWidth=.5+random()*2;c.beginPath();c.moveTo(0,y);for(let x=0;x<=w;x+=16)c.lineTo(x,y+Math.sin(x*.025+i)*3);c.stroke()}
    for(let i=0;i<7;i++){const x=random()*w,y=random()*h;c.strokeStyle='#775b3c';for(let j=1;j<4;j++){c.beginPath();c.ellipse(x,y,j*8,j*1.9,.03,0,Math.PI*2);c.stroke()}}
  })
  const wood = ['#c8aa78','#dfc493','#b99a70','#e0cda4','#c7ae86'].map(color=>mat(color,{map:woodMap}))
  const green = ['#e3cfaa','#e9d9b6','#d9c5a0','#efddba'].map(color=>mat(color,{map:woodMap}))
  const beam = mat('#604137',{map:woodMap})
  const mesh = (g,m,x,y,z,parent=root) => {const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
  const edgeMaterial=new THREE.LineBasicMaterial({color:'#49392e',transparent:true,opacity:.55})
  const box = (w,h,d,x,y,z,m=beam,parent=root) => {
    const o=mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,parent)
    if(Math.max(w,h,d)>.65){const edges=new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry),edgeMaterial);edges.raycast=()=>{};o.add(edges)}
    return o
  }
  const ball = (r,x,y,z,m,parent=root) => mesh(new THREE.SphereGeometry(r,12,8),m,x,y,z,parent)
  const cylinder = (r1,r2,h,x,y,z,m,parent=root) => mesh(new THREE.CylinderGeometry(r1,r2,h,12),m,x,y,z,parent)
  function sign(text,x,y,z,w=2,h=.65,bg='#c9b889',fg='#422d24',angle=0,parent=root){
    const group=new THREE.Group();group.position.set(x,y,z);group.rotation.z=angle;parent.add(group)
    box(w+.12,h+.12,.10,0,0,-.03,beam,group)
    const map=texture((c,cw,ch)=>{c.fillStyle=bg;c.fillRect(0,0,cw,ch);c.strokeStyle=fg;c.globalAlpha=.25;c.lineWidth=5;c.strokeRect(13,12,cw-26,ch-24);c.globalAlpha=1;c.textAlign='center';c.textBaseline='middle';const lines=text.split('\n');c.font=`900 ${Math.min(88,420/Math.max(...lines.map(t=>t.length))*1.65)}px Georgia`;lines.forEach((line,i)=>c.fillText(line,cw/2,ch/2+(i-(lines.length-1)/2)*90,cw-35));for(let i=0;i<100;i++){c.fillStyle='rgba(58,35,20,.08)';c.fillRect(random()*cw,random()*ch,random()*10,2)}},512,Math.round(512*h/w))
    mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map}),0,0,.03,group)
    for(const nx of [-w/2+.07,w/2-.07])ball(.025,nx,0,.05,ink,group)
    return group
  }
  // Reference palette: pale horizontal clapboards, staggered planks and heavy brown beams.
  for(let row=0;row<22;row++)for(let col=0;col<6;col++)box(2.98,.15,.98,-7.5+col*3,-.10,-7.5+row,wood[(row+col)%wood.length])
  for(let i=0;i<15;i++){
    box(18,.43,.22,0,.22+i*.44,-8,green[i%4])
    box(18,.43,.22,0,.22+i*.44,13.5,green[(i+1)%4])
    for(const side of [-1,1])box(.22,.43,21.5,side*9,.22+i*.44,2.75,green[i%4])
  }
  for(const z of [-7.7,-1.5,5,13.2]){box(18,.42,.42,0,6.45,z);for(const x of [-8.7,8.7])box(.42,6.5,.42,x,3.25,z)}
  for(const x of [-8.7,8.7]){box(.35,.3,21.4,x,.2,2.8);box(.4,.42,21.4,x,6.45,2.8)}
  for(let i=0;i<22;i++)box(18,.15,.97,0,6.75,-7.5+i,wood[i%5])
  box(18,.24,.28,0,.26,-7.8)
  const counterStart=root.children.length
  // Counter and a crooked cluster of the familiar tourist-trap notices.
  box(7.1,1.65,1.5,-2.5,.83,-5.1,wood[0]);box(7.4,.2,1.8,-2.5,1.74,-5.1,wood[2])
  for(let i=0;i<13;i++)box(.49,1.48,.07,-5.55+i*.51,.85,-4.31,wood[i%5])
  box(7.15,.12,.1,-2.5,.18,-4.23);box(7.15,.12,.1,-2.5,1.55,-4.23)
  sign('PAY HERE',-2.7,4.18,-6.1,3.3,.8,'#d8bd78','#71392c',-.06)
  for(const x of [-4.05,-1.35])cylinder(.016,.016,2,x,5.55,-6.1,ink)
  sign('NO REFUNDS',-2.7,1.12,-4.16,2.5,.48,'#d4bf8c','#87392f',.04)
  sign("IT’S IMPOSSIBLE!",-5.5,5.3,-7.7,3.5,.62,'#c5ab79','#46382b',.07)
  sign('MYSTERY SHACK',1.5,6.25,-7.65,5.2,.8,'#a38654','#352c23',-.025)
  // Old brass cash register and receipt roll.
  box(1.05,.25,.7,-1.1,1.99,-5,brass);box(.85,.55,.5,-1.1,2.33,-5.12,brass)
  box(.64,.22,.04,-1.1,2.49,-4.85,ink);sign('$ 6.18',-1.1,2.49,-4.81,.57,.17,'#303c32','#c9cfaa')
  for(let r=0;r<3;r++)for(let c=0;c<5;c++)ball(.042,-1.43+c*.16,2.06+r*.045,-4.66-r*.075,cream)
  sign('PLEASE\nPAY',.2,2.25,-4.9,.55,.7,'#d9ccab','#4f4330',-.1)
  root.children.slice(counterStart).forEach(o=>{o.position.x+=2.1})
  // Shelves full of implausible souvenirs.
  function shelf(x,z,w){box(w,3.5,.20,x,2,-7.6,beam);for(const sx of [x-w/2,x+w/2])box(.13,3.6,.8,sx,2,z,wood[2]);for(const y of [.3,1.4,2.5,3.6])box(w+.15,.13,.85,x,y,z,wood[0])}
  shelf(3.7,-7.05,3.1)
  const jarMat=mat('#82a39b',{transparent:true,opacity:.38,depthWrite:false})
  function jar(x,y,z){cylinder(.19,.21,.43,x,y+.23,z,jarMat);cylinder(.22,.22,.07,x,y+.48,z,brass);const eye=ball(.115,x,y+.23,z+.09,cream);ball(.06,x,y+.23,z+.18,mat('#698b77'));ball(.025,x,y+.23,z+.225,ink);return eye}
  function skull(x,y,z){const head=ball(.23,x,y+.23,z,cream);head.scale.set(1,1.1,.8);for(const dx of [-.09,.09])ball(.067,x+dx,y+.25,z+.15,ink);box(.16,.12,.17,x,y+.04,z+.04,cream);for(let i=0;i<3;i++)box(.018,.07,.01,x-.05+i*.05,y+.02,z+.133,ink)}
  for(const x of [2.7,3.3,4])jar(x,2.57,-6.94)
  for(const x of [2.7,4.6])skull(x,3.68,-6.95)
  for(let i=0;i<7;i++){const x=2.5+i*.4;box(.33,.58,.4,x,1.76,-6.95,mat(i%2?'#a89464':'#7c594a'));sign('?',x,1.76,-6.72,.22,.37,'#b6a679','#473a2b')}
  for(let i=0;i<6;i++){const book=box(.16,.64+random()*.2,.4,-1+i*.31,.72,-4.12,mat(['#65483a','#8e623f','#7e8260'][i%3]));book.rotation.z=(random()-.5)*.2}
  // The mounted horned creature, on an oval plaque.
  const plaque=ball(.95,.2,4.65,-7.5,wood[2]);plaque.scale.set(.85,1,.17)
  const head=ball(.57,.2,4.65,-7.1,mat('#826b4e'));head.scale.set(1,1.1,.85)
  for(const dx of [-.43,.43]){ball(.21,.2+dx,5.05,-7.12,wood[1]);ball(.105,.2+dx*.54,4.82,-6.62,cream);ball(.042,.2+dx*.54,4.82,-6.53,ink)}
  const snout=ball(.32,.2,4.43,-6.62,wood[1]);snout.scale.set(1.2,.7,.8);ball(.14,.2,4.49,-6.36,ink)
  const horn=mesh(new THREE.ConeGeometry(.14,.9,9),cream,.2,5.56,-6.95);horn.rotation.x=.3
  sign('BEHOLD!',.2,3.65,-7.4,1.6,.35,'#c4b27e','#6b3428',-.04)
  // Back entrance with diamond glazing, and an ice-cream chest beneath the trophy.
  box(2.45,4.6,.2,-6.6,2.3,-7.7,beam)
  box(2.1,4.25,.15,-6.6,2.15,-7.55,wood[0])
  box(1.7,2.05,.06,-6.6,2.95,-7.43,mat('#eef1d6'))
  for(const side of [-1,1]){const cross=box(.055,2.2,.04,-6.6,2.95,-7.37,beam);cross.rotation.z=side*.6}
  box(1.85,.12,.1,-6.6,1.8,-7.32,beam);ball(.09,-5.85,1.6,-7.3,brass)
  sign('EXIT',-6.6,4.75,-7.4,1.4,.3,'#d8bd92','#694331')
  box(2.5,1.55,1.3,-3.6,.78,-6.4,mat('#819b8c'))
  const lid=box(2.55,.22,1.4,-3.6,1.64,-6.4,cream);lid.rotation.x=.12
  box(2.2,.04,1.06,-3.6,1.79,-6.37,mat('#c1d1c4',{transparent:true,opacity:.7}))
  const ice=sign('ICE CREAM',-3.6,.8,-5.72,1.8,.55,'#819b8c','#f4dfb2',-.12)
  ice.rotation.z=-.12
  // Opposite wall: vending machine, employees door and the fortune-teller cabinet.
  const back=new THREE.Group();back.position.set(0,0,13.25);back.rotation.y=Math.PI;root.add(back)
  box(2.25,4.6,.25,0,2.3,0,beam,back);box(1.94,4.2,.18,0,2.1,.18,wood[2],back)
  sign('Employees\nOnly',0,3,.3,1.5,.95,'#8b633b','#e2bd70',.07,back)
  box(1.95,.65,.1,0,4.45,.21,mat('#b8a15c'),back)
  for(const x of [-.55,0,.55]){const diamond=box(.3,.3,.04,x,4.45,.3,cream,back);diamond.rotation.z=Math.PI/4}
  ball(.07,.75,1.85,.31,brass,back)
  box(2.3,4.4,1.1,-2.9,2.2,.45,mat('#8d8b80'),back)
  box(1.77,3.1,.08,-3.05,2.6,1.04,mat('#c9d1bd'),back)
  for(let row=0;row<4;row++)for(let col=0;col<3;col++){
    box(.42,.57,.06,-3.62+col*.57,1.43+row*.75,1.1,cream,back)
    const packet=sign('?',-3.62+col*.57,1.43+row*.75,1.15,.28,.39,'#d4c69e','#968a6a',0,back);packet.name='Vending packet'
  }
  box(1.7,.3,.09,-3.05,.55,1.05,ink,back)
  for(let i=0;i<7;i++)box(.1,.1,.06,-1.95,1.6+i*.16,1.05,ink,back)
  const clock=ball(.65,-2.9,5,.3,mat('#af6d3f'),back);clock.scale.set(1.35,.8,.15)
  box(.035,.39,.04,-2.9,5.08,.42,brass,back);box(.3,.035,.04,-2.76,5,.43,brass,back)
  box(2.1,4.5,1.05,3,2.25,.45,red,back);box(1.7,3.8,.1,3,2.25,1,mat('#be9b5a'),back)
  sign('TEST YOUR\nMYSTERY',3,3.6,1.1,1.4,.55,'#654234','#e5c58b',0,back)
  box(1.4,.72,.08,3,2.8,1.1,ink,back)
  for(const x of [2.48,3,3.52])cylinder(.16,.16,.1,x,2.14,1.2,ink,back)
  for(const x of [2.2,3.8])for(let i=0;i<4;i++)ball(.1,x,2.7+i*.4,1.1,brass,back)
  // Familiar tall footprint, maps and diving helmet by the window.
  const footprint=ball(1,7.8,1.6,7,mat('#696a60'));footprint.scale.set(.7,1.5,.17);footprint.rotation.z=-.17
  const sole=ball(.57,7.8,1.55,7.2,ink);sole.scale.set(.7,1.5,.08)
  for(let i=0;i<4;i++)ball(.14,7.42+i*.22,2.7-Math.abs(i-1)*.06,7.2,ink)
  box(1.5,1.35,1,7.5,.68,4.7,mat('#739589'));sign('MAPS',7.5,.8,5.23,1.1,.65,'#a7b5a0','#7b493a',-.07)
  for(let i=0;i<10;i++){const map=box(.55,.8,.035,7.05+(i%3)*.32,1.5+Math.floor(i/3)*.12,4.5+Math.floor(i/3)*.14,cream);map.rotation.z=(random()-.5)*.2}
  box(1.4,1.5,1.1,7.6,.75,2.5,beam);cylinder(.55,.66,.18,7.6,1.6,2.5,brass)
  ball(.58,7.6,2.12,2.5,brass);const porthole=cylinder(.35,.35,.08,7.6,2.12,3,ink);porthole.rotation.x=Math.PI/2
  for(const dx of [-.2,0,.2])box(.035,.58,.04,7.6+dx,2.12,3.06,brass)
  // Question-mark shirts hung on a rail on the right wall.
  const apparel=new THREE.Group();apparel.position.set(8.65,0,-2.1);apparel.rotation.y=-Math.PI/2;root.add(apparel)
  box(5,.08,.08,0,4.35,0,brass,apparel)
  for(let i=0;i<3;i++){const x=-1.6+i*1.6,m=mat(['#bca14e','#b38a52','#79918b'][i]);box(.85,1.05,.08,x,3.38,0,m,apparel);for(const side of [-1,1]){const sleeve=box(.45,.43,.08,x+side*.52,3.72,0,m,apparel);sleeve.rotation.z=side*.5}sign('?',x,3.4,.07,.39,.6,'#bca14e','#3f4633',0,apparel);cylinder(.025,.025,.4,x,4.1,0,brass,apparel)}
  // Barrels, rolled maps, a journal, and a specimen under glass.
  function barrel(x,z){cylinder(.54,.46,1.1,x,.55,z,wood[0]);for(const y of [.16,.88])cylinder(.55,.55,.09,x,y,z,ink);cylinder(.51,.51,.06,x,1.12,z,wood[2])}
  barrel(6.6,.5);barrel(-7.1,-2.7);barrel(7.5,1.4)
  for(let i=0;i<8;i++){const roll=cylinder(.07,.07,.8,6.6+(random()-.5)*.55,1.34,.5+(random()-.5)*.55,cream);roll.rotation.z=(random()-.5)*.5}
  sign('MAPS\n50¢',6.6,.69,1.07,.65,.55,'#d8c491','#4e3828',.08)
  box(2.7,.17,1.5,-4.5,1.15,.2,wood[2]);for(const x of [-5.55,-3.45])for(const z of [-.3,.7])box(.14,1.1,.14,x,.55,z)
  const journal=box(.85,.16,1.05,-4.8,1.34,.2,red);journal.rotation.y=-.2
  const cover=sign('✋ 3',-4.8,1.43,.2,.65,.8,'#7e3730','#c5a15d');cover.rotation.x=-Math.PI/2;cover.rotation.z=-.2
  cylinder(.38,.44,.13,-3.65,1.3,.2,brass);const specimen=ball(.35,-3.65,1.65,.2,jarMat);const crystal=mesh(new THREE.OctahedronGeometry(.22),mat('#91a5a0',{emissive:'#506d63',emissiveIntensity:.3}),-3.65,1.65,.2)
  sign('DO NOT TOUCH',-4.5,.88,1,.95,.25,'#d0ba89','#843e30',-.03)
  // The specimen and vintage television open their matching project shelves.
  function entrance(object, type){object.userData.action='motion-archive';object.userData.activate=()=>onOpen(type);targets.push(object)}
  entrance(specimen,'code');entrance(crystal,'code')
  const television=new THREE.Group();television.position.set(4.8,0,-2.6);root.add(television)
  box(3.1,.17,1.3,0,.9,0,wood[2],television)
  for(const x of [-1.3,1.3])box(.15,.9,.9,x,.45,0,beam,television)
  box(2.8,1.85,1,0,1.94,0,wood[2],television)
  box(2.25,1.5,.08,-.18,1.94,.53,ink,television)
  const screen=sign('▷   PLAY',-.18,1.94,.59,2.03,1.29,'#526c62','#e5ddb2',0,television)
  for(const y of [1.62,2.18]){const knob=cylinder(.12,.12,.09,1.19,y,.59,brass,television);knob.rotation.x=Math.PI/2}
  for(let i=0;i<5;i++)box(.27,.025,.025,1.19,1.36+i*.06,.57,ink,television)
  for(const side of [-1,1]){const antenna=cylinder(.018,.018,1.05,side*.3,3.15,0,brass,television);antenna.rotation.z=side*.55}
  sign('STRANGE PICTURES',0,.62,.7,2.4,.34,'#ccb88b','#583d2b',.03,television)
  entrance(television,'video');entrance(screen,'video')
  sign('FIELD NOTES  →',-4.5,1.85,-.35,1.8,.36,'#c9b581','#62412e',-.06)
  // Red patterned rug leaves a clear central walking aisle.
  box(4.3,.025,5.8,.9,.005,2,red)
  for(const x of [-1.1,2.9])box(.075,.012,5.6,x,.024,2,cream)
  for(const z of [-.65,4.65])box(4,.012,.075,.9,.024,z,cream)
  const rugMap=texture((c,w,h)=>{c.fillStyle='#a85d48';c.fillRect(0,0,w,h);c.strokeStyle='#d5ae63';c.lineWidth=13;c.strokeRect(16,16,w-32,h-32);c.fillStyle='#d5ae63';c.beginPath();c.moveTo(w/2,60);c.lineTo(w*.79,h*.83);c.lineTo(w*.21,h*.83);c.closePath();c.fill();c.strokeStyle='#68412c';c.lineWidth=5;c.beginPath();c.ellipse(w/2,h*.57,48,23,0,0,Math.PI*2);c.stroke();c.fillStyle='#68412c';c.beginPath();c.ellipse(w/2,h*.57,10,20,0,0,Math.PI*2);c.fill()},512,640)
  const eyeRug=mesh(new THREE.PlaneGeometry(4.1,5.6),new THREE.MeshBasicMaterial({map:rugMap}),.9,.035,2);eyeRug.rotation.x=-Math.PI/2

  // Tall, moonlit forest window on the left wall.
  const windowGroup=new THREE.Group();windowGroup.position.set(-8.78,3.3,1);windowGroup.rotation.y=Math.PI/2;root.add(windowGroup)
  const forest=texture((c,w,h)=>{const gradient=c.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'#7d9b94');gradient.addColorStop(1,'#b2b49a');c.fillStyle=gradient;c.fillRect(0,0,w,h);for(let i=0;i<22;i++){const x=random()*w,y=random()*h*.5;c.fillStyle=i%2?'#3c5e55':'#56756a';c.beginPath();c.moveTo(x,y);c.lineTo(x-55,h);c.lineTo(x+55,h);c.fill();c.fillRect(x-4,y+70,8,h)}})
  mesh(new THREE.PlaneGeometry(3,3.5),new THREE.MeshBasicMaterial({map:forest}),0,0,0,windowGroup)
  for(const x of [-1.55,0,1.55])box(.13,3.65,.18,x,0,.1,beam,windowGroup)
  for(const y of [-1.8,0,1.8])box(3.2,.14,.18,0,y,.1,beam,windowGroup)
  const windowLight=new THREE.PointLight('#a9b9ac',7,10,2);windowLight.position.set(-7,3.8,1);root.add(windowLight)
  // Warm pendant lights, visible cages, and faint floating dust.
  for(const [x,z] of [[-3,-3],[3,3],[0,9]]){
    cylinder(.023,.023, .65,x,6.15,z,ink)
    cylinder(.43,.14,.22,x,5.45,z,brass)
    cylinder(.22,.22,.48,x,5.12,z,mat('#f6d68c',{emissive:'#ffc366',emissiveIntensity:.28}))
    cylinder(.3,.3,.09,x,4.86,z,ink)
    for(const dx of [-.25,.25])box(.035,.6,.035,x+dx,5.13,z,ink)
    const light=new THREE.PointLight('#efc18b',17,10,2);light.position.set(x,4.95,z);root.add(light)
  }
  // Project souvenirs: every occupied slot opens its own project, not a category.
  const cabinet=new THREE.Group();cabinet.position.set(-8,0,5.5);cabinet.rotation.y=Math.PI/2;root.add(cabinet)
  box(7.6,2.8,.28,0,1.5,-.2,beam,cabinet)
  for(const x of [-3.85,3.85])box(.17,3.2,1.3,x,1.6,.25,beam,cabinet)
  for(const y of [.35,1.7,3.1])box(7.9,.16,1.45,0,y,.3,beam,cabinet)
  sign('SOUVENIRS',0,4.25,0,5.1,.7,'#765341','#e9bd68',-.035,cabinet)
  sign('GIFTS = PROJECTS',0,3.55,.1,3.7,.4,'#b65342','#f7de9e',.025,cabinet)
  for(const x of [-2.1,2.1])cylinder(.02,.02,.65,x,4.86,0,ink,cabinet)
  // Mounted fish and narrow hanging postcard rack.
  const fishPlaque=ball(.7,0,5.3,-.05,wood[2],cabinet);fishPlaque.scale.set(1.9,.65,.13)
  const fish=ball(.4,0,5.3,.13,mat('#aca66b'),cabinet);fish.scale.set(2,.62,.23)
  const tail=mesh(new THREE.ConeGeometry(.3,.5,3),mat('#9b8152'),-.9,5.3,.13,cabinet);tail.rotation.z=-Math.PI/2
  ball(.045,.48,5.37,.24,ink,cabinet)
  let giftPage=0,projectWorks=[],giftTargets=[],giftTextures=[],giftGroup=null
  const pageSign=sign('MORE GIFTS →',0,.13,1.05,2.1,.24,'#d9c397','#654532',0,cabinet)
  pageSign.userData.action='gift-page';pageSign.userData.activate=()=>{giftPage=(giftPage+1)%Math.max(1,Math.ceil(projectWorks.length/12));renderGifts()};targets.push(pageSign)
  function renderGifts(){
    for(const target of giftTargets){const i=targets.indexOf(target);if(i>=0)targets.splice(i,1)}giftTargets=[]
    if(giftGroup){giftGroup.traverse(o=>{o.geometry?.dispose();if(o.material&&o.material!==edgeMaterial&&![ink,brass,cream,red,beam,jarMat,...wood,...green].includes(o.material))o.material.dispose()});cabinet.remove(giftGroup)}
    for(const map of giftTextures){map.dispose();const i=textures.indexOf(map);if(i>=0)textures.splice(i,1)}
    const textureStart=textures.length
    giftGroup=new THREE.Group();cabinet.add(giftGroup)
    pageSign.visible=projectWorks.length>12
    for(let i=0;i<12;i++){
      const work=projectWorks[giftPage*12+i],x=-3.15+(i%6)*1.26,y=i<6?1.79:.44
      const gift=new THREE.Group();gift.position.set(x,y,.35);giftGroup.add(gift)
      const kind=work?.type||['video','code','text'][i%3]
      if(kind==='video'){
        box(.86,.83,.65,0,.45,0,red,gift);box(.9,.11,.69,0,.9,0,beam,gift)
        sign(work?'▷':'?',0,.46,.35,.58,.55,'#a4483c','#efcd8c',-.03,gift)
      }else if(kind==='code'){
        box(.82,.78,.65,0,.43,0,mat('#59786c'),gift);box(.9,.12,.73,0,.88,0,beam,gift)
        box(.12,.78,.67,0,.43,0,brass,gift)
        sign(work?'{ }':'?',0,.52,.32,.5,.6,'#59786c','#ebd4a2',0,gift)
      }else{
        cylinder(.3,.34,.13,0,.08,0,brass,gift)
        ball(.32,0,.48,0,jarMat,gift);mesh(new THREE.OctahedronGeometry(.23),mat('#b3aa79'),0,.45,0,gift)
        cylinder(.3,.3,.07,0,.83,0,brass,gift)
      }
      sign(work?work.title.slice(0,32):'YOUR PROJECT',0,-.03,.79,1.1,.23,'#ead6ac','#604431',0,gift)
      gift.userData.action='project-gift';gift.userData.projectId=work?.id||work?.src;gift.userData.title=work?.title||'Add project'
      gift.userData.activate=()=>work?onProject(work.id||work.src):onAdd(kind)
      targets.push(gift);giftTargets.push(gift)
    }
    giftTextures=textures.slice(textureStart)
  }
  function setWorks(next){projectWorks=next;giftPage=Math.min(giftPage,Math.max(0,Math.ceil(next.length/12)-1));renderGifts()}
  setWorks(works)
  const positions=new Float32Array(75*3);for(let i=0;i<75;i++){positions[i*3]=(random()-.5)*16;positions[i*3+1]=random()*6;positions[i*3+2]=random()*18-6}
  const dustGeometry=new THREE.BufferGeometry();dustGeometry.setAttribute('position',new THREE.BufferAttribute(positions,3))
  const dust=new THREE.Points(dustGeometry,new THREE.PointsMaterial({color:'#e8cf91',size:.025,transparent:true,opacity:.35,depthWrite:false}));dust.raycast=()=>{};root.add(dust)
  return { setWorks, update(time){dust.position.y=Math.sin(time*.17)*.12;crystal.rotation.y=time*.25}, constrain(x,z){
    const nx=THREE.MathUtils.clamp(x,-6.9,6.4),nz=THREE.MathUtils.clamp(z,-6.4,11)
    // Keep visitors in front of the counter and out of the journal table.
    return {x:nx,z:nx<1.5&&nx>-6.6&&nz<-3.7?-3.7:nx>-6.2&&nx<-2.8&&nz>-1.1&&nz<1.5?(z>.2?1.5:-1.1):nz}
  } }
}
