/** Use the same distance units as the active hit boxes. */
function thinkAI(self, foe, rng = Math.random) {
  if(!["idle","walk","jump"].includes(self.state))return {};
  const dx=foe.x-self.x,dist=Math.abs(dx);
  const input={left:dx< -33,right:dx>33};
  if(foe.attack&&dist<58&&rng()<.24)input.guard=true;
  if(!self.specialCooldown&&dist>88&&dist<210&&rng()<.014)input.special=true;
  if(dist<self.def.moves.heavy.reach/2+13&&rng()<.038)input.heavy=true;
  else if(dist<self.def.moves.light.reach/2+11&&rng()<.048)input.light=true;
  return input;
}
