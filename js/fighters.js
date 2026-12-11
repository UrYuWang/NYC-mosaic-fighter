/** NYC mosaic fighter roster — props drive every attack. */

const FIGHTERS = [
  {
    id: "hank",
    name: "Hardhat Hank",
    prop: "饭盒",
    moves: {
      light: { name: "Lunch Break", damage: 8, startup: 9, active: 4, recovery: 10, reach: 58, knock: 3.2 },
      heavy: { name: "Double Stack", damage: 16, startup: 22, active: 6, recovery: 18, reach: 78, knock: 6.5 },
      special: { name: "Rush Hour", damage: 22, startup: 18, active: 10, recovery: 22, reach: 92, knock: 8, projectile: true },
    },
  },
  {
    id: "connie",
    name: "Cart Connie",
    prop: "帆布袋",
    moves: {
      light: { name: "Quick Toss", damage: 7, startup: 12, active: 5, recovery: 9, reach: 62, knock: 2.8 },
      heavy: { name: "Market Swing", damage: 18, startup: 24, active: 7, recovery: 20, reach: 70, knock: 7.2 },
      special: { name: "Street Fair", damage: 14, startup: 16, active: 14, recovery: 18, reach: 110, knock: 4.5, projectile: true },
    },
  },
  {
    id: "sammy",
    name: "Snap Sammy",
    prop: "相机",
    moves: {
      light: { name: "Strap Slap", damage: 6, startup: 10, active: 4, recovery: 8, reach: 66, knock: 2.4 },
      heavy: { name: "Lens Bash", damage: 15, startup: 20, active: 5, recovery: 16, reach: 54, knock: 5.8 },
      special: { name: "Flash Pop", damage: 12, startup: 14, active: 8, recovery: 20, reach: 100, knock: 5, projectile: true },
    },
  },
  {
    id: "tunes",
    name: "Tunnel Tunes",
    prop: "小号",
    moves: {
      light: { name: "Mute Jab", damage: 7, startup: 11, active: 4, recovery: 10, reach: 60, knock: 2.6 },
      heavy: { name: "Brass Blow", damage: 17, startup: 21, active: 6, recovery: 17, reach: 74, knock: 6.8 },
      special: { name: "Screaming Solo", damage: 20, startup: 20, active: 12, recovery: 24, reach: 120, knock: 7.5, projectile: true },
    },
  },
  {
    id: "scoop",
    name: "Scoop Rivera",
    prop: "手杖",
    moves: {
      light: { name: "Tap Step", damage: 6, startup: 9, active: 4, recovery: 8, reach: 77, knock: 2.2 },
      heavy: { name: "Crosswalk", damage: 14, startup: 18, active: 6, recovery: 15, reach: 92, knock: 5.5 },
      special: { name: "Green Light", damage: 11, startup: 15, active: 16, recovery: 18, reach: 130, knock: 3.8, projectile: true },
    },
  },
  {
    id: "rita",
    name: "Raincoat Rita",
    prop: "单肩包",
    moves: {
      light: { name: "Side Step", damage: 8, startup: 13, active: 4, recovery: 11, reach: 68, knock: 3 },
      heavy: { name: "Bag Swing", damage: 16, startup: 23, active: 7, recovery: 19, reach: 76, knock: 8.4 },
      special: { name: "Tailwind", damage: 13, startup: 17, active: 10, recovery: 20, reach: 88, knock: 5.5, projectile: true },
    },
  },
];
