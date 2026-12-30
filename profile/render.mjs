// Draws every card (light and dark) into profile/cards/ and writes README.md.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { DISPLAY, rng, esc, longest, usePalette, THEMES, STYLE } from './lib.mjs';
import * as intro from './cards-intro.mjs';
import * as st from './cards-stats.mjs';
import * as more from './cards-more.mjs';
import * as gs from './cards-gitstats.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..');
// --out <folder> draws the cards somewhere else and leaves README.md alone (npm run palettes uses it for the preview).
const outArg = process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : null;
const CARDS = outArg ? path.resolve(HERE, outArg) : path.join(HERE, 'cards');
const read = f => JSON.parse(fs.readFileSync(path.join(HERE, f)));
const config = read('config.json');
const contact = read('contact.json');
const gh = read('data/github.json'), sample = false;
// Colour scheme: config.palette, or `node render.mjs --palette red` to try another one.
STYLE.border = !process.argv.includes('--no-border') && config.border !== false;
const argPalette = process.argv.includes('--palette') ? process.argv[process.argv.indexOf('--palette') + 1] : null;
usePalette(argPalette ?? config.palette ?? 'mono');
async function avatarGrid() {
  const { photo, crop, grid: N = 40, removeBackground = true } = config.header;
  const { data } = await sharp(path.join(HERE, photo)).extract({ left: crop.left, top: crop.top, width: crop.size, height: crop.size })
    .resize(N, N, { kernel: 'lanczos3' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = (x, y) => { const i = (y * N + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
  const lum = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b, sat = c => Math.max(...c) - Math.min(...c);
  // Background: pale, grey cells joined to the edge.
  const bg = Array.from({ length: N }, () => Array(N).fill(false)), stack = [];
  for (let i = 0; i < N; i++) stack.push([i, 0], [i, N - 1], [0, i], [N - 1, i]);
  while (removeBackground && stack.length) {
    const [x, y] = stack.pop();
    if (x < 0 || y < 0 || x >= N || y >= N || bg[y][x]) continue;
    const c = px(x, y);
    if (sat(c) > 34 || lum(c) < 150) continue;
    bg[y][x] = true;
    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  const ls = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!bg[y][x]) ls.push(lum(px(x, y)));
  ls.sort((a, b) => a - b);
  const lo = ls[Math.floor(ls.length * 0.04)], hi = ls[Math.floor(ls.length * 0.96)];
  const grid = Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) =>
    bg[y][x] ? -1 : Math.max(0, Math.min(1, (lum(px(x, y)) - lo) / (hi - lo)))));
  // The photo's own colours, rounded to 16 steps a channel so squares of one colour share a path.
  const q = v => Math.min(255, Math.round(v / 17) * 17).toString(16).padStart(2, '0');
  grid.colors = Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => bg[y][x] ? null : '#' + px(x, y).map(q).join('').toUpperCase()));
  return grid;
}
const ctx = { config, gh, sample, longest, avatar: await avatarGrid() };
const jobs = []; // [name, (theme) => Card]
const add = (name, fn) => { jobs.push([name, fn]); return name; };

