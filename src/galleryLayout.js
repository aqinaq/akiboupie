import { graphicWorks } from './collections.js'
// One square hall: each series hangs on its own wall, so every poster is visible from the centre.
// Order matches the room navigation: main (back), dessert (left), sushi (right), claude (entrance wall).
export const galleryRooms = [
  { id:'main', kk:'Негізгі қабырға', en:'Main wall', title:'THE POSTER HOUSE', subtitle:'Independent voices', wall:'back', accent:'#6b5a8e', ink:'#2a2630', about:{en:'Standalone posters: type experiments, an album cover, café and pizza promos, and a few notes to self.',kk:'Жеке постерлер: типографика эксперименттері, альбом мұқабасы, кафе мен пицца жарнамасы және өзіме арналған бірнеше жазба.'} },
  { id:'dessert', kk:'Десерт', en:'Dessert', title:'SWEET SALON', subtitle:'Sugar, colour & a little joy', wall:'left', accent:'#8f3a4c', ink:'#2a2630', about:{en:'Jardin des Macarons: a full campaign for a fictional macaron café — opening poster, menu, new flavours and celebration cakes in one red-serif, olive-and-cream system.',kk:'Jardin des Macarons: ойдан шығарылған макарон кафесіне толық науқан — ашылу постері, мәзір, жаңа дәмдер және мерекелік торттар; қызыл серифті, зәйтүн-кремді бір жүйе.'} },
  { id:'sushi', kk:'Суши', en:'Sushi', title:'UMAMI CLUB', subtitle:'Rice, rhythm & red', wall:'right', accent:'#c4412f', ink:'#2a2630', about:{en:'Shinkai Sushi: nine posters for a fictional sushi bar in Astana. One red-and-navy palette and bold type, nine different reasons to come in.',kk:'Shinkai Sushi: Астанадағы ойдан шығарылған суши-барға тоғыз постер. Бір қызыл-көк палитра мен батыл шрифт, келуге тоғыз түрлі себеп.'} },
  { id:'claude', kk:'Claude', en:'Claude', title:'THE THINKING ROOM', subtitle:'Ideas in conversation', wall:'front', accent:'#c65c40', ink:'#2a2630', about:{en:'An eight-slide Instagram carousel in Kazakh explaining what makes Claude different, from Claude Code to Artifacts. Not affiliated with Anthropic.',kk:'Claude-тың ерекшелігін түсіндіретін сегіз слайдты қазақша Instagram карусель: Claude Code-тан Артефактілерге дейін. Anthropic-пен байланысы жоқ.'} },
]
export function galleryCategory(work) { return galleryRooms.some(room=>room.id===work.series)?work.series:/^Dessert/i.test(work.title)?'dessert':/^Sushi/i.test(work.title)?'sushi':/^Claude/i.test(work.title)?'claude':'main' }
export const galleryGroups = galleryRooms.map(room=>({...room, works:graphicWorks.map((work,index)=>({...work,index})).filter(work=>galleryCategory(work)===room.id)}))

export const HALL = 13            // half the width of the square hall (wall centre lines)
export const WALL_INSET = .175    // half the wall thickness: posters hang on the inner face
// Oak benches, one in front of each wall, clear of the wall viewpoints.
export const BENCHES = [{x:0,z:-8.8,hx:1.3,hz:.3},{x:0,z:8.8,hx:1.3,hz:.3},{x:-8.8,z:0,hx:.3,hz:1.3},{x:8.8,z:0,hx:.3,hz:1.3}]
const SPACING = 2.55              // centre-to-centre distance between posters
const DOOR_GAP = 3.3              // the entrance wall keeps the return door clear

// Each wall is a local frame: +x reads left→right for a visitor facing it, +z points into the hall.
const walls = { back:{x:0,z:-1,rotation:0}, left:{x:-1,z:0,rotation:Math.PI/2}, right:{x:1,z:0,rotation:-Math.PI/2}, front:{x:0,z:1,rotation:Math.PI} }
export function wallTransform(roomIndex) {
  const w=walls[galleryRooms[roomIndex].wall], d=HALL-WALL_INSET
  return { x:w.x*d, z:w.z*d, rotation:w.rotation }
}
// Horizontal offset of a poster along its wall; the entrance wall splits around the door.
export function artworkPlacement(roomIndex, i, count) {
  if(galleryRooms[roomIndex].wall!=='front') return { x:(i-(count-1)/2)*SPACING }
  const half=Math.floor(count/2), left=i<half
  return { x:left ? -(DOOR_GAP+(half-1-i)*2.4) : DOOR_GAP+(i-half)*2.4 }
}
// Where to stand to see a whole wall: across the hall, facing it (yaw 0 looks toward -z).
export function wallView(roomIndex) {
  const w=walls[galleryRooms[roomIndex].wall], stand=6.6
  return { x:-w.x*stand, z:-w.z*stand, yaw:w.rotation }
}
// The wall the camera faces, as a room index, from its yaw.
export function facedWall(yaw) {
  const quarter=((Math.round(yaw/(Math.PI/2))%4)+4)%4
  const wall=['back','left','front','right'][quarter]
  return galleryRooms.findIndex(room=>room.wall===wall)
}
export function constrainGalleryMove(from,x,z) {
  const limit=HALL-1.6
  x=Math.max(-limit,Math.min(limit,x));z=Math.max(-limit,Math.min(limit,z))
  // Benches are solid.
  for(const b of BENCHES) if(Math.abs(x-b.x)<b.hx+.45&&Math.abs(z-b.z)<b.hz+.45) return {x:from.x,z:from.z}
  return {x,z}
}
