// Fraud detection · stores on a world map and a line of till receipts.
// The land mask is sampled from Natural Earth (public domain). Store positions are random.
ResearchPixels.register('fraud', {
  alt:'Points of sale glow across a world map while receipts pass under a scanner. One receipt turns red and a line connects it to its store on the map. The stores and receipts are invented.',
  still:4.1,
  create({C,rect,dot,line,circle,box,label,cross,cache,ease,gate}) {
    const land=[
      '..........###.#####..###########.......................#####.....#..........',
      '..##.....############...#######..........#.....#..####################......',
      '#######################################....###..............................',
      '.################.####...##..........#####################################..',
      '..##..##########...####..............###.#########################...##.....',
      '........################..........##.#############################...#......',
      '.........###############...........###############################..........',
      '..........#############............###########.##################...........',
      '..........###########.............##...#######.################..#..........',
      '..........##########..............####....###################.#..#..........',
      '...........########...............#####.#..###################.#............',
      '............####..#..............#############################..............',
      '.............##.................#################.###########...............',
      '..............####.##...........################...###.####.................',
      '................##..............###############....##...###..#..............',
      '....................###.........###############.....#.....#.................',
      '...................#####.........#############..............................',
      '...................######.............########..........##.##...............',
      '...................########...........#######............#.###..##..........',
      '...................##########.........######.....................##.........',
      '...................#########...........#####................................',
      '....................########..........#######.#...............#####.........',
      '.....................#######..........######.#...............######.........',
      '.....................######............####..#..............########........',
      '.....................#####.............####.................########........',
      '.....................####...............##..................###.####........',
      '....................####.........................................###........',
      '....................###.................................................#...',
      '....................##.................................................#....',
      '....................##......................................................',
      '....................##......................................................',
    ];
    const ox=4,oy=5;
    let s=61;
    const rand=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(n*s/4294967296);};
    const suspect=[ox+35*2,oy+8*2];
    const shops=[];
    // More stores in Europe, then a scatter across every other region.
    for(let tries=0;shops.length<74 && tries<6000;tries++) {
      const europe=shops.length<18 && tries<900;
      const c=europe?32+rand(13):rand(76), r=europe?3+rand(8):3+rand(23);
      if(land[r]?.[c]!=='#') continue;
      const x=ox+c*2,y=oy+r*2;
      if(shops.some(p=>Math.abs(p[0]-x)+Math.abs(p[1]-y)<4) || Math.abs(x-suspect[0])+Math.abs(y-suspect[1])<7) continue;
      shops.push([x,y,rand(80)/10]);
    }
    const base=cache(()=>{
      rect(0,0,160,120,C.night);
      for(let x=9;x<160;x+=20) for(let y=2;y<72;y+=3) dot(x,y,C.sea);
      for(let y=10;y<72;y+=14) for(let x=1;x<160;x+=3) dot(x,y,C.sea);
      land.forEach((row,r)=>[...row].forEach((c,i)=>{
        if(c!=='#') return;
        const x=ox+i*2,y=oy+r*2;
        rect(x,y,2,2,C.slate);
        if(land[r-1]?.[i]!=='#') rect(x,y,2,1,C.steel);
        if(land[r+1]?.[i]!=='#') rect(x,y+2,2,1,C.ink);
      }));
      rect(0,72,160,48,C.ink); rect(0,72,160,1,C.steel);
      label('2500+ STORES',6,76,C.sky);
      rect(0,112,160,8,C.slate); rect(0,112,160,1,C.fog); rect(0,118,160,2,C.night);
    });
    function receipt(x,i,bad) {
      const y=87;
      rect(x-6,y,14,25,C.sea);
      rect(x-7,y,13,25,bad?C.pink:C.paper); rect(x-7,y,1,25,C.white); rect(x+5,y,1,25,bad?C.red:C.sand);
      for(let k=-7;k<6;k+=2) dot(x+k,y,C.ink);
      const ink=bad?C.rust:C.tan;
      rect(x-4,y+3,7,2,ink);
      for(let k=0;k<4;k++) {
        rect(x-5,y+7+k*3,3+(i*3+k*5)%4,1,ink); rect(x+2,y+7+k*3,2,1,ink);
      }
      if(bad) {label('!',x-1,y+19,C.red);} else for(let k=0;k<9;k++) if((i+k*3)%4) rect(x-5+k,y+19,1,4,C.bark);
    }
    return t=>{
      base();
      const alarm=gate(t,3.65,3.95,5.6,6);
      for(const [x,y,p] of shops) {
        const a=(t+p)%8, on=a<.35;
        rect(x,y,2,2,on?C.white:C.gold);
        if(on) {rect(x-1,y,4,2,C.light); rect(x,y-1,2,4,C.light);} else dot(x+1,y+1,C.orange);
      }
      const [sx,sy]=suspect;
      if(alarm>.4) {
        const r=4+Math.floor(t*6)%4;
        for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) {
          line(sx+a*r,sy+b*r,sx+a*(r-2),sy+b*r,C.pink); line(sx+a*r,sy+b*r,sx+a*r,sy+b*(r-2),C.pink);
        }
        circle(sx,sy,2,C.red); dot(sx,sy,C.white);
        for(let y=84;y>50;y-=2) dot(80,y,C.pink);
        for(let x=80;x>sx;x-=2) dot(x,50,C.pink);
        for(let y=50;y>sy+r;y-=2) dot(sx,y,C.pink);
        label('FLAGGED',154,76,C.pink,'right');
      } else {rect(sx,sy,2,2,C.gold); label('CHECKING',154,76,C.fog,'right');}
      const move=t*20;
      for(let i=0;i<20;i++) rect(159-(i*8+move)%160,115,4,1,C.steel);
      for(let i=0;i<8;i++) {
        // Receipt 0 reaches the scanner halfway through the loop.
        const x=Math.round((((i*20-move)%160)+160)%160);
        const bad=i===0 && t>3.6 && t<7.7;
        receipt(x,i,bad); if(x<10) receipt(x+160,i,bad); if(x>150) receipt(x-160,i,bad);
      }
      // Scanner.
      const c=alarm>.4?C.red:C.mint;
      box(66,81,29,5,C.steel,1); rect(67,81,27,1,C.sky); rect(70,86,21,1,c);
      rect(66,84,3,29,C.steel); rect(92,84,3,29,C.steel); rect(66,84,1,29,C.fog);
      const y=88+Math.round(11+11*Math.sin(t*Math.PI*1.5));
      for(let x=69;x<92;x+=2) dot(x,y,c);
      rect(78,82,5,2,c);
    };
  }
});
