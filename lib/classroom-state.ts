import { classroomKey, rememberClassroomActive } from './classroom-visibility.ts';
export { classroomHash, classroomMaterialsHash, classroomKey } from './classroom-visibility.ts';
import type { ClassroomRoute, LessonPhase } from './teacher-classroom.ts';
export const routeIds: ClassroomRoute[] = ['a', 'b', 'c'];
export const roundLabels = {
  a: 'Stap 1 · Woord',
  b: 'Stap 2 · Zin',
  c: 'Stap 3 · Tekst',
};
export type Variant = 'support' | 'basic' | 'extend';
export const variants: { id: Variant; label: string; description: string }[] = [
  {
    id: 'support',
    label: 'Voordoen',
    description:
      'Laat eerst een model zien. Benoem wat je doet en laat daarna nadoen.',
  },
  {
    id: 'basic',
    label: 'Samen doen',
    description:
      'Laat eerst proberen. Geef één aanwijzing en laat de cursist verdergaan.',
  },
  {
    id: 'extend',
    label: 'Zelfstandig',
    description:
      'Begin zonder voorbeeld. Laat lezen, handelen en zelf controleren.',
  },
];
export const tools = [
  'Klankbord',
  'Leesplank',
  'Woordbord',
  'Spiegelbord',
  'Schrijfbord',
] as const;
export type BoardTool = (typeof tools)[number];
export type ClassroomState = {
  lessonId: string;
  ownSentence: string;
  active: boolean;
  variant: Variant;
  route: ClassroomRoute;
  order: number[];
  textVersion: 1;
  phase: number;
  tiles: string[];
  shown: boolean[];
  image: boolean;
  regular: boolean;
  exerciseId?: string;
};
export function classroomSoundId(units: string[], index: number) {
  return units[index] === 'd' && index === units.length - 1 ? 't' : units[index];
}

type BoardData = {
  id:string; units:string[]; exercises:{exerciseId:string}[];
  phases:LessonPhase[]; routes: Record<ClassroomRoute,{cards:string[];phases:LessonPhase[]}>;
};

