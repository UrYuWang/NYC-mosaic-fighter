// Physics and encounter timers advance at 60 Hz, independent of the display.
const SCROLL=720;
const FLOOR=233, ARRIVAL=15*60, TRANSFER=5*60;
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const JACKY={id:"jacky",name:"Jacky Liang",moves:{
  light:{startup:8,active:5,recovery:10,reach:56,knock:3.6},
  heavy:{startup:17,active:6,recovery:17,reach:72,knock:6.5},
  special:{startup:6,active:8,recovery:14,reach:114,knock:8,projectile:true}
}};
const CAST=["red","coat","beanie"];
const MODE_NAMES=["夜班归途","人机对战","双人对战"];

function actor(def,x,dir=1) {
  return {def,x,y:FLOOR,facing:dir,hp:100,vy:0,vx:0,pose:"idle",state:"idle",
    stun:0,invuln:0,specialCooldown:0,attackCooldown:0,attack:null,
    guard:0,wait:0,warning:0,swing:0,buffer:null};
}

class Game {
  constructor(sound=()=>{}) {
    this.sound=sound;
    this.mode="title";
    this.kind=0;
    this.index=0;
    this.role=0;
    this.picks=[0,5];
    this.side=0;
    this.paused=false;
    this.clock=0;
    this.fx=[];
  }
  get story(){return this.kind===0}
  get escort(){return this.story&&this.role===1}
  get options(){
    return this.paused?3:({title:3,role:2,select:6,result:3})[this.mode]||0;
  }
  get retryStop(){return this.mode==="result"&&this.story&&!this.won&&this.scene==="platform"}
  get nextStop(){return this.scene==="car"&&this.elapsed>=ARRIVAL}
  get open(){
    if(this.scene==="car")return clamp((this.elapsed-ARRIVAL)/42,0,1);
    return this.story?clamp((270-this.elapsed)/42,0,1):0;
  }
  change(mode,index=0) {
    this.mode=mode;
    this.index=index;
    this.paused=false;
  }
  navigate(d) {
    if(!this.options)return;
    this.index=(this.index+d+this.options)%this.options;
    this.sound("tick");
  }
  back(){
    if(this.mode==="fight"){
      this.paused=!this.paused;
      this.index=0;
    } else if(this.mode==="select"&&this.side===1) {
      this.side=0;
      this.index=this.picks[0];
    } else if(this.mode==="select"&&this.story) this.change("role",1);
    else this.change("title",this.kind);
    this.sound("tick");
  }
  choose(i=this.index){
    if(i<0||i>=this.options)return;
    this.sound("go");
    if(this.paused||this.mode==="result"){
      if(i===2)this.change("title",this.kind);
      else if(this.paused&&i===0)this.paused=false;
      else if(this.retryStop&&i===0){
        this.change("fight");
        this.distance=0;
        this.hero.hp=this.checkpoint[0];
        this.passenger.hp=this.checkpoint[1];
        this.hitStop=this.shake=0;
        this.transfer();
      }
      else if(this.paused||i===0)this.start();
      else this.change(this.story?"role":"select",this.story?this.role:this.picks[0]);
      return;
    }
    if(this.mode==="title"){
      this.kind=i;
      this.side=0;
      this.change(this.story?"role":"select");
    } else if(this.mode==="role"){
      this.role=i;
      if(i===1)this.change("select");
      else this.start();
    } else if(this.mode==="select"){
      this.picks[this.side]=i;
      if(this.kind===2&&this.side===0){
        this.side=1;
        this.index=(i+1)%6;
      }else{
        if(this.kind===1)this.picks[1]=(i+1+Math.floor(Math.random()*5))%6;
        this.start();
      }
    }
  }
  start(){
    this.change("fight");
    this.side=0;
    this.scene=this.story?"car":"platform";
    this.elapsed=0;
    this.clock=0;
    this.intro=this.story?185:76;
    this.hitStop=0;
    this.shake=0;
    this.fx=[];
    this.shots=[];
    this.offset=0;
    this.distance=0;
    this.ring=null;
    this.checkpoint=null;
    this.result="";
    this.hero=actor(this.story&&!this.escort?JACKY:FIGHTERS[this.picks[0]],this.story?147:114);
    this.passenger=this.escort?actor(JACKY,70):this.hero;
    if(this.story){
      this.enemies=CAST.map((id,i)=>{
        const foe=actor({id},[306,421,24][i],i===2?1:-1);
        foe.wait=i*53+22;
        return foe;
      });
    }else this.enemies=[actor(FIGHTERS[this.picks[1]],366,-1)];
  }
  transfer(){
    this.scene="platform";
    this.elapsed=0;
    this.intro=65;
    this.ring=null;
    if(!this.checkpoint)this.checkpoint=[Math.max(50,this.hero.hp),Math.max(50,this.passenger.hp)];
    this.enemies=this.enemies.slice(0,2);
    // Preserve health across the cut. Reset only position, knockback and pose.
    const place=(a,x)=>{
      const hp=a.hp;
      Object.assign(a,actor(a.def,x),{hp});
    };
    place(this.hero,153);
    if(this.escort)place(this.passenger,203);
    this.enemies.forEach((e,i)=>place(e,91-i*57));
    this.shots=[];
    this.fx=[];
    this.sound("go");
  }
  finish(message,won){
    this.change("result");
    this.result=message;
    this.won=won;
    this.sound(won?"win":"lose");
  }
  tick(p1={},p2={}) {
    if(this.paused||this.mode!=="fight")return;
    if(this.hitStop>0){this.hitStop--;return}
    this.clock++;
    if(this.scene==="car")this.offset+=2.7*clamp((ARRIVAL-this.elapsed)/165,0,1);
    if(this.scene==="car"&&this.elapsed<ARRIVAL){
      const beat=this.elapsed<ARRIVAL-150?25:43;
      if(this.clock%beat===0)this.sound("rail");
    }
    if(this.story&&Math.min(this.hero.hp,this.passenger.hp)<=34&&this.clock%54===0&&!this.nextStop)this.sound("pulse");
    if(this.intro>0){
      if(this.story&&this.scene==="car"){
        this.hero.pose=this.passenger.pose="rest";
        this.enemies.forEach((a,i)=>{
          const walking=this.intro<80-i*15;
          a.pose=walking?"commute":"rest";
          if(walking)a.x+=a.facing*(i===2?.12:.38);
        });
      }
      this.intro--;
      return;
    }
    if(this.ring&&--this.ring.life<=0)this.ring=null;
    this.elapsed++;
    if(this.scene==="car"&&this.elapsed===ARRIVAL)this.sound("door");
    if(this.scene==="car"&&this.elapsed>=ARRIVAL+TRANSFER){this.transfer();return}
    if(this.scene==="platform"&&this.story&&this.elapsed===225)this.sound("door");
    this.fx=this.fx.filter(f=>{
      f.x+=f.dx;f.y+=f.dy;f.dy+=.18;
      return --f.life>0;
    });
    this.shake=Math.max(0,this.shake-1);
    if(this.nextStop){
      // A brief break in play lets riders pass through the opening doors.
      for(const a of new Set([this.hero,this.passenger,...this.enemies])){
        this.physics(a);
        a.attack=null;a.stun=0;a.warning=0;a.guard=0;
        const idx=this.enemies.indexOf(a);
        const dest=idx>=0?[364,398,28][idx]:a===this.hero?112:81;
        a.pose="rest";
        if(this.elapsed>ARRIVAL+34&&Math.abs(dest-a.x)>3){
          a.facing=Math.sign(dest-a.x);a.pose="commute";a.x+=a.facing*2.7;
        }
      }
      this.shots=[];this.ring=null;
      return;
    }

    const target=this.enemies.slice(0,2).reduce((best,e)=>Math.abs(e.x-this.hero.x)<Math.abs(best.x-this.hero.x)?e:best);
    this.player(this.hero,p1,target);
    if(this.story){
      if(this.escort)this.companion();
      this.enemies.forEach((e,i)=>this.chase(e,i));
      // Resolve in both directions to avoid piling up by the wall.
      const bodies=[this.hero,...this.enemies];
      for(let pass=0;pass<3;pass++){
        for(let i=1;i<bodies.length;i++){
          for(let j=0;j<i;j++)this.separate(bodies[i],bodies[j],i===3?24:31);
        }
      }
      if(this.scene==="platform"){
        const delta=Math.max(0,Math.min(SCROLL-this.distance,this.hero.x-258,this.passenger.x-70));
        this.distance+=delta;
        for(const a of new Set([this.hero,this.passenger,...this.enemies]))a.x=Math.max(19,a.x-delta);
        for(const item of [...this.fx,...this.shots])item.x-=delta;
        if(this.ring)this.ring.x-=delta;
      }
    } else {
      const other=this.enemies[0];
      this.player(other,this.kind===1?thinkAI(other,this.hero):p2,this.hero);
      this.separate(this.hero,other,32);
    }
    const attackers=this.story?[this.hero]:[this.hero,...this.enemies];
    for(const a of attackers){
      const move=a.attack;
      if(!move||a.pose.indexOf("atk-")!==0||move.projectile)continue;
      for(const b of a===this.hero?this.enemies:[this.hero]){
        const dist=(b.x-a.x)*a.facing;
        if(!move.hit.has(b)&&dist>=-8&&dist<move.reach*.5+19&&Math.abs(a.y-b.y)<44){
          move.hit.add(b);
          this.hit(b,a.facing,move.damage,move.knock);
        }
      }
    }
    this.shots=this.shots.filter(s=>{
      s.x+=s.dir*3.6;
      for(const b of s.owner===this.hero?this.enemies:[this.hero]){
        if(Math.abs(s.x-b.x)<19&&Math.abs(s.y-b.y+37)<31&&!s.hit.has(b)){
          s.hit.add(b);
          this.hit(b,s.dir,s.move.damage,s.move.knock);
          if(!this.story)return false;
        }
      }
      return s.x>0&&s.x<480&&--s.life>0;
    });
    const opponent=this.enemies[0];
    if(this.story){
      if(this.passenger.hp<=0||this.hero.hp<=0)this.finish("未能脱险",false);
      else if(this.scene==="platform"){
        if(this.distance>=SCROLL&&this.passenger.x>=429)this.finish(this.escort?"护送成功":"平安到家",true);
        else if(this.elapsed>=60*25)this.finish("错过出口",false);
      }
    }else if(!this.hero.hp||!opponent.hp||this.elapsed>=60*60){
      const delta=this.hero.hp-opponent.hp;
      this.finish(delta===0?"平局":delta>0?"P1 获胜":this.kind===1?"CPU 获胜":"P2 获胜",delta>0||this.kind===2);
    }
  }
  physics(a){
    a.invuln=Math.max(0,a.invuln-1);
    a.specialCooldown=Math.max(0,a.specialCooldown-1);
    a.attackCooldown=Math.max(0,a.attackCooldown-1);
    a.vy+=.31;
    a.y=Math.min(FLOOR,a.y+a.vy);
    if(a.y===FLOOR)a.vy=0;
    a.x=clamp(a.x+a.vx,19,461);
    a.vx*=.89;
    if(a.stun>0){a.stun--;a.pose="hurt";return true}
    return false;
  }
  separate(a,b,min){
    if(Math.abs(a.y-b.y)>40)return;
    const push=(min-Math.abs(a.x-b.x))/2;
    if(push<=0)return;
    const sign=a.x<=b.x?1:-1;
    a.x=clamp(a.x-push*sign,19,461);
    b.x=clamp(b.x+push*sign,19,461);
  }
  player(a,input,foe) {
    const command=input.special&&!a.specialCooldown?"special":input.heavy?"heavy":input.light?"light":null;
    if(command)a.buffer={command,ttl:6};
    else if(a.buffer&&--a.buffer.ttl<=0)a.buffer=null;
    if(this.physics(a))return;
    if(!a.attack){
      a.facing=Math.sign(foe.x-a.x)||a.facing;
      a.state=a.pose="idle";
      if(input.guard&&a.y===FLOOR){a.pose="guard";a.guard++;return}
      a.guard=0;
      const dx=Number(!!input.right)-Number(!!input.left);
      const speed=this.escort&&this.scene==="platform"&&dx===1&&this.passenger.x-a.x<42?1.25:1.82;
      a.x=clamp(a.x+dx*speed,19,461);
      if(dx){
        a.state=a.pose="walk";
        if(this.story&&!a.buffer)a.facing=dx;
      }
      if(input.jump&&a.y===FLOOR){a.vy=-6.4;this.sound("jump")}
      if(a.y<FLOOR||a.vy<0){a.state=a.pose="jump";return}
      const kind=a.buffer&&a.buffer.command;
      a.buffer=null;
      if(!kind)return;
      a.attack={...a.def.moves[kind],kind,t:0,hit:new Set()};
      a.state="atk-"+kind;
      if(kind==="special"){
        a.specialCooldown=150;
        if(this.story)a.attack.startup=6;
      }
    }
    const m=a.attack;
    m.t++;
    if(m.t<m.startup)a.pose="wind";
    else if(m.t<m.startup+m.active){
      a.pose="atk-"+m.kind;
      if(m.t===m.startup){
        this.sound(m.projectile?"wave":"swing");
        if(m.projectile&&this.story){
          this.ring={x:a.x,y:a.y-40,r:m.reach,life:20};
          for(const e of this.enemies){
            if(Math.abs(e.x-a.x)<=m.reach)this.hit(e,Math.sign(e.x-a.x)||a.facing,0,Math.max(m.knock,7));
          }
        }else if(m.projectile)this.shots.push({owner:a,x:a.x+a.facing*21,y:a.y-38,dir:a.facing,life:90,move:m,hit:new Set()});
      }
    }else{
      a.pose="idle";
      if(m.t>=m.startup+m.active+m.recovery){a.attack=null;a.state="idle"}
    }
  }
  companion(){
    const a=this.passenger;
    if(this.physics(a))return;
    const outside=this.scene==="platform";
    const dest=outside?Math.min(446,this.hero.x+85):clamp(this.hero.x-57,45,386);
    const dx=dest-a.x;
    a.pose="rest";
    if(Math.abs(dx)>4){
      a.facing=Math.sign(dx);a.pose="walk";
      a.x+=a.facing*(outside?1.32:.87);
    }
  }
  chase(a,i){
    if(this.physics(a))return;
    const h=this.hero,j=this.passenger;
    // The third figure closes in inside the car and stays aboard at the stop.
    const distant=i===2;
    const target=Math.abs(h.x-a.x)<Math.abs(j.x-a.x)+12&&h.y>FLOOR-42?h:j;
    const dx=target.x-a.x;
    a.facing=Math.sign(dx)||a.facing;
    a.pose=distant?"rest":"idle";
    if(a.wait>0){a.wait--;if(a.swing>0){a.swing--;a.pose="atk-light"}return}
    if(a.warning>0){
      a.pose="wind";
      if(--a.warning===0){
        a.wait=this.scene==="platform"?32:49;a.swing=8;
        if(Math.abs(dx)<49&&target.y>FLOOR-43){
          if(target.pose==="guard"&&target.guard<15)this.hit(a,-a.facing,0,9);
          else this.hit(target,a.facing,this.escort?13:12,4);
        }
      }
      return;
    }
    const outside=this.scene==="platform";
    if(distant&&Math.abs(dx)<52){
      a.x=clamp(a.x-a.facing*.85,19,461);
    }else if(Math.abs(dx)>(distant?62:35)){
      a.pose=distant?"commute":"walk";
      a.x+=a.facing*((outside?2.48:1.22)-i*.11);
    } else if(!distant)a.warning=outside?15:24;
    if(target!==h)this.separate(a,target,29);
  }
  hit(a,dir,damage,power){
    if(a.invuln>0)return;
    const repel=this.story&&this.enemies.includes(a);
    const block=a.pose==="guard"&&(!this.story||a.guard<98);
    if(!repel&&!block)a.hp=Math.max(0,a.hp-damage);
    if(!block){
      a.stun=repel?Math.round(20+power*3):14;
      a.invuln=repel?12:this.story?48:14;
      a.attack=null;a.warning=0;a.guard=0;
      a.state="hitstun";a.pose="hurt";a.vy=-1.5;
      if(repel){a.wait=12;a.swing=0}
    }
    a.vx=dir*power*(block ? 0.18 : repel ? 1.45 : 0.57);
    this.hitStop=block?2:4;
    this.shake=block?0:4;
    this.sound(block?"guard":"hit");
    for(let i=0;i<13;i++)this.fx.push({x:a.x-dir*11,y:a.y-40,dx:Math.random()*7-3.5,
      dy:Math.random()*6-4,life:9+Math.random()*9,c:block?"#76fff8":i%2?"#fff7ca":"#ff9825"});
  }
}
