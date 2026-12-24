const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

io.on('connection', (socket) => {
  socket.on('joinRoom', ({ username, room }) => {
    socket.join(room);
    io.to(room).emit('message', {
      system: true,
      text: `${username} انضم إلى غرفة محطة ${room}`
    });
  });

  socket.on('chatMessage', ({ username, room, text }) => {
    io.to(room).emit('message', {
      system: false,
      username,
      text
    });
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});