import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
export const menuBaseline = '5bf8039ee4bc94eca3c3f65b9413d4e591e784d6';
const folder = 'docs/menu-review-20261127/';
const git = (...args) => execFileSync('git', args, {maxBuffer:128e6});
const lines = b => b.toString().trim().split('\n').filter(Boolean);
const hamburgerFolder='docs/hamburgermenu-20261130/';
const hamburgerSource='51f1727ac0ceb5a4a917ff069c29e29165a5445c';
function verifyHamburger(read){
 const r=JSON.parse(read(hamburgerFolder+'approval.json'));
 assert.equal(r.source,hamburgerSource);assert.equal(r.approvedBy,'Nico');assert.equal(r.publicationAuthorized,true);
 git('merge-base','--is-ancestor',r.liveSourceCommit,hamburgerSource);git('merge-base','--is-ancestor',hamburgerSource,'HEAD');
 assert.deepEqual(Object.keys(r.files).sort(),['public/taalroute-menu/menu-controls.css','public/taalroute-menu/menu-controls.js']);
 const approved={...r.files,...r.metadataFiles};
 const changed=[...new Set([...lines(git('diff','--name-only',hamburgerSource,performanceSource)),...[]])].filter(p=>!p.startsWith(hamburgerFolder)).sort();
 assert.deepEqual(changed,Object.keys(approved).sort(),'Only reviewed hamburger interior and release records');
 for(const [path,hash] of Object.entries(approved))assert.equal(createHash('sha256').update(read(path)).digest('hex'),hash,path);
 for(const [path,hash] of Object.entries(r.before))assert.equal(createHash('sha256').update(git('show',hamburgerSource+':'+path)).digest('hex'),hash,path);
 const checks=JSON.parse(read(hamburgerFolder+'local-checks.json'));assert.equal(checks.length,6);assert(checks.every(c=>c.pass===true));
 return r;
}
const docentFolder='docs/docentmenu-20261128/';
const docentSource='eb288a28d3848ae48e2f18fa10ee364dc76db0eb';
function verifyDocentMenu(read) {
 const r=JSON.parse(read(docentFolder+'approval.json'));
 assert.equal(r.source,docentSource);assert.equal(r.approvedBy,'Nico');assert.equal(r.publicationAuthorized,true);
 git('merge-base','--is-ancestor',r.liveSourceCommit,docentSource);
 git('merge-base','--is-ancestor',docentSource,'HEAD');
 assert.deepEqual(Object.keys(r.files).sort(),['public/taalroute-menu/menu-controls.css','public/taalroute-menu/menu-controls.js']);
 const approved={...r.files,...r.metadataFiles};
 const changed=[...new Set([...lines(git('diff','--name-only',docentSource,hamburgerSource)),...[]])].filter(p=>!p.startsWith(docentFolder)).sort();
 assert.deepEqual(changed,Object.keys(approved).sort(),'Only approved teacher-menu files and release records may change');
 for(const [path,hash] of Object.entries(approved))assert.equal(createHash('sha256').update(read(path)).digest('hex'),hash,path);
 for(const [path,hash] of Object.entries(r.before))assert.equal(createHash('sha256').update(git('show',docentSource+':'+path)).digest('hex'),hash,path);
 const checks=JSON.parse(read(docentFolder+'local-checks.json'));assert.equal(checks.length,6);assert(checks.every(c=>c.pass===true));
 return r;
}
const betaFolder = 'docs/beta-optical-20261128/';
function verifyBetaCorrection(read) {
 const beta=JSON.parse(read(betaFolder+'approval.json'));
 assert.equal(beta.source,'a3f7d01802df71adcd6f9382f7a44f6cf3729943');
 assert.equal(beta.approvedBy,'Nico');assert.equal(beta.publicationApproved,true);
 assert.equal(beta.liveSourceCommit,'ce78221e97ce62a4e9d26ab24a5b35745e987906');
 assert.equal(beta.liveWorkerVersion,'b2c29cff-7fbd-40cd-9e55-e9a3691f2b54');
 assert.equal(beta.liveAudioWorkerVersion,'959ea980-7e83-4c60-92a7-53b3170d44bb');
 git('merge-base','--is-ancestor',beta.liveSourceCommit,beta.source);
 git('merge-base','--is-ancestor',beta.source,'HEAD');
 assert.deepEqual(Object.keys(beta.files),['public/taalroute-menu/menu-controls.css']);
 const approved={...beta.files,...beta.metadataFiles};
 const changed=[...new Set([...lines(git('diff','--name-only',beta.source,docentSource)),...[]])].filter(p=>!p.startsWith(betaFolder)).sort();
 assert.deepEqual(changed,Object.keys(approved).sort(),'Only the approved BETA correction and its verification records may change');
 for(const [path,hash] of Object.entries(approved))assert.equal(createHash('sha256').update(read(path)).digest('hex'),hash,path);
 for(const path of Object.keys(beta.files)){
  const before=git('show',beta.source+':'+path);
  assert.equal(createHash('sha256').update(before).digest('hex'),beta.before[path]);
  assert.equal(read(path).toString(),before.toString().replace('height:16px!important;padding:0 4px!important;font:500 8px/1 Arial,sans-serif!important','height:16px!important;padding:2px 4px 0!important;font:500 8px/1 Arial,sans-serif!important'),'Only BETA text moves down 1px');
 }
 const checks=JSON.parse(read(betaFolder+'local-checks.json'));assert.equal(checks.length,6);assert(checks.every(c=>c.pass===true));
 return beta;
}
const digibordSource='8f584c312035df649414809a9f91f4f4fabaccf3';
const digibordFolder='docs/digibord-menu-20261208/';
function verifyDigibordRemoval(read){
 const r=JSON.parse(read(digibordFolder+'approval.json'));
 assert.equal(r.source,digibordSource);assert.equal(r.approvedBy,'Nico');assert.equal(r.publicationAuthorized,true);
 const live=JSON.parse(read('docs/boekenkast-menu-20261203/live.json'));
 assert.equal(r.liveSourceCommit,live.sourceCommit);
 assert.equal(r.liveWorkerVersion,live.liveWorkerVersion);
 assert.equal(r.liveAudioWorkerVersion,live.liveAudioWorkerVersion);
 git('merge-base','--is-ancestor',r.liveSourceCommit,digibordSource);git('merge-base','--is-ancestor',digibordSource,'HEAD');
 const allowed=['components/product/taalroute-header.tsx','scripts/check-menu-review-release-20261127.mjs','scripts/test-menu-review-release-20261127.mjs'];
 const changed=[...new Set([...lines(git('diff','--name-only',digibordSource,'2d5d5fe83ba1cafff4c59f3302b6a1c7f93d682f'))])].filter(p=>!p.startsWith(digibordFolder)).sort();
 assert.deepEqual(Object.keys(r.files).sort(),allowed.sort());assert.deepEqual(changed,allowed.sort());
 for(const [path,hash] of Object.entries(r.files))assert.equal(createHash('sha256').update(read(path)).digest('hex'),hash,path);
 for(const [path,hash] of Object.entries(r.before))assert.equal(createHash('sha256').update(git('show',digibordSource+':'+path)).digest('hex'),hash,path);
 assert.equal(read('PUBLICATIE-ACTUEEL.md').toString(),git('show',digibordSource+':PUBLICATIE-ACTUEEL.md').toString(),'Publication record unchanged');
 const header='components/product/taalroute-header.tsx',prior=git('show',digibordSource+':'+header).toString(),row='["digibord", "DigiBord", "/", "#0090f2"], ';
 assert.equal(prior.split(row).length,2);assert.equal(read(header).toString(),prior.replace(row,''),'Only DigiBord menu destination removed');
 const checks=JSON.parse(read(digibordFolder+'local-checks.json'));assert.equal(checks.length,6);assert(checks.every(c=>c.pass===true));
 return r;
}
const removalSource='e6c7cfdaf4acc9ada50472e3e865139b709d7ec8';
const removalFolder='docs/boekenkast-menu-20261203/';
function verifyRemoval(read){
 const r=JSON.parse(read(removalFolder+'approval.json'));
 assert.equal(r.source,removalSource);assert.equal(r.approvedBy,'Nico');assert.equal(r.publicationAuthorized,true);
 const live=JSON.parse(read('docs/menu-performance-20261201/live.json'));
 assert.equal(r.liveSourceCommit,live.sourceCommit);
 assert.equal(r.liveWorkerVersion,live.appHosting.versions[0].id);
 assert.equal(r.liveAudioWorkerVersion,live.audioHosting.versions[0].id);
 git('merge-base','--is-ancestor',r.liveSourceCommit,removalSource);git('merge-base','--is-ancestor',removalSource,'HEAD');
 const changed=[...new Set([...lines(git('diff','--name-only',removalSource,'b123139869fbae5cf1a4fe504cc96dc35cc971eb')),...[]])].filter(p=>!p.startsWith(removalFolder)).sort();
 const allowed=['components/product/taalroute-header.tsx','scripts/check-menu-review-release-20261127.mjs','scripts/test-menu-review-release-20261127.mjs'];
 assert.deepEqual(Object.keys(r.files).sort(),allowed.sort());
 assert.deepEqual(changed,Object.keys(r.files).sort(),'Only Boekenkast menu removal and its release checks');
 for(const [path,hash] of Object.entries(r.files))assert.equal(createHash('sha256').update(read(path)).digest('hex'),hash,path);
 for(const [path,hash] of Object.entries(r.before))assert.equal(createHash('sha256').update(git('show',removalSource+':'+path)).digest('hex'),hash,path);
 const header='components/product/taalroute-header.tsx',prior=git('show',removalSource+':'+header).toString();
 const row='["boekenkast", "Boekenkast", "/", "#8a3045"], ';
 assert.equal(prior.split(row).length,2);
 assert.equal(read(header).toString(),prior.replace(row,''),'All header code except Boekenkast destination preserved');
 const checks=JSON.parse(read(removalFolder+'local-checks.json'));assert.equal(checks.length,6);assert(checks.every(c=>c.pass===true));
 return r;
}
const performanceSource='2dad0d2bd5254a0653031f73b122de151986e8ab';
const performanceFolder='docs/menu-performance-20261201/';
function verifyPerformance(read){
 const r=JSON.parse(read(performanceFolder+'review.json'));
 assert.equal(r.approvedBy,'Nico');assert.equal(r.publicationAuthorized,true);
 const live=JSON.parse(read(hamburgerFolder+'live.json'));assert.equal(r.liveSourceCommit,live.sourceCommit);assert.equal(r.liveWorkerVersion,live.version);
 assert.match(r.liveAudioWorkerVersion,/^[a-f0-9-]{36}$/);
 assert.equal(r.source,performanceSource);assert.equal(r.request,'Ik volg je advies. Doe dat.');assert.equal(r.scope,'Only menu loading, cache delivery and matching release checks; no design or content changes');
 git('merge-base','--is-ancestor',r.liveSourceCommit,performanceSource);git('merge-base','--is-ancestor',performanceSource,'HEAD');
 const changed=[...new Set([...lines(git('diff','--name-only',performanceSource,removalSource)),...[]])].filter(p=>!p.startsWith(performanceFolder)).sort();
 assert.deepEqual(changed,Object.keys(r.files).sort(),'Only individually reviewed menu-performance files');
 for(const [path,hash] of Object.entries(r.files))assert.equal(createHash('sha256').update(read(path)).digest('hex'),hash,path);
 for(const [path,hash] of Object.entries(r.before))assert.equal(createHash('sha256').update(git('show',performanceSource+':'+path)).digest('hex'),hash,path);
 const checks=JSON.parse(read(performanceFolder+'local-checks.json'));assert.equal(checks.length,6);assert(checks.every(c=>c.pass===true));
 return r;
}
// The HTML worksheet release already superseded the Studio menu on main.
// Validate the current tree against the verified live commit, then check each
// earlier approval against the precise version of its files at that point.
const worksheetBase='a6dd65d7be3eee3f153a5461d6c052098ed6beef';
const studioCommit='3d314d8998014e35f6e1911e7a55fb8626c69bfd';
const openingFile='docs/opening-20261219/approval.json';
const openingPaths=['components/product/teacher-classroom.tsx','scripts/check-menu-review-release-20261127.mjs','scripts/test-menu-review-release-20261127.mjs','scripts/test-teacher-direct-board-browser.mjs','vite.config.ts'];
const worksheetPaths=new Set(lines(git('diff','--name-only',studioCommit,worksheetBase)));
// The next worksheet publication and the image-only successor have separate, exact manifests.
const previousOpening='6c12b0dce17ba57855ca2c1ff476d6668798e2c8', worksheet15='87c5d143e5142e6685bd93918bcc9a78004537ca';
const previewRecord='docs/lesson-thumb-20261220/approval.json';
const previousChanges=lines(git('diff','--name-only',previousOpening,worksheet15));
const serverSource='9775fc1c5e71add7935a1933ce4a2d42f3af7cb6';
const serverRecord='docs/server-20261221/approval.json';
const serverFiles=[
  "components/product/classroom-boundary.tsx",
  "components/product/classroom-brand.tsx",
  "components/product/lesson-picker.tsx",
  "components/product/teacher-classroom.tsx",
  "components/product/teacher-route-stage.tsx",
  "components/product/teacher-workspace-frame.tsx",
  "data/teacher-list.json",
  "lib/audio-delivery.ts",
  "lib/audio-policy.ts",
  "lib/audio-withdrawal.ts",
  "lib/media-player.ts",
  "scripts/check-menu-review-release-20261127.mjs",
  "scripts/test-menu-review-release-20261127.mjs",
  "vite.config.ts"
];
const currentChanges=()=>lines(git('diff','--name-only',worksheet15,serverSource)).sort();
const cornersSource='494ee8cbdc0b82ad2748f3abbb291335e7ae4cdc',cornersRecord='docs/menuhoeken-20261225/approval.json';
const cornersFiles=[
  "app/layout.tsx",
  "public/taalroute-menu/menu-assets.json",
  "public/taalroute-menu/menu-controls.651e7bda33291fe1.js",
  "public/taalroute-menu/menu-controls.9c292b2390540dfc.css",
  "public/taalroute-menu/menu-controls.css",
  "public/taalroute-menu/menu-controls.js",
  "scripts/check-menu-review-release-20261127.mjs",
  "scripts/test-menu-review-release-20261127.mjs"
];
function checkCornersRelease(read) {
 const record=JSON.parse(read(cornersRecord));
 git('merge-base','--is-ancestor',cornersSource,'HEAD');
 assert.equal(record.approvedBy,'Nico');
 assert.equal(record.publicationAuthorized,true);
 assert.equal(record.liveSourceCommit,cornersSource);
 assert.equal(record.liveWorkerVersion,'227f5118-89dd-42f4-aa0e-245e9d7a98ee');
 assert.equal(record.liveAudioWorkerVersion,'f889f7f4-9226-4e02-b559-06cdfc67d170');
 const changed=[...new Set([...lines(git('diff','--name-only',cornersSource)),...lines(git('ls-files','--others','--exclude-standard'))])].sort();
 assert.deepEqual(changed,[...cornersFiles,cornersRecord].sort());
 assert.deepEqual(Object.keys(record.files).sort(),cornersFiles);
 for(const path of cornersFiles)assert.equal(createHash('sha256').update(read(path)).digest('hex'),record.files[path],path);
 assert.equal(record.layout,'frozen');
 return record;
}
function beforeCorners(read) {
 return path=>cornersFiles.includes(path)?git('show',cornersSource+':'+path):read(path);
}
const lessonSource='c240240f1832765ab68a46e098d10a5bd8994157',lessonRecord='docs/lesson-start-20261221/approval.json';
const lessonFiles=[
  "components/product/board-exercises.tsx",
  "components/product/classroom-boundary.tsx",
  "components/product/teacher-classroom.tsx",
  "components/product/teacher-materials.tsx",
  "components/product/teacher-route-stage.tsx",
  "lib/board-lessons.ts",
  "lib/board.d.ts",
  "lib/classroom-state.ts",
  "lib/teacher-classroom.ts",
  "lib/teacher-worksheets.ts",
  "lib/worksheet-hash.ts",
  "scripts/board-modules.mjs",
  "scripts/check-menu-review-release-20261127.mjs",
  "scripts/test-board-modules.mjs",
  "scripts/test-menu-review-release-20261127.mjs",
  "vite.config.ts"
];
function checkLessonRelease(read) {
 const record=JSON.parse(read(lessonRecord));
 git('merge-base','--is-ancestor',lessonSource,'HEAD');
 assert.equal(record.approvedBy,'Nico');
 assert.equal(record.publicationAuthorized,true);
 assert.equal(record.liveSourceCommit,lessonSource);
 assert.equal(record.liveWorkerVersion,'a00ac228-460f-4076-9840-ef3282387474');
 assert.equal(record.liveAudioWorkerVersion,'f4ca5238-5a69-4dae-81d5-1a8fccd39430');
 const changed=lines(git('diff','--name-only',lessonSource,cornersSource)).sort();
 assert.deepEqual(changed,[...lessonFiles,lessonRecord].sort());
 assert.deepEqual(Object.keys(record.files).sort(),lessonFiles);
 for(const path of lessonFiles)assert.equal(createHash('sha256').update(read(path)).digest('hex'),record.files[path],path);
 assert.equal(record.layout,'frozen');
 return record;
}
function beforeLesson(read) {
 return path=>lessonFiles.includes(path)?git('show',lessonSource+':'+path):read(path);
}
function checkServerRelease(read) {
 const record=JSON.parse(read(serverRecord));
 git('merge-base','--is-ancestor',serverSource,'HEAD');
 assert.equal(record.approvedBy,'Nico');
 assert.equal(record.publicationAuthorized,true);
 assert.equal(record.liveSourceCommit,serverSource);
 assert.equal(record.liveWorkerVersion,'85d9cfb2-d86d-450a-927d-8b4d57973bbd');
 assert.equal(record.liveAudioWorkerVersion,'bf8b13d7-8a3d-4c0a-86d0-69243cdacf66');
 const changed=lines(git('diff','--name-only',serverSource,lessonSource)).sort();
 assert.deepEqual(changed,[...serverFiles,serverRecord].sort());
 assert.deepEqual(Object.keys(record.files).sort(),serverFiles);
 for(const path of serverFiles)assert.equal(createHash('sha256').update(read(path)).digest('hex'),record.files[path],path);
 return record;
}
function beforeServer(read) {
 return path=>serverFiles.includes(path)?git('show',serverSource+':'+path):read(path);
}
function checkPreviewRelease(read){
 const r=JSON.parse(read(previewRecord));
 assert.equal(r.approvedBy,'Nico');assert.equal(r.publicationAuthorized,true);
 assert.equal(r.liveSourceCommit,worksheet15);
 assert.equal(r.liveWorkerVersion,'5ed50a9e-5c03-4e0c-adf7-e3fb3a61b31f');assert.equal(r.liveAudioWorkerVersion,'1243f6ac-70d4-46bb-9780-5c4383bc5031');
 git('merge-base','--is-ancestor',previousOpening,worksheet15);
 git('merge-base','--is-ancestor',worksheet15,'HEAD');
 assert.deepEqual(currentChanges(),[...Object.keys(r.files),previewRecord].sort());
 for(const path of new Set([...previousChanges,...Object.keys(r.files)])){
  if(Object.hasOwn(r.files,path)){
   assert(/^(?:components\/product\/teacher-classroom\.tsx|data\/(?:lesson-thumb-20261220|klink-image-preparation)\.json|scripts\/(?:check|test)-menu-review-release-20261127\.mjs|public\/lesson-thumb-20261220\/[a-f0-9]{16}\.webp)$/.test(path),path);
   assert.equal(createHash('sha256').update(read(path)).digest('hex'),r.files[path],path);
  }else assert.deepEqual(read(path),git('show',worksheet15+':'+path),path);
 }
 return r;
}
function beforePreview(path,read){
 return previousChanges.includes(path)||['components/product/teacher-classroom.tsx','scripts/check-menu-review-release-20261127.mjs','scripts/test-menu-review-release-20261127.mjs'].includes(path)?git('show',previousOpening+':'+path):read(path);
}
function checkOpening(read) {
 const record=JSON.parse(read(openingFile));
 for(const path of ['PUBLICATIE-ACTUEEL.md','docs/studio-menu-20261219/live.json']){
  assert.deepEqual(read(path),git('show',worksheetBase+':'+path),path);
 }
 assert.equal(record.approvedBy,'Nico');
 assert.equal(record.liveSourceCommit,worksheetBase);
 assert.equal(record.liveWorkerVersion,'8ccddbff-6901-43b6-9fca-f7bac110a25e');
 assert.equal(record.liveAudioWorkerVersion,'55570f80-0541-4cdd-bfc4-4d153083072e');
 assert.equal(record.request,"Ja, voer alle zeven fasen door, ook bij de vastgezette onderdelen. Behoud alle functies en de bestaande vormgeving. Controleer alles lokaal, zet het online en zet het daarna weer vast. Geef me een overzicht van de winst per app.");
 git('merge-base','--is-ancestor',studioCommit,worksheetBase);
 git('merge-base','--is-ancestor',worksheetBase,'HEAD');
 const delta=[...new Set([...lines(git('diff','--name-only',worksheetBase,previousOpening))])].sort();
 assert.deepEqual(delta,[...openingPaths,openingFile].sort(),'Only reviewed startup changes allowed after the live worksheets');
 assert.deepEqual(Object.keys(record.files).sort(),openingPaths);
 for(const path of openingPaths){
  assert.equal(createHash('sha256').update(read(path)).digest('hex'),record.files[path],path);
  assert.equal(createHash('sha256').update(git('show',worksheetBase+':'+path)).digest('hex'),record.before[path],path);
 }
 for(const path of worksheetPaths)assert(/^(?:PUBLICATIE-ACTUEEL\.md|docs\/studio-menu-20261219\/live\.json|data\/klink-|public\/(?:_redirects|compact-images-20261031\/|docent-werkbladen\/)|components\/product\/teacher-classroom\.)/.test(path),path);
 return record;
}
function beforeOpening(path,read){
 return worksheetPaths.has(path)||openingPaths.includes(path) ? git('show',studioCommit+':'+path) : read(path);
}
export function verifyMenuReviewRelease(read = readFileSync) {
 const opening=checkCornersRelease(read);
 read=beforeCorners(read);
 checkLessonRelease(read);
 read=beforeLesson(read);
 checkServerRelease(read);
 const previewRead=beforeServer(read),latest=path=>beforePreview(path,previewRead);
 checkPreviewRelease(previewRead);
 checkOpening(latest);
 read=path=>beforeOpening(path,latest);
 const studiofolder='docs/studio-menu-20261219/',base='36ebd731ced0436e93e33065021f2df5d233c39d';
 const updated=JSON.parse(read(studiofolder+'approval.json')),receipt=JSON.parse(read('docs/digibord-menu-20261208/live.json'));
 assert.equal(updated.source,base);
 assert.equal(updated.approvedBy,'Nico');assert.equal(updated.publicationAuthorized,true);
 git('merge-base','--is-ancestor',receipt.sourceCommit,base);git('merge-base','--is-ancestor',base,'HEAD');
 const studioallowed=['scripts/test-menu-review-release-20261127.mjs','app/layout.tsx','components/product/taalroute-header.tsx','public/taalroute-menu/menu-assets.json','public/taalroute-menu/menu-controls.js','public/taalroute-menu/menu-controls.fdb595f116f434e8.js','scripts/check-menu-review-release-20261127.mjs'].sort();
 const studiochanged=lines(git('diff','--name-only',base,studioCommit)).filter(p=>!p.startsWith(studiofolder)).sort();
 assert.deepEqual(studiochanged,studioallowed);assert.deepEqual(Object.keys(updated.files).sort(),studioallowed);
 for(const path of studioallowed){
  assert.equal(createHash('sha256').update(read(path)).digest('hex'),updated.files[path],path);
  if(updated.before[path])assert.equal(createHash('sha256').update(git('show',base+':'+path)).digest('hex'),updated.before[path],path);
 }
 const proof=JSON.parse(read(studiofolder+'local.json'));assert.equal(proof.length,12);assert(proof.every(v=>v.passCheck));
 assert.equal(read('PUBLICATIE-ACTUEEL.md').toString(),git('show',base+':PUBLICATIE-ACTUEEL.md').toString());
 const nextRead=read;
 read=path=>path==='PUBLICATIE-ACTUEEL.md'?git('show',digibordSource+':'+path):Object.hasOwn(updated.before,path)?git('show',base+':'+path):nextRead(path);
 const digibord=verifyDigibordRemoval(read),digibordRead=read;
 read=path=>Object.hasOwn(digibord.files,path)||path==='PUBLICATIE-ACTUEEL.md'?git('show','b123139869fbae5cf1a4fe504cc96dc35cc971eb'+':'+path):digibordRead(path);
 const removal=verifyRemoval(read),removalRead=read;
 read=path=>Object.hasOwn(removal.files,path)?git('show',removalSource+':'+path):removalRead(path);
 const performance=verifyPerformance(read),performanceRead=read;
 read=path=>Object.hasOwn(performance.before,path)?git('show',performanceSource+':'+path):performanceRead(path);

 const hamburger=verifyHamburger(read),latestRead=read;
 read=path=>Object.hasOwn(hamburger.files,path)||Object.hasOwn(hamburger.metadataFiles,path)?git('show',hamburgerSource+':'+path):latestRead(path);
 const docent=verifyDocentMenu(read),actualRead=read;
 read=path=>Object.hasOwn(docent.files,path)||Object.hasOwn(docent.metadataFiles,path)?git('show',docentSource+':'+path):actualRead(path);
 const beta=verifyBetaCorrection(read),currentRead=read;
 read=path=>Object.hasOwn(beta.files,path)||Object.hasOwn(beta.metadataFiles,path)?git('show',beta.source+':'+path):currentRead(path);
 const release = JSON.parse(read(folder+'approval.json'));
 assert.equal(release.source, menuBaseline);
 assert.equal(release.approvedBy, 'Nico');
 assert.equal(release.publicationApproved, true);
 assert.equal(release.scope, 'Main app menu and directly affected logo presentation only');
 assert.equal(release.liveSourceCommit, 'd8ff6b9377108d87b4ec94c0c19965d9d5ffdfcb');
 assert.equal(release.liveWorkerVersion, '97c1f7df-e53c-46bf-be68-ee14673bc614');
 assert.equal(release.liveAudioWorkerVersion, 'cb40216b-0f4e-42c4-9f6f-07e8c4918623');
 git('merge-base','--is-ancestor',menuBaseline,release.liveSourceCommit);
 git('merge-base','--is-ancestor',release.liveSourceCommit,'HEAD');
 git('merge-base','--is-ancestor',menuBaseline,'HEAD');
 const changed = [...new Set([...lines(git('diff','--name-only',menuBaseline,docentSource)),...[]])].filter(p=>!p.startsWith(folder)&&!p.startsWith(betaFolder)).sort();
 assert.deepEqual(changed,Object.keys(release.files).sort(),'Only approved menu repair files may change');
 for(const [path,hash] of Object.entries(release.files)) {
  assert(/^(PUBLICATIE-ACTUEEL\.md|app\/layout\.tsx|components\/product\/taalroute-header\.tsx|public\/taalroute-menu\/|scripts\/(check-menu-review-release-20261127|check-nico-audio-release-20261113|deploy-static-audio|test-menu-review-release-20261127)\.mjs)/.test(path),path);
  assert.equal(createHash('sha256').update(read(path)).digest('hex'),hash,path);
 }
 const checks=JSON.parse(read(folder+'local-checks.json'));
 assert.equal(checks.length,6);
 assert(checks.every(c=>c.pass===true),'All six mobile/desktop light/dark menu checks must pass');
 return {...release,performance,removal,docentFiles:docent.files,digibord,liveSourceCommit:opening.liveSourceCommit,liveWorkerVersion:opening.liveWorkerVersion,liveAudioWorkerVersion:opening.liveAudioWorkerVersion};
}
export function readBeforeMenuReview(path, release, read = readFileSync) {
 read=beforeCorners(read);
 read=beforeLesson(read);
 const previewRead=beforeServer(read),latest=path=>beforePreview(path,previewRead);read=file=>beforeOpening(file,latest);
 return Object.hasOwn(release.files,path) ? git('show',menuBaseline+':'+path) : Object.hasOwn(release.docentFiles||{},path) ? git('show',docentSource+':'+path) : Object.hasOwn(release.performance?.before||{},path) ? git('show',performanceSource+':'+path) : read(path);
}
