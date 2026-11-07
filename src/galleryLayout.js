import { graphicWorks } from './collections.js'
export const galleryRooms = [
  { id:'main', kk:'Негізгі зал', en:'Main hall', title:'THE POSTER HOUSE', subtitle:'Independent voices / 01', wall:'#ded9cf', floor:'#bbb7ac', accent:'#76648f', ink:'#38323e' },
  { id:'dessert', kk:'Десерт', en:'Dessert', title:'SWEET SALON', subtitle:'Sugar, colour & a little joy / 02', wall:'#d9ddad', floor:'#b3b47d', accent:'#803746', ink:'#642c39' },
  { id:'sushi', kk:'Суши', en:'Sushi', title:'UMAMI CLUB', subtitle:'Rice, rhythm & red / 03', wall:'#313c37', floor:'#51473d', accent:'#c44935', ink:'#efe0bb' },
  { id:'claude', kk:'Claude', en:'Claude', title:'THE THINKING ROOM', subtitle:'Ideas in conversation / 04', wall:'#dfd2bc', floor:'#a5795e', accent:'#c65c40', ink:'#563a2e' },
]
export function galleryCategory(work) { return /^Dessert/i.test(work.title)?'dessert':/^Sushi/i.test(work.title)?'sushi':/^Claude/i.test(work.title)?'claude':'main' }
export const galleryGroups = galleryRooms.map(room=>({...room, works:graphicWorks.map((work,index)=>({...work,index})).filter(work=>galleryCategory(work)===room.id)}))
// Each side holds four works; extra works face the entrance, clear of the passage.
export function artworkPlacement(index) {
  if(index<8) return {x:index<4?-10.68:10.68,z:6-(index%4)*5,rotation:index<4?Math.PI/2:-Math.PI/2}
  return {x:index%2?6:-6,z:-11.68,rotation:0}
}
export function constrainGalleryMove(from,x,z) {
  x=Math.max(-9.9,Math.min(9.9,x));z=Math.max(-82.7,Math.min(10.6,z))
  // Solid partition walls have a four-metre central doorway.
  for(const boundary of [-12,-36,-60]) if(Math.abs(x)>1.55 && (Math.abs(z-boundary)<.65 || (from.z-boundary)*(z-boundary)<0))z=from.z
  // Keep the central aisle and poster viewing strips clear of furniture.
  for(let i=0;i<4;i++)for(const sx of [-1,1]){
    const cx=sx*4.2,cz=-i*24-1
    if(Math.abs(x-cx)<1.65&&Math.abs(z-cz)<3.1){x=from.x;z=from.z}
  }
  return {x,z}
}
