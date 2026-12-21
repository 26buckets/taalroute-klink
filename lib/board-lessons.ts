import {createClassroom} from './classroom-state';
import {index,loaders,recordings} from 'virtual:klink-board';
export * from './classroom-state';
export type {ClassroomRoute} from './teacher-classroom';
export const classroomLessons=index;
export const { getClassroomLesson, phasesForRoute, sequenceForRoute, isCorrectSequence, freshClassroom, restoreClassroom, readClassroom, saveClassroom, readLessonClassroom, placeTile, parseSoundRegistry }=createClassroom(index);
export const soundById=new Map(recordings);
const pending=new Map<string,Promise<void>>();
export function loadLesson(id:string){
 const target=getClassroomLesson(id);
 const existing=pending.get(target.id);
 if(existing)return existing;
 const ready=loaders[target.id]().then(({default:data})=>{
   Object.assign(target,data);
 }).catch(error=>{pending.delete(target.id);throw error});
 pending.set(target.id,ready);
 return ready;
}
