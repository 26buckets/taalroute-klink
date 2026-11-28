import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
export const menuBaseline = '5bf8039ee4bc94eca3c3f65b9413d4e591e784d6';
const folder = 'docs/menu-review-20261127/';
const git = (...args) => execFileSync('git', args, {maxBuffer:128e6});
const lines = b => b.toString().trim().split('\n').filter(Boolean);
export function verifyMenuReviewRelease(read = readFileSync) {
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
 const changed = [...new Set([...lines(git('diff','--name-only',menuBaseline)),...lines(git('ls-files','--others','--exclude-standard'))])].filter(p=>!p.startsWith(folder)).sort();
 assert.deepEqual(changed,Object.keys(release.files).sort(),'Only approved menu repair files may change');
 for(const [path,hash] of Object.entries(release.files)) {
  assert(/^(PUBLICATIE-ACTUEEL\.md|app\/layout\.tsx|components\/product\/taalroute-header\.tsx|public\/taalroute-menu\/|scripts\/(check-menu-review-release-20261127|check-nico-audio-release-20261113|deploy-static-audio|test-menu-review-release-20261127)\.mjs)/.test(path),path);
  assert.equal(createHash('sha256').update(read(path)).digest('hex'),hash,path);
 }
 const checks=JSON.parse(read(folder+'local-checks.json'));
 assert.equal(checks.length,6);
 assert(checks.every(c=>c.pass===true),'All six mobile/desktop light/dark menu checks must pass');
 return release;
}
export function readBeforeMenuReview(path, release, read = readFileSync) {
 return Object.hasOwn(release.files,path) ? git('show',menuBaseline+':'+path) : read(path);
}
