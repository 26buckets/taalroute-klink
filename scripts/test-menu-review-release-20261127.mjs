import {createHash} from 'node:crypto';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {verifyMenuReviewRelease} from './check-menu-review-release-20261127.mjs';
test('approved menu repair keeps exact source scope',()=>assert(verifyMenuReviewRelease().publicationApproved));
test('unreviewed menu bytes are rejected',()=>assert.throws(()=>verifyMenuReviewRelease(p=>p==='components/product/taalroute-header.tsx'?Buffer.concat([readFileSync(p),Buffer.from('changed')]):readFileSync(p))));
test('publication without approval is rejected',()=>assert.throws(()=>verifyMenuReviewRelease(p=>p==='docs/menu-review-20261127/approval.json'?JSON.stringify({...JSON.parse(readFileSync(p)),publicationApproved:false}):readFileSync(p))));

test('production CSS points to emitted logo assets',()=>{
 const root=resolve('dist/client');let references=0;
 for(const file of readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.css'))) {
  const css=readFileSync(resolve(root,file),'utf8');
  for(const match of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
   const url=match[1];if(!url.includes('/media/'))continue;
   const path=url.startsWith('/')?resolve(root,'.'+url.split('?')[0]):new URL(url,'file://'+resolve(root,file)).pathname;
   assert(existsSync(path),'Missing compiled asset: '+url);references++;
  }
 }
 assert(references>0,'Built production CSS must be checked');
});

test('unverified publication receipt changes are rejected',()=>assert.throws(()=>verifyMenuReviewRelease(p=>p==='PUBLICATIE-ACTUEEL.md'?Buffer.concat([readFileSync(p),Buffer.from('changed')]):readFileSync(p))));

test('BETA correction without explicit approval is rejected',()=>assert.throws(()=>verifyMenuReviewRelease(p=>p==='docs/beta-optical-20261128/approval.json'?JSON.stringify({...JSON.parse(readFileSync(p)),publicationApproved:false}):readFileSync(p))));
test('unreviewed BETA stylesheet bytes are rejected',()=>assert.throws(()=>verifyMenuReviewRelease(p=>p==='public/taalroute-menu/menu-controls.css'?Buffer.concat([readFileSync(p),Buffer.from('changed')]):readFileSync(p))));

test('teacher menu requires explicit publication approval',()=>assert.throws(()=>verifyMenuReviewRelease(p=>p==='docs/docentmenu-20261128/approval.json'?JSON.stringify({...JSON.parse(readFileSync(p)),publicationAuthorized:false}):readFileSync(p))));
test('unreviewed teacher menu script is rejected',()=>assert.throws(()=>verifyMenuReviewRelease(p=>p==='public/taalroute-menu/menu-controls.js'?Buffer.concat([readFileSync(p),Buffer.from('changed')]):readFileSync(p))));

test('hamburger publication requires recorded authorization',()=>assert.throws(()=>verifyMenuReviewRelease(p=>p==='docs/hamburgermenu-20261130/approval.json'?JSON.stringify({...JSON.parse(readFileSync(p)),publicationAuthorized:false}):readFileSync(p))));
test('unreviewed hamburger CSS is rejected',()=>assert.throws(()=>verifyMenuReviewRelease(p=>p==='public/taalroute-menu/menu-controls.css'?Buffer.concat([readFileSync(p),Buffer.from('changed')]):readFileSync(p))));

test('startup approval uses the currently deployed worksheet and recording versions',()=>{
 const r=JSON.parse(readFileSync('docs/menuhoeken-20261225/approval.json'));const checked=verifyMenuReviewRelease();
 assert.equal(checked.liveSourceCommit,r.liveSourceCommit);assert.equal(checked.liveWorkerVersion,r.liveWorkerVersion);assert.equal(checked.liveAudioWorkerVersion,r.liveAudioWorkerVersion);
});
for (const path of ['components/product/teacher-classroom.tsx','vite.config.ts','docs/studio-menu-20261219/live.json']) {
 test('unreviewed changes are rejected for '+path,()=>assert.throws(()=>verifyMenuReviewRelease(p=>p===path?Buffer.concat([readFileSync(p),Buffer.from('changed')]):readFileSync(p))));
}
test('performance publication requires explicit authorization',()=>assert.throws(()=>verifyMenuReviewRelease(p=>p==='docs/menu-performance-20261201/review.json'?JSON.stringify({...JSON.parse(readFileSync(p)),publicationAuthorized:false}):readFileSync(p))));

test('Boekenkast removal requires its own authorization',()=>assert.throws(()=>verifyMenuReviewRelease(p=>p==='docs/boekenkast-menu-20261203/approval.json'?JSON.stringify({...JSON.parse(readFileSync(p)),publicationAuthorized:false}):readFileSync(p))));
test('DigiBord removal rejects an unrelated header change even with a matching recorded hash',()=>{
 const file='components/product/taalroute-header.tsx',bytes=Buffer.concat([readFileSync(file),Buffer.from('\n// unrelated change')]);
 const record=JSON.parse(readFileSync('docs/digibord-menu-20261208/approval.json'));record.files[file]=createHash('sha256').update(bytes).digest('hex');
 assert.throws(()=>verifyMenuReviewRelease(p=>p===file?bytes:p==='docs/digibord-menu-20261208/approval.json'?JSON.stringify(record):readFileSync(p)),/taalroute-header\.tsx/);
});

test('DigiBord removal needs its own authorization',()=>assert.throws(()=>verifyMenuReviewRelease(p=>p==='docs/digibord-menu-20261208/approval.json'?JSON.stringify({...JSON.parse(readFileSync(p)),publicationAuthorized:false}):readFileSync(p))));

test('lesson previews require current approval',()=>assert.throws(()=>verifyMenuReviewRelease(p=>p==='docs/lesson-thumb-20261220/approval.json'?JSON.stringify({...JSON.parse(readFileSync(p)),publicationAuthorized:false}):readFileSync(p))));

test('teacher index is identical to all actual lessons',async()=>{
 const {classroomLessons}=await import('../lib/teacher-classroom.ts');
 assert.deepEqual(JSON.parse(readFileSync('data/teacher-list.json')),classroomLessons.map(({id,boardImage,word})=>({id,boardImage,word:{word:word.word}})));
});
test('server optimisation requires explicit authority',()=>assert.throws(()=>verifyMenuReviewRelease(p=>p==='docs/server-20261221/approval.json'?JSON.stringify({...JSON.parse(readFileSync(p)),publicationAuthorized:false}):readFileSync(p))));

test('lesson startup needs specific approval and a frozen appearance', () => {
 for (const change of [{publicationAuthorized:false},{layout:'changed'}]) {
  assert.throws(()=>verifyMenuReviewRelease(p=>p==='docs/lesson-start-20261221/approval.json'
    ? JSON.stringify({...JSON.parse(readFileSync(p)),...change}) : readFileSync(p)));
 }
});
test('unreviewed split module is rejected', () => {
 assert.throws(()=>verifyMenuReviewRelease(p=>p==='scripts/board-modules.mjs'
   ? Buffer.concat([readFileSync(p),Buffer.from('extra')]) : readFileSync(p)));
});

test('menu corners require explicit authorization',()=>{
 assert.throws(()=>verifyMenuReviewRelease(p=>p==='docs/menuhoeken-20261225/approval.json'
  ? JSON.stringify({...JSON.parse(readFileSync(p)),publicationAuthorized:false}) : readFileSync(p)));
});
