import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import app from './app';
import { PORT } from './config/env';
import { connectDB } from './config/db';
import { initLiveTracking } from './sockets/liveTracking.socket';

async function start() {
  await connectDB();

  const server = http.createServer(app);
  const io = new SocketIOServer(server, { cors: { origin: '*' } });

  initLiveTracking(io);

  server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
