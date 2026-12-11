// Elevated Brooklyn at dusk, drawn once in 480 × 270 logical pixels.
const Scenery = (() => {
  const ink="#0b0c23", steel="#302e52", lit="#ae83a7";
  function random(seed) {
    return n => {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return Math.floor(n*seed/4294967296);
    };
  }
  function city(ctx,{rect,line,poly,oval}) {
    const rand=random(831);
    const stops=[[0,36,28,91],[45,106,57,141],[85,212,81,136],[120,255,132,88],[158,255,198,99]];
    for(let k=1;k<stops.length;k++){
      const a=stops[k-1],b=stops[k];
      for(let y=a[0];y<b[0];y++){
        const rgb=a.slice(1).map((v,i)=>Math.round(v+(b[i+1]-v)*(y-a[0])/(b[0]-a[0])));
        rect(0,y,480,1,"rgb("+rgb+")");
      }
    }
    for(let i=0;i<100;i++) rect(rand(480),rand(75),1,1,"#ffd7bc88");
    for(let i=0;i<30;i++){
      const x=rand(510)-20,y=28+rand(92),w=12+rand(54);
      for(let j=0;j<16;j++){
        const z=rand(w);
        rect(x+z,y-Math.floor(Math.sin(z/w*Math.PI)*rand(9)),5+rand(23),1+rand(4),"#4b27642e");
      }
      rect(x+w/3,y+4,w,1,"#ffad8d88");
      rect(x+w,y+6,w/2,1,"#ffa08670");
    }
    oval(76,113,26,26,"#ffb66f55");
    oval(76,113,21,21,"#ffda84");
    oval(76,113,19,19,"#fff2ad");
    for(let y=114;y<135;y+=4) rect(54,y,44,1,"#ff9967");
    rect(0,155,480,48,"#654579");
    for(let layer=0;layer<3;layer++){
      let x=0;
      const base=["#a34c76","#553469","#26214c"][layer];
      while(x<480) {
        const w=6+rand(14),y=108+layer*19+rand(38);
        rect(x,y,w,180-y,base);
        rect(x,y,2,175-y,"#fc888531");
        if(rand(3)===1) rect(x+3,y-4,w-6,4,base);
        if(rand(4)===2) rect(x+4,y-10,1,14,base);
        for(let j=x+2;j<x+w-1;j+=3) for(let i=y+3;i<174;i+=4){
          if(rand(7)<3) rect(j,i,1+rand(2),2,["#ffa351","#ffe3a0","#ed7594","#9e739c"][rand(4)]);
        }
        x+=w+rand(3);
      }
    }
    // Stepped skyscrapers with lit crowns.
    for(const [x,y] of [[112,86],[346,65],[377,84],[42,103]]) {
      rect(x-1,y-18,1,24,steel);
      rect(x-1,y-18,1,1,"#fff0b9");
      for(let j=0;j<4;j++){
        rect(x-j*3-2,y+j*7-6,j*6+4,82,steel);
        rect(x-j*3-2,y+j*7-6,1,15,"#ef8274");
      }
      for(let j=-8;j<10;j+=3) for(let k=y+18;k<162;k+=4)
        rect(x+j,k,1,2,rand(2)?"#f39a72":"#715386");
      rect(x-3,y,6,6,"#ffd38a");
      rect(x-5,y+8,10,2,"#ed9882");
    }
    // Suspension bridge, stone arches and cables.
    for(let i=-1;i<=1;i++){
      const x=32+i*132;
      for(let j=0;j<=132;j++){
        const y=93+Math.round(43*Math.sin(j/132*Math.PI));
        rect(x+j,y,1,2,"#382145");
        if(j%5===0) rect(x+j,y,1,149-y,"#492450");
        if(j%10===0) rect(x+j,y-1,1,1,"#ffd989");
      }
      rect(x-8,91,16,11,ink);
      for(let d of [-8,-1,6]){
        rect(x+d,89,3,99,ink); rect(x+d+2,92,1,55,"#643251");
        rect(x+d,89,2,1,"#ffac66");
      }
      rect(x-9,113,19,3,ink);
      rect(x-8,133,17,45,ink);
      rect(x-10,145,21,12,ink);
    }
    rect(0,148,360,8,ink);
    for(let x=0;x<360;x+=6) rect(x,147,2,1,"#ffb860");
    for(let i=0;i<320;i++) rect(rand(480),174+rand(22),rand(12),1,["#ff965e","#c26478","#f7bd75","#352453"][rand(4)]);
    rect(0,195,480,23,ink);
    for(let x=0;x<480;x+=12) rect(x,175,2,26,ink);
    rect(0,178,480,2,ink);rect(0,184,480,1,ink);
    // Foreground steel canopy & fluorescent strips.
    for(const dir of [1,-1]) {
      ctx.save(); if(dir<0){ctx.translate(480,0);ctx.scale(-1,1)}
      poly(ink,0,0,127,0,0,50);
      for(let i=0;i<4;i++)line(0,i*10,110-i*6,-10,"#282245",3);
      line(0,46,125,0,"#5d3f70",3);
      line(0,50,132,0,ink,3);
      line(18,32,72,12,"#ed837d",4);
      line(18,32,72,12,"#ffefbc",2);
      line(0,95,75,21,ink,6);line(0,91,72,20,"#413052",2);
      rect(4,27,12,177,ink);rect(13,44,2,157,"#664269");
      rect(2,70,16,4,steel);rect(2,179,16,4,steel);
      for(let y=52;y<195;y+=10)rect(11,y,1,2,lit);
      ctx.restore();
    }
    // Front car and foreshortened cars receding towards the river.
    for(let i=0;i<9;i++) {
      const x=275+13*i, y=155-6*i;
      rect(x,y,15,204-y,ink);
      rect(x,y+2,13,4,"#eb99a0");
      rect(x,y+7,12,184-y,"#73567e");
      rect(x+2,y+11,8,168-y,"#ffb168");
      rect(x+4,y+11,1,168-y,"#a14b62");
      line(x,188,x+12,187,"#f77553",2);
    }
    poly(ink,374,113,389,94,400,91,467,91,480,101,480,202,374,202);
    poly("#695985",378,113,391,96,464,96,478,106,478,189,378,189);
    poly("#b4a0ba",380,111,394,96,464,96,475,103,390,103);
    rect(386,106,91,59,ink); rect(382,167,96,20,"#9886a5");
    for(let x of [389,449]){
      rect(x,115,23,40,"#513659");rect(x+2,117,19,36,"#ff9462");
      rect(x+2,118,19,6,"#ffcb76");rect(x+5,127,2,27,"#8d4661");
      rect(x+2,137,19,2,"#612f59");rect(x+4,149,16,5,"#803f59");
      rect(x,171,20,10,ink);rect(x+2,173,15,6,"#ff953a");
      rect(x+3,173,13,5,"#fffed0");
      oval(x+9,175,16,12,"#ffb65d34");
    }
    rect(417,108,27,80,"#5d5773");rect(419,110,23,77,ink);
    rect(420,112,21,74,"#9485a9");rect(422,132,17,24,ink);
    rect(424,134,13,20,"#e48063");
    oval(430,120,9,9,"#ff7224");
    ctx.font="bold 14px Arial";ctx.textAlign="center";ctx.fillStyle="#fff";ctx.fillText("D",430,125);
    for(let i=0;i<3;i++)rect(410,163+i*7,40,2,"#393552");
    rect(0,199,480,8,ink);rect(0,201,480,1,"#825882");
    platform(ctx, {rect,line,poly},false);
  }

  function platform(ctx,{rect,line,poly},indoor) {
    const rand=random(23);
    rect(0,206,480,64,ink);
    for(let i=0;i<7;i++){
      const y=206+i*6+i*i,w=18+i*7;
      for(let x=-w+i%2*w/2;x<480;x+=w) {
        rect(x,y,w-1,6+2*i,["#363451","#353252","#2c2a4b","#282945"][rand(4)]);
        rect(x,y,w-1,1,"#716080");
        for(let j=0;j<6;j++)rect(x+rand(w),y+rand(5+2*i),1+rand(6),1,"#14143255");
      }
      if(!indoor) for(let j=0;j<30;j++)rect(25+rand(130),y+rand(5+i*2),2+rand(15),1,"#ef7b7c45");
    }
    if(!indoor){
      rect(0,206,480,8,"#ca6328");rect(0,206,480,6,"#ffb635");rect(0,206,480,1,"#ffe485");
      for(let x=0;x<480;x+=4) {
        rect(x,208,2,1,"#ac5327");rect(x+2,210,2,1,"#ac5327");
        if(x%24===0)rect(x,206,1,7,"#754141");
      }
    }
  }
  const skyline=Pixel.layer(480,270,city);
  const marquee=Pixel.layer(480,116,Pixel.logo);
  function title(ctx,t) {
    ctx.drawImage(skyline,0,0);
    const {rect}=Pixel.pen(ctx);
    for(let i=0;i<25;i++){
      const x=(i*101+t*.01)%480;
      rect(x,25+(i*71)%176+Math.sin(t/912+i)*4,1+i%2,1,"#ffdb9f");
    }
    ctx.drawImage(marquee,0,0);
  }
  return {title,skyline,platform};
})();
