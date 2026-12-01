/* Version public menu code by content; HTML and private data keep their own cache policy. */
import {readFileSync,writeFileSync,readdirSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,dirname,extname,join} from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export function versionMenu({directory,references=[],headers,urlPrefix='/taalroute-menu/',names,cacheControl='public, max-age=31536000, immutable'},root=process.cwd()){
 const dir=resolve(root,directory),files=names||readdirSync(dir).filter(n=>/\.(?:js|css)$/.test(n)&&!/[.-][a-f0-9]{16}\./.test(n));
 const assets=new Map(),visiting=new Set();
 function compile(name){
  if(assets.has(name))return assets.get(name);
  if(visiting.has(name))throw Error('Circular menu asset reference: '+name);
  visiting.add(name);let content=readFileSync(join(dir,name),'utf8');
  for(const other of files){
   if(other===name)continue;
   const stem=other.slice(0,-extname(other).length),pattern=new RegExp('(?<=[/\'"(])'+esc(stem)+'(?:\\.[a-f0-9]{16})?'+esc(extname(other))+'(?:\\?[^\'"\\s)<>]*)?(?=[\'"\\s)<>])','g');
   if(pattern.test(content)){pattern.lastIndex=0;content=content.replace(pattern,compile(other).file);}
  }
  const hash=createHash('sha256').update(content).digest('hex').slice(0,16),file=name.slice(0,-extname(name).length)+'.'+hash+extname(name);
  const result={file,sha256:createHash('sha256').update(content).digest('hex'),bytes:Buffer.byteLength(content)};
  writeFileSync(join(dir,file),content);visiting.delete(name);assets.set(name,result);return result;
 }
 for(const name of files)compile(name);
 for(const relative of references){
  const path=resolve(root,relative);let text=readFileSync(path,'utf8'),before=text;
  for(const [name,asset] of assets){
   const stem=name.slice(0,-extname(name).length);
   const pattern=new RegExp('('+esc(urlPrefix)+')'+esc(stem)+'(?:\\.[a-f0-9]{16})?'+esc(extname(name))+'(?:\\?[^\'"\\s)<>`]*)?(?=[\'"\\s)<>`])','g');
   text=text.replace(pattern,(_,prefix)=>prefix+asset.file);
  }
  if(text!==before)writeFileSync(path,text);
 }
 if(headers){
  const path=resolve(root,headers),marker='# BEGIN VERSIONED TAALROUTE MENU',end='# END VERSIONED TAALROUTE MENU';
  const old=existsSync(path)?readFileSync(path,'utf8'):'';
  // One bounded rule per source asset, including earlier hashes retained for open tabs.
  const rules=[...assets.keys()].map(name=>urlPrefix+name.slice(0,-extname(name).length)+'.*'+extname(name)+'\n  ! Cache-Control\n  Cache-Control: '+cacheControl).join('\n\n');
  const block=marker+'\n'+rules+'\n'+end;
  const text=old.includes(marker)?old.replace(new RegExp(esc(marker)+'[\\s\\S]*?'+esc(end)),block):old.trimEnd()+'\n\n'+block+'\n';
  mkdirSync(dirname(path),{recursive:true});writeFileSync(path,text);
 }
 const manifest=Object.fromEntries(assets);writeFileSync(join(dir,'menu-assets.json'),JSON.stringify(manifest,null,2)+'\n');return manifest;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const config=JSON.parse(readFileSync(process.argv[2]||'menu-assets.config.json','utf8'));
 for(const item of Array.isArray(config)?config:[config])versionMenu(item);
}
