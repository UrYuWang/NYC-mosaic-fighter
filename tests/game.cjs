// Dependency-free deterministic tests. Run with node tests/game.cjs.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");
const project = path.join(__dirname, "..");
const context = vm.createContext({});
for (const name of ["fighters", "ai", "game", "render"]) {
  const filename = path.join(project, "js", name + ".js");
  vm.runInContext(fs.readFileSync(filename, "utf8"), context, { filename });
}
const { Game, FIGHTERS, choices, ARRIVAL, SCROLL } = vm.runInContext(
  "({ Game, FIGHTERS, choices, ARRIVAL, SCROLL })", context
);
let total = 0;
function test(label, run) {
  run();
  console.log("PASS", label);
  total++;
}

function story(escort = -1, sound) {
  const game = new Game(sound);
  game.choose(0);
  game.choose(escort < 0 ? 0 : 1);
  if (escort >= 0) game.choose(escort);
  return game;
}

for (let i = -1; i < FIGHTERS.length; i++) {
  test("D train → station → exit with " + (i < 0 ? "Jacky" : FIGHTERS[i].name), () => {
    const cues = [];
    const g = story(i, cue => cues.push(cue));
    assert.strictEqual(g.enemies.length, 3);
    let sawOpen = false, sawClose = false, wasOnPlatform = false, trainOffset = 0;
    for (let t = 0; t < 3600 && g.mode === "fight"; t++) {
      const gap = Math.min(...g.enemies.slice(0, 2).map(e => Math.abs(g.hero.x - e.x)));
      g.tick(g.scene === "car" ? { light: true, special: true } :
        { right: true, light: gap < 46, special: gap < 65 });
      if (g.nextStop) {
        if (!trainOffset) trainOffset = g.offset;
        assert.strictEqual(trainOffset, g.offset);
        if (g.open === 1) sawOpen = true;
      }
      if (g.scene === "platform") {
        wasOnPlatform = true;
        assert.deepStrictEqual(Array.from(g.enemies, e => e.def.id), ["red", "coat"]);
        if (g.open === 0) sawClose = true;
      }
      for (const actor of [g.hero, g.passenger, ...g.enemies]) {
        assert(actor.x >= 19 && actor.x <= 461 && Number.isFinite(actor.y));
      }
    }
    assert(sawOpen && sawClose && wasOnPlatform && trainOffset > 0);
    assert(cues.includes("rail") && cues.includes("door"));
    assert.strictEqual(g.distance, SCROLL);
    assert.strictEqual(g.mode, "result");
    assert(g.won && g.passenger.hp > 0 && g.passenger.x >= 429);
  });
}

test("Idle play fails, then retry resets the whole car", () => {
  const g = story();
  for (let i = 0; i < 1600; i++) g.tick();
  assert.strictEqual(g.mode,"result");
  assert(!g.won && !g.retryStop);
  g.choose(0);
  assert.strictEqual(g.hero.hp, 100);
  assert.strictEqual(g.elapsed, 0);
});

test("Door motion starts only when the train is stopped", () => {
  const g = story();
  g.intro = 0;
  g.elapsed = ARRIVAL - 2;
  g.tick();
  assert.strictEqual(g.open, 0);
  for (let t = 0; t < 23; t++) g.tick();
  assert(g.open > 0 && g.open < 1);
});

test("Station checkpoint restores both players and clears transient state", () => {
  const g = story(5);
  g.hero.hp = 76;
  g.passenger.hp = 20;
  g.transfer();
  g.intro = 0;
  g.distance = 143;
  g.passenger.hp = 0;
  g.tick();
  assert(g.retryStop);
  g.choose(0);
  assert.strictEqual(g.scene, "platform");
  assert.strictEqual(g.hero.hp, 76);
  assert.strictEqual(g.passenger.hp, 50);
  assert.strictEqual(g.distance, 0);
  assert.strictEqual(g.enemies.length, 2);
  assert.strictEqual(g.mode, "fight");
});

test("Pause freezes the simulation, then allows returning to title", () => {
  const g = story();
  g.back();
  const snapshot = JSON.stringify(g);
  g.tick({ right: true });
  assert.strictEqual(JSON.stringify(g), snapshot);
  g.choose(0);
  g.tick();
  assert(g.clock > 0);
  g.back();
  g.choose(2);
  assert.strictEqual(g.mode, "title");
});

test("Local versus accepts independent input, blocks, and resolves a KO", () => {
  const g = new Game();
  g.choose(2);
  g.choose(0);
  g.choose(4);
  assert.strictEqual(g.mode, "fight");
  g.intro = 0;
  for (let t = 0; t < 58; t++) g.tick({ right: true }, { left: true });
  assert(g.enemies[0].x - g.hero.x < 48);
  for (let t = 0; t < 20; t++) g.tick({ light: true }, { guard: true });
  assert.strictEqual(g.enemies[0].hp, 100);
  for (let t = 0; t < 1500 && g.mode === "fight"; t++) {
    g.tick({ right: true, light: g.enemies[0].x - g.hero.x < 46 });
  }
  assert.strictEqual(g.enemies[0].hp, 0);
  assert.strictEqual(g.mode, "result");
});

test("CPU closes to attack range and can finish a round", () => {
  vm.runInContext("Math.random = () => 0.01", context);
  const g = new Game();
  g.choose(1);
  g.choose(5);
  for (let t = 0; t < 3900 && g.mode === "fight"; t++) g.tick();
  assert.strictEqual(g.hero.hp, 0);
  assert.strictEqual(g.mode, "result");
});

test("Menu rectangles and keyboard options agree", () => {
  const g = new Game();
  function layout() {
    const boxes = choices(g);
    assert.strictEqual(boxes.length, g.options);
    for (const [x,y,w,h] of boxes) assert(x>=0 && x+w<=480 && y>=0 && y+h<=270);
  }
  layout();
  g.choose(0);
  layout();
  g.choose(1);
  layout();
  g.choose(2);
  g.back();
  layout();
});
console.log(total + " tests passed");
