export type Track = {id:string; name:string; blob:Blob; format:string; added:number; likes:boolean; plays:number; lyrics:string;artist?:string;album?:string;genre?:string;mood?:string};
export type Playlist = {id:string; name:string; trackIds:string[]};
const DB='aurora-local-v1';
let promise:Promise<IDBDatabase>|undefined;
function database(){
  if (!promise) promise=new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{r.result.createObjectStore('tracks',{keyPath:'id'});r.result.createObjectStore('playlists',{keyPath:'id'})};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  return promise;
}
async function operation<T>(store:string,mode:IDBTransactionMode,fn:(s:IDBObjectStore)=>IDBRequest<T>):Promise<T>{const db=await database();return new Promise((resolve,reject)=>{const tx=db.transaction(store,mode);let result:T;const request=fn(tx.objectStore(store));request.onsuccess=()=>{result=request.result};request.onerror=()=>reject(request.error);tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}
export const getTracks=()=>operation<Track[]>('tracks','readonly',s=>s.getAll());
export const putTrack=(t:Track)=>operation('tracks','readwrite',s=>s.put(t));
export const deleteTrack=(id:string)=>operation('tracks','readwrite',s=>s.delete(id));
export const getPlaylists=()=>operation<Playlist[]>('playlists','readonly',s=>s.getAll());
export const putPlaylist=(p:Playlist)=>operation('playlists','readwrite',s=>s.put(p));
export const deletePlaylist=(id:string)=>operation('playlists','readwrite',s=>s.delete(id));
