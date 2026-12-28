// Inventory risk detection · market scan, stock projection and root cause.
// The markets, stock levels and supply chain are invented.
ResearchPixels.register('inventory', {
  alt:'A scan across a grid of markets flags one of them. Its stock is projected to fall below the target level, and the cause is traced back through the supply chain to a delayed shipment. The data is invented.',
  still:6.6,
  create({C,rect,dot,line,circle,box,label,cache,clamp,ease,gate,tau}) {
    const floor=106, target=.42;
    const X=i=>10+i*5, height=v=>Math.round(v*36);
    const past=[.80,.68,.55,.94,.81,.70,.57,.90,.79,.67,.56];
    const next=[.46,.37,.29,.21,.14,.08,.03,0,0];
    const cols=5, rows=7, flagged=18;
    const cell=i=>[123+(i%cols)*6,18+Math.floor(i/cols)*6];
    // The trace runs upstream, from the pharmacy to the plant.
    const stages=[{x:140,at:4.2},{x:100,at:4.7,ok:true},{x:60,at:5.2},{x:20,at:5.7,ok:true}];
    function plant(x) {
      rect(x-13,floor-13,27,13,C.steel); rect(x-13,floor-13,27,1,C.sky);
      for(let i=0;i<3;i++) for(let k=0;k<5;k++) rect(x-13+i*7+k,floor-14-k,7-k,1,k<4?C.fog:C.sky);
      rect(x+9,floor-25,4,25,C.rust); rect(x+9,floor-25,1,25,C.orange); rect(x+8,floor-26,6,2,C.sand);
      for(let i=0;i<4;i++) rect(x-10+i*5,floor-9,3,3,C.light);
      rect(x-3,floor-5,5,5,C.ink);
    }
    function depot(x) {
      for(let i=0;i<6;i++) rect(x-14+i*2,floor-15-i,29-i*4,1,i===5?C.sand:C.tan);
      rect(x-14,floor-14,29,14,C.bark); rect(x-14,floor-14,29,1,C.sand);
      rect(x-9,floor-10,19,10,C.ink);
      for(const [u,v] of [[-8,5],[-2,5],[4,5],[-5,10],[1,10]]) {
        rect(x+u,floor-v,5,5,C.jade); rect(x+u,floor-v,5,1,C.mint); rect(x+u+2,floor-v+2,1,1,C.paper);
      }
    }
    function pharmacy(x) {
      rect(x-13,floor-19,27,19,C.paper); rect(x-13,floor-19,27,1,C.white); rect(x+12,floor-18,2,18,C.sand);
      for(let i=0;i<9;i++) rect(x-13+i*3,floor-11,3,3,i%2?C.white:C.jade);
      rect(x-1,floor-18,3,7,C.jade); rect(x-3,floor-16,7,3,C.jade);
      rect(x-10,floor-7,10,5,C.steel); rect(x-10,floor-7,10,1,C.sky); rect(x+3,floor-7,6,7,C.bark);
    }
    function ship(x,y) {
      for(let i=0;i<6;i++) rect(x-14+i,y-6+i,29-i*2,1,i<1?C.pink:i<4?C.red:C.rust);
      const load=[C.jade,C.gold,C.lilac];
      for(let i=0;i<3;i++) {rect(x-11+i*6,y-11,5,5,load[i]);rect(x-11+i*6,y-11,5,1,C.white);}
      rect(x-8,y-16,5,5,C.sky); rect(x-2,y-16,5,5,C.orange);
      rect(x+8,y-15,5,9,C.paper); rect(x+9,y-13,3,2,C.ink); rect(x+9,y-18,2,3,C.rust);
    }
    const bg=cache(()=>{
      rect(0,0,160,120,C.night);
      for(const [x,w] of [[3,113],[118,39]]) {
        box(x,3,w,64,C.steel,4); box(x+1,4,w-2,62,C.ink,4); box(x+2,5,w-4,60,C.night,3);
      }
      label('STOCK',9,8,C.mint); label('NEXT',X(11),8,C.gold);
      label('MARKETS',137,8,C.sky,'center');
      rect(8,60,102,1,C.steel);
      for(let i=0;i<20;i++) rect(X(i)+1,61,2,1,C.slate);
      rect(0,floor,160,14,C.ink); rect(0,floor,160,1,C.fog);
      rect(41,floor,39,3,C.teal); rect(41,floor,39,1,C.blue);
      plant(20); depot(100); pharmacy(140);
      ['MAKE','SHIP','STORE','SELL'].forEach((s,i)=>label(s,20+i*40,113,C.fog,'center'));
    });
    function badge(x,y,ok) {
      box(x-5,y-5,11,11,C.ink,3); box(x-4,y-4,9,9,ok?C.jade:C.red,2);
      if(ok) {line(x-2,y,x-1,y+1,C.white); line(x,y,x+2,y-2,C.white);}
      else {rect(x,y-2,1,3,C.white); dot(x,y+2,C.white);}
    }
    return t=>{
      bg();
      const live=1-ease(t,7.5,7.9), flash=Math.floor(t*4)%2===0;
      // Market scan.
      const scan=clamp((t-.3)/1.5)*rows, found=t>1.5 && live>.5;
      for(let i=0;i<cols*rows;i++) {
        const [x,y]=cell(i), row=Math.floor(i/cols), seen=row<scan && live>.5;
        if(i===flagged && found) continue;
        rect(x,y,5,5,seen?C.teal:C.slate); rect(x,y,5,1,seen?C.jade:C.steel);
        if(seen && i%6===1) rect(x,y,5,5,C.jade);
      }
      if(t>.3 && t<1.8) rect(121,17+Math.round(scan*6),33,1,C.ice);
      if(found) {
        const [x,y]=cell(flagged);
        rect(x-1,y-1,7,7,flash?C.white:C.pink); rect(x,y,5,5,C.red);
        for(let u=117;u>113;u-=2) dot(u,y+2,C.pink);
      }
      // Stock on hand, then the projection for the flagged market.
      past.forEach((v,i)=>{
        const h=height(v),x=X(i);
        rect(x,60-h,4,h,C.jade); rect(x,60-h,1,h,C.mint); rect(x,60-h,4,1,C.ice);
      });
      const shown=clamp((t-1.9)/1.6)*next.length*(live>.5?1:0);
      next.forEach((v,k)=>{
        if(k>=shown) return;
        const h=height(v),x=X(11+k),low=v<target,goal=60-height(target);
        if(low) for(let y=goal+1;y<60-h;y++) for(let u=(y%2);u<4;u+=2) dot(x+u,y,C.rust);
        rect(x,60-h,4,h,low?C.red:C.orange); rect(x,60-h,1,h,low?C.pink:C.gold); rect(x,60-h,4,1,low?C.pink:C.light);
        if(!h) rect(x,59,4,1,C.pink);
      });
      for(let x=9;x<110;x+=4) rect(x,60-height(target),2,1,C.light);
      for(let y=17;y<60;y+=3) dot(X(11)-1,y,C.paper);
      if(t>3.5 && live>.5) {
        box(66,18,43,13,C.red,2); box(67,19,41,11,C.ink,2);
        label('AT RISK',87,22,C.pink,'center');
      }
      // Supply chain. Packs keep moving wherever goods still flow.
      ship(60,floor+1+Math.round(Math.sin(t*tau/4)*.6));
      if(t>4.2 && live>.5) {
        const head=140-clamp((t-4.2)/1.5)*120;
        for(let x=140;x>=head;x-=4) rect(x,110,2,1,C.pink);
        circle(Math.round(head),110,1,C.white);
      }
      stages.forEach(({x,at,ok})=>{if(t>at && live>.5) badge(x,x===20?74:x===60?81:78,ok);});
      if(t>6 && live>.5) {
        if(flash) for(const [u,v] of [[43,87],[76,87],[43,107],[76,107]]) {
          const a=u<60?1:-1,b=v<100?1:-1;
          rect(a>0?u:u-3,v,4,1,C.light); rect(u,b>0?v:v-3,1,4,C.light);
        }
        label('DELAY',60,70,C.light,'center');
      }
    };
  }
});
