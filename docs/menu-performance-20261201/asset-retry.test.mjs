import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {verifyPublishedAssets,publishInOrder} from '../../scripts/deploy-static-audio.mjs';
const bytes=Buffer.from('original audio'),release='a'.repeat(40);
const item={part:'audio',path:'/package-audio/test.mp3',bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
for(const mode of ['old-then-current','always-old','wrong-bytes','network-then-current'])await test(mode,async()=>{
 const dir=mkdtempSync(tmpdir()+'/klink-retry-'),original=globalThis.fetch;let calls=0,pauses=0;
 globalThis.fetch=async()=>{calls++;if(mode==='network-then-current'&&calls===1)throw Error('network');return new Response(mode==='wrong-bytes'?Buffer.alloc(bytes.length):bytes,{status:200,headers:{'x-klink-audio-release':mode==='always-old'||(mode==='old-then-current'&&calls<3)?'old':release}});};
 try{
  const run=()=>verifyPublishedAssets([item],'http://127.0.0.1:19135',release,dir+'/result.json',async()=>{pauses++;});
  if(['always-old','wrong-bytes'].includes(mode)){await assert.rejects(run);assert.equal(calls,5);const r=JSON.parse(readFileSync(dir+'/result.json'));assert.equal(r.verified,0);assert.equal(r.errors.length,1);}
  else{const r=await run();assert.equal(r.verified,1);assert.deepEqual(r.errors,[]);assert.equal(calls,mode==='old-then-current'?3:2);}
  assert.equal(pauses,calls-1);
 }finally{globalThis.fetch=original;rmSync(dir,{recursive:true});}
});
await test('persistent failed verification restores audio and never publishes app',async()=>{const seen=[];await assert.rejects(publishInOrder({audio:async()=>seen.push('audio'),verifyAudio:async()=>{throw Error('failed exact check');},restoreAudio:async()=>seen.push('restoreAudio'),app:async()=>seen.push('app')}));assert.deepEqual(seen,['audio','restoreAudio']);});
