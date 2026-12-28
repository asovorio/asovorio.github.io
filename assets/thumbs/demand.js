// Demand forecasting · weekly demand, two forecasts and a packing line.
// Every number is invented. Only the 2.5% absolute gain comes from the project.
ResearchPixels.register('demand', {
  alt:'A demand chart above a line of medicine packs. Two forecasts start at the same week. As real demand arrives, it stays close to the new forecast and drifts from the earlier one. The data is invented.',
  still:6.3,
  create({C,rect,dot,line,circle,box,label,cross,cache,clamp,ease,mix,gate}) {
    const X=i=>12+i*7, Y=v=>Math.round(62-v*38);
    const now=10, n=20;
    const past=[.30,.42,.36,.55,.48,.33,.40,.62,.52,.44,.50];
    const fresh=[.50,.63,.58,.45,.51,.70,.80,.68,.60,.73];
    const older=[.50,.52,.47,.42,.38,.43,.47,.41,.36,.40];
    const truth=[.50,.65,.55,.47,.54,.74,.77,.65,.63,.77];
    const base=cache(()=>{
      rect(0,0,160,120,C.night);
      box(3,3,154,75,C.steel,4); box(4,4,152,73,C.ink,4); box(5,5,150,71,C.night,3);
      rect(5,16,150,1,C.slate);
      for(let i=0;i<n;i+=2) for(let y=20;y<66;y+=4) dot(X(i),y,C.sea);
      for(let y=24;y<66;y+=13) for(let x=9;x<152;x+=3) dot(x,y,C.slate);
      rect(9,66,143,1,C.steel);
      for(let i=0;i<n;i++) rect(X(i),67,1,i%4?1:3,C.fog);
      box(10,8,4,4,C.mint,1); label('DEMAND',17,8,C.mint);
      box(59,8,4,4,C.gold,1); label('NEW MODEL',66,8,C.gold);
      box(118,8,4,4,C.blue,1); label('BEFORE',125,8,C.blue);
      // Conveyor.
      rect(0,80,160,40,C.ink); rect(0,80,160,1,C.sea);
      rect(0,107,160,8,C.slate); rect(0,107,160,1,C.fog); rect(0,114,160,1,C.night);
      for(const x of [12,58,104,150]) {rect(x-3,115,6,5,C.steel);rect(x-3,115,1,5,C.fog);}
    });
    function bottle(x) {
      box(x-6,89,13,18,C.rust,2); box(x-6,89,11,18,C.orange,2); rect(x-5,91,1,14,C.gold);
      rect(x-6,95,12,8,C.paper); rect(x-1,96,2,6,C.red); rect(x-3,98,6,2,C.red);
      box(x-7,84,15,5,C.sand,1); rect(x-6,84,12,2,C.white);
      for(let i=-5;i<7;i+=3) rect(x+i,86,1,3,C.tan);
    }
    function carton(x) {
      rect(x-10,91,21,16,C.teal); rect(x-10,91,18,16,C.jade); rect(x-10,91,18,2,C.mint);
      rect(x-8,96,8,2,C.paper); rect(x-8,100,11,1,C.ice); rect(x-8,102,7,1,C.ice);
      circle(x+3,97,2,C.paper); dot(x+3,97,C.jade);
    }
    function blister(x) {
      box(x-9,93,19,14,C.steel,2); box(x-9,93,18,13,C.sky,2);
      for(let i=0;i<3;i++) for(let j=0;j<2;j++) {
        const u=x-7+i*6,v=95+j*6;
        box(u,v,4,4,C.pink,1); rect(u,v,2,1,C.white); rect(u,v+3,4,1,C.red);
      }
    }
    const packs=[bottle,carton,blister,bottle,carton];
    function path(vals,upto,c,size,dash,from=now) {
      const end=(vals.length-1)*upto;
      for(let i=0;i<vals.length-1;i++) {
        if(i>=end) break;
        const f=Math.min(1,end-i), steps=7;
        for(let k=0;k<=steps*f;k++) {
          if(dash && (i*7+k)%5>2) continue;
          rect(X(from+i)+k,Y(mix(vals[i],vals[i+1],k/steps)),1,size,c);
        }
      }
    }
    return t=>{
      base();
      const forecast=gate(t,.5,2.3,7.5,7.98), known=clamp((t-2.9)/2.6)*(1-ease(t,7.5,7.98));
      const end=known*(truth.length-1);
      // Distance from each forecast to what happened.
      for(let i=1;i<truth.length;i++) if(end>=i) {
        const x=X(now+i),a=Y(older[i]),b=Y(truth[i]);
        for(let y=Math.min(a,b);y<Math.max(a,b);y+=2) dot(x,y,C.lilac);
      }
      path(older,forecast,C.blue,2,true);
      path(fresh,forecast,C.orange,3,false); path(fresh,forecast,C.gold,2,false);
      path(past,1,C.teal,3,false,0); path(past,1,C.mint,2,false,0);
      for(let y=19;y<66;y+=3) dot(X(now),y,C.paper);
      label('NOW',X(now)-3,70,C.paper,'center');
      for(let i=1;i<truth.length;i++) if(end>=i) {
        const x=X(now+i),y=Y(truth[i]),r=end-i<.6?3:2;
        circle(x,y+1,r,C.ink); circle(x,y+1,r-1,C.mint); dot(x,y,C.white);
      }
      const gain=gate(t,5.4,6,7.4,7.8);
      if(gain>.4) {
        box(12,20,60,13,C.gold,2); box(13,21,58,11,C.ink,2);
        label('+2.5% ABSOLUTE',42,24,C.light,'center');
      }
      // Belt: one full circuit per loop.
      const move=t*20;
      for(let i=0;i<20;i++) rect((i*8+move)%160,110,4,2,C.sea);
      packs.forEach((draw,i)=>{
        const x=Math.round((i*32+move)%160);
        draw(x); if(x<14) draw(x+160); if(x>146) draw(x-160);
      });
    };
  }
});
