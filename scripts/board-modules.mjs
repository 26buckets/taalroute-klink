// Emit content-hashed lesson modules from the approved sources, without a second content register.
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
export function boardModules(){
 const prefix='virtual:klink-board';
 let built;
 async function compile(){
   const source=file=>import(pathToFileURL(resolve('lib',file)).href);
   const {classroomLessons}=await source('teacher-classroom.ts');
   const {soundById}=await source('sounds.ts');
   const recordings=Array.from(soundById,([key,{audio}])=>[key,{audio}]);
   const details=new Map();
   const index=classroomLessons.map(({id,units,phases,routes,presentation,word,boardImage,display,exercises})=>{
     details.set(id,{routes,phases,presentation});
     // Restoring progress for a different saved lesson needs the phase count, tile order and valid exercise IDs.
     const cards=Object.fromEntries(Object.entries(routes).map(([key,r])=>[key,{cards:r.cards}]));
     return {id,units,word,boardImage,display,phases:phases.map(()=>null),routes:cards,exercises:exercises.map(({exerciseId})=>({exerciseId}))};
   });
   const loaders=index.map(({id})=>JSON.stringify(id)+':()=>import('+JSON.stringify(prefix+'/'+id)+')').join(',');
   return {details,code:'export const index='+JSON.stringify(index)+';export const loaders={'+loaders+'};export const recordings='+JSON.stringify(recordings)};
 }
 return {name:'klink-board',enforce:'pre',
   resolveId(id){if(id===prefix||id.startsWith(prefix+'/'))return '\0'+id},
   async load(id){
     if(!id.startsWith('\0'+prefix))return;
     const board=await (built??=compile());
     if(id==='\0'+prefix)return board.code;
     const item=board.details.get(id.slice(prefix.length+2));
     if(!item)throw Error('Onbekende les '+id);
     return 'export default '+JSON.stringify(item);
   }
 };
}
