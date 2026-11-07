const DB = 'akbope-motion-library'
export function openMotionStore() {
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(DB,1)
    request.onupgradeneeded=()=>request.result.createObjectStore('works',{keyPath:'id'})
    request.onsuccess=()=>resolve(request.result)
    request.onerror=()=>reject(request.error)
  })
}
export async function motionStore(action, value) {
  const db=await openMotionStore()
  try{return await new Promise((resolve,reject)=>{
    const tx=db.transaction('works',action==='read'?'readonly':'readwrite')
    const store=tx.objectStore('works')
    const request=action==='read'?store.getAll():action==='delete'?store.delete(value):store.put(value)
    tx.oncomplete=()=>{if(action!=='read')window.dispatchEvent(new Event('motion-library-changed'));resolve(request.result)}
    tx.onerror=()=>reject(tx.error)
    tx.onabort=()=>reject(tx.error||new Error('Storage unavailable'))
  })}finally{db.close()}
}
export function validateMotionWork(work) {
  if(!work.title?.trim())return 'title'
  if(work.type==='video'&&!work.blob&&!work.src)return 'video'
  if(work.type==='code'&&!work.code?.trim())return 'code'
  if(work.type==='text'&&!work.text?.trim())return 'text'
  return null
}
