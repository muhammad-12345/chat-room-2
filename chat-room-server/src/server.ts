import http from 'http';
import { Server as IOServer } from 'socket.io';
import { connectDB } from './config/db.js';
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

// Connect to database and start server
async function startServer() {
  try {
    console.log('🔌 Connecting to database...');
    await connectDB();
    console.log('✅ Database connected successfully');
    
    server.listen(PORT, () => {
      console.log(`🚀 HTTP Server listening on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
      console.log(`📚 API docs: http://localhost:${PORT}/docs`);
      console.log(`🌐 Client URL: ${process.env.CLIENT_URL}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
