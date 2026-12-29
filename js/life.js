const CELL = 14; // size of a cell in pixels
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
canvas.width = screen.width;
canvas.height = Math.max(500, innerHeight - header.offsetHeight);

const cols = Math.ceil(canvas.width / CELL);
const rows = Math.ceil(canvas.height / CELL);

let grid = new Map();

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

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (grid.has(key(x,y))) {
        ctx.fillStyle = grid.get(key(x,y));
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

createGrid();
draw();
setInterval(update, 100);