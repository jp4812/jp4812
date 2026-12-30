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
    if(src.includes('snake')) assert(src.includes('/jp4812/jp4812/output/'));
    continue;
  }
  const file = '../'+src;
  const meta = await sharp(file).metadata();
  if(meta.format==='webp' && !src.endsWith('featured-maplelaw.webp')) {
    assert(meta.pages>1,src);
    animated++;
  }
  if(meta.format==='svg') {
    const svg = fs.readFileSync(file,'utf8').replace(/base64,[A-Za-z0-9+/=]+/g,'');
    assert(!/NaN|undefined|Sample data/.test(svg),src);
    if(/@keyframes|<animate/.test(svg)) animated++;
  }
}
assert.equal([...sources].filter(s=>s.endsWith('.webp')).length,20);
assert.equal([...sources].filter(s=>s.endsWith('.gif')).length,12);
console.log(sources.size,'sources,',animated,'local files with animation');
