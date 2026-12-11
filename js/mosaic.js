// Draw on an integer grid. Scanline fills keep diagonals and silhouettes crisp.
const Pixel = (() => {
  function pen(ctx) {
    function rect(x,y,w,h,c) {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }
    function line(x,y,X,Y,c,size=1) {
      const n = Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));
      for(let i=0;i<=n;i++) rect(x+(X-x)*i/n,y+(Y-y)*i/n,size,size,c);
    }
    function poly(c,...p) {
      const ys = p.filter((_,i)=>i%2);
      for(let y=Math.min(...ys);y<Math.max(...ys);y++) {
        const hits=[];
        for(let i=0,j=p.length-2;i<p.length;j=i,i+=2) {
          if((p[i+1]>y)!==(p[j+1]>y)) {
            hits.push(Math.round(p[i]+(y-p[i+1])*(p[j]-p[i])/(p[j+1]-p[i+1])));
          }
        }
        hits.sort((a,b)=>a-b);
        for(let i=0;i<hits.length;i+=2) rect(hits[i],y,hits[i+1]-hits[i],1,c);
      }
    }
    function oval(x,y,w,h,c) {
      for(let i=-h;i<=h;i++){
        const d=Math.round(Math.sqrt(1-i*i/(h*h))*w);
        rect(x-d,y+i,2*d+1,1,c);
      }
    }
    return {rect,line,poly,oval};
  }
  function layer(w,h,draw) {
    const canvas=document.createElement("canvas");
    canvas.width=w;
    canvas.height=h;
    const ctx=canvas.getContext("2d");
    ctx.imageSmoothingEnabled=false;
    draw(ctx,pen(ctx));
    return canvas;
  }

  // Hand-lettered marquees. The bottom row is extruded to make a raised edge.
  const letters={
    N:["1100011","1110011","1111011","1101111","1100111","1100011","1100011"],
    Y:["1100011","1100011","0110110","0111110","0011100","0011100","0011100"],
    C:["0111110","1100011","1100000","1100000","1100000","1100011","0111110"],
    M:["1100011","1110111","1111111","1101011","1100011","1100011","1100011"],
    O:["0111110","1100011","1100011","1100011","1100011","1100011","0111110"],
    S:["0111111","1100000","1100000","0111110","0000011","0000011","1111110"],
    A:["0111110","1100011","1100011","1111111","1100011","1100011","1100011"],
    I:["1111","1111","1111","1111","1111","1111","1111"],
    F:["1111111","1100000","1100000","1111110","1100000","1100000","1100000"],
    G:["0111111","1100000","1100000","1101111","1100011","1100011","0111110"],
    H:["1100011","1100011","1100011","1111111","1100011","1100011","1100011"],
    T:["11111111","11111111","00111100","00111100","00111100","00111100","00111100"],
    E:["1111111","1100000","1100000","1111110","1100000","1100000","1111111"],
    R:["1111110","1100011","1100011","1111110","1101100","1100110","1100011"],
    " ":["000"]
  };
  function logo(ctx,{rect,poly}) {
    const ink="#0a0a21";
    function word(text,y,w,h,palette) {
      const width=[...text].reduce((n,ch)=>n+letters[ch][0].length+1,-1)*w;
      const bars=[];
      let left=Math.round(240-width/2);
      for(const ch of text) {
        letters[ch].forEach((row,j)=>{
          const runs=/1+/g; let match; while((match=runs.exec(row))) {
            for(let k=0;k<h;k++){
              const v=j*h+k;
              bars.push([left+match.index*w+Math.round((h*3.5-v)*.22),v,match[0].length*w]);
            }
          }
        });
        left+=(letters[ch][0].length+1)*w;
      }
      for(const [x,v,l] of bars) rect(x-4,y+v-3,l+8,13,ink);
      for(const [x,v,l] of bars) rect(x-1,y+v,l+2,5,palette[4]);
      for(const [x,v,l] of bars) rect(x,y+v,l,1,palette[v===0?0:v<h*3.5?1:v<h*5.6?2:3]);
    }
    for(const dir of [-1,1]){
      ctx.save();
      ctx.translate(240,0); ctx.scale(dir,1);
      for(let k=0;k<3;k++) {
        const x=160-k*9, y=61+k*8;
        poly(ink,107,y-2,x+4,y-2,x-4,y+7,107,y+7);
        poly(["#ffdb45","#ff9832","#ff5239"][k],111,y,x,y,x-5,y+4,111,y+4);
      }
      ctx.restore();
    }
    word("NYC MOSAIC",24,3,4,["#ffffff","#fffdf2","#e6e5f5","#bebfe3","#53487a"]);
    word("FIGHTER",58,5,6,["#fff6a0","#ffdd3b","#ffa421","#ff661c","#bf2932"]);
  }
  return {pen,layer,logo};
})();
