import lessonContent from '../data/klink-docent-lessons.json' with { type: 'json' };
import additionalLessons from '../data/klink-docent-extra-lessons.json' with { type: 'json' };
import nextLessons from '../data/klink-docent-extra-lessons-10-15.json' with { type: 'json' };
import classroomContent from '../data/klink-docent-mat.json' with { type: 'json' };
import routeContent from '../data/klink-docent-routes.json' with { type: 'json' };
import { wordById } from './klink-curriculum.ts';
import { createClassroom } from './classroom-state.ts';
export * from './classroom-state.ts';
export { classroomContent };
export const classroomRoutes = routeContent.routes;
export type ClassroomRoute = keyof typeof classroomRoutes;
export function prerequisitesForRoute(route: ClassroomRoute, lessonId = 'mat') {
  return getClassroomLesson(lessonId).routes[route].tokens.map((token) => {
    const word = [...wordById.values()].find((word) => word.word === token);
    return {
      token,
      wordRef: word?.id ?? null,
      firstReading: word?.firstReading ?? null,
      units: word?.preparation.unitIds ?? [],
    };
  });
}
import { lessonPackages } from './package-content.ts';
import { exercisesForLesson } from './taalroute-packages.ts';

export const matPack = lessonPackages.find((pack) =>
  pack.lessons.some((lesson) =>
    lesson.newWords?.includes(classroomContent.wordRef),
  ),
)!;
export const matLesson = matPack.lessons.find((lesson) =>
  lesson.newWords?.includes(classroomContent.wordRef),
)!;
export const matWord = matPack.words.find(
  (word) => word.id === matLesson.newWords?.[0],
)!;
export const matUnits = matWord.segmentation.split('|');
export const matExercises = exercisesForLesson(matPack, matLesson);
export type LessonPhase = {
  title: string;
  prompt: string;
  action: string;
  observe: string;
  minutes: number;
  framework: string;
  expected?: string;
  hint?: string;
  feedback?: string;
  studentAction?: string;
  visible?: string;
};
export const phases: LessonPhase[] = [
  {
    title: 'Kijken',
    prompt: 'Wat zie je?',
    action:
      'Toon het beeld of een echte mat. Laat wijzen, gebaren of vertellen. Controleer betekenis los van uitspraak.',
    observe: 'Toont de cursist wat een mat is?',
    minutes: 3,
    framework: '15.3, 15.7',
  },
  {
    title: 'Luisteren',
    prompt: 'Luister. Zeg na.',
    action:
      'Laat het hele woord horen. Geef eerst denktijd en daarna ieder een beurt. Nazeggen is geen zelfstandig lezen.',
    observe: 'Zegt de cursist het woord na? Noteer dat apart van lezen.',
    minutes: 2,
    framework: '5.1–5.5, 5.8',
  },
  {
    title: 'Klanken',
    prompt: 'Luister naar elke klank.',
    action:
      'Bereid m, korte a /ɑ/ en t afzonderlijk voor. Doe ontbrekende opnamen zelf voor. Voeg pas samen als de losse klanken bekend zijn.',
    observe: 'Herkent de cursist de losse klanken en hun volgorde?',
    minutes: 4,
    framework: '5.1–5.5, 15.7',
  },
  {
    title: 'Bouwen',
    prompt: 'Leg het woord.',
    action:
      'Doe één tegel voor. Laat daarna zelf kiezen; tikken en slepen zijn gelijkwaardig. Wacht, geef één aanwijzing en laat opnieuw proberen.',
    observe:
      'Bouwt de cursist na, vanuit een gehoord woord of zonder voorbeeld?',
    minutes: 4,
    framework: '4.8–4.9, 10.5–10.8',
  },
  {
    title: 'Lezen',
    prompt: 'Lees.',
    action:
      'Begin met het woord afgedekt. Onthul voor een nieuwe leesbeurt zonder foto of audio. Probeer later opnieuw als het woord net is voorgezegd.',
    observe:
      'Leest de cursist zonder onmiddellijk voorbeeld? Eén bekend woord bewijst geen algemeen leesniveau.',
    minutes: 3,
    framework: '15.6, 15.7',
  },
  {
    title: 'Gebruiken',
    prompt: 'Zoek de mat. Wijs aan.',
    action:
      'Laat één cursist het woord zeggen of lezen; de ander wijst de echte mat aan. Wissel. Bied “Hier is de mat” alleen mondeling aan. Vraag bij transfer waar een mat thuis of bij een ingang ligt.',
    observe:
      'Reageren beiden op de betekenis? Houd spreken en zelfstandig lezen apart.',
    minutes: 4,
    framework: '6.3, 6.9, 7.2, 7.5, 15.8',
  },
  {
    title: 'Op papier',
    prompt: 'Werk op je blad.',
    action:
      'Doe de papierhandeling voor. Gebruik uitsluitend voorbereide letters. Leg het stoppunt uit. Weinig tijd: laat één keer m, a en t leggen en daarna de echte mat aanwijzen.',
    observe:
      'Welke taak lukt zelfstandig en welke hulp was nodig? Noteer geen niveau-oordeel.',
    minutes: 5,
    framework: '4.8–4.9, 10.5–10.8',
  },
  {
    title: 'Nog een keer',
    prompt: 'Oefen nog een keer.',
    action:
      'Open de bestaande kleine Klink-les mat. Plan een nieuwe leesbeurt in de volgende bijeenkomst. Tas volgt pas na voorbereiding van s en betekenis.',
    observe: 'Kies een vervolgpoging op grond van wat je werkelijk zag.',
    minutes: 2,
    framework: '23.1, 23.3–23.5, 23.7',
  },
];
export const classroomLessons = [
  { id: 'mat', wordRef: classroomContent.wordRef, display: 'de mat', phases, routes: classroomRoutes,
    presentation: { imageAlt: 'Een mat bij een deur', phrases: ['De mat', 'ligt', 'bij de deur.'], entryAction: 'Kom binnen. Veeg je voeten op de mat.', ownPrompt: 'Vertel over de mat bij jou thuis.', ownHint: 'Waar ligt hij? Wat doe jij als je binnenkomt?', wordUse: 'Waar ligt nog een mat? Vertel of laat zien.' } },
  ...lessonContent,
  ...additionalLessons,
  ...nextLessons,
].map(content => {
  const pack = lessonPackages.find(pack => pack.lessons.some(lesson => lesson.newWords?.includes(content.wordRef)))!;
  const lesson = pack.lessons.find(lesson => lesson.newWords?.includes(content.wordRef))!;
  const word = pack.words.find(word => word.id === content.wordRef)!;
  const boardImage = 'boardImage' in content && typeof content.boardImage === 'string' ? content.boardImage : word.image;
  return { ...content, boardImage, pack, lesson, word, units: word.segmentation.split('|'), exercises: exercisesForLesson(pack, lesson) };
});
export const { getClassroomLesson, phasesForRoute, sequenceForRoute, isCorrectSequence, freshClassroom, restoreClassroom, readClassroom, saveClassroom, readLessonClassroom, placeTile, parseSoundRegistry } = createClassroom(classroomLessons);
