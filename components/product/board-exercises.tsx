import type {ComponentProps} from 'react';
import {PackageExerciseBrowser as Player} from './package-exercise-browser';
import {getClassroomLesson} from '@/lib/teacher-classroom';

export function PackageExerciseBrowser({lessonId,...props}: Omit<ComponentProps<typeof Player>,'pack'|'exercises'> & {lessonId:string}){
 const {pack,exercises}=getClassroomLesson(lessonId);
 return <Player {...props} pack={pack} exercises={exercises}/>;
}
