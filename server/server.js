const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

// GLOBAL STROKE HISTORY
let strokes = [];

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // send existing strokes to new user
  socket.emit("redraw", strokes);

  // when user draws
  socket.on("draw", (data) => {
    const stroke = {
      ...data,
      userId: socket.id
    };

    strokes.push(stroke);

    // send to everyone except sender
    socket.broadcast.emit("draw", stroke);
  });

  // UNDO: remove last strokes of this user
  socket.on("undo", () => {
    console.log("Undo requested by:", socket.id);

    let removed = 0;

    for (let i = strokes.length - 1; i >= 0; i--) {
      if (strokes[i].userId === socket.id) {
        strokes.splice(i, 1);
        removed++;
      }
      if (removed === 15) break; // feels like one stroke
    }

    io.emit("redraw", strokes);
  });

  // GHOST CURSOR
  socket.on("cursor", (pos) => {
    socket.broadcast.emit("cursor", {
      id: socket.id,
      x: pos.x,
      y: pos.y
    });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
