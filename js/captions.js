// Keys match the short Chinese labels used by the game state.
const ENGLISH = {
  "夜班归途":"Night Shift", "人机对战":"Vs CPU", "双人对战":"Local 2P",
  "护送夜班乘客，或扮演 Jacky 自己脱险":"Help Jacky get home, or play as Jacky.",
  "选择一名角色，挑战电脑对手":"Pick a fighter and take on the CPU.",
  "两名玩家共用键盘，展开站台对决":"Share a keyboard for a platform duel.",
  "选择你的视角":"Choose your perspective", "选择热心乘客":"Choose a fellow rider",
  "选择你的角色":"Choose your fighter", "热心乘客":"Fellow rider",
  "挡住追击，护送 Jacky 离站":"Stay with Jacky and reach the exit.",
  "撑到开门，自己跑向出口":"Hold out, then run for the exit.",
  "饭盒":"Lunchbox","帆布袋":"Tote bag","相机":"Camera",
  "小号":"Trumpet","手杖":"Cane","单肩包":"Shoulder bag",
  "解围时大幅击退周围对手":"Your special pushes nearby opponents far back.",
  "重击能拉开较大距离":"Heavy attacks make room to move.",
  "轻击后能快速恢复移动":"Move again quickly after a light attack.",
  "解围可以覆盖更大范围":"Your special reaches a wider area.",
  "轻击距离最远":"Your light attack has the longest reach.",
  "重击的击退效果最强":"Your heavy attack has the strongest knockback.",
  "未能脱险":"Escape failed","护送成功":"Jacky reached the exit","平安到家":"Home safe",
  "错过出口":"Time ran out","平局":"Draw","P1 获胜":"Player 1 wins",
  "CPU 获胜":"CPU wins","P2 获胜":"Player 2 wins","暂停":"Paused",
  "愿每个夜班人，都能平安回家。":"May everyone working late make it home safely.",
  "留意身后，按 H 解围后继续向右跑。":"Watch behind you. Press H to make room, then head right.",
  "留意红色叹号，及时格挡或拉开距离。":"Watch for the red warning. Guard or move away.",
  "继续游戏":"Resume","重新开始":"Restart","返回主菜单":"Main menu",
  "从站台重试":"Retry from platform","再来一次":"Play again","更换视角":"Change perspective","重新选人":"Choose fighter",
  "列车停靠中   ·   乘客上下车   ·   即将转入站台":"Doors open. Riders are boarding and getting off.",
  "护住身后，陪 Jacky 向右离站  →":"Cover Jacky as you head right together →",
  "向右跑，进入绿色出口  →":"Head right to the green exit →",
  "Jacky 落在后面了，回去接应他！":"Jacky is falling behind. Go back for him!",
  "追击者靠近了   ·   H 解围":"They're closing in. Press H to make room.",
  "列车减速   ·   即将到站":"The train is slowing. Next stop ahead.",
  "按回车或轻触画面跳过":"Press Enter or tap to skip.",
  "F 推开   ·   G 击退   ·   S 格挡   ·   H 解围":"F Push   ·   G Knock back   ·   S Guard   ·   H Make room",
  "红色叹号   ·   及时按 S 格挡":"Red warning! Press S to guard.",
  "留在 Jacky 身旁，拦住靠近的人":"Stay beside Jacky and hold off the pursuers.",
  "车门还没开，保持距离":"Keep your distance until the doors open.",
  "护住刚下班的 Jacky，撑到车门打开":"Stay with Jacky until the doors open.",
  "夜班结束   ·   坚持到下一站":"Your shift is over. Hold out until the next stop.",
  "选择":"Select","确认":"Confirm","返回":"Back","移动":"Move","跳跃":"Jump","格挡":"Guard",
  "轻击":"Light","重击":"Heavy","特殊技":"Special","已暂停":"Paused",
  "站台对战":"Platform duel","列车到站":"Train arriving","坚持到车门打开":"Hold out until the doors open",
  "向右抵达出口":"Reach the exit on the right"
};

const ROSTER_TEXT = {
  jacky:["梁杰才","Jacky Liang"],
  hank:["工人汉克","Hardhat Hank"],
  connie:["摊主康妮","Cart Connie"],
  sammy:["旅客萨米","Snap Sammy"],
  tunes:["地铁乐手","Tunnel Tunes"],
  scoop:["报贩里韦拉","Scoop Rivera"],
  rita:["通勤族丽塔","Raincoat Rita"]
};

const MOVE_TEXT = {
  hank:["午休","双层饭盒","下班高峰"], connie:["快抛","集市挥击","街头集市"],
  sammy:["背带轻拍","镜头重击","闪光灯"], tunes:["弱音轻击","铜管强音","即兴独奏"],
  scoop:["点步","人行横道","绿灯通行"], rita:["侧步","甩包","顺风"]
};