import { flight } from './cards-work.mjs';
import { rasterFlags } from './flags.mjs';
const flags = await rasterFlags();
add('flight', t => flight(t, {config:{work:config.flight},flags}));
add('fold-flight', t => intro.fold(t,'Flight animation','Mumbai to Toronto'));
for(const [i,item] of config.achievements.entries()) {
  const badge = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128">
    <path fill="#1f6feb" d="M64 2L120 33V95L64 126L8 95V33Z"/>
    <text x="64" y="76" font-size="${item.icon.length>3?29:40}" font-family="monospace" font-weight="bold" text-anchor="middle" fill="white">${esc(item.icon)}</text>
  </svg>`)).png().toBuffer();
  add('achievement-'+i,t=>intro.cert(t,item,i,'data:image/png;base64,'+badge.toString('base64')));
}
add('header', t => intro.header(t, ctx));
add('about', t => intro.about(t, ctx));
config.connect.forEach((item, i) => add(`connect-${item.icon}`, t => intro.connect(t, item, i)));
add('stats', t => st.stats(t, ctx));
add('languages', t => st.languages(t, ctx));
add('streak-ring', t => gs.streakRing(t, ctx));
add('rank', t => gs.rank(t, ctx));
add('langs-repo', t => gs.langsByRepo(t, ctx));
add('langs-commit', t => gs.langsByCommit(t, ctx));
add('activity', t => gs.activity(t, ctx));
add('repo-activity', t => gs.repoActivity(t, ctx));
add('streak', t => st.streak(t, ctx));
add('summary', t => st.summary(t, ctx));
add('readme-activity', t => st.readmeActivity(t, ctx));
add('star-history', t => st.starHistory(t, ctx));
add('trophies', t => st.trophies(t, ctx));
config.repos.forEach((item, i) => add(`repo-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, t => st.repo(t, item, i, ctx)));
config.projects.forEach((p, i) => add(`project-${p.id}`, t => more.project(t, p, i)));
config.stack.forEach((rows, i) => add(`stack-${i + 1}`, t => more.stack(t, rows, i ? 'Tech stack: languages, ML and tools' : 'Tech stack: web, data and cloud')));
add('joke', t => more.joke(t, ctx));
add('game', t => more.game(t));
contact.forEach((item, i) => add(`contact-${item.id}`, t => more.qr(t, item, i, 422, item.label)));
add('footer', t => intro.footer(t, ctx));

const S = read("data/social.json"), so = config.socials;
const profiles = [
  ['instagram', { name: 'Instagram', icon: 'instagram', note: 'Instagram', stats: [[so.instagram?.posts, 'posts'], [so.instagram?.followers, 'followers']] }],
  ['discord', { name: 'Discord', icon: 'discord', note: 'Community', stats: S.discord && [[S.discord.members, 'members'], [S.discord.online, 'online']] }],
  ['youtube', { name: 'YouTube', icon: 'youtube', note: 'YouTube', stats: S.youtube && [[S.youtube.subscribers, 'subscribers'], [S.youtube.views, 'views'], [S.youtube.videos, 'videos']] }],
  ['leetcode', { name: 'LeetCode', icon: 'leetcode', note: `${S.leetcode?.all ?? 'Problems'} solved`, stats: S.leetcode && [[S.leetcode.easy, 'easy'], [S.leetcode.medium, 'medium'], [S.leetcode.hard, 'hard']] }],
  ['steam', { name: 'Steam', icon: 'steam', note: 'Jemil Patel', stats: S.steam && [[S.steam.level, 'level'], [S.steam.since, 'member since']] }],
  ['devto', { name: 'DEV', icon: 'devdotto', note: S.devto?.latest ? `Latest: ${S.devto.latest}` : '@jp4812', stats: S.devto && [[S.devto.posts, 'posts'], [S.devto.reactions, 'reactions']] }],
  ['stackoverflow', { name: 'Stack Overflow', icon: 'stackoverflow', note: 'Jemil Patel', stats: S.stackoverflow && [[S.stackoverflow.reputation, 'reputation'], [S.stackoverflow.badges, 'badges']] }],
  ['github', { name: 'GitHub', icon: 'github', note: '@jp4812', stats: [[gh.followers, 'followers'], [gh.repoCount, 'repos'], [gh.stars, 'stars']] }],
  ['stardev', { name: 'Stardev', icon: 'star', note: 'Developer rankings by language', stats: null }],
];

