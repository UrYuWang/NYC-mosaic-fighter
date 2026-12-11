// Palette ramps run from shadow to rim light. Coordinates are relative to the soles.
const Sprites = (() => {
  const ink="#090a20",white="#fff4db", red=["#731940","#b7213c","#f34235","#ff8961"];
  const blue=["#16172e","#262544","#373960","#62628a"];
  const black=["#0d0d1d","#191a2b","#282b3e","#474a63"];
  const gold=["#a73b21","#ed7514","#ffbd1e","#fff274"];
  const cyan=["#143251","#096086","#0eacc0","#60efdb"];
  const skin=["#792e32","#c05436","#f69357","#ffd28a"];
  const brown=["#481e32","#7f3530","#ba5e38","#f1a05d"];
  const purple=["#371945","#682c83","#a949bc","#ffa1ea"];
  const green=["#153140","#1b615a","#44a379","#b0f29e"];
  const orange=["#7b1e30","#d44614","#ff7620","#ffc955"];
  const coats={hank:orange,connie:red,sammy:cyan,tunes:purple,scoop:green,rita:cyan,
    jacky:black,red,coat:black,beanie:black};
  const caps={hank:gold,connie:cyan,sammy:blue,tunes:black,scoop:blue,rita:red,jacky:black,beanie:black};
  const cache=new Map();

  function accessory(id,pose,brush) {
    const {rect:r,line:l,poly:p,oval:o}=brush;
    const active=pose.startsWith("atk"),heavy=pose==="atk-heavy",guard=pose==="guard";
    const lift=pose==="wind";
    const x=active?(heavy?46:40):guard?17:lift?12:23;
    const y=active?-52:guard?-57:lift?-60:-46;
    if(id==="scoop"){
      const tip=active?x+13:x+4,base=active?y+1:-4;
      l(x-1,y-1,tip-1,base,ink,5);
      l(x,y,tip,base,"#be6431",3);
      l(x,y,tip,base,"#ffd58a");
      r(tip-1,base-1,5,4,ink);
      r(x-7,y-5,12,6,ink);r(x-9,y-3,5,7,ink);
      r(x-6,y-4,9,3,gold[2]);r(x-7,y-2,3,4,gold[2]);
    }else if(id==="rita"){
      const bagX=active||guard?x:lift?-18:-13,bagY=active||guard?y+6:lift?-39:-29;
      l(7,-56,bagX-5,bagY,ink,4);l(7,-56,bagX-5,bagY,"#ef9158",2);
      l(active?x-2:8,active?y-2:-56,bagX+7,bagY-4,ink,2);
      r(bagX-12,bagY-9,25,18,ink);r(bagX-10,bagY-7,21,14,"#884033");
      r(bagX-10,bagY-7,21,7,"#ee8948");r(bagX-10,bagY-7,20,2,"#ffce74");
      for(const d of [-6,5]){
        r(bagX+d,bagY-7,3,12,"#612937");r(bagX+d,bagY-2,3,3,white);
      }
    }else if(id==="hank"||id==="connie"){
      const bag=id==="connie",bx=active||guard?x:-16,by=active||guard?y+3:lift?-41:-29;
      l(bx-9,by-8,bx,by-18,ink,3);l(bx,by-18,bx+8,by-8,ink,3);
      r(bx-11,by-9,22,bag?22:16,ink);r(bx-9,by-7,18,bag?18:12,bag?white:"#ca3c33");
      r(bx-9,by-7,18,4,bag?"#ffa43c":"#fc8151");
      if(bag){r(bx-5,by-1,10,6,"#277961");r(bx-2,by,4,4,white)}
      else {r(bx-9,by-4,18,1,ink);r(bx-2,by-5,4,5,white)}
    }else if(id==="tunes"){
      r(x-14,y,22,8,ink);r(x-12,y+2,19,4,gold[2]);
      p(ink,x+3,y+1,x+14,y-6,x+14,y+13,x+3,y+7);
      p(gold[2],x+3,y+3,x+12,y-3,x+12,y+10,x+3,y+5);
      r(x+10,y-3,2,14,gold[3]);
      for(let j=0;j<3;j++)r(x-8+j*4,y-3,2,10,gold[3]);
    }else if(id==="sammy"&&(active||guard)){
      r(x-8,y-6,18,13,ink);r(x-6,y-8,5,3,white);
      o(x+2,y,5,5,blue[3]);o(x+2,y,3,3,ink);r(x+2,y-2,2,2,cyan[3]);
    }
  }

  function frame(id,pose,step) {
    const key=[id,pose,step].join();
    if(cache.has(key)) return cache.get(key);
    const pic=Pixel.layer(116,88,(ctx,{rect:r,line:l,poly:p,oval:o})=>{
      ctx.translate(42,85);
      const anonymous=["red","coat","beanie"].includes(id);
      const jacket=coats[id], cap=caps[id], s=["tunes","connie","coat","red","beanie"].includes(id)?brown:skin;
      const pants=anonymous||id==="jacky"?black:id==="sammy"?orange:blue;
      const work=id==="hank", scarf=id==="rita", long=scarf||id==="beanie"||id==="connie";
      const hair=id==="beanie"?orange:blue;
      const rest=pose==="rest"||pose==="carry",walk=pose==="walk"||pose==="commute"||pose==="alight",jump=pose==="jump",hurt=pose==="hurt";
      const wind=pose==="wind",block=pose==="guard",strike=pose.startsWith("atk"),heavy=pose==="atk-heavy";
      const bob=wind||block?5:jump?2:step%2===1?1:0;
      const lean=hurt?-8:wind?-4:heavy?9:strike?5:0;
      function leg(dir) {
        const front=dir>0;
        const stride=walk?[1,.18,-.7,.2][step]:rest ? 0.45 : 1;
        const foot=Math.round(dir*(17*stride+(heavy?5:0)));
        const up=jump?(front?14:6):walk&&step===(front?1:3)?5:0;
        const k=Math.round(dir*(front?16:11)*stride)+(jump?8:0),y=-20-up+bob;
        const hip=dir*5;
        for(const [width,color] of [[15,ink],[11,pants[front?2:1]],[7,pants[1]]]){
          const b=width>>1;
          l(hip-b,-34+bob-b,k-b,y-b,color,width);
          l(k-b,y-b,foot-b,-6-up-b,color,width-1);
        }
        l(hip+6,-34+bob,k+5,y-3,pants[front?3:2],2);
        l(k+4,y,foot+3,-8-up,pants[2],2);
        l(k-5,y+2,k+2,y+1,pants[0],2);
        l(k-3,y+4,k+3,y+4,pants[2]);
        r(foot-7,-10-up,13,9,ink);r(foot-7,-6-up,18,6,ink);
        const shoe=work?gold:scarf?red:blue;
        r(foot-5,-9-up,9,6,shoe[1]);r(foot-3,-7-up,8,3,shoe[2]);
        r(foot+2,-5-up,7,3,shoe[2]);r(foot+4,-5-up,4,1,shoe[3]);
        r(foot-5,-3-up,14,2,work?"#873725":white);r(foot,-7-up,4,1,ink);
      }
      leg(-1);leg(1);
      ctx.translate(lean,bob);
      if(long){
        p(ink,-4,-68,-16,-69,-21,-65,-24,-57,-30,-50,-18,-50,-13,-54,-8,-47,-3,-58);
        p(hair[1],-6,-65,-16,-66,-19,-61,-22,-55,-26,-52,-18,-53,-13,-59,-10,-54);
        l(-16,-65,-21,-57,hair[3],2);
      }
      function arm(front) {
        const reach=strike&&(heavy?!front:front);
        const x=front?9:-9, y=-53;
        let hx=front?26:6,hy=front?-56:-51,ex=front?19:-14,ey=front?-41:-39;
        if(rest||pose==="commute"||pose==="alight"||walk&&id==="jacky"){hx=front?15:-13;hy=-33;ex=front?16:-14;ey=-43}
        if(wind){hx=front?13:-20;hy=front?-60:-41;ex=front?17:-21}
        if(hurt){hx=front?21:-21;hy=-46;ex=front?14:-15}
        if(block){hx=front?19:10;hy=front?-66:-60;ex=front?18:1;ey=-47}
        if(reach){hx=heavy?46:40;hy=heavy?-50:-53;ex=19;ey=hy+1}
        const cloth=work?s:jacket;
        for(const [w,c] of [[14,ink],[10,cloth[1]],[6,cloth[2]]]) {
          const b=w>>1;
          l(x-b,y-b,ex-b,ey-b,c,w);l(ex-b,ey-b,hx-b,hy-b,c,w);
        }
        l(x-4,y-4,ex-4,ey-1,cloth[2],2);
        l(ex+3,ey-2,hx+3,hy-1,cloth[3],2);
        r(x-6,y-6,11,10,work?blue[1]:jacket[2]);
        r(x-5,y-6,8,2,work?blue[3]:jacket[3]);
        if(work||scarf)r(x-6,y+2,11,2,work?gold[2]:white);
        const glove=work?gold:scarf?red:s;
        r(hx-6,hy-5,12,10,ink);r(hx-4,hy-7,9,14,ink);r(hx+5,hy-4,3,8,ink);
        r(hx-4,hy-4,10,8,glove[1]);r(hx-3,hy-5,8,6,glove[2]);
        r(hx-2,hy-5,6,2,glove[3]);r(hx+2,hy-2,4,2,glove[3]);
        r(hx-5,hy,5,4,glove[2]);r(hx,hy,4,1,glove[0]);
        if(scarf||work)r(hx-5,hy+4,9,2,scarf?white:blue[2]);
      }
      arm(true);
      // Jacket, collar and belt.
      p(ink,-16,-55,-8,-62,7,-62,16,-55,13,-37,15,-29,-14,-29,-12,-39);
      p(jacket[1],-14,-54,-7,-60,7,-60,14,-54,10,-39,12,-32,-11,-32,-9,-39);
      p(jacket[2],-10,-54,-6,-58,10,-56,13,-53,9,-39,2,-37,-6,-42);
      p(jacket[3],5,-57,12,-54,11,-46,9,-50,6,-48);
      p(jacket[0],-9,-40,4,-37,10,-40,8,-36,-8,-34);
      r(-11,-34,23,4,ink);r(2,-34,5,3,work?gold[2]:jacket[3]);
      if(work) {
        p(blue[1],-3,-58,9,-58,6,-39,2,-39);
        for(let d of [-6,10]) l(d,-55,d-2,-36,gold[3],3);
        r(-10,-40,21,3,gold[3]);
      } else if(id==="sammy") {
        l(-6,-58,2,-44,ink,2);l(10,-57,5,-44,ink,2);
        r(-2,-47,14,10,ink);o(6,-42,4,4,blue[3]);o(6,-42,2,2,ink);
      } else if(id==="jacky"||id==="coat") {
        for(let i=0;i<4;i++)r(-9,-53+i*5,20,1,black[0]);
        l(6,-56,4,-35,black[3]);r(6,-54,2,4,white);
      } else {
        l(-2,-55,2,-36,jacket[0],2);l(3,-54,4,-43,white);
      }
      r(-5,-66,13,10,ink);r(-3,-64,9,8,s[1]);
      // Profile and headwear.
      p(ink,-9,-76,-5,-80,11,-80,16,-74,15,-66,18,-63,15,-62,13,-56,4,-56,-6,-62);
      p(s[2],-4,-72,13,-72,13,-66,16,-64,13,-64,12,-58,6,-58,-4,-64);
      p(s[1],-3,-70,8,-70,6,-64,11,-59,5,-59,-4,-64);
      r(-7,-74,9,10,ink);r(-3,-68,5,6,s[1]);r(-2,-67,2,3,s[3]);
      if(anonymous){
        for(let j=0;j<4;j++)for(let i=0;i<4;i++)r(2+i*3,-71+j*3,3,3,["#674048","#482f40","#81514b","#503344"][(i*j+2*j+i)%4]);
      } else {
        r(8,-67,6,3,white);r(11,-67,2,3,ink);
        l(6,-70,13,-68,ink,2);r(10,-61,4,1,ink);
        if(work||id==="jacky"||id==="tunes"){r(3,-63,3,4,ink);r(5,-60,8,3,ink);r(7,-62,5,1,ink)}
        if(id==="tunes"||id==="sammy"){r(4,-69,12,5,ink);r(6,-68,5,1,cyan[3])}
      }
      if(cap) {
        p(ink,-10,-68,-10,-76,-5,-82,9,-82,15,-77,16,-72,19,-72,19,-68);
        p(cap[1],-8,-71,-8,-76,-4,-80,8,-80,13,-76,14,-71);
        p(cap[2],-4,-72,-4,-78,0,-80,8,-80,13,-76,13,-72);
        r(1,-79,7,2,cap[3]);r(9,-77,2,4,cap[3]);
        if(id==="beanie"){r(-9,-73,25,4,cap[2]);l(-5,-69,-10,-51,orange[2],4);l(-7,-65,-12,-55,orange[3],2)}
        else {r(-10,-73,32,5,ink);r(-8,-72,28,2,cap[2]);r(8,-72,11,1,cap[3])}
        if(work){r(-1,-82,5,10,cap[1]);r(0,-82,3,9,cap[3]);r(-8,-77,3,4,cap[2])}
      } else if(id==="red"){
        p(ink,-14,-54,-13,-75,-6,-82,9,-82,16,-74,16,-70,5,-69,1,-61,5,-56);
        p(red[2],-12,-56,-11,-74,-6,-80,8,-80,14,-72,4,-72,-2,-63,1,-57);
        l(-8,-74,-4,-78,red[3],2);l(-9,-67,-3,-61,red[1],3);
      } else {
        o(2,-75,13,7,ink);r(-10,-75,11,11,ink);r(-6,-79,10,2,black[2]);
      }
      if(scarf) {
        p(ink,-9,-61,0,-56,13,-57,10,-51,-7,-53,-20,-45,-36,-48,-18,-53);
        p(red[2],-8,-59,0,-55,11,-56,8,-53,-8,-55,-19,-47,-30,-48,-17,-51);
        l(-7,-58,-22,-49,red[3]);
      }
      arm(false);
      if(pose!=="commute"&&pose!=="rest")accessory(id,pose,{rect:r,line:l,poly:p,oval:o});
      if(id==="beanie"){
        l(-6,-68,-10,-53,orange[1],5);l(-9,-57,-6,-43,orange[2],4);
        l(-6,-65,-9,-56,orange[3],2);l(-8,-53,-5,-46,orange[3]);
      }
    });
    cache.set(key,pic);
    return pic;
  }
  function draw(ctx,id,x,y,dir,size,t,pose="idle") {
    const step=Math.floor(t/(pose==="walk"?95:280))%4;
    const pic=frame(id,pose,step);
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(dir,1);
    ctx.drawImage(pic,Math.round(-42*size),Math.round(-85*size),Math.round(116*size),Math.round(88*size));
    ctx.restore();
  }
  return {draw};
})();
