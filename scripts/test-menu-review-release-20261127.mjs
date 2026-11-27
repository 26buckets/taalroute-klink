import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {verifyMenuReviewRelease} from './check-menu-review-release-20261127.mjs';
test('approved menu repair keeps exact source scope',()=>assert(verifyMenuReviewRelease().publicationApproved));
test('unreviewed menu bytes are rejected',()=>assert.throws(()=>verifyMenuReviewRelease(p=>p==='components/product/taalroute-header.tsx'?Buffer.concat([readFileSync(p),Buffer.from('changed')]):readFileSync(p))));
test('publication without approval is rejected',()=>assert.throws(()=>verifyMenuReviewRelease(p=>p==='docs/menu-review-20261127/approval.json'?JSON.stringify({...JSON.parse(readFileSync(p)),publicationApproved:false}):readFileSync(p))));
