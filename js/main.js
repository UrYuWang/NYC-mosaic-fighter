import { Game } from "./game.js";

const canvas = document.getElementById("game");
const hud = {
  root: document.getElementById("hud"),
  p1Name: document.getElementById("p1-name"),
  p2Name: document.getElementById("p2-name"),
  p1Hp: document.getElementById("p1-hp"),
  p2Hp: document.getElementById("p2-hp"),
  round: document.getElementById("round-tag"),
};

const game = new Game(canvas, hud);
game.start();