const SOCIAL = profiles.filter(([id])=>id==='github'||id==='leetcode'||so[id]).map(([id,item])=>({
  ...item, note:so[id]?.note ?? item.note, url:id==='github'?'https://github.com/'+config.username:so[id]?.url,
  stats:id==='leetcode' && !S.leetcode ? [['315+','solved']] : item.stats,
}));
SOCIAL.push({name:'Codeforces',icon:'codeforces',note:'Competitive programming',stats:[['90+','solved']]});
SOCIAL.forEach((item,i) => add('social-'+item.icon, t => more.social(t,item,i)));
if(config.spotify) {
const dataUri = async (file, w, h, fmt = 'png', trim = false) => {
  let src = file;
  if (trim) src = await sharp(file).trim({ threshold: 12 }).toBuffer().catch(() => file);
  const img = sharp(src, { limitInputPixels: false }).resize(w, h, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } });
  const buf = fmt === 'png' ? await img.png({ compressionLevel: 9, palette: true }).toBuffer() : await img.jpeg({ quality: 70, mozjpeg: true }).toBuffer();
  return `data:image/${fmt === 'png' ? 'png' : 'jpeg'};base64,${buf.toString('base64')}`;
};

// ---- Draw the cards ----
const artistPics = await Promise.all((S.spotify?.artists ?? []).slice(0, 5).map(a => a.image && fs.existsSync(path.join(HERE, a.image)) ? dataUri(path.join(HERE, a.image), 200, 200, 'jpeg') : null));

  add('spotify-playlist', t => more.playlist(t, ctx));
  add('spotify-artists', t => more.artists(t, {social:S, artistPics}));
}
config.support.forEach((item, i) => add(`support-${item.id}`, t => more.qr(t, item, i, 315)));
const HEADINGS = {
  spotify:'Spotify',support:'Support me',connect:'Connect with me', education:'Education', stats:'GitHub stats', repos:'Top repositories',
  contributions:'Contributions', 'repo-activity':'README activity', stars:'Stars and trophies',
  projects:'Projects', featured:'Reference gallery', social:'Social stats', stack:'Tech stack',
  memes:'GIFs, memes & jokes',contact:"Let's connect", exploring:'Exploring',
};
const FOLD_NOTES = {'repo-activity':'issues, PRs, commits'};
for (const [id, title] of Object.entries(HEADINGS)) add(`h-${id}`, t => intro.heading(t, title.replace('and', '&')));
for (const id of config.folded ?? []) add(`fold-${id}`, t => intro.fold(t, HEADINGS[id].replace('and', '&'), FOLD_NOTES[id]));
fs.mkdirSync(CARDS, { recursive: true });
const alt = {};
for (const [name, fn] of jobs) for (const theme of ['light', 'dark']) {
  const card = fn(theme);
  fs.writeFileSync(path.join(CARDS, `${name}-${theme}.svg`), await card.svg());
  alt[name] = card.desc ? `${card.title}. ${card.desc}` : card.title;
}

