const Train = (() => {
  const ink="#121329",shadow="#30304c",steel="#666784",silver="#b4bdd0",shine="#f7e8c8";
  const doors=[97,383];
  function sign(ctx,x,y,caption,w) {
    const {rect,oval}=Pixel.pen(ctx);
    rect(x,y,w,16,ink);rect(x,y,w,1,shine);
    oval(x+9,y+8,6,6,"#f77318");
    ctx.fillStyle="white";ctx.font="bold 9px Arial";ctx.textAlign="center";ctx.fillText("D",x+9,y+11);
    ctx.textAlign="left";
    ctx.font="bold 7px sans-serif";
    ctx.fillText("汉密尔顿堡公园大道站",x+18,y+7);
    ctx.fillText(caption,x+18,y+14,w-20);
  }
  function windowFrame(brush,x,y,w,h) {
    const {rect:r,poly:p}=brush;
    r(x-3,y-1,w+6,2,ink);r(x-3,y+h-1,w+6,3,ink);
    r(x-2,y,2,h,ink);r(x+w,y,2,h,ink);
    p("#deeef41a",x+12,y,x+25,y,x+10,y+h,x,y+h);
    r(x,y,w,2,steel);
  }
  // Night windows are independent of the sunset title artwork.
  const night=Pixel.layer(480,270,(ctx,{rect:r,oval:o})=>{
    let seed=9;
    const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
    r(0,0,480,270,"#17193b");
    for(let i=0;i<15;i++)r(0,43+i*8,480,8,"rgb("+(28+i*3)+","+(28+i*2)+","+(67+i*4)+")");
    for(let i=0;i<120;i++)r(rand(480),rand(118),1,1,"#bcc5ed99");
    o(84,84,18,18,"#d6cbff1c");o(84,84,12,12,"#ffebcd");
    for(let row=0;row<3;row++){
      const shade=["#39345b","#262442","#151528"][row];
      for(let x=0;x<480;){
        const w=12+rand(23),y=68+row*38+rand(50);
        r(x,y,w,210-y,shade);r(x,y,1,210-y,"#655585");
        if(rand(2))r(x+4,y-6,6,6,shade);
        if(rand(3)===1){r(x+6,y-15,1,15,shade);r(x+6,y-15,1,1,"#ff5454")}
        for(let i=x+3;i<x+w-2;i+=4)for(let j=y+4;j<208;j+=6){
          if(rand(5)<3)r(i,j,2,3,["#ffb260","#ffe797","#967ba3","#ec7565","#646187"][rand(5)]);
        }
        x+=w+rand(5);
      }
    }
    for(let x=0;x<480;x+=15)r(x,166,2,43,ink);
    r(0,168,480,2,ink);r(0,177,480,2,ink);
  });
  const inside=Pixel.layer(480,270,(ctx,brush)=>{
    const {rect:r,line:l}=brush;
    r(0,0,480,81,steel);r(0,42,480,7,shadow);r(0,47,480,2,silver);
    for(let x=12;x<480;x+=114){
      r(x,38,102,7,ink);r(x+2,39,98,5,"#ffc384");r(x+3,39,96,4,"#ffffe4");
      r(x+3,44,96,6,"#ffdc9824");
    }
    for(let x of [-110,176,462]){
      r(x,68,128,141,silver);
      r(x+4,77,120,64,shadow);ctx.clearRect(x+8,81,112,55);
      windowFrame(brush,x+8,81,112,55);
      r(x+8,110,112,2,steel);
      // Orange bucket seats and chrome supports.
      r(x,150,128,56,shadow);
      for(let j=x+4;j<x+124;j+=24){
        r(j,146,23,36,"#ac4141");r(j+1,146,21,21,"#f48140");r(j+1,146,20,2,"#ffc86c");
        r(j+1,166,21,5,"#cc5234");r(j,171,23,7,"#ffac4a");r(j,171,23,2,"#ffe27a");
        r(j+4,182,2,20,steel);
      }
      for(let k of [x,x+124]){
        r(k,55,4,151,shadow);r(k+1,55,2,151,silver);r(k+2,55,1,151,shine);
        l(k,149,k+7,162,steel,3);
      }
      for(let k=x+16;k<x+126;k+=32){
        r(k,53,2,9,shadow);r(k-3,60,8,6,shadow);r(k-1,61,4,3,silver);
      }
    }
    for(let x of doors){
      for(let side of [-1,1]){
        const j=side===1?x+48:x-79;
        r(j,67,31,141,"#898ca4");r(j+1,69,27,121,silver);
        r(j+3,79,23,42,ink);r(j+4,80,21,40,side>0?"#24668a":"#cf5264");
        for(let i=0;i<5;i++)r(j+7,83+i*3,13-i%2*3,1,shine);
        if(side>0)for(let i=0;i<6;i++) r(j+6+i*3,104-i,2,14+i,shadow);
        else {brush.oval(j+14,106,8,8,"#ffb448");r(j+9,104,9,4,"#de4033")}
        r(j+4,134,18,9,shadow);r(j+6,136,2,3,"#f24942");
      }
      r(x-49,64,98,4,ink);
    }
    r(0,50,480,3,shine);r(0,53,480,2,shadow);
    sign(ctx,185,55,"Fort Hamilton Pkwy",110);
    Scenery.platform(ctx,brush,true);
    r(0,204,480,3,ink);
  });
  const outside=Pixel.layer(480,270,(ctx,brush)=>{
    const {rect:r,line:l}=brush;
    r(0,0,480,45,ink); r(0,45,480,154,steel);
    for(let x=0;x<480;x+=5)r(x,47,4,152,x%20===0?"#606280":"#7a8098");
    r(0,51,480,7,silver);r(0,58,480,3,ink);
    r(0,168,480,6,"#b43d44");r(0,175,480,3,shine);
    for(let y=180;y<199;y+=4) r(0,y,480,2,shadow);
    for(let x of [-76,154,440]) {
      r(x,79,172,77,shadow);
      for(let j=x+4;j<x+166;j+=56) {
        r(j,84,51,66,ink);r(j+3,87,45,60,"#e99056");
        r(j+3,87,45,6,"#ffeab0");r(j+4,99,15,32,"#be6453");
        r(j+24,96,2,49,shine);r(j+4,135,44,10,"#b44242");
        r(j,119,48,2,shadow);windowFrame(brush,j+2,85,47,62);
      }
    }
    for(const x of doors)r(x-55,63,110,137,ink);
    r(0,197,480,9,ink);r(0,201,480,1,steel);
  });
  const platform=Pixel.layer(480,270,(ctx,brush)=>{
    const {rect:r}=brush;
    Scenery.platform(ctx,brush,false);
    for(let x of [8,459]){
      r(x-3,34,21,174,ink);r(x,34,14,167,"#225156");r(x+1,34,3,167,"#5f9080");
      for(let y=53;y<196;y+=8)r(x+10,y,2,2,"#87a284");
      r(x-4,193,23,14,ink);
    }
  });
  const nameplate=Pixel.layer(480,270,(ctx,brush)=>{
    const {rect:r}=brush;
    for(let x of [166,307])r(x,34,3,20,ink);
    sign(ctx,149,47,"Fort Hamilton Parkway",182);
    r(388,45,67,18,ink);r(389,46,65,16,"#c32f38");
    ctx.fillStyle="white";ctx.font="bold 10px sans-serif";ctx.fillText("出口 Exit →",393,58);
  });

  function door(ctx,cx,open,exterior) {
    const brush=Pixel.pen(ctx),{rect:r}=brush;
    const end=exterior?199:204,margin=Math.round(open*46);
    for(let side of [-1,1]){
      ctx.save();
      ctx.beginPath();ctx.rect(cx-48,68,96,end-68);ctx.clip();
      ctx.translate(cx+side*margin,0);ctx.scale(side,1);
      r(0,68,48,end-68,shadow);
      r(2,69,45,end-71,exterior?steel:silver);
      r(4,71,42,end-76,exterior?"#888ba3":"#9a9db5");
      r(5,73,40,2,shine);r(5,76,40,65,ink);
      if(!exterior)ctx.clearRect(8,79,34,58);
      else {r(8,79,34,58,"#eb955b");r(9,80,32,7,"#ffeab0");r(20,80,3,56,shadow)}
      windowFrame(brush,8,79,34,58);
      r(10,147,29,5,shadow);r(12,148,7,3,"#f45c40");
      r(4,161,39,1,silver);r(4,end-12,39,9,steel);
      ctx.restore();
    }
  }
  function drawCar(ctx,scene,clock,open,offset) {
    const {rect:r}=Pixel.pen(ctx),out=scene==="platform";
    if(out)ctx.drawImage(outside,0,0);
    else {
      r(0,0,480,210,ink);
      for(let j=0;j<2;j++)ctx.drawImage(night,Math.round(offset%480)-j*480,-24);
      r(0,0,480,205,"#080c345a");
      for(let x=Math.round(offset*3%160)-160;x<480;x+=160) {
        r(x,30,9,150,ink);r(x+1,82,2,60,steel);r(x+14,85,50,3,"#f9d294");
      }
      ctx.drawImage(inside,0,0);
    }
    for(let x of doors) {
      if(open>0){
        r(x-48,68,96,136,ink);
        r(x-46,70,92,128,out?"#986358":"#554067");
        r(x-46,78,92,52,out?"#ffba64":"#252648");r(x-46,77,92,4,shine);
        for(let i=0;i<4;i++)r(x-44+i*23,146,21,29,out?"#ed7541":"#342649");
        r(x-46,178,92,24,shadow);r(x-48,201,96,3,silver);
      }
      // Clear the panes on a separate layer, preserving the scrolling view.
      const panel=panelCache[Math.round(open*46)+(out?47:0)];
      ctx.drawImage(panel,x-48,68);
      r(x-3,63,6,2,(open>0&&Math.floor(clock/300)%2)?"#ff4135":"#ffcd63");
    }
  }
  function draw(ctx,scene,clock,open,offset,distance,elapsed){
    if(scene==="car"){
      drawCar(ctx,scene,clock,open,offset);
      return;
    }
    const departure=Math.pow(Math.max(0,elapsed-286),2)*.009;
    const scroll=Math.round(distance);
    const shift=Math.round(distance+departure);
    ctx.drawImage(night,0,0);
    const {rect:r}=Pixel.pen(ctx);
    r(0,0,480,206,"#100e3638");
    r(0,33,480,12,ink);r(0,38,480,2,steel);
    for(let j=0;j<2;j++) {
      const x=j*480-shift%480;
      if(x+shift>=1440)continue;
      ctx.save();ctx.translate(x,0);
      drawCar(ctx,scene,clock,open,offset);
      ctx.restore();
    }
    for(let j=0;j<2;j++)ctx.drawImage(platform,j*480-scroll%480,0);
    ctx.drawImage(nameplate,0,0);
  }
  const panelCache=Array.from({length:94},(_,i)=>Pixel.layer(96,136,ctx=>{
    ctx.translate(-2,-68);
    door(ctx,50,(i%47)/46,i>=47);
  }));
  return {draw,doors};
})();
