// Native IndexedDB, no extra dependency. Each Supabase project/account has a separate key.
let dbPromise;
function database(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open('civilpass-ph-v2',1);req.onupgradeneeded=()=>req.result.createObjectStore('kv');req.onsuccess=()=>{req.result.onversionchange=()=>{req.result.close();dbPromise=null;};resolve(req.result);};req.onerror=()=>{dbPromise=null;reject(req.error);};req.onblocked=()=>{dbPromise=null;reject(new Error('Close other CivilPass tabs and reload.'));};});return dbPromise;
}
async function transaction(mode,op){const db=await database();return new Promise((resolve,reject)=>{const tx=db.transaction('kv',mode);const req=op(tx.objectStore('kv'));tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Storage transaction aborted'));});}
export const get=key=>transaction('readonly',s=>s.get(key));
export const put=(key,value)=>transaction('readwrite',s=>s.put(value,key));
export const remove=key=>transaction('readwrite',s=>s.delete(key));
export const scope=import.meta.env.VITE_SUPABASE_URL||'local';
