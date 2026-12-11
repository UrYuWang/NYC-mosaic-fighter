// Small synthesized cues, unlocked by the first keyboard or pointer gesture.
function createSound(){
  let audio;
  function tone(from,to,duration,volume=.03,type="triangle",delay=0){
    if(!audio||!sound.enabled)return;
    const osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+delay;
    osc.type=type;
    osc.frequency.setValueAtTime(from,start);
    osc.frequency.exponentialRampToValueAtTime(to,start+duration);
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(volume,start+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
    osc.connect(gain);gain.connect(audio.destination);
    osc.start(start);osc.stop(start+duration);
  }
  const cues={
    tick:()=>tone(440,650,.07,.024,"square"),
    go:()=>{tone(430,450,.12);tone(660,700,.18,.055,"triangle",.08)},
    swing:()=>tone(210,48,.12),
    hit:()=>{tone(165,36,.18,.12);tone(86,30,.1,.045,"sawtooth")},
    jump:()=>tone(135,455,.2),
    guard:()=>tone(780,310,.11,.05),
    wave:()=>tone(720,65,.35,.047,"sawtooth"),
    door:()=>{tone(988,988,.61,.075,"sine");tone(784,784,.76,.075,"sine",.33)},
    win:()=>[330,440,494,659].forEach((v,i)=>tone(v,v,.67,.065,"triangle",i*.14)),
    lose:()=>tone(235,110,.61,.048,"sine"),
    rail:()=>{tone(72,37,.37,.06);tone(103,41,.18,.046,"triangle",.11)},
    pulse:()=>{tone(90,48,.2,.11,"sine");tone(75,39,.24,.08,"sine",.23)}
  };
  const sound={
    enabled:true,
    unlock(){
      if(!sound.enabled||!window.AudioContext)return;
      if(!audio)audio=new AudioContext();
      if(audio.state==="suspended")audio.resume();
    },
    play(name){if(cues[name])cues[name]()}
  };
  return sound;
}

(() => {
  const canvas=document.getElementById("game"),ctx=canvas.getContext("2d");
  ctx.scale(3,3);ctx.imageSmoothingEnabled=false;
  const sound=createSound(),game=new Game(sound.play),tick=bindControls(game,canvas,sound);
  const keys=document.getElementById("keys"),pause=document.getElementById("pause");
  const status=document.getElementById("status"),touch=document.getElementById("touch");
  let lastUI="",lastTime=0,accumulator=0;
  const menu=[["↑ ↓","选择"],["Enter","确认"],["Esc","返回"]];
  const combat=[["A D","移动"],["W","跳跃"],["S","格挡"],["F","轻击"],["G","重击"],["H","特殊技"],["Esc","暂停"]];
  function sync(){
    const signature=[game.mode,game.paused,game.kind,game.index,game.scene,game.side,game.nextStop].join();
    if(signature===lastUI)return;
    lastUI=signature;
    const fighting=game.mode==="fight"&&!game.paused;
    pause.hidden=!fighting;
    touch.hidden=!fighting||game.kind===2;
    const shortcuts=fighting?combat:game.mode==="role"||game.mode==="select"?[["← →","选择"],...menu.slice(1)]:menu;
    if(fighting&&game.kind===2){
      keys.innerHTML=["P1 · A/D · W/S · F/G/H","P2 · ←/→ · ↑/↓ · J/K/L"]
        .map(bind=>"<span><kbd>"+bind+"</kbd></span>").join("")+
        "<span>移动 · 跳/挡 · 攻击 <small lang='en'>Move · Jump/Guard · Attack</small></span>";
    }else{
      keys.innerHTML=shortcuts.map(([bind,label])=>"<span>"+
        bind.split(" ").map(key=>"<kbd>"+key+"</kbd>").join("")+
        "<span class='key-label'>"+label+"<small lang='en'>"+ENGLISH[label]+"</small></span></span>").join("");
    }
    let label=game.result;
    if(game.paused)label="已暂停";
    else if(game.mode==="title")label=MODE_NAMES[game.index];
    else if(game.mode==="role")label=game.index?"热心乘客":ROSTER_TEXT.jacky.join(" / ");
    else if(game.mode==="select")label=ROSTER_TEXT[FIGHTERS[game.index].id].join(" / ");
    else if(game.mode==="fight"){
      if(!game.story)label="站台对战";
      else if(game.nextStop)label="列车到站";
      else label=game.scene==="car"?"坚持到车门打开":"向右抵达出口";
    }
    status.textContent=ENGLISH[label]?label+" / "+ENGLISH[label]:label;
  }
  function loop(time){
    accumulator+=Math.min(100,time-(lastTime||time));
    lastTime=time;
    while(accumulator>=1000/60){
      tick();accumulator-=1000/60;
    }
    sync();
    Renderer.draw(ctx,game,time);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
