// TV audience measurement · empty slots in a detailed audience chart fill in.
ResearchPixels.register('audience', {
  alt:'A television shows one channel in one province across a day. Many time slots have zero viewers and the rest are uneven. A line sweeps across, the empty slots fill in and a smooth curve appears. The data is invented.',
  still:5.8,
  create({C,rect,dot,line,circle,box,label,cross,shell,screen,studio,cache,ease,gate}) {
    // Spanish viewing peaks after lunch and again late in the evening.
    const day=x=>.10+.52*Math.exp(-(((x-.50)/.10)**2))+.80*Math.exp(-(((x-.84)/.095)**2))+.10*Math.exp(-(((x-.2)/.1)**2));
    const n=48, noise=i=>Math.sin(i*12.9+4)*Math.cos(i*4.7);
    // Before: a small sample leaves empty slots and exaggerates the others.
    const slots=Array.from({length:n},(_,i)=>{
      const v=day((i+.5)/n), empty=v<.34 ? i%7!==3 : v<.6 && i%3===0;
      return {after:v,before:empty?0:Math.min(1,v*1.3+.2*noise(i+1)+.06)};
    });
    // Two slots stay empty after the model has run.
    const stubborn=slots.map((q,i)=>q.before===0?i:-1).filter(i=>i>=0).filter((_,k)=>k===4||k===15);
    const L=22,B=71,HT=42;
    const base=cache(()=>{
      studio(24,95);
      // Aerial.
      line(74,11,58,1,C.fog); line(80,11,98,0,C.fog); circle(58,1,1,C.sky); circle(98,1,1,C.sky);
      box(69,8,18,6,C.bark,2);
      shell(12,12,136,76);
      rect(26,91,8,5,C.bark); rect(124,91,8,5,C.bark);
      screen(18,18,104,64);
      for(let y=30;y<71;y+=10) for(let x=L;x<118;x+=3) dot(x,y,C.slate);
      rect(L,B+1,96,1,C.steel);
      label('14H',L+48,B+4,C.fog,'center'); label('22H',L+80,B+4,C.fog,'center');
      for(const y of [31,49]) {circle(135,y+1,6,C.bark);circle(135,y,6,C.ink);circle(135,y,5,C.fog);circle(134,y-1,3,C.sky);}
      for(let y=62;y<78;y+=3) rect(129,y,12,1,C.tan);
      // A row of apartment blocks.
      rect(0,116,160,4,C.ink);
      for(let i=0;i<8;i++) {
        const x=1+i*20,h=i%3===1?20:i%3===2?17:22,y=117-h;
        rect(x,y,18,h,C.ink); rect(x+1,y,16,h,i%2?C.slate:C.steel); rect(x+1,y,16,1,C.fog);
        rect(x+13,y-4,1,4,C.fog); rect(x+11,y-4,5,1,C.fog);
      }
    });
    const homes=[];
    for(let i=0;i<8;i++) {
      const h=i%3===1?20:i%3===2?17:22,y=117-h;
      for(let r=0;r<(h>18?3:2);r++) for(let c=0;c<3;c++) homes.push([4+i*20+c*5,y+4+r*6,(i*7+r*5+c*11)%24]);
    }
    return t=>{
      base();
      const pass=ease(t,1.7,4.6), reset=t>7.6, front=reset?0:pass*n;
      let zeros=0;
      slots.forEach((q,i)=>{
        const done=i<front, x=L+i*2;
        const v=done?(stubborn.includes(i)?0:q.after):q.before;
        if(v===0) {zeros++; rect(x,B-1,2,2,i%2?C.red:C.pink); return;}
        const h=Math.max(2,Math.round(v*HT));
        rect(x,B-h+1,2,h,done?C.teal:C.rust); rect(x,B-h+1,2,2,done?C.mint:C.orange);
      });
      if(pass>0 && pass<1) {
        const x=L+Math.round(front)*2;
        rect(x,31,1,B-30,C.white); for(let y=32;y<B;y+=3) dot(x-1,y,C.ice);
      }
      label('ZEROS',24,23,front>=n?C.mint:C.pink);
      label(String(zeros),47,23,C.white);
      const progress=front/n, lit=5+Math.round(19*progress);
      for(const [x,y,k] of homes) {
        const on=k<lit, blink=(Math.floor(t*3)+k)%7===0;
        rect(x,y,3,4,on?(blink?C.sky:C.gold):C.ink); if(on) dot(x,y,C.light);
      }
      const a=-2.2+2.8*progress;
      for(const [y,d] of [[31,0],[49,1.4]]) line(135,y,135+4*Math.cos(a+d),y+4*Math.sin(a+d),C.ink);
    };
  }
});
