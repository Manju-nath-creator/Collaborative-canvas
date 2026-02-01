// connect to backend
const socket = io("http://localhost:3000");

socket.on("connect", () => {
  console.log("Connected to server:", socket.id);
});

// canvas setup
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let drawing = false;
let lastPos = null;

// store ghost cursors
const cursors = {};

// ================== DRAWING EVENTS ==================

canvas.addEventListener("mousedown", (e) => {
  drawing = true;
  lastPos = getPos(e);
});

canvas.addEventListener("mousemove", (e) => {
  const pos = getPos(e);

  // emit cursor position (ghost cursor)
  socket.emit("cursor", pos);

  if (!drawing) return;

  drawLine(lastPos, pos);

  socket.emit("draw", {
    start: lastPos,
    end: pos
  });

  lastPos = pos;
});

canvas.addEventListener("mouseup", () => {
  drawing = false;
  lastPos = null;
});

// ================== SOCKET EVENTS ==================

// strokes from other users
socket.on("draw", (stroke) => {
  drawLine(stroke.start, stroke.end);
});

// redraw whole canvas (used for undo & new users)
socket.on("redraw", (strokes) => {
  clearCanvas();

  strokes.forEach((stroke) => {
    drawLine(stroke.start, stroke.end);
  });

  drawGhostCursors();
});

// ghost cursors
socket.on("cursor", (data) => {
  cursors[data.id] = data;
});

// ================== UNDO BUTTON ==================

const undoBtn = document.getElementById("undoBtn");
undoBtn.addEventListener("click", () => {
  socket.emit("undo");
});

// ================== HELPER FUNCTIONS ==================

function drawLine(start, end) {
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
  ctx.strokeStyle = "black";
  ctx.lineWidth = 4;
  ctx.stroke();
}

function drawGhostCursors() {
  Object.values(cursors).forEach((cursor) => {
    ctx.beginPath();
    ctx.arc(cursor.x, cursor.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = "red";
    ctx.fill();
  });
}

function clearCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function getPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  };
}
