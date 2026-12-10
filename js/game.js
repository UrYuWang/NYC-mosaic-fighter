import { FIGHTERS } from "./fighters.js";
import { readPlayer, anyConfirm, clearKeys, isDown } from "./input.js";
import { thinkAI } from "./ai.js";
import {
  drawSubwayBackground,
  drawMosaicGrid,
  makeFighterGrid,
  drawPropExtension,
  drawTile,
} from "./mosaic.js";

const W = 960;
const H = 540;
const GROUND = 390;
const GRAVITY = 0.55;
const MOVE_SPEED = 3.4;
const JUMP_V = -11.5;

const MODES = {
  TITLE: "title",
  SELECT: "select",
  FIGHT: "fight",
  RESULT: "result",
};

export class Game {
  constructor(canvas, hud) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.hud = hud;
    this.mode = MODES.TITLE;
    this.t = 0;
    this.vsAI = true;
    this.selectIndex = [0, 1];
    this.selectSide = 0;
    this.locked = [false, false];
    this.players = [null, null];
    this.projectiles = [];
    this.particles = [];
    this.roundFlash = 0;
    this.roundText = "";
    this.winner = null;
    this.titlePulse = 0;
    this.hitStop = 0;
    this.announce = 0;

    canvas.addEventListener("click", (e) => this.onClick(e));
  }

  start() {
    requestAnimationFrame((ts) => this.loop(ts));
  }

  loop(ts) {
    const dt = Math.min(32, ts - (this._last || ts));
    this._last = ts;
    this.t += dt;
    if (this.hitStop > 0) this.hitStop -= dt;
    else this.update(dt);
    this.draw();
    requestAnimationFrame((t2) => this.loop(t2));
  }

  onClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    if (this.mode === MODES.TITLE) {
      if (y > 300 && y < 350) {
        this.vsAI = x < W / 2;
        this.enterSelect();
      }
    } else if (this.mode === MODES.SELECT) {
      const cardW = 130;
      const startX = (W - FIGHTERS.length * cardW) / 2;
      FIGHTERS.forEach((f, i) => {
        const cx = startX + i * cardW + 10;
        if (x >= cx && x <= cx + 110 && y >= 160 && y <= 320) {
          this.selectIndex[this.selectSide] = i;
        }
      });
    }
  }

  enterSelect() {
    this.mode = MODES.SELECT;
    this.selectSide = 0;
    this.locked = [false, this.vsAI];
    this.selectIndex = [0, Math.min(1, FIGHTERS.length - 1)];
    this.hud.root.hidden = true;
    clearKeys();
  }

  startFight() {
    const f1 = FIGHTERS[this.selectIndex[0]];
    const f2 = FIGHTERS[this.selectIndex[1]];
    this.players = [
      this.makeFighterEntity(f1, 220, 1),
      this.makeFighterEntity(f2, 740, -1),
    ];
    this.projectiles = [];
    this.particles = [];
    this.winner = null;
    this.mode = MODES.FIGHT;
    this.roundText = "FIGHT!";
    this.roundFlash = 900;
    this.announce = 900;
    this.hud.root.hidden = false;
    this.hud.p1Name.textContent = f1.name;
    this.hud.p2Name.textContent = f2.name + (this.vsAI ? " (AI)" : "");
    this.syncHud();
    clearKeys();
  }

  makeFighterEntity(def, x, facing) {
    return {
      def,
      x,
      y: GROUND,
      vx: 0,
      vy: 0,
      facing,
      hp: 100,
      maxHp: 100,
      state: "idle",
      stateTime: 0,
      attack: null,
      attackCooldown: 0,
      specialCooldown: 0,
      invuln: 0,
      hitThisMove: false,
      pose: "idle",
    };
  }

  update(dt) {
    if (this.mode === MODES.TITLE) {
      this.titlePulse += dt;
      if (isDown("Digit2") && !this._prevDigit2) {
        this.vsAI = false;
        this.enterSelect();
      } else if ((isDown("Digit1") || anyConfirm()) && !this._prevTitleConfirm) {
        this.vsAI = true;
        this.enterSelect();
      }
      this._prevDigit2 = isDown("Digit2");
      this._prevTitleConfirm = isDown("Digit1") || anyConfirm();
      return;
    }

    if (this.mode === MODES.SELECT) {
      this.updateSelect();
      return;
    }

    if (this.mode === MODES.RESULT) {
      if (anyConfirm()) {
        this.enterSelect();
      }
      return;
    }

    if (this.mode === MODES.FIGHT) {
      if (this.announce > 0) {
        this.announce -= dt;
        this.roundFlash = Math.max(0, this.roundFlash - dt);
        return;
      }
      this.roundFlash = Math.max(0, this.roundFlash - dt);
      this.updateFight(dt);
    }
  }

  updateSelect() {
    const side = this.selectSide;
    const left = isDown("ArrowLeft") || isDown("KeyA");
    const right = isDown("ArrowRight") || isDown("KeyD");
    const confirm = anyConfirm() || isDown("KeyF") || isDown("KeyJ");

    if (!this.locked[side]) {
      if (left && !this._prevLeft) this._nudgeSelect(side, -1);
      if (right && !this._prevRight) this._nudgeSelect(side, 1);
      if (confirm && !this._prevConfirm) {
        this.locked[side] = true;
        if (this.vsAI) {
          this.selectIndex[1] = (this.selectIndex[0] + 1 + Math.floor(Math.random() * (FIGHTERS.length - 1))) % FIGHTERS.length;
          if (this.selectIndex[1] === this.selectIndex[0]) {
            this.selectIndex[1] = (this.selectIndex[0] + 1) % FIGHTERS.length;
          }
          this.locked[1] = true;
          this._prevLeft = left;
          this._prevRight = right;
          this._prevConfirm = confirm;
          this.startFight();
          return;
        }
        if (this.locked[0] && this.locked[1]) {
          this._prevLeft = left;
          this._prevRight = right;
          this._prevConfirm = confirm;
          this.startFight();
          return;
        }
        this.selectSide = 1;
      }
    }
    this._prevLeft = left;
    this._prevRight = right;
    this._prevConfirm = confirm;
  }

  _nudgeSelect(side, dir) {
    if (this._nudgeCool && this.t - this._nudgeCool < 160) return;
    this._nudgeCool = this.t;
    const n = FIGHTERS.length;
    this.selectIndex[side] = (this.selectIndex[side] + dir + n) % n;
  }

  updateFight(dt) {
    const frames = dt / 16.67;
    let i1 = readPlayer("p1");
    let i2 = this.vsAI
      ? thinkAI(this.players[1], this.players[0])
      : readPlayer("p2");

    this.stepFighter(this.players[0], i1, frames);
    this.stepFighter(this.players[1], i2, frames);
    this.resolveFacing();
    this.resolveAttacks();
    this.updateProjectiles(frames);
    this.updateParticles(frames);
    this.syncHud();

    if (this.players[0].hp <= 0 || this.players[1].hp <= 0) {
      const p1dead = this.players[0].hp <= 0;
      const p2dead = this.players[1].hp <= 0;
      if (p1dead && p2dead) this.winner = "draw";
      else if (p2dead) this.winner = 0;
      else this.winner = 1;
      this.mode = MODES.RESULT;
      this.roundText = this.winner === "draw" ? "DOUBLE KO" : "K.O.";
      this.roundFlash = 1200;
      this.hud.round.textContent = "KO";
    }
  }

  stepFighter(p, input, frames) {
    p.attackCooldown = Math.max(0, p.attackCooldown - frames);
    p.specialCooldown = Math.max(0, p.specialCooldown - frames);
    p.invuln = Math.max(0, p.invuln - frames);
    p.stateTime += frames;

    if (p.state === "hitstun") {
      p.pose = "hurt";
      p.x += p.vx * frames;
      p.vx *= 0.9;
      if (p.stateTime > 14) {
        p.state = "idle";
        p.vx = 0;
      }
      this.applyPhysics(p, frames);
      return;
    }

    if (p.state.startsWith("atk")) {
      this.advanceAttack(p, frames);
      this.applyPhysics(p, frames);
      return;
    }

    // movement
    let moving = false;
    if (input.left) {
      p.vx = -MOVE_SPEED;
      moving = true;
    } else if (input.right) {
      p.vx = MOVE_SPEED;
      moving = true;
    } else {
      p.vx = 0;
    }

    if (input.jump && p.y >= GROUND - 0.1) {
      p.vy = JUMP_V;
      p.state = "jump";
      p.pose = "jump";
    }

    if (p.y < GROUND - 0.1) {
      p.pose = "jump";
      p.state = "jump";
    } else if (moving) {
      p.state = "walk";
      p.pose = "walk";
    } else {
      p.state = "idle";
      p.pose = "idle";
    }

    // attacks
    if (p.attackCooldown <= 0 && p.y >= GROUND - 0.1) {
      if (input.special && p.specialCooldown <= 0) {
        this.beginAttack(p, "special");
      } else if (input.heavy) {
        this.beginAttack(p, "heavy");
      } else if (input.light) {
        this.beginAttack(p, "light");
      }
    }

    p.x += p.vx * frames;
    this.applyPhysics(p, frames);
    p.x = Math.max(60, Math.min(W - 60, p.x));
  }

  beginAttack(p, kind) {
    const move = p.def.moves[kind];
    p.state = `atk-${kind}`;
    p.stateTime = 0;
    p.attack = { kind, ...move, phase: "startup" };
    p.hitThisMove = false;
    p.pose = `atk-${kind === "light" ? "light" : kind === "heavy" ? "heavy" : "special"}`;
    p.vx = 0;
    if (kind === "special") p.specialCooldown = 90;
    p.attackCooldown = 8;
  }

  advanceAttack(p, frames) {
    const a = p.attack;
    if (!a) {
      p.state = "idle";
      return;
    }
    const t = p.stateTime;
    if (t < a.startup) {
      a.phase = "startup";
    } else if (t < a.startup + a.active) {
      a.phase = "active";
      if (a.projectile && !a.spawned) {
        a.spawned = true;
        this.spawnProjectile(p, a);
      }
    } else if (t < a.startup + a.active + a.recovery) {
      a.phase = "recovery";
    } else {
      p.state = "idle";
      p.attack = null;
      p.pose = "idle";
    }
  }

  spawnProjectile(p, a) {
    this.projectiles.push({
      x: p.x + p.facing * 50,
      y: p.y - 70,
      vx: p.facing * (a.kind === "special" ? 5.5 : 4.2),
      life: 70,
      damage: Math.max(8, a.damage - 4),
      knock: a.knock * 0.7,
      owner: p,
      color: p.def.colors.accent,
      prop: p.def.colors.prop,
    });
  }

  resolveFacing() {
    const [a, b] = this.players;
    if (a.x <= b.x) {
      a.facing = 1;
      b.facing = -1;
    } else {
      a.facing = -1;
      b.facing = 1;
    }
  }

  resolveAttacks() {
    const [a, b] = this.players;
    this.tryHit(a, b);
    this.tryHit(b, a);
  }

  tryHit(attacker, defender) {
    const atk = attacker.attack;
    if (!atk || atk.phase !== "active" || atk.projectile || attacker.hitThisMove) return;
    if (defender.invuln > 0) return;

    const reach = atk.reach;
    const ax = attacker.x + attacker.facing * (30 + reach * 0.5);
    const dx = Math.abs(defender.x - ax);
    const dy = Math.abs((defender.y - 60) - (attacker.y - 60));
    const inReach =
      Math.sign(defender.x - attacker.x) === attacker.facing ||
      Math.abs(defender.x - attacker.x) < 40;
    if (inReach && dx < reach * 0.65 && dy < 90) {
      attacker.hitThisMove = true;
      this.applyHit(defender, attacker, atk.damage, atk.knock);
    }
  }

  applyHit(defender, attacker, damage, knock) {
    defender.hp = Math.max(0, defender.hp - damage);
    defender.state = "hitstun";
    defender.stateTime = 0;
    defender.attack = null;
    defender.vx = attacker.facing * knock;
    defender.vy = -2.2;
    defender.invuln = 10;
    this.hitStop = 60;
    this.burst(defender.x, defender.y - 70, attacker.def.colors.accent);
    this.hud.round.textContent = "HIT";
  }

  updateProjectiles(frames) {
    const next = [];
    for (const pr of this.projectiles) {
      pr.x += pr.vx * frames;
      pr.life -= frames;
      const foe = this.players.find((p) => p !== pr.owner);
      if (foe && foe.invuln <= 0) {
        if (Math.abs(foe.x - pr.x) < 36 && Math.abs(foe.y - 70 - pr.y) < 50) {
          this.applyHit(foe, pr.owner, pr.damage, pr.knock);
          this.burst(pr.x, pr.y, pr.color);
          continue;
        }
      }
      if (pr.life > 0 && pr.x > -40 && pr.x < W + 40) next.push(pr);
    }
    this.projectiles = next;
  }

  burst(x, y, color) {
    for (let i = 0; i < 10; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6 - 1,
        life: 20 + Math.random() * 15,
        color,
        s: 6 + Math.random() * 6,
      });
    }
  }

  updateParticles(frames) {
    this.particles = this.particles
      .map((p) => ({
        ...p,
        x: p.x + p.vx * frames,
        y: p.y + p.vy * frames,
        life: p.life - frames,
      }))
      .filter((p) => p.life > 0);
  }

  applyPhysics(p, frames) {
    p.vy += GRAVITY * frames;
    p.y += p.vy * frames;
    if (p.y >= GROUND) {
      p.y = GROUND;
      p.vy = 0;
    }
  }

  syncHud() {
    if (!this.players[0]) return;
    const p1 = Math.max(0, this.players[0].hp);
    const p2 = Math.max(0, this.players[1].hp);
    this.hud.p1Hp.style.width = `${p1}%`;
    this.hud.p2Hp.style.width = `${p2}%`;
    if (this.mode === MODES.FIGHT && this.announce <= 0 && this.winner == null) {
      this.hud.round.textContent = "FIGHT";
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, W, H);
    drawSubwayBackground(ctx, W, H, this.t);

    if (this.mode === MODES.TITLE) this.drawTitle(ctx);
    else if (this.mode === MODES.SELECT) this.drawSelect(ctx);
    else {
      this.drawArena(ctx);
      if (this.mode === MODES.RESULT) this.drawResult(ctx);
    }

    if (this.roundFlash > 0 && (this.mode === MODES.FIGHT || this.mode === MODES.RESULT)) {
      ctx.fillStyle = `rgba(224,180,74,${Math.min(1, this.roundFlash / 400) * 0.9})`;
      ctx.font = "700 64px 'Bebas Neue', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(this.roundText, W / 2, H * 0.42);
    }
  }

  drawTitle(ctx) {
    // mosaic banner
    for (let x = 80; x < W - 80; x += 16) {
      for (let y = 110; y < 190; y += 16) {
        const c = ((x + y) / 16) % 2 ? "#d6452f" : "#1f6f8b";
        drawTile(ctx, x, y, 16, 16, c, 1.2);
      }
    }
    ctx.fillStyle = "#e8e2d4";
    ctx.font = "400 56px 'Bebas Neue', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("NYC MOSAIC FIGHTER", W / 2, 165);

    ctx.fillStyle = "rgba(18,22,30,0.72)";
    ctx.fillRect(W / 2 - 260, 250, 520, 140);
    ctx.strokeStyle = "#e0b44a";
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 260, 250, 520, 140);

    const pulse = 0.75 + Math.sin(this.titlePulse * 0.006) * 0.25;
    ctx.fillStyle = `rgba(232,226,212,${pulse})`;
    ctx.font = "600 22px 'IBM Plex Sans', sans-serif";
    ctx.fillText("Click left: 1P vs AI    ·    Click right: 2P Local", W / 2, 300);
    ctx.font = "400 16px 'IBM Plex Sans', sans-serif";
    ctx.fillStyle = "#c9b896";
    ctx.fillText("Press 1 (vs AI) or 2 (local) · Enter to start", W / 2, 340);
    ctx.fillText("Mosaic tiles. Prop weapons. Under 14th Street.", W / 2, 370);

    // mini mosaic fighters preview
    FIGHTERS.slice(0, 6).forEach((f, i) => {
      const grid = makeFighterGrid(f.colors, "idle");
      drawMosaicGrid(ctx, 90 + i * 140, 410, 5, grid, 1);
    });
  }

  drawSelect(ctx) {
    ctx.fillStyle = "rgba(10,12,16,0.55)";
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "#e0b44a";
    ctx.font = "400 40px 'Bebas Neue', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CHOOSE YOUR FIGHTER", W / 2, 70);

    const who = this.vsAI
      ? "Player 1 — A/D or click · F / Enter to lock (AI opponent)"
      : `P${this.selectSide + 1} selecting — arrows/A-D · confirm to lock`;
    ctx.fillStyle = "#e8e2d4";
    ctx.font = "600 16px 'IBM Plex Sans', sans-serif";
    ctx.fillText(who, W / 2, 108);
    ctx.fillText(this.vsAI ? "Mode: 1P vs AI" : "Mode: 2P Local", W / 2, 132);

    const cardW = 140;
    const startX = (W - FIGHTERS.length * cardW) / 2;

    FIGHTERS.forEach((f, i) => {
      const x = startX + i * cardW;
      const selected =
        i === this.selectIndex[0] || i === this.selectIndex[1];
      const mine = i === this.selectIndex[this.selectSide];
      ctx.fillStyle = mine ? "rgba(214,69,47,0.35)" : selected ? "rgba(31,111,139,0.3)" : "rgba(20,24,32,0.7)";
      ctx.fillRect(x + 6, 150, cardW - 12, 220);
      ctx.strokeStyle = mine ? "#d6452f" : selected ? "#1f6f8b" : "#5a6578";
      ctx.lineWidth = mine ? 3 : 1.5;
      ctx.strokeRect(x + 6, 150, cardW - 12, 220);

      const grid = makeFighterGrid(f.colors, mine ? "atk-light" : "idle", mine ? 40 : 0);
      drawMosaicGrid(ctx, x + 28, 168, 7, grid, 1);

      ctx.fillStyle = "#e8e2d4";
      ctx.font = "400 18px 'Bebas Neue', sans-serif";
      ctx.fillText(f.name.split(" ").pop(), x + cardW / 2, 330);
      ctx.font = "600 11px 'IBM Plex Sans', sans-serif";
      ctx.fillStyle = "#c9b896";
      ctx.fillText(f.prop, x + cardW / 2, 350);
    });

    const f = FIGHTERS[this.selectIndex[this.selectSide]];
    ctx.fillStyle = "rgba(18,22,30,0.8)";
    ctx.fillRect(80, 400, W - 160, 100);
    ctx.fillStyle = "#e0b44a";
    ctx.font = "400 28px 'Bebas Neue', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(f.name, 110, 440);
    ctx.fillStyle = "#e8e2d4";
    ctx.font = "600 14px 'IBM Plex Sans', sans-serif";
    ctx.fillText(`${f.title} · Prop: ${f.prop}`, 110, 465);
    ctx.fillText(
      `Light: ${f.moves.light.name} · Heavy: ${f.moves.heavy.name} · Special: ${f.moves.special.name}`,
      110,
      488
    );

    if (this.locked[0]) {
      ctx.fillStyle = "#d6452f";
      ctx.font = "400 20px 'Bebas Neue', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("P1 READY", 200, 80);
    }
    if (this.locked[1] && !this.vsAI) {
      ctx.fillStyle = "#1f6f8b";
      ctx.fillText("P2 READY", W - 200, 80);
    }
  }

  drawArena(ctx) {
    for (const p of this.players) {
      this.drawFighter(ctx, p);
    }
    for (const pr of this.projectiles) {
      const tiles = 4;
      for (let i = 0; i < tiles; i++) {
        drawTile(ctx, pr.x + i * 8 * Math.sign(pr.vx), pr.y, 10, 10, i % 2 ? pr.color : pr.prop, 1);
      }
    }
    for (const pt of this.particles) {
      drawTile(ctx, pt.x, pt.y, pt.s, pt.s, pt.color, 0.8);
    }

    // stage floor shadow
    for (const p of this.players) {
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.beginPath();
      ctx.ellipse(p.x, GROUND + 8, 34, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawFighter(ctx, p) {
    const cell = 8;
    const reach =
      p.attack && p.attack.phase === "active" && !p.attack.projectile
        ? p.attack.reach * 0.35
        : 0;
    const grid = makeFighterGrid(p.def.colors, p.pose, reach);
    const gw = grid[0].length * cell;
    const gh = grid.length * cell;
    const ox = p.x - gw / 2;
    const oy = p.y - gh;

    // active hurt flash
    if (p.state === "hitstun" && Math.floor(this.t / 40) % 2 === 0) {
      ctx.globalAlpha = 0.7;
    }
    drawMosaicGrid(ctx, ox, oy, cell, grid, p.facing);
    ctx.globalAlpha = 1;

    if (p.attack && p.attack.phase !== "recovery") {
      const handX = p.x + p.facing * 36;
      const handY = p.y - 72;
      const len =
        p.attack.phase === "active"
          ? p.attack.reach * 0.45
          : p.attack.reach * 0.2;
      if (!p.attack.projectile) {
        drawPropExtension(
          ctx,
          handX,
          handY,
          p.facing,
          p.attack.kind === "special" ? p.def.colors.accent : p.def.colors.prop,
          len,
          p.attack.kind === "heavy" ? -0.4 : p.attack.kind === "special" ? -0.15 : 0.1
        );
      }
    }

    // nameplate
    ctx.fillStyle = "rgba(18,22,30,0.7)";
    ctx.fillRect(p.x - 48, p.y + 12, 96, 18);
    ctx.fillStyle = "#e8e2d4";
    ctx.font = "600 11px 'IBM Plex Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(p.def.prop, p.x, p.y + 25);
  }

  drawResult(ctx) {
    ctx.fillStyle = "rgba(8,10,16,0.55)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#e0b44a";
    ctx.font = "400 72px 'Bebas Neue', sans-serif";
    ctx.textAlign = "center";
    let msg = "DRAW";
    if (this.winner === 0) msg = `${this.players[0].def.name} WINS`;
    if (this.winner === 1) msg = `${this.players[1].def.name} WINS`;
    ctx.fillText(msg, W / 2, H * 0.5);
    ctx.fillStyle = "#e8e2d4";
    ctx.font = "600 18px 'IBM Plex Sans', sans-serif";
    ctx.fillText("Press Enter / Space for character select", W / 2, H * 0.5 + 48);
  }
}

export { FIGHTERS, MODES };
