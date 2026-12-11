// Button presses shorter than a simulation tick still reach the next frame.
function bindControls(game,canvas,sound) {
  const guide=document.getElementById("guide");
  const caseFile=document.getElementById("case-file");
  const down=new Set(),taps=new Set();
  const keys=[["KeyA","KeyD","KeyW","KeyS","KeyF","KeyG","KeyH"],
              ["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","KeyJ","KeyK","KeyL"]];
  const actions=["left","right","jump","guard","light","heavy","special"];
  const read=n=>{
    const input={};
    keys[n].forEach((key,i)=>{input[actions[i]]=down.has(key)||taps.has(key)});
    return input;
  };
  function clear(){
    down.clear();taps.clear();
    document.querySelectorAll(".pressed").forEach(b=>b.classList.remove("pressed"));
  }
  function choose(i){
    clear();game.choose(i);canvas.focus({preventScroll:true});
  }
  function back(){
    clear();game.back();canvas.focus({preventScroll:true});
  }
  function suspend(){
    clear();
    if(game.mode==="fight"&&!game.paused)game.back();
  }
  window.addEventListener("blur",suspend);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)suspend()});
  const isPlaying=()=>game.mode==="fight"&&!game.paused;
  window.addEventListener("keydown",e=>{
    if(guide.open||caseFile.open||e.altKey||e.ctrlKey||e.metaKey)return;
    const code=e.code;
    if(code==="KeyI"&&!e.repeat){
      e.preventDefault();
      openReader(caseFile);
      return;
    }
    if(e.target.tagName==="BUTTON"&&["Space","Enter"].includes(code))return;
    if(![...keys[0],...keys[1],"Enter","Space","Escape","KeyP","Digit1","Digit2","Digit3","KeyZ"].includes(code))return;
    e.preventDefault();
    if(e.repeat)return;
    sound.unlock();
    if(code==="Escape"||code==="KeyP"&&game.mode==="fight")return back();
    if(isPlaying()){
      if((code==="Enter"||code==="Space")&&game.intro>0){game.intro=0;return}
      down.add(code);taps.add(code);return;
    }
    if(game.mode==="title"&&code.startsWith("Digit")){
      // Preserve original keyboard shortcuts for versus play.
      choose([0,1,2,0][Number(code.slice(-1))]);
    }else if(["ArrowLeft","ArrowUp","KeyA","KeyW"].includes(code))game.navigate(-1);
    else if(["ArrowRight","ArrowDown","KeyD","KeyS"].includes(code))game.navigate(1);
    else if(["Enter","Space","KeyF","KeyJ","KeyZ"].includes(code))choose();
  });
  window.addEventListener("keyup",e=>down.delete(e.code));
  function pick(e){
    const box=canvas.getBoundingClientRect();
    const x=(e.clientX-box.left)*480/box.width,y=(e.clientY-box.top)*270/box.height;
    return choices(game).findIndex(([a,b,w,h])=>x>=a&&x<=a+w&&y>=b&&y<=b+h);
  }
  canvas.addEventListener("pointermove",e=>{
    if(e.pointerType==="touch")return;
    const idx=pick(e);
    const box=canvas.getBoundingClientRect();
    const onBack=(game.mode==="select"||game.mode==="role")&&
      e.clientX-box.left<box.width*.17&&e.clientY-box.top<box.height*.17;
    canvas.style.cursor=idx>=0||onBack?"pointer":"default";
    if(idx>=0&&idx!==game.index){game.index=idx;sound.play("tick")}
  });
  canvas.addEventListener("click",e=>{
    sound.unlock();
    const idx=pick(e);
    if(idx>=0)choose(idx);
    else if(isPlaying()&&game.intro>0)game.intro=0;
    else if(game.mode==="role"||game.mode==="select"){
      const box=canvas.getBoundingClientRect();
      if((e.clientX-box.left)/box.width<.17&&(e.clientY-box.top)/box.height<.17)back();
    }
  });
  document.querySelectorAll("[data-key]").forEach(btn=>{
    const key=btn.dataset.key;
    btn.addEventListener("pointerdown",e=>{
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);sound.unlock();
      down.add(key);taps.add(key);btn.classList.add("pressed");
    });
    btn.addEventListener("lostpointercapture",()=>{down.delete(key);btn.classList.remove("pressed")});
    btn.addEventListener("contextmenu",e=>e.preventDefault());
  });
  document.getElementById("pause").onclick=back;
  let resumeAfterReading=false;
  function openReader(dialog){
    resumeAfterReading=isPlaying();
    suspend();
    dialog.showModal();
    dialog.scrollTop=0;
  }
  function leaveReader(){
    if(resumeAfterReading&&game.paused)game.back();
    resumeAfterReading=false;
    canvas.focus({preventScroll:true});
  }
  document.getElementById("help").onclick=()=>openReader(guide);
  document.getElementById("case-button").onclick=()=>openReader(caseFile);
  document.getElementById("close").onclick=()=>guide.close();
  document.getElementById("case-close").onclick=()=>caseFile.close();
  document.getElementById("case-return").onclick=()=>caseFile.close();
  guide.onclose=leaveReader;
  caseFile.onclose=leaveReader;
  const volume=document.getElementById("sound");
  volume.onclick=()=>{
    sound.enabled=!sound.enabled;
    volume.setAttribute("aria-pressed",String(sound.enabled));
    volume.title=sound.enabled?"关闭音效 / Mute":"开启音效 / Unmute";
    sound.unlock();sound.play("go");canvas.focus({preventScroll:true});
  };
  const app=document.getElementById("app"),expand=document.getElementById("expand");
  expand.onclick=async()=>{
    if(document.fullscreenElement)await document.exitFullscreen();
    else if(app.classList.contains("expanded"))app.classList.remove("expanded");
    else {
      try{await app.requestFullscreen()}
      catch{app.classList.add("expanded")}
    }
    canvas.focus({preventScroll:true});
  };
  return ()=>{
    if(game.intro||game.nextStop)taps.clear();
    game.tick(read(0),read(1));
    if(!game.hitStop)taps.clear();
  };
}
