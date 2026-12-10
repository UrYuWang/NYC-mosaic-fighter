/** Simple reactive AI for 1P mode. */

export function thinkAI(self, foe, rng = Math.random) {
  const dx = foe.x - self.x;
  const dist = Math.abs(dx);
  const toward = Math.sign(dx) || 1;
  const input = {
    left: false,
    right: false,
    jump: false,
    light: false,
    heavy: false,
    special: false,
  };

  if (self.state !== "idle" && self.state !== "walk" && self.state !== "jump") {
    return input;
  }

  // Face and approach / retreat
  if (dist > 95) {
    if (toward < 0) input.left = true;
    else input.right = true;
  } else if (dist < 48 && rng() < 0.35) {
    if (toward < 0) input.right = true;
    else input.left = true;
  } else if (dist > 70) {
    if (toward < 0) input.left = true;
    else input.right = true;
  }

  if (foe.state.startsWith("atk") && dist < 90 && rng() < 0.2) {
    input.jump = true;
  }

  if (self.attackCooldown <= 0) {
    if (dist < 72 && rng() < 0.07) input.heavy = true;
    else if (dist < 85 && rng() < 0.12) input.light = true;
    else if (dist > 80 && dist < 150 && self.specialCooldown <= 0 && rng() < 0.05) {
      input.special = true;
    }
  }

  return input;
}
