"use client";
import { ArrowRight } from "lucide-react";
import Image from "./compact-image";
import lessonThumbs from "../../data/lesson-thumb-20261220.json";
import classroomLessons from "../../data/teacher-list.json";
import { TeacherWorkspaceFrame } from "./teacher-workspace-frame";
import "./teacher-classroom.css";

export function LessonPicker({start,lessonQuery,setLessonQuery}: {
  start: (id:string)=>void;
  lessonQuery:string;
  setLessonQuery:(query:string)=>void;
}) {
  const matchingLessons = classroomLessons.filter(lesson => lesson.word.word.toLocaleLowerCase("nl").includes(lessonQuery.trim().toLocaleLowerCase("nl")));
    return (
      <TeacherWorkspaceFrame view="plus">
        <div className="kpd-lesson-search">
          <label>Zoek een les<input type="search" value={lessonQuery} onChange={event => setLessonQuery(event.target.value)} /></label>
          <output aria-live="polite">{matchingLessons.length} van {classroomLessons.length} lessen</output>
          {lessonQuery && <button className="secondary-button" onClick={() => setLessonQuery("")}>Wis zoeken</button>}
        </div>
        {matchingLessons.length === 0 && <p><output>Geen les gevonden. Probeer een ander woord.</output></p>}
        <div className="kpd-lesson-list">
          {matchingLessons.map(lesson => <button key={lesson.id} className="kpd-lesson-choice" aria-label={`Les openen: ${lesson.word.word}`} onClick={() => start(lesson.id)}>
            <Image src={(lessonThumbs as Record<string, string>)[lesson.boardImage!] ?? lesson.boardImage!} alt="" width={120} height={120} />
            <span>{lesson.word.word}</span><ArrowRight aria-hidden="true" />
          </button>)}
        </div>
      </TeacherWorkspaceFrame>
    );
}
