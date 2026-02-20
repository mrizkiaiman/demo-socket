const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

app.get("/", (req, res) => {
  res.send("MIFX Price Socket Server — running");
});

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*", // open for PoC — restrict to mifx.com in production
    methods: ["GET", "POST"],
  },
});

function fakePrice(base, spread) {
  return (base + (Math.random() - 0.5) * spread).toFixed(2);
}

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  const interval = setInterval(() => {
    socket.emit("price_update", {
      XAUUSD: fakePrice(2650, 5),
      EURUSD: fakePrice(1.085, 0.002),
      GBPUSD: fakePrice(1.265, 0.003),
      timestamp: new Date().toISOString(),
    });
  }, 1000);

  socket.on("disconnect", () => {
    clearInterval(interval);
    console.log("Client disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`Running on port ${PORT}`));