export function createClassroom<T extends BoardData>(classroomLessons:T[]){
  const phases = classroomLessons[0].phases;
  const matUnits = classroomLessons[0].units;
function getClassroomLesson(lessonId = 'mat') {
  return classroomLessons.find(lesson => lesson.id === lessonId) ?? classroomLessons[0];
}
function phasesForRoute(route: ClassroomRoute, lessonId = 'mat'): LessonPhase[] {
  const lesson = getClassroomLesson(lessonId);
  const selected = route === 'a' ? lesson.phases : lesson.routes[route].phases;
  return selected.map(phase => ({ ...phase, title: phase.title.replace(/^(?:Woord|Zin|Tekst)\s+\d+\.\s*/, '') }));
}
function sequenceForRoute(route: ClassroomRoute, lessonId = 'mat') {
  const lesson = getClassroomLesson(lessonId);
  return route === 'a' ? lesson.units : lesson.routes[route].cards;
}
function isCorrectSequence(route: ClassroomRoute, order: number[], lessonId = 'mat') {
  const sequence = sequenceForRoute(route, lessonId);
  return order.length === sequence.length && new Set(order).size === order.length &&
    order.every(i => Number.isInteger(i) && i >= 0 && i < sequence.length) &&
    order.map(i => sequence[i]).join(' ') === sequence.join(' ');
}
function freshClassroom(
  variant: Variant = 'basic',
  route: ClassroomRoute = 'a',
  lessonId = 'mat',
): ClassroomState {
  const lesson = getClassroomLesson(lessonId);
  return {
    lessonId: lesson.id,
    ownSentence: '',
    active: false,
    variant,
    route,
    order: [],
    textVersion: 1,
    phase: 0,
    tiles: lesson.units.map((unit, i) =>
      variant === 'support' && i === 0 ? unit : '',
    ),
    shown: phases.map(
      (_, i) =>
        i <= 1 || (route !== 'a' && variant === 'support' &&
        [3, route === 'c' ? 6 : 5].includes(i)),
    ),
    image: true,
    regular: false,
  };
}
function restoreClassroom(raw: string | null): ClassroomState {
  const fallback = freshClassroom();
  if (!raw) return fallback;
  fallback.active = true; // A damaged saved lesson must fail closed, never show private preparation.
  try {
    const value = JSON.parse(raw);
    if (!value || typeof value !== 'object') return fallback;
    const state = freshClassroom(
      variants.some((v) => v.id === value.variant) ? value.variant : 'basic',
      routeIds.includes(value.route) ? value.route : 'a',
      typeof value.lessonId === 'string' ? value.lessonId : 'mat',
    );
    const lesson = getClassroomLesson(state.lessonId);
    state.order = Array.isArray(value.order)
      ? value.order.filter(
          (i: unknown, index: number) =>
            Number.isInteger(i) &&
            Number(i) >= 0 &&
            Number(i) < sequenceForRoute(state.route, state.lessonId).length &&
            value.order.indexOf(i) === index,
        )
      : [];
    // Old C card indexes belong to the replaced message, not this sentence.
    if (state.route === 'c' && value.textVersion !== 1) state.order = [];
    state.ownSentence = typeof value.ownSentence === 'string' ? value.ownSentence.slice(0, 160) : '';
    state.active = value.active !== false;
    state.phase =
      Number.isInteger(value.phase) &&
      value.phase >= 0 &&
      value.phase < phases.length
        ? value.phase
        : 0;
    state.tiles = lesson.units.map((_, i) => {
      const t = value.tiles?.[i];
      return typeof t === 'string' &&
        lesson.units.includes(t) &&
        value.tiles.slice(0, i + 1).filter((letter: unknown) => letter === t).length <= lesson.units.filter(letter => letter === t).length
        ? t
        : '';
    });
    state.shown = phases.map((_, i) => value.shown?.[i] === true);
    state.image = value.image !== false;
    state.regular = value.regular === true;
    state.exerciseId = lesson.exercises.find(
      (e) => e.exerciseId === value.exerciseId,
    )?.exerciseId;
    return state;
  } catch {
    return fallback;
  }
}
let memory = freshClassroom();
function readClassroom() {
  if (typeof window === 'undefined') return freshClassroom();
  try {
    const saved = sessionStorage.getItem(classroomKey);
    if (saved !== null) memory = restoreClassroom(saved);
  } catch {
    /* Keep the current lesson if browser storage is unavailable. */
  }
  rememberClassroomActive(memory.active);
  return memory;
}
function saveClassroom(state: ClassroomState) {
  memory = state;
  rememberClassroomActive(state.active);
  try {
    sessionStorage.setItem(classroomKey, JSON.stringify(state));
    sessionStorage.setItem(`${classroomKey}.${state.lessonId}`, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
function readLessonClassroom(lessonId: string) {
  try {
    const raw = sessionStorage.getItem(`${classroomKey}.${lessonId}`) ?? sessionStorage.getItem(classroomKey);
    if (raw) {
      const state = restoreClassroom(raw);
      if (state.lessonId === lessonId) return state;
    }
  } catch { /* Opening another lesson also works without storage. */ }
  return freshClassroom('basic', 'a', lessonId);
}
function placeTile(tiles: string[], letter: string, position?: number, lessonId = 'mat') {
  const units = getClassroomLesson(lessonId).units;
  const target = position ?? units.findIndex((_, i) => !tiles[i]);
  if (!units.includes(letter) || target < 0 || target >= units.length) return tiles;
  if (tiles[target] === letter) return tiles;
  const next = units.map((_, i) => tiles[i] ?? '');
  const previous = tiles.filter(value => value === letter).length >= units.filter(value => value === letter).length ? tiles.indexOf(letter) : -1;
  next[target] = letter;
  if (previous >= 0 && previous !== target) next[previous] = tiles[target] ?? '';
  return next;
}
function parseSoundRegistry(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(
    matUnits.flatMap((id) => {
      const src = (value as Record<string, unknown>)[id];
      return typeof src === 'string' &&
        /^\/klank-audio\/docent\/[^/?#]+\.(wav|mp3|m4a)$/.test(src) &&
        !src.includes('..')
        ? [[id, src]]
        : [];
    }),
  );
}
  return { getClassroomLesson, phasesForRoute, sequenceForRoute, isCorrectSequence, freshClassroom, restoreClassroom, readClassroom, saveClassroom, readLessonClassroom, placeTile, parseSoundRegistry };
}
