// Both hit testing and rendering use the same logical menu rectangles.
function choices(g) {
  const rows=(n,y,dy,w,h)=>Array.from({length:n},(_,i)=>[240-w/2,y+i*dy,w,h]);
  if(g.mode==="result"||g.paused)return rows(3,118,35,162,28);
  if(g.mode==="title")return rows(3,122,35,176,28);
  if(g.mode==="role")return [[60,71,170,145],[250,71,170,145]];
  if(g.mode==="select")return Array.from({length:6},(_,i)=>[21+i*74,75,68,111]);
  return [];
}

const Renderer = (() => {
  const ink="#090a1d",paper="#fff7df",gold="#ffcc36",slate="#bebede",mint="#64f3d5";
  const icons=[
    ["00111111100","11100000111","11000100011","11001110011","11011111011","11000100011","11000100011","01100000110","00110001100","00011111000","00000100000"],
    ["00000100000","00000100000","01111111110","11000000011","11011011011","11011011011","11000000011","01111111110","00010001000","00111111100"],
    ["00111001110","01111101111","01111101111","00111001110","00000000000","01111101110","11111110111","11111110111","11111110111"],
  ];
  const captions=["护送夜班乘客，或扮演 Jacky 自己脱险","选择一名角色，挑战电脑对手","两名玩家共用键盘，展开站台对决"];

  function draw(ctx,g,t){
    const {rect:r,line:l,poly:p,oval:o}=Pixel.pen(ctx);
    function text(str,x,y,size=10,c=paper,align="center",mono=false,maxWidth=460){
      ctx.fillStyle=c;
      ctx.font=mono?'bold '+size+'px "Courier New", monospace':'bold '+size+'px Arial, "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign=align;
      ctx.fillText(str,x,y,maxWidth);
    }
    function pair(zh,en,x,y,size=10,enSize=8,color=paper,align="center",width=460){
      text(zh,x,y,size,color,align,false,width);
      text(en,x,y+enSize+2,enSize,color,align,false,width);
    }
    function panel(x,y,w,h,active=false){
      r(x-2,y+1,w+4,h+3,ink);r(x+1,y-2,w-2,h+8,ink);
      const border=active?"#ffe986":"#79759c";
      r(x,y,w,h,border);r(x-1,y+2,w+2,h-4,border);
      r(x+1,y+1,w-2,h-2,active?gold:"#17162c");
      r(x+1,y+h-3,w-2,2,active?"#df7924":"#353254");
      if(!active)r(x+2,y+2,w-4,1,"#302b48");
    }
    function arrow(x,y){
      x+=Math.round(Math.sin(t/160)*1.6);
      p(ink,x-2,y-9,x+10,y,x-2,y+9);
      p(gold,x,y-6,x+8,y,x,y+6);
    }
    function sprite(id,x,y,dir,size,pose="idle",time=t) {
      o(x,y-1,Math.round(26*size),Math.ceil(4*size),"#09081ac4");
      Sprites.draw(ctx,id,x,y,dir,size,time,pose);
    }
    function title(){
      Scenery.title(ctx,t);
      r(186,106,108,12,"#09091de5");
      text("纽约地铁格斗",240,115,8,paper);
      sprite("hank",83,239,1,1.57);
      sprite("rita",398,239,-1,1.57,"idle",t+260);
      choices(g).forEach(([x,y,w,h],i)=>{
        const on=g.index===i,c=on?ink:paper;
        panel(x,y,w,h,on);
        if(on)arrow(x-16,y+14);
        icons[i].forEach((row,j)=>[...row].forEach((bit,k)=>{
          if(bit==="1")r(x+12+k,y+8+j,1,1,c);
        }));
        text(MODE_NAMES[i],x+32,y+18,11,c,"left");
        text(["NIGHT SHIFT","VS CPU","LOCAL 2P"][i],x+w-11,y+17,8,on?"#613611":"#b2accb","right",true);
      });
      r(119,229,242,30,"#0c0c21ee");
      const caption=captions[g.index];
      pair(caption,ENGLISH[caption],240,242,9,8,paper,"center",230);
    }
    function select(){
      ctx.drawImage(Scenery.skyline,0,0);
      r(0,0,480,270,"#07081bbb");
      const role=g.mode==="role";
      text("‹  返回 / Back",10,16,8,paper,"left");
      const mode=MODE_NAMES[g.kind];
      text(mode+" · "+ENGLISH[mode]+(role?"":"   /   P"+(g.side+1)),240,15,9,gold);
      const heading=role?"选择你的视角":g.escort?"选择热心乘客":"选择你的角色";
      pair(heading,ENGLISH[heading],240,43,17,10);
      choices(g).forEach(([x,y,w,h],i)=>{
        const on=i===g.index,c=on?ink:paper,cx=x+w/2;
        panel(x,y,w,h,on);
        if(role){
          sprite(i?"hank":"jacky",cx,y+69,i?-1:1,.79,i?"idle":"rest");
          const name=i?["热心乘客","Fellow rider"]:ROSTER_TEXT.jacky;
          pair(name[0],name[1],cx,y+87,12,9,c);
          const hint=i?"挡住追击，护送 Jacky 离站":"撑到开门，自己跑向出口";
          pair(hint,ENGLISH[hint],cx,y+118,9,8,c,"center",w-10);
        }else{
          const f=FIGHTERS[i],name=ROSTER_TEXT[f.id];
          sprite(f.id,cx,y+74,i<3?1:-1,on ? 0.83 : 0.76);
          pair(name[0],name[1],cx,y+89,9,8,c,"center",w-6);
          if(g.side&&g.picks[0]===i){r(x+1,y+1,18,11,ink);text("P1",x+10,y+9,8,gold)}
        }
      });
      if(role){
        r(28,228,424,32,"#09091ded");
        pair("本关根据公开报道改编，玩家可以改变结局。",
          "This chapter draws on public reporting. Players can change the outcome.",240,241,9,8,slate);
      }else{
        const f=FIGHTERS[g.index];
        text(f.prop+"  /  "+ENGLISH[f.prop],240,206,12,gold);
        if(g.story){
          const tip=["解围时大幅击退周围对手","重击能拉开较大距离","轻击后能快速恢复移动","解围可以覆盖更大范围","轻击距离最远","重击的击退效果最强"][g.index];
          pair(tip,ENGLISH[tip],240,231,10,9);
        }else{
          const bindings=g.side?["J","K","L"]:["F","G","H"];
          ["light","heavy","special"].forEach((type,i)=>{
            pair(bindings[i]+" · "+MOVE_TEXT[f.id][i],f.moves[type].name,84+i*156,231,10,9);
          });
        }
      }
    }
    function crowd(){
      const out=g.scene==="platform";
      const tick=out?g.elapsed:g.elapsed-ARRIVAL;
      if(!g.story)return;
      if(!out&&tick<38){
        for(let i=0;i<2;i++){
          const x=i?279:204;
          sprite(i?"tunes":"sammy",x,200,i?-1:1,.57,"rest",g.clock*16);
        }
      }
      if(tick<36||g.open<.8)return;
      // Stagger boarding and alighting, changing scale with depth.
      for(let i=0;i<8;i++){
        const door=Train.doors[i%2]-(out?g.distance:0),boarding=out?i>=4:i<4;
        const progress=(tick-38-(i>>1)*44)/76;
        if(progress<0||progress>1)continue;
        const d=boarding?1-progress:progress;
        const x=door+(i%2?-1:1)*d*(i<2?107:87);
        const id=["sammy","tunes","scoop","connie"][i%4];
        sprite(id,x,186+d*23,(boarding?-1:1)*(i%2?-1:1),.44+d*.26,"commute",g.clock*16);
      }
    }
    function bar(a,x,y,w,c,right=false){
      r(x-1,y-1,w+2,9,ink);r(x,y,w,7,"#542540");
      const n=Math.ceil(w*a.hp/100);
      r(right?x+w-n:x,y,n,7,c);r(right?x+w-n:x,y,n,2,"#ffffff70");
      for(let i=1;i<10;i++)r(x+i*w/10,y,1,7,"#12132877");
    }
    function hud(){
      const out=g.scene==="platform",enemy=g.enemies[0];
      r(0,0,480,36,"#090b21f5");
      text("P1  "+ROSTER_TEXT[g.hero.def.id].join(" / "),12,13,9,paper,"left",false,146);
      bar(g.hero,12,18,142,mint);
      r(12,28,142,2,"#393452");r(12,28,142*(1-g.hero.specialCooldown/150),2,gold);
      if(!g.story||g.escort) {
        const b=g.story?g.passenger:enemy;
        text((g.story?"":g.kind===1?"CPU  ":"P2  ")+ROSTER_TEXT[b.def.id].join(" / "),468,13,9,paper,"right",false,146);
        bar(b,326,18,142,g.story?gold:"#ff5b68",true);
        if(!g.story) {
          const n=142*(1-b.specialCooldown/150);
          r(326,28,142,2,"#393452");r(468-n,28,n,2,gold);
        }
      }else{
        text(out?"02  站台 / Platform":"01  车厢 / Train",468,15,10,gold,"right");
        text(out?"汉密尔顿堡 / Fort Hamilton":"布鲁克林 / Brooklyn",468,28,8,slate,"right");
      }
      const tick=g.story?(out?1500:ARRIVAL):3600;
      text(g.story?(out?"抵达出口 / Reach exit":g.nextStop?"列车到站 / At station":"距离进站 / Next stop"):"时间 / Time",240,12,8,slate);
      text(g.nextStop?"开门 / Open":String(Math.ceil((tick-g.elapsed)/60)).padStart(2,"0"),240,29,15,gold);
    }
    function fighter(a,marker,color) {
      const id=a.def.id;
      let scale=({red:.72,coat:.9,beanie:.81,jacky:.86})[id]||.91;
      if(g.nextStop){
        const index=[g.passenger,g.hero,...g.enemies].indexOf(a);
        // One rider at a time disappears through the door. The third stays aboard.
        const depth=index===4?0:clamp((g.elapsed-ARRIVAL-161-index*21)/53,0,1);
        if(depth===1)return;
        const x=a.x+((index<2?97:383)-a.x)*depth;
        const y=FLOOR-depth*52;
        const pose=depth>0||a.pose==="commute"?"alight":"carry";
        sprite(id,x,y,a.facing,scale*(1-depth*.48),pose,g.clock*16);
        return;
      }
      if(g.story&&g.scene==="platform"&&g.intro>0){
        const depth=g.intro/65;
        const x=a.x+(97-a.x)*depth;
        const y=FLOOR-depth*43;
        sprite(id,x,y,1,scale*(1-depth*.42),"alight",g.clock*16);
        return;
      }
      o(a.x,FLOOR,21,4,"#08091cbf");
      if(a.invuln%8>4)ctx.globalAlpha=.64;
      Sprites.draw(ctx,id,a.x,a.y,a.facing,scale,g.clock*16,a.pose==="rest"?"carry":a.pose);
      ctx.globalAlpha=1;
      const y=Math.round(a.y-scale*83);
      if(a.pose==="guard"&&(!g.story||a.guard<98)){
        if(g.story){
          r(a.x-14,y+1,28,3,ink);
          r(a.x-13,y+2,26*(1-a.guard/98),1,a.guard<72?mint:gold);
        }
        const x=Math.round(a.x+a.facing*20);
        for(let d=-1;d<=1;d+=2)l(x,a.y-41,x-a.facing*5,a.y-41+d*16,mint,2);
      }
      if(a===g.hero&&g.story&&a.guard>=98){
        const cx=clamp(a.x,33,447);
        r(cx-32,y-24,64,21,ink);pair("松开格挡","Release guard",cx,y-15,8,7,gold);
      }else if(a.warning){
        o(a.x,y-11,7,7,"#e32a41");text("!",a.x,y-7,12);
      } else if(marker){
        const w=marker.length>2?32:19;
        r(a.x-w/2,y-18,w,12,ink);text(marker,a.x,y-9,8,color);
        p(color,a.x-3,y-5,a.x+4,y-5,a.x,y-1);
      }
    }
    function fight(){
      ctx.save();
      if(g.shake>0)ctx.translate(g.shake%2?1:-1,0);
      Train.draw(ctx,g.scene,g.clock*16,g.open,g.offset,g.distance,g.elapsed);
      crowd();
      if(g.story&&g.scene==="platform"&&g.distance===SCROLL){
        r(427,216,53,25,"#23efbb40");r(426,216,2,25,mint);
        for(let i=0;i<2;i++){
          const x=439+i*12+Math.round(Math.sin(t/140)*2);
          l(x,222,x+5,227,mint,3);l(x+5,227,x,232,mint,3);
        }
      }
      if(g.ring){
        const {x,y,r:radius,life}=g.ring;
        const size=radius*(1-Math.pow(life/20,3));
        const color=({rita:"#ffb563",hank:gold,connie:"#ff7b80",sammy:paper,scoop:mint,tunes:"#e497ff"})[g.hero.def.id]||mint;
        for(let i=0;i<80;i++){
          const a=i*Math.PI/40;
          const px=x+Math.cos(a)*size,py=y+Math.sin(a)*size*.48;
          if(!(i%3)&&g.hero.def.id==="scoop")r(px-1,py-4,2,8,paper);
          else if(i%2||life>8)r(px,py,life>10?4:2,2,color);
        }
      }
      if(g.escort)fighter(g.passenger,"JACKY",gold);
      g.enemies.slice().reverse().forEach(a=>fighter(a,g.story?"":g.kind===1?"CPU":"P2","#ff6476"));
      fighter(g.hero,"P1",mint);
      for(const s of g.shots){
        for(let i=0;i<6;i++)r(s.x-s.dir*i*4,s.y-6+i,5,13-i*2,i%2?gold:mint);
        o(s.x,s.y,5,6,paper);
      }
      for(const f of g.fx)r(f.x,f.y,3,3,f.c);
      ctx.restore();
      const low=g.story&&Math.min(g.hero.hp,g.passenger.hp)<=34;
      if(low&&!g.nextStop){
        const depth=12+5*Math.cos(g.clock*Math.PI/27);
        for(let i=0;i<4;i++){
          r(0,36,depth+i*5,212,"#ba214528");r(480-depth-i*5,36,depth+i*5,212,"#ba214528");
        }
      }
      hud();
      if(g.story){
        const out=g.scene==="platform";
        const danger=g.enemies.some(a=>a.warning>0);
        let note;
        if(g.nextStop)note="列车停靠中   ·   乘客上下车   ·   即将转入站台";
        else if(out){
          r(0,241,480,3,ink);r(0,241,480*(g.distance+g.passenger.x)/(SCROLL+429),3,mint);
          note=g.escort?"护住身后，陪 Jacky 向右离站  →":"向右跑，进入绿色出口  →";
          if(g.escort&&g.hero.x>g.passenger.x+18)note="Jacky 落在后面了，回去接应他！";
          else if(danger&&!g.hero.specialCooldown)note="追击者靠近了   ·   H 解围";
        }else if(g.elapsed>ARRIVAL-150)note="列车减速   ·   即将到站";
        else if(g.intro>0)note="按回车或轻触画面跳过";
        else if(g.elapsed<265)note="F 推开   ·   G 击退   ·   S 格挡   ·   H 解围";
        else if(danger)note="红色叹号   ·   及时按 S 格挡";
        else note=g.escort?"留在 Jacky 身旁，拦住靠近的人":"车门还没开，保持距离";
        r(0,244,480,26,"#08091cf5");
        pair(note,ENGLISH[note],240,255,9,8,danger?gold:paper);
      }
      if(g.intro>0){
        if(g.story&&g.scene==="car"){
          r(67,74,346,58,"#09091df2");
          text("布鲁克林 D 线  /  BROOKLYN · D TRAIN",240,88,8,gold);
          const caption=g.escort?"护住刚下班的 Jacky，撑到车门打开":"夜班结束   ·   坚持到下一站";
          pair(caption,ENGLISH[caption],240,109,12,9);
        }else{
          r(100,89,280,39,"#09091de8");
          pair(g.story?"汉密尔顿堡公园大道站":"开战",g.story?"Fort Hamilton Parkway":"Fight!",240,106,13,10,gold);
        }
      }
      if(g.nextStop&&g.elapsed>ARRIVAL+279){
        ctx.globalAlpha=(g.elapsed-ARRIVAL-279)/21;
        r(0,0,480,270,ink);ctx.globalAlpha=1;
      }
    }
    function modal(){
      r(0,0,480,270,"#070819cc");
      const heading=g.paused?"暂停":g.result;
      pair(heading,ENGLISH[heading],240,54,19,12,gold);
      if(!g.paused){
        const tip=g.won?"愿每个夜班人，都能平安回家。":g.retryStop?"留意身后，按 H 解围后继续向右跑。":"留意红色叹号，及时格挡或拉开距离。";
        pair(g.story?tip:"回合结束",g.story?ENGLISH[tip]:"Round over",240,88,9,8);
      }
      const options=g.paused?["继续游戏","重新开始","返回主菜单"]:[g.retryStop?"从站台重试":"再来一次",g.story?"更换视角":"重新选人","返回主菜单"];
      choices(g).forEach(([x,y,w,h],i)=>{
        panel(x,y,w,h,g.index===i);
        pair(options[i],ENGLISH[options[i]],240,y+12,10,8,g.index===i?ink:paper);
        if(g.index===i)arrow(x-16,y+14);
      });
    }
    if(g.mode==="title")title();
    else if(g.mode==="role"||g.mode==="select")select();
    else fight();
    if(g.paused||g.mode==="result")modal();
  }
  return {draw};
})();
