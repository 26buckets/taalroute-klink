declare module 'virtual:klink-board' {
 type Lesson = typeof import('./teacher-classroom').classroomLessons[number];
 type Entry = Pick<Lesson,'id'|'units'|'word'|'boardImage'|'display'|'phases'|'routes'|'presentation'> & {exercises:{exerciseId:string}[]};
 export const index:Entry[];
 export const loaders: Record<string,()=>Promise<{default:Pick<Entry,'routes'|'phases'|'presentation'>}>>;
 export const recordings:[string,{audio?:string}][];
}
