const DOWN = new Set();

const BINDINGS = {
  p1: {
    left: ["KeyA"],
    right: ["KeyD"],
    jump: ["KeyW"],
    light: ["KeyF"],
    heavy: ["KeyG"],
    special: ["KeyH"],
  },
  p2: {
    left: ["ArrowLeft"],
    right: ["ArrowRight"],
    jump: ["ArrowUp"],
    light: ["KeyJ"],
    heavy: ["KeyK"],
    special: ["KeyL"],
  },
};

window.addEventListener("keydown", (e) => {
  DOWN.add(e.code);
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
    e.preventDefault();
  }
});

window.addEventListener("keyup", (e) => {
  DOWN.delete(e.code);
});

window.addEventListener("blur", () => DOWN.clear());

export function isDown(code) {
  return DOWN.has(code);
}

export function readPlayer(which) {
  const b = BINDINGS[which];
  return {
    left: b.left.some(isDown),
    right: b.right.some(isDown),
    jump: b.jump.some(isDown),
    light: b.light.some(isDown),
    heavy: b.heavy.some(isDown),
    special: b.special.some(isDown),
  };
}

export function anyConfirm() {
  return isDown("Enter") || isDown("Space") || isDown("KeyZ");
}

export function clearKeys() {
  DOWN.clear();
}
