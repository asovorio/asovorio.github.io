// Net sales forecasting · sparse product histories share one global model.
// The products, weeks and quantities are invented.
ResearchPixels.register('luxury', {
  alt:'Four luxury products, each with a sparse sales history. Signals from every row flow into one shared model, which then draws a forecast for each product, including a new one with almost no history. The data is invented.',
  still:6.2,
  create({C,rect,dot,line,circle,box,label,cache,ease,gate}) {
    const top=i=>5+i*25, base=i=>top(i)+19;
    const HX=34, step=4, MX=101, FX=124;
    // Weekly units sold. Most weeks are zero.
    const sales=[
      [0,0,3,0,0,1,0,0,0,4,0,0,2,0,0],
      [0,2,0,0,0,0,5,0,0,0,1,0,0,0,3],
      [1,0,0,0,2,0,0,0,0,3,0,0,0,1,0],
      [-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,0,2,0]
    ];
    const next=[[0,0,3,0,0,0,1,0],[0,4,0,0,0,2,0,0],[1,0,0,0,3,0,0,0],[0,0,2,0,0,0,0,3]];
    const tone=[C.pink,C.lilac,C.sky,C.gold];
    function bag(x,y) {
      box(x+5,y,9,8,C.rust,3); box(x+7,y+2,5,6,C.paper,2);
      box(x+1,y+6,17,10,C.rust,2); box(x+1,y+6,16,9,C.red,2); rect(x+2,y+6,14,1,C.pink);
      rect(x+1,y+10,17,1,C.rust); rect(x+8,y+9,3,3,C.gold); dot(x+9,y+10,C.white);
    }
    function heel(x,y) {
      // The sole falls from the heel to the toe.
      for(let i=0;i<15;i++) {
        const h=Math.round(4+7*Math.pow(i/14,1.4));
        rect(x+2+i,y+15-h,1,i<6?h-1:4,C.plum); dot(x+2+i,y+15-h,C.lilac);
      }
      rect(x+15,y+7,2,9,C.plum); rect(x+16,y+7,1,9,C.bark); rect(x+1,y+14,8,2,C.bark); rect(x+13,y+2,4,3,C.plum); rect(x+13,y+2,4,1,C.lilac);
    }
    function glasses(x,y) {
      for(const d of [1,11]) {box(x+d,y+5,8,8,C.ink,2);box(x+d+1,y+6,6,6,C.steel,1);line(x+d+2,y+10,x+d+5,y+7,C.sky);}
      rect(x+8,y+7,4,1,C.ink); rect(x+1,y+4,18,1,C.ink); rect(x+1,y+4,2,1,C.gold); rect(x+17,y+4,2,1,C.gold);
    }
    function perfume(x,y) {
      box(x+3,y+5,13,12,C.tan,2); box(x+3,y+5,12,11,C.gold,2); rect(x+5,y+9,8,6,C.orange); rect(x+4,y+6,2,8,C.light);
      rect(x+7,y+3,5,2,C.sand); box(x+6,y-1,7,4,C.bark,1); rect(x+7,y-1,5,1,C.tan); rect(x+7,y+11,4,1,C.paper);
    }
    const draw=[bag,heel,glasses,perfume];
    const bg=cache(()=>{
      rect(0,0,160,120,C.night);
      for(let y=2;y<104;y+=4) for(let x=(y%8)/2;x<160;x+=8) dot(x,y,C.sea);
      draw.forEach((item,i)=>{
        const y=top(i);
        box(3,y-2,26,23,C.ink,3); box(4,y-1,24,21,C.tan,2); box(4,y-1,23,19,C.paper,2);
        item(6,y+1);
        rect(HX,base(i),61,1,C.steel);
        for(let k=0;k<15;k++) dot(HX+k*step+1,base(i)+1,C.slate);
        rect(FX,base(i),33,1,C.steel);
        if(i===3) {box(HX+13,top(i)+6,19,9,C.gold,2); box(HX+14,top(i)+7,17,7,C.ink,1); label('NEW',HX+23,top(i)+8,C.light,'center');}
      });
      rect(0,105,160,15,C.ink); rect(0,105,160,1,C.steel);
      label('PAST SALES',HX,110,C.mint); label('MODEL',MX+4,110,C.sky,'center'); label('NEXT',FX+17,110,C.gold,'center');
    });
    return t=>{
      bg();
      const learn=t>.7 && t<3.9, trained=gate(t,3.4,4,7.4,7.9);
      sales.forEach((row,i)=>row.forEach((v,k)=>{
        if(v<0) return;
        const x=HX+k*step,y=base(i);
        if(v===0) {rect(x,y-1,3,1,C.slate);return;}
        const h=v*3;
        rect(x,y-h,3,h,C.jade); rect(x,y-h,3,1,C.ice); rect(x,y-h,1,h,C.mint);
      }));
      // One model, shared by every product.
      const lit=trained>.5||learn;
      box(MX-3,4,15,97,C.steel,4); box(MX-2,5,13,95,C.ink,3);
      const word='GLOBAL';
      [...word].forEach((ch,i)=>label(ch,MX+4,22+i*10,lit?C.ice:C.fog,'center'));
      for(let y=9;y<98;y+=4) {
        const on=lit && (Math.floor(t*6)+y/4)%5<2;
        dot(MX,y|0,on?C.mint:C.slate); dot(MX+8,y|0,on?C.gold:C.slate);
      }
      // Every history travels into the model.
      if(learn) for(let i=0;i<4;i++) for(let k=0;k<3;k++) {
        const f=((t-.7)*.8+k/3+i*.08)%1, start=i===3?HX+48:HX;
        const x=start+(MX-5-start)*f,y=base(i)-9;
        rect(x,y,3,2,tone[i]); dot(x+3,y,C.white); rect(x-4,y+1,3,1,C.steel);
      }
      next.forEach((row,i)=>{
        const f=gate(t,3.9+i*.35,4.9+i*.35,7.4,7.9);
        if(f<=0) return;
        const y=base(i);
        for(let x=MX+13;x<MX+13+9*Math.min(1,f*3);x+=2) dot(x,y-9,C.gold);
        row.forEach((v,k)=>{
          const x=FX+1+k*step, h=Math.round(v*3*Math.max(0,Math.min(1,f*8-k)));
          if(v===0) {if(f*8>k) rect(x,y-1,3,1,C.tan);return;}
          if(!h) return;
          rect(x,y-h,3,h,C.orange); rect(x,y-h,2,h,C.gold); rect(x,y-h,3,1,C.light);
        });
      });
    };
  }
});
