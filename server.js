const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: false } });
const rooms = new Map();
const MAX_USERS = 12;
app.use(express.static(path.join(__dirname, "public")));
app.get("/health", (_req, res) => res.json({ ok: true }));
io.on("connection", socket => {
  socket.on("join-room", ({ room, username }) => {
    room = String(room || "").trim().slice(0, 32);
    username = String(username || "Player").trim().slice(0, 20);
    if (!/^[a-zA-Z0-9_-]{2,32}$/.test(room)) return socket.emit("join-error", "Room codes must be 2–32 letters, numbers, _ or -.");
    if (!rooms.has(room)) rooms.set(room, new Map());
    const members = rooms.get(room);
    if (members.size >= MAX_USERS) return socket.emit("join-error", "This room is full.");
    if (members.has(socket.id)) return;
    const peers = [...members.entries()].map(([id, data]) => ({ id, username: data.username }));
    members.set(socket.id, { username });
    socket.join(room);
    socket.data.room = room;
    socket.data.username = username;
    socket.emit("room-peers", peers);
    socket.to(room).emit("peer-joined", { id: socket.id, username });
    io.to(room).emit("room-count", members.size);
  });
  socket.on("signal", ({ to, signal }) => {
    if (typeof to === "string" && socket.data.room && signal && typeof signal === "object") {
      io.to(to).emit("signal", { from: socket.id, signal });
    }
  });
  socket.on("disconnect", () => {
    const room = socket.data.room;
    if (!room || !rooms.has(room)) return;
    const members = rooms.get(room);
    members.delete(socket.id);
    socket.to(room).emit("peer-left", socket.id);
    if (!members.size) rooms.delete(room);
    else io.to(room).emit("room-count", members.size);
  });
});
const port = process.env.PORT || 3000;
server.listen(port, () => console.log("Voice for Console listening on " + port));
