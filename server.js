const express = require('express');
const app = express();
const http = require('http').Server(app);
const io = require('socket.io')(http);

app.use(express.static('public'));

io.on('connection', (socket) => {
  console.log('a user connected');

  socket.on('chat message', (msg, callback) => {
    try {
      io.emit('chat message', msg);
      callback('ok'); 
    } catch (err) {
      callback('error');
    }
  });

  socket.on('seen message', (id) => {
  
    io.emit('message seen', id);
  });

  socket.on('disconnect', () => {
    console.log('user disconnected');
  });
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
