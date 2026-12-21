import type {ClassroomRoute} from './teacher-classroom.ts';
export function worksheetHash(lessonId: string, round: ClassroomRoute = 'a', fromLesson = false) {
  return `#teacher/materials?lesson=${encodeURIComponent(lessonId)}&round=${round}${fromLesson ? '&from=lesson' : ''}`;
}
