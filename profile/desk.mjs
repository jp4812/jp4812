// Pixel coordinates in a 90 by 86 scene. The window stays dark in both themes.
export function codingDesk(c) {
  const ink = '#060c20', blue = '#387aff', ice = '#91dcff', white = '#e0f6ff';
  const pieces = [];
  const add = s => pieces.push(s);
  const box = (x,y,w,h,color) => add(`<path fill="${color}" d="M${x} ${y}h${w}v${h}h-${w}Z"/>`);
  const layer = (animation, draw) => {
    add(`<g style="animation:${animation}">`);
    draw();
    add('</g>');
  };
  c.extraCss.push(`
    @keyframes shimmer{50%{opacity:.18}}
    @keyframes vapor{0%{opacity:0}30%{opacity:.85}100%{opacity:0;transform:translateY(-6px)}}
    @keyframes typeLine{0%,12%{transform:scaleX(0)}55%,95%{transform:scaleX(1)}100%{transform:scaleX(0)}}
    @keyframes nap{50%{transform:translateY(1px)}}
    @keyframes cursor{50%{opacity:0}}
  `);
  // Moonlit window, stars and buildings.
  box(0,0,90,86,ink);
  ['#091334','#101f54','#193679','#2853a4','#4079df'].forEach((col,i)=>box(2,2+i*8,86,8,col));
  [[8,12],[17,6],[26,16],[32,9],[40,5],[50,14],[58,8],[81,16],[5,21],[36,21],[22,5],[54,19],[62,14],[12,17],[83,6]].forEach(([x,y],i)=>{
    layer(`shimmer ${2+i%3}s ease-in-out -${i*.37}s infinite`,()=>{
      box(x,y,1,1,white);
      if(i%3===0){box(x-1,y,3,1,ice);box(x,y-1,1,3,white);}
    });
  });
  add(`<path fill="${white}" d="M70 5h4v1h-2v2h-1v5h2v2h5v-1h2v2h-2v2h-3v1h-5v-1h-2v-2h-2v-2h-1V9h1V7h2V6h2Z"/>`);
  [27,21,32,24,30,19,25,32,24,29,22,30,26,20,29].forEach((y,i)=>{
    const x=2+i*6;
    box(x,y,5,43-y,'#12235a');
    if(i%4===1)box(x+2,y-4,1,4,'#12235a');
    for(let j=y+2;j<41;j+=3)box(x+1+j%2,j,2,1,j%4 ? '#487bd1' : ice);
  });
  box(2,42,86,20,'#0c193d');
  for(const x of [15,45,79])box(x,2,2,42,ink);
  box(2,40,86,2,ink);
  box(2,44,86,1,'#264580');
  // Desk, display and terminal.
  box(0,61,90,21,'#172957');box(0,61,90,1,blue);
  box(0,80,90,2,'#3b5996');box(3,83,84,2,'#142044');
  box(34,64,20,2,ink);box(41,56,6,9,'#5878bc');box(37,64,14,1,ice);
  box(17,25,54,35,ink);box(18,26,52,33,'#638cd8');
  box(19,27,50,30,ink);box(21,29,46,26,'#0b1941');
  box(21,29,46,3,'#233f7a');
  ['#ff92ad','#ffcf88','#6aefdc'].forEach((col,i)=>box(23+i*3,30,2,1,col));
  box(29,33,1,21,'#1c3467');box(63,57,3,1,ice);
  const colors=[blue,ice,'#bbadff','#61ebdc',white];
  [[0,6,11],[3,8,5,7],[3,4,12],[6,5,8,4],[3,7,3],[0,3]].forEach(([indent,...runs],i)=>{
    let x=32+indent;
    box(24,35+3*i,2,1,'#4a72ab');
    runs.forEach((w,k)=>{box(x,35+3*i,w,1,colors[(i+k)%5]);x+=w+2;});
  });
  box(32,53,2,1,ice);
  add('<g style="transform-origin:36px 53px;animation:typeLine 4s steps(12) infinite">');
  box(36,53,12,1,'#61ebdc');add('</g>');
  layer('cursor 1s steps(1) infinite',()=>box(49,52,1,2,white));
  box(24,69,40,9,ink);box(25,69,38,7,'#365593');
  for(let j=0;j<3;j++)for(let i=0;i<12;i++)box(26+3*i,70+2*j,2,1,(i+j)%4?ice:blue);
  box(37,74,13,1,white);
  // Mug and rising steam.
  box(4,60,6,7,ice);box(5,61,4,4,ink);box(8,58,10,11,white);
  box(8,58,10,2,ice);box(9,58,8,1,ink);box(15,60,3,9,'#689bea');box(9,69,8,1,blue);
  for(const x of [10,14])layer(`vapor 2.6s steps(6) -${x===10?0:1.3}s infinite`,()=>{
    box(x,53,1,3,ice);box(x+1,51,1,2,ice);box(x,49,1,2,ice);
  });
  // Sleeping cat with a curled tail.
  layer('nap 3s steps(2) infinite',()=>{
    add(`<path fill="${ink}" stroke="#78afff" stroke-width="1" d="M60 68v-4h2v-3h3v-2h7v-6h2v2h2v2h5v-2h2v-2h2v14h-2v2H62v-1Z"/>`);
    box(74,62,3,1,ice);box(80,62,3,1,ice);box(78,64,1,1,'#ffaccd');
    box(70,67,4,2,ice);box(78,67,4,2,ice);
  });
  add('<path fill="none" stroke="#517fcb" stroke-width="2" d="M62 67h-4v-3h-4v-2h-2v5h2v2h7"/>');
  c.add(`<g transform="translate(34 38) scale(4)" shape-rendering="crispEdges">${pieces.join('')}</g>`);
}
