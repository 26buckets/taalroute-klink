'use client';

import { KlinkOpeningLoader } from './klink-opening-loader';

import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { loadPracticeWorkspace } from './load-practice-workspace';
import {
  classroomHash,
  classroomMaterialsHash,
  readClassroomActive,
} from '@/lib/classroom-visibility';
import { TaalrouteHeader } from './taalroute-header';
import { loadTeacherWithRecovery } from './teacher-module-recovery';

type Room = typeof import('./teacher-classroom');
let prepared:Room | undefined;
let teacherModule: Promise<Room> | undefined;
function loadTeacher(){
  return teacherModule ??= import('./teacher-classroom').then(m=>prepared=m).catch(e=>{teacherModule=undefined;throw e;});
}
function classroomData(){
  return import('@/lib/board-lessons');
}
async function prepareLesson(id?: string) {
  const [room, selected] = await Promise.all([
    loadTeacher(),
    classroomData().then(async data => {
      const explicit = id && data.classroomLessons.some(lesson => lesson.id === id) ? id : '';
      await data.loadLesson(explicit || data.readClassroom().lessonId);
      return explicit;
    }),
  ]);
  return { room, selected };
}
const TeacherMaterials = lazy(() => loadTeacherWithRecovery(()=>import('./teacher-materials')).then(m => ({ default: m.TeacherMaterials })));

const loadPicker = () => loadTeacherWithRecovery(() => import('./lesson-picker'));
const Picker = lazy(() => loadPicker().then(m => ({ default: m.LessonPicker })));
function needsLesson() {
  return readClassroomActive() || new URLSearchParams(location.hash.split('?')[1]).has('lesson');
}
function TeacherClassroom({onActiveChange}: {onActiveChange:(active:boolean)=>void}) {
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState<string | null>(() => needsLesson() ? '' : null);
  const [room,setRoom] = useState<Room>();
  const intent = useRef(0);
  const [failure,setFailure]=useState<Error>();
  function choose(id:string) {
    const n=++intent.current;
    void loadTeacherWithRecovery(()=>prepareLesson(id)).then(m=>{
      if(n!==intent.current)return;
      setRoom(m.room);
      setChosen(m.selected);
    }).catch(e=>{if(n===intent.current)setFailure(e)});
  }
  useEffect(()=>{
    // Two small tasks, after the list has painted. Never warm a learner route.
    if (chosen!==null || prepared || (navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData) return;
    let cancelled=false;
    const run=()=>{if(cancelled||document.hidden||!location.hash.startsWith(classroomHash))return;
      void classroomData().then(()=>{if(!cancelled)window.setTimeout(()=>{if(!cancelled)void loadTeacher().catch(()=>{})},32)}).catch(()=>{});
    };
    const timer=window.setTimeout(()=>{if(window.requestIdleCallback)window.requestIdleCallback(run,{timeout:350});else run()},70);
    return ()=>{cancelled=true;window.clearTimeout(timer)};
  },[chosen]);
  useLayoutEffect(() => {
    if (room) return;
    const restore = () => {
      intent.current++;
      if (needsLesson()) {
        setChosen('');
        choose(location.hash.startsWith(classroomHash) ? new URLSearchParams(location.hash.split('?')[1]).get('lesson') || '' : '');
      } else {
        setChosen(null);
      }
    };
    restore();
    window.addEventListener('hashchange',restore);
    return () => {intent.current++;window.removeEventListener('hashchange',restore)};
  }, [room]);
  if(failure) throw failure;
  if (chosen === null) return <Picker start={choose} lessonQuery={query} setLessonQuery={setQuery} />;
  if (!room) return <KlinkOpeningLoader />;
  const Active = room.TeacherClassroom;
  return <Active initialLesson={chosen} initialQuery={query} onActiveChange={onActiveChange}/>;
}

// Check before showing any route: Back and reload must not reveal teacher-only material.
export function ClassroomBoundary({ children }: { children: ReactNode }) {
  const [workspaceLoaded, setWorkspaceLoaded] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const loaded = () => { if (!cancelled) setWorkspaceLoaded(true); };
    const preload = readClassroomActive() || window.location.hash.startsWith(classroomHash)
      // Only the mounted classroom resolves a deep link or a saved session.
      ? (needsLesson() ? Promise.resolve() : loadPicker())
      : window.location.hash.startsWith(classroomMaterialsHash) ? Promise.resolve()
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
