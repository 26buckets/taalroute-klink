import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {test} from 'node:test';
import {boardModules} from './board-modules.mjs';
import {classroomLessons} from '../lib/teacher-classroom.ts';
import {worksheets, worksheetHash, worksheetSelection} from '../lib/teacher-worksheets.ts';
import {soundById} from '../lib/sounds.ts';

test('The split board preserves every lesson and sound reference', async () => {
  const plugin = boardModules();
  const id = 'virtual:klink-board';
  const moduleFor = async name => {
    const source = await plugin.load(plugin.resolveId(name));
    return import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
  };
  const {index, loaders, recordings} = await moduleFor(id);
  assert.deepEqual(Object.keys(loaders), classroomLessons.map(x => x.id));
  assert.deepEqual(recordings, JSON.parse(JSON.stringify(Array.from(soundById, ([key,{audio}]) => [key,{audio}]))));
  for (const [i, lesson] of classroomLessons.entries()) {
    const {pack, lesson: original, exercises, ...content} = lesson;
    const {id: key, units, word, boardImage, display, phases, routes, presentation} = content;
    const active = {...index[i], ...(await moduleFor(id+'/'+key)).default};
    assert.deepEqual(active, JSON.parse(JSON.stringify({
      id:key, units, word, boardImage, display, phases, routes, presentation,
      exercises:exercises.map(({exerciseId})=>({exerciseId})),
    })), key);
  }
});

test('All current printable HTML worksheets, previews, answers and lesson return links', () => {
  assert.deepEqual(worksheets.map(w => w.id), classroomLessons.map(l => l.id));
  for (const sheet of worksheets) for (const round of ['a','b','c']) {
    const result = worksheetSelection(worksheetHash(sheet.id, round, true));
    assert.equal(result.lesson, sheet);
    assert.equal(result.round, round);
    assert.equal(result.fromLesson, true);
    const page = sheet.rounds[round];
    assert(existsSync('public'+page.pdf+'.html'), page.pdf);
    assert(page.previews.length >= 3);
    for(const src of page.previews) assert(existsSync('public'+src), src);
    assert.deepEqual(page.answers.map(a => a.number), [1,2,3,4,5,6,7,8,9,10]);
    for (const answer of page.answers) assert(answer.title && answer.answer);
  }
});
