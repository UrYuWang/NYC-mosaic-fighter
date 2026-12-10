/** NYC mosaic fighter roster — props drive every attack. */

export const FIGHTERS = [
  {
    id: "hank",
    name: "Hardhat Hank",
    title: "Construction",
    prop: "Wrench",
    colors: {
      skin: "#d4a574",
      shirt: "#f0a020",
      pants: "#3d4a5c",
      accent: "#c9a227",
      prop: "#8a9098",
      hat: "#f5c542",
    },
    moves: {
      light: { name: "Wrench Tap", damage: 8, range: 14, active: 4, recovery: 10, reach: 58, knock: 3.2 },
      heavy: { name: "Pipe Swing", damage: 16, startup: 22, active: 6, recovery: 18, reach: 78, knock: 6.5 },
      special: { name: "Bolt Storm", damage: 22, startup: 18, active: 10, recovery: 22, reach: 92, knock: 8, projectile: true },
    },
  },
  {
    id: "connie",
    name: "Cart Connie",
    title: "Street Vendor",
    prop: "Hot-dog tongs",
    colors: {
      skin: "#8d5524",
      shirt: "#e8483a",
      pants: "#2f2a28",
      accent: "#f4d35e",
      prop: "#6e757c",
      hat: "#1f6f8b",
    },
    moves: {
      light: { name: "Tong Pinch", damage: 7, startup: 12, active: 5, recovery: 9, reach: 62, knock: 2.8 },
      heavy: { name: "Cart Slam", damage: 18, startup: 24, active: 7, recovery: 20, reach: 70, knock: 7.2 },
      special: { name: "Mustard Mist", damage: 14, startup: 16, active: 14, recovery: 18, reach: 110, knock: 4.5, projectile: true },
    },
  },
  {
    id: "sammy",
    name: "Snap Sammy",
    title: "Tourist",
    prop: "Camera strap",
    colors: {
      skin: "#f0c8a0",
      shirt: "#4aa3c7",
      pants: "#c45c26",
      accent: "#fff4d6",
      prop: "#22262e",
      hat: "#e8e8e8",
    },
    moves: {
      light: { name: "Strap Slap", damage: 6, startup: 10, active: 4, recovery: 8, reach: 66, knock: 2.4 },
      heavy: { name: "Lens Bash", damage: 15, startup: 20, active: 5, recovery: 16, reach: 54, knock: 5.8 },
      special: { name: "Flash Pop", damage: 12, startup: 14, active: 8, recovery: 20, reach: 100, knock: 5, projectile: true },
    },
  },
  {
    id: "tunes",
    name: "Tunnel Tunes",
    title: "Subway Musician",
    prop: "Trumpet",
    colors: {
      skin: "#5c3a21",
      shirt: "#6b2d8b",
      pants: "#1c1c22",
      accent: "#d4af37",
      prop: "#c9a227",
      hat: "#2a2a32",
    },
    moves: {
      light: { name: "Mute Jab", damage: 7, startup: 11, active: 4, recovery: 10, reach: 60, knock: 2.6 },
      heavy: { name: "Brass Blow", damage: 17, startup: 21, active: 6, recovery: 17, reach: 74, knock: 6.8 },
      special: { name: "Screaming Solo", damage: 20, startup: 20, active: 12, recovery: 24, reach: 120, knock: 7.5, projectile: true },
    },
  },
  {
    id: "scoop",
    name: "Scoop Rivera",
    title: "Newsstand",
    prop: "Newspaper",
    colors: {
      skin: "#c68642",
      shirt: "#2f5d50",
      pants: "#3a322c",
      accent: "#d6452f",
      prop: "#e8e2d4",
      hat: "#4a5568",
    },
    moves: {
      light: { name: "Fold Flick", damage: 6, startup: 9, active: 4, recovery: 8, reach: 56, knock: 2.2 },
      heavy: { name: "Broadsheet Bash", damage: 14, startup: 18, active: 6, recovery: 15, reach: 72, knock: 5.5 },
      special: { name: "Extra Extra", damage: 11, startup: 15, active: 16, recovery: 18, reach: 130, knock: 3.8, projectile: true },
    },
  },
  {
    id: "rita",
    name: "Raincoat Rita",
    title: "Commuter",
    prop: "Umbrella",
    colors: {
      skin: "#e0b090",
      shirt: "#1f6f8b",
      pants: "#243447",
      accent: "#e0b44a",
      prop: "#1a1f2a",
      hat: "#d6452f",
    },
    moves: {
      light: { name: "Tip Poke", damage: 8, startup: 13, active: 4, recovery: 11, reach: 68, knock: 3 },
      heavy: { name: "Canopy Crash", damage: 16, startup: 23, active: 7, recovery: 19, reach: 76, knock: 6.2 },
      special: { name: "Gust Shield", damage: 13, startup: 17, active: 10, recovery: 20, reach: 88, knock: 5.5, projectile: true },
    },
  },
];

export function getFighter(id) {
  return FIGHTERS.find((f) => f.id === id) || FIGHTERS[0];
}
