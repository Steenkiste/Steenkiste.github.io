const COLORS = [
  "rgb(216, 128, 56)",  // orange
  "rgb(161, 61, 59)",   // red
  "rgb(240, 212, 114)", // gold
  "rgb(227, 210, 69)",  // yellow
  "rgb(108, 140, 80)",  // green
  "rgb(138, 143, 196)", // cyan
  "rgb(71, 65, 107)",   // blue
  "rgb(154, 64, 126)",  // purple
];

const header = document.querySelector("header");
const canvas = document.getElementById("life");
const ctx = canvas.getContext("2d");

// My portrait is beside the text on a big screen, above it on a small one.
const intro = document.querySelector(".intro");
const isBig = innerWidth >= 1280;
const textHeight = isBig ? 0 : intro.offsetHeight + 60;
const textWidth = isBig ? Math.min(innerWidth * 0.68, 1010) : 0;

canvas.width = screen.width;
canvas.height = Math.max(500, textHeight + 400, innerHeight - header.offsetHeight);

// Size of a cell in pixels: 14, or less if the portrait doesn't fit.
const CELL = Math.floor(Math.min(
  14,
  (canvas.height - textHeight) * 0.9 / PORTRAIT.length,
  innerWidth * (isBig ? 0.41 : 1) / PORTRAIT[0].length,
));

const cols = Math.ceil(canvas.width / CELL);
const rows = Math.ceil(canvas.height / CELL);

let grid = new Map();
const portrait = new Map(); // the pixels of my portrait, drawn over the game
let click = null;           // the cell where the portrait was clicked
let radius = 0;             // the portrait dissolves inside this circle

//

function randomColor() {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

function key(x, y) {
  return `${x},${y}`;
}

function createGrid() {
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (Math.random() <= 0.13) {
        grid.set(key(x,y), randomColor());
      }
    }
  }
}

function createPortrait() {
  // near the right side, but never over the text (the arm can leave the screen)
  const right = Math.floor(innerWidth * 0.97 / CELL);
  const left = Math.max(right - PORTRAIT[0].length, Math.ceil(textWidth / CELL));
  const top = Math.ceil((canvas.height - textHeight) / CELL) - PORTRAIT.length;

  for (let y = 0; y < PORTRAIT.length; y++) {
    for (let x = 0; x < PORTRAIT[y].length; x++) {
      const letter = PORTRAIT[y][x];
      if (letter !== ".") {
        portrait.set(key(left+x, top+y), PORTRAIT_COLORS[letter]);
      }
    }
  }
}

function clickPortrait(event) {
  const x = Math.floor(event.offsetX / CELL);
  const y = Math.floor(event.offsetY / CELL);
  if (!click && portrait.has(key(x, y))) click = { x, y };
}

// The circle grows, and the pixels it reaches leave the portrait.
// Only 40% of them become cells: if they all did, they would die at once.
function dissolvePortrait() {
  radius++;
  for (const [pixel, color] of portrait) {
    const [x, y] = pixel.split(",").map(Number);
    if (Math.hypot(x - click.x, y - click.y) < radius) {
      portrait.delete(pixel);
      if (Math.random() <= 0.4) grid.set(pixel, color);
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const color = portrait.get(key(x,y)) || grid.get(key(x,y));
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
      }
    }
  }
}

function countNeighbours(x, y) {
  let count = 0;

  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      if (grid.has(key(x+dx, y+dy))) count++;
    }
  }

  return count;
}

function nextCell(cell, neighbours) {
  if (cell && (neighbours === 2 || neighbours === 3)) return cell;
  if (!cell && neighbours === 3) return randomColor();
  return null;
}

function update() {
  const next = new Map();

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const cell = nextCell(grid.get(key(x, y)), countNeighbours(x, y));
      if (cell) next.set(key(x, y), cell);
    }
  }
  grid = next;
  if (click) dissolvePortrait();
  draw();
}

function addCells(event) {
  if (event.buttons !== 1) return;
  const x = Math.floor(event.offsetX / CELL);
  const y = Math.floor(event.offsetY / CELL);
  for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    if (!grid.has(key(x+dx, y+dy))) {
      grid.set(key(x+dx, y+dy), randomColor());
    }
  }
  draw();
}

canvas.addEventListener("pointerdown", addCells);
canvas.addEventListener("pointermove", addCells);
canvas.addEventListener("click", clickPortrait);

createGrid();
createPortrait();
draw();
setInterval(update, 100);