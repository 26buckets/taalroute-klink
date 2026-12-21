'use client';

import { KlinkOpeningLoader } from './klink-opening-loader';

import { lazy, Suspense, useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { loadPracticeWorkspace } from './load-practice-workspace';
import {
  classroomHash,
  classroomMaterialsHash,
  readClassroomActive,
} from '@/lib/classroom-visibility';
import { TaalrouteHeader } from './taalroute-header';
import { loadTeacherWithRecovery } from './teacher-module-recovery';

let teacherModule: Promise<typeof import('./teacher-classroom')> | undefined;
const loadTeacher = () => {
  if (import.meta.env.SSR) throw new Error('Teacher workspaces load in the browser.');
  return teacherModule ??= loadTeacherWithRecovery(() => import('./teacher-classroom'));
};
const FullClassroom = lazy(() => loadTeacher().then(m => ({ default: m.TeacherClassroom })));
const TeacherMaterials = lazy(() => loadTeacher().then(m => ({ default: m.TeacherMaterials })));

const loadPicker = () => loadTeacherWithRecovery(() => import('./lesson-picker'));
const Picker = lazy(() => loadPicker().then(m => ({ default: m.LessonPicker })));
function needsLesson() {
  return readClassroomActive() || new URLSearchParams(location.hash.split('?')[1]).has('lesson');
}
function TeacherClassroom({onActiveChange}: {onActiveChange:(active:boolean)=>void}) {
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState<string | null>(() => needsLesson() ? '' : null);
  useLayoutEffect(() => {
    const restore = () => { if (needsLesson()) setChosen(''); };
    restore();
    window.addEventListener('hashchange',restore);
    return () => window.removeEventListener('hashchange',restore);
  }, []);
  if (chosen === null) return <Picker start={setChosen} lessonQuery={query} setLessonQuery={setQuery} />;
  return <FullClassroom initialLesson={chosen} initialQuery={query} onActiveChange={onActiveChange}/>;
}

// Check before showing any route: Back and reload must not reveal teacher-only material.
export function ClassroomBoundary({ children }: { children: ReactNode }) {
  const [workspaceLoaded, setWorkspaceLoaded] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const loaded = () => { if (!cancelled) setWorkspaceLoaded(true); };
    const preload = readClassroomActive() || window.location.hash.startsWith(classroomHash)
      ? (needsLesson() ? loadTeacher() : loadPicker())
      : /^#(?:learner|teacher)/.test(window.location.hash)
        ? loadPracticeWorkspace(window.location.hash.startsWith('#learner') ? 'learner' : 'teacher') : Promise.resolve();
    void preload.then(loaded, loaded);
    return () => { cancelled = true; };
  }, []);
  const [classroom, setClassroom] = useState<boolean | null>(null);
  const [projecting, setProjecting] = useState(false);
  const [materials, setMaterials] = useState(false);
  useLayoutEffect(() => {
    const restore = () => {
      const active = readClassroomActive();
      const [path, query] = window.location.hash.split('?');
      const worksheet = path === classroomMaterialsHash;
      // Only the deliberate worksheet link may interrupt projection; keep the lesson mounted.
      const fromLesson = worksheet && new URLSearchParams(query).get('from') === 'lesson';
      if (active && !window.location.hash.startsWith(classroomHash) && !fromLesson)
        window.history.replaceState(null, '', classroomHash);
      setProjecting(active);
      setClassroom(active || window.location.hash.startsWith(classroomHash));
      setMaterials(worksheet && (!active || fromLesson));
    };
    restore();
    window.addEventListener('hashchange', restore);
    window.addEventListener('popstate', restore);
    window.addEventListener('pageshow', restore);
    return () => {
      window.removeEventListener('hashchange', restore);
      window.removeEventListener('popstate', restore);
      window.removeEventListener('pageshow', restore);
    };
  }, []);
  if (classroom === null || !workspaceLoaded) return <KlinkOpeningLoader />;
  return (
    <>
      <TaalrouteHeader classroom={projecting && !materials} />
      <Suspense fallback={<KlinkOpeningLoader />}>
        {classroom && <div hidden={materials}><TeacherClassroom onActiveChange={setProjecting} /></div>}
        {materials && <TeacherMaterials />}
        {!classroom && !materials && children}
      </Suspense>
    </>
  );
}