// ---- README ----
const rel = p => `profile/${p}`;
const pic = (name, width, href) => {
  const img = `<picture><source media="(prefers-color-scheme: dark)" srcset="${rel(`cards/${name}-dark.svg`)}"><img src="${rel(`cards/${name}-light.svg`)}" width="${width}" alt="${esc(alt[name])}"></picture>`;
  return href ? `<a href="${esc(href)}">${img}</a>` : img;
};
const media = (file, width, altText, href) => {
  const img = `<img src="${rel(`media/${file}`)}" width="${width}" alt="${esc(altText)}">`;
  return href ? `<a href="${esc(href)}">${img}</a>` : img;
};
const row = (...items) => `<p align="center">\n${items.flat().filter(Boolean).join('\n')}\n</p>`;
const h = id => `<h3 align="center">${pic(`h-${id}`, DISPLAY.full)}</h3>`;
const D = DISPLAY;
const repoUrl = n => `https://github.com/${config.username}/${n}`;
const analytics = `<p align="center">
<img src="./profile-3d-contrib/profile-night-rainbow.svg" width="100%" alt="3D Contribution Skyline">
</p>

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jp4812/jp4812/output/github-contribution-grid-snake-dark.svg">
<img src="https://raw.githubusercontent.com/jp4812/jp4812/output/github-contribution-grid-snake.svg" width="100%" alt="Animated GitHub contribution graph for jp4812">
</picture>
</p>

<details>
<summary><picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/fold-analytics-dark.svg"><img src="profile/cards/fold-analytics-light.svg" width="96%" alt="GitHub Stats & Activity Graph. Click to expand or collapse."></picture></summary>

<p align="center">
<img width="100%" src="https://github-stats-extended.vercel.app/api?username=jp4812&show_icons=true&hide_border=false&border_color=21262D&border_radius=12&bg_color=000000&title_color=58A6FF&icon_color=58A6FF&text_color=E6EDF3&count_private=true" alt="GitHub Statistics"/>
</p>

<p align="center">
<img width="100%" src="https://github-stats-extended.vercel.app/api/top-langs/?username=jp4812&layout=compact&hide_border=false&border_color=21262D&border_radius=12&bg_color=000000&title_color=58A6FF&text_color=E6EDF3" alt="Most Used Languages"/>
</p>

<p align="center">
<img width="100%" src="https://streak-stats.demolab.com/?user=jp4812&hide_border=false&border=21262D&border_radius=12&background=000000&ring=58A6FF&fire=58A6FF&currStreakLabel=58A6FF&sideLabels=E6EDF3&dates=8B949E&currStreakNum=FFFFFF&sideNums=58A6FF" alt="GitHub Streak"/>
</p>

<p align="center">
<img width="100%" src="https://github-readme-activity-graph.vercel.app/graph?username=jp4812&bg_color=000000&color=58A6FF&line=1F6FEB&point=79C0FF&area=true&area_color=1F6FEB&hide_border=true" alt="GitHub Activity Graph"/>
</p>

</details>`;
const typing = "https://readme-typing-svg.demolab.com?font=Fira+Code&size=22&pause=1000&color=58A6FF&center=true&vCenter=true&width=800&lines=Hi%2C+I%27m+Jemil+Patel;Computer+Science+%40+Nirma+University;Full-stack+development+%7C+Backend+engineering+%7C+AI";
alt.education = 'Nirma University, B.Tech CSE, 2024-2028. Odoo Hackathon national finalist.';
alt.exploring = 'System design, backend architecture, AI, databases, containers and algorithms';
const gallery = [["project-maplelawai.webp", "MapleLawAI screenshot"], ["project-documentwhispers.webp", "Document Whispers screenshot"], ["project-edgesurf.webp", "EdgeSurf screenshot"], ["project-supergpt.webp", "Super GPT screenshot"], ["featured-sara.webp", "Sara AI for Canadian Tire: AI-enhanced shopping experience"], ["featured-weather.webp", "Weather 3D AI app: AI, Wikipedia and local news widgets"], ["featured-gemini.webp", "Fast Gemini Nano: Local AI that runs inside Chrome"], ["featured-content.webp", "AI-powered content: Content generation with several LLMs"], ["featured-maplelaw.webp", "MapleLaw AI: Legal information for Canadians"], ["featured-streaming.webp", "4K60 streaming setup: High-performance streaming and replay"], ["featured-cloudnative.webp", "Cloud-native web apps: Next.js, React, Django, Docker, K8s"], ["featured-next.webp", "Next project?: Let's build something together"]];
alt['fold-movies'] = 'Movies and documentaries from the reference collection';
for (const movie of config.movies) alt['movie-'+movie.id] = movie.name;
const movies = `<details>
<summary>${pic('fold-movies','96%')}</summary>

${row(config.movies.map(m =>
  pic('movie-'+m.id,D.half,'https://www.youtube.com/watch?v='+m.trailer)))}

</details>`;
const originals = `<details>
<summary>Original GIFs from the reference repository</summary>

${row(config.gifs.map(file =>
  `<img src="https://raw.githubusercontent.com/KenanGain/KenanGain/main/Gif/${file}" width="32.2%" alt="${file}">`))}

</details>`;
const SECTIONS = [
  ['connect', [row(config.connect.map(c => pic(`connect-${c.icon}`, D.fifth, c.url))),
    row(`<img src="https://komarev.com/ghpvc/?username=${config.username}&label=Profile%20views&color=${THEMES.dark.badge}&style=for-the-badge" alt="Profile views">\n<img src="https://img.shields.io/github/followers/jp4812?label=Followers&color=1F6FEB&style=for-the-badge" alt="Followers">`),
    row(pic('about', D.full)),
    `<details>\n<summary>${pic('fold-flight','96%')}</summary>\n\n${row(pic('flight',D.full))}\n\n</details>`]],

  ['education',[row(pic('education',D.full)), row(config.achievements.map((item,i)=>pic('achievement-'+i,D.fifth)),media('cert-next.webp',D.fifth,'More milestones ahead'))]],
  ['stats', [row(pic('stats', D.half), pic('languages', D.half)), row(pic('streak-ring', D.half), pic('rank', D.half)),
    row(pic('langs-repo', D.half), pic('langs-commit', D.half)), row(pic('activity', D.full)), analytics]],
  ['repos', [row(config.repos.map(r => pic(`repo-${r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, D.third, repoUrl(r.name))))]],
  ['contributions', [row(pic('streak', D.full, `https://github.com/${config.username}`)),
    row(pic('summary', D.half), pic('readme-activity', D.half, `https://github.com/${config.repo}/commits/main`))]],
  ['repo-activity', [row(pic('repo-activity', D.full, `https://github.com/${config.repo}/pulse`))]],
  ['stars', [row(pic('star-history', D.full, `https://github.com/${config.repo}/stargazers`)), row(pic('trophies', D.full))]],

  ['projects',[row(config.projects.map(p => pic('project-'+p.id,D.half,p.url)),media('cert-next.webp',D.fifth,'More projects ahead'))]],
  ['featured',[row('<a href="https://github.com/KenanGain/KenanGain">Animated demos by Kenan Gain</a>'),
    row(media('showcase.webp',D.full,'Project showcase')),row(gallery.map(([file,label])=>media(file,D.half,label)))]],
  ['social',[row(SOCIAL.map((v,i)=>pic('social-'+v.icon,D.third,v.url))),
    (config.dailyDev || config.roadmap) && row(config.dailyDev && `<img width="24%" src="https://api.daily.dev/devcards/v2/${config.dailyDev}.png?type=default" alt="daily.dev">`,
        config.roadmap && `<img width="24%" src="https://roadmap.sh/card/tall/${config.roadmap}?variant=dark" alt="roadmap.sh">`)]],
  ['stack', [row(pic('stack-1', D.full)), row(pic('stack-2', D.full))]],
  ['exploring',[row(pic('exploring',D.full)), movies]],
  ['memes', [row(config.memes.map(m => media(`meme-${m.id}.webp`, D.third, m.alt))), row(pic('joke', D.full)), row(pic('game', D.full)), originals]],
  ...(config.spotify ? [['spotify',[row(pic('spotify-playlist',D.half,config.spotify.url)),row(pic('spotify-artists',D.full,config.spotify.url))]]] : []),
  ...(config.support.length ? [['support',[row(config.support.map(v=>pic('support-'+v.id,D.quarter,v.url)))]]] : []),
  ['contact', [row(contact.map(c => pic(`contact-${c.id}`, D.third, c.url)))]],
];
const folded = new Set(config.folded ?? []);
const section = ([id, body]) => folded.has(id)
  ? `<details>\n<summary>${pic(`fold-${id}`, '96%')}</summary>\n\n${body.join('\n\n')}\n\n</details>`
  : [h(id), ...body].filter(Boolean).join('\n\n');
const readme = [
  `<!-- Made by profile/render.mjs. Edit profile/config.json and run "npm run render" in profile/, not this file. -->`,
  row(pic('header', D.full, config.connect[0].url)),
  row(`<img src="${typing}" alt="Jemil Patel | Computer Science at Nirma University | Full-stack development, backend engineering and AI">`),
  ...SECTIONS.map(section),
  row(pic('footer', D.full)),
].join('\n\n') + '\n';
if (!outArg) fs.writeFileSync(path.join(REPO, 'README.md'), readme);
