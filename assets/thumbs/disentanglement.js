// Conversation disentanglement · one busy channel becomes three threads.
ResearchPixels.register('disentanglement', {
  alt:'Nine grey messages share one chat channel. A language model reads them from top to bottom and colours each by conversation. The messages then slide into three separate threads.',
  still:5.9,
  create({C,rect,dot,line,circle,box,label,cross,cache,ease,mix,gate}) {
    const thread=[0,1,0,2,1,0,2,1,2];
    const size=[[30,19],[24,0],[17,27],[31,12],[27,16],[21,0],[29,0],[15,25],[23,18]];
    const tone=[[C.mint,C.jade,C.teal],[C.gold,C.orange,C.rust],[C.lilac,'#8773c4',C.plum]];
    const rank=thread.map((k,i)=>thread.slice(0,i).filter(x=>x===k).length);
    const start=i=>1+i*.3;
    const slot=i=>[7+thread[i]*50,31+rank[i]*25];
    const base=cache(()=>{
      rect(0,0,160,120,C.sea);
      for(let y=1;y<120;y+=4) for(let x=(y%8)/2;x<160;x+=8) dot(x,y,C.slate);
      box(1,2,158,117,C.ink,5); box(2,2,156,115,C.steel,5); box(3,3,154,113,C.night,4);
      box(3,3,154,13,C.slate,4); rect(3,10,154,6,C.slate); rect(3,16,154,1,C.ink);
      for(const [i,c] of [C.red,C.gold,C.jade].entries()) {box(8+i*7,7,5,5,c,1);dot(9+i*7,8,C.white);}
    });
    function bubble(i,x,y,w,h,known) {
      const k=tone[thread[i]],hot=known>.5;
      const face=hot?k[0]:C.sky,edge=hot?k[1]:C.fog,low=hot?k[2]:C.steel;
      box(x+8,y+1,w-8,h,low,2); box(x+8,y,w-8,h,edge,2); box(x+9,y+1,w-10,h-2,C.ink,1);
      const bar=(n,row)=>n>0 && rect(x+11,y+row,Math.min(n,w-14),h>9?2:1,row>4 && h<=9?edge:face);
      bar(size[i][0],h>9?4:2); bar(size[i][1],h>9?9:4);
      // Speaker.
      rect(x+1,y+4,5,Math.max(2,h-5),edge); circle(x+3,y+2,2,face); dot(x+2,y+1,C.white);
    }
    return t=>{
      base();
      const back=ease(t,7.35,7.95);
      const spread=gate(t,4.1,5,7.35,7.95);
      label(spread>.5?'THREE CONVERSATIONS':'ONE CHANNEL',94,7,C.paper,'center');
      // Thread rails appear beneath the sorted messages.
      if(spread>.92) for(let k=0;k<3;k++) {
        const x=7+k*50+3;
        for(let y=31;y<92;y+=2) dot(x,y,tone[k][1]);
        rect(7+k*50,23,45,1,tone[k][2]); rect(7+k*50,23,15,1,tone[k][0]);
      }
      const reading=t>.8 && t<3.9, row=Math.min(8,Math.max(0,Math.floor((t-1)/.3)));
      if(reading) {
        const y=21+row*10;
        rect(24,y-1,92,10,C.sea);
        for(let x=116;x<128;x+=2) dot(x,y+4,C.ice);
      }
      thread.forEach((k,i)=>{
        const local=gate(t,4+i*.09,4.75+i*.09,7.3,7.9);
        const [u,v]=slot(i);
        const x=mix(26,u,local),y=mix(21+i*10,v,local);
        const known=t>start(i) && back<.55?1:0;
        bubble(i,Math.round(x),Math.round(y),Math.round(mix(86,46,local)),Math.round(mix(8,17,local)),known);
      });
      if(t<4.1) {
        const y=reading?25+row*10:56,c=reading?C.ice:C.fog;
        const Y=Math.max(29,Math.min(96,y));
        box(128,Y-8,25,18,C.steel,3); box(129,Y-7,23,16,C.ink,2);
        label('LLM',141,Y-2,c,'center');
        for(let i=0;i<4;i++){rect(131+i*6,Y-10,2,2,C.fog);rect(131+i*6,Y+10,2,2,C.fog);}
      }
    };
  }
});
