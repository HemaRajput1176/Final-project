// src/sockets/liveTracking.socket.ts
import { Server } from 'socket.io';

export function initLiveTracking(io: Server) {
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('new-telemetry', (data) => {
      console.log('Telemetry received:', data);
      io.emit('update-telemetry', data);
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });
}
