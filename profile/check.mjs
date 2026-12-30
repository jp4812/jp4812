import fs from 'node:fs';
import sharp from 'sharp';
import assert from 'node:assert/strict';
const readme = fs.readFileSync('../README.md','utf8');
const sources = new Set(Array.from(readme.matchAll(/(?:src|srcset)="([^"]+)"/g), m => m[1]));
let animated = 0;
for (const src of sources) {
  if (/^https:/.test(src)) {
    const url = new URL(src);
    for (const key of ['username','user']) if(url.searchParams.has(key)) assert.equal(url.searchParams.get(key),'jp4812');
    continue;
  }
  const file = '../'+src;
  const meta = await sharp(file).metadata();
  if(meta.format==='webp') {
    assert(meta.pages>1,src);
    animated++;
  }
  if(meta.format==='svg') {
    const svg = fs.readFileSync(file,'utf8').replace(/base64,[A-Za-z0-9+/=]+/g,'');
    assert(!/NaN|undefined|Sample data/.test(svg),src);
    if(/@keyframes|<animate/.test(svg)) animated++;
  }
}
assert.equal([...sources].filter(s=>s.endsWith('.webp')).length,7);
assert.match(readme, /h-achievements-light[\s\S]*?achievement-3-light[\s\S]*?cert-next\.webp[\s\S]*?h-projects-light/);
assert.equal([...sources].filter(s=>s.endsWith('.gif')).length,0);
assert.doesNotMatch(readme, /grid-snake|fold-analytics|repo-activity|readme-activity|star-history|cards\/rank-|cards\/streak-(?:light|dark)|reference collection/i);
assert.equal(readme.match(/<details>/g)?.length,2);
const config = JSON.parse(fs.readFileSync('config.json'));
const urls = config.projects.map(p => p.url).filter(Boolean);
assert.equal(new Set(urls).size, urls.length);
for (const p of config.projects) {
  const line = readme.split('\n').find(line => line.includes('project-'+p.id+'-light.svg'));
  assert(line && (p.url ? line.includes('href="'+p.url+'"') : !line.includes('href=')),p.name);
}
console.log(sources.size,'sources,',animated,'local files with animation');
