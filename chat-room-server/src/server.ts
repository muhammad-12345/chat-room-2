import http from 'http';
import { Server as IOServer } from 'socket.io';
import app from './app.js';

const PORT = Number(process.env.PORT || 8080);

const server = http.createServer(app);
const io = new IOServer(server, {
  cors: {
    origin: (process.env.CORS_ORIGINS?.split(',') ?? ['http://localhost:5173']),
    credentials: true
  }
});

io.on('connection', (socket) => {
  console.log('socket connected', socket.id);
  socket.on('ping', () => socket.emit('pong'));
  socket.on('disconnect', () => console.log('socket disconnected', socket.id));
});

server.listen(PORT, () => {
  console.log(`HTTP listening on :${PORT} | health: /health | docs: /docs`);
});
