import { Server } from 'socket.io';
import { verifyToken } from './utils/jwt.js';

let io = null;

/**
 * Initialize Socket.IO on the HTTP server.
 * Clients authenticate via `auth.token` in the handshake (same JWT as REST API).
 * Each user joins a room `user:<id>` and receives targeted events.
 */
export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      credentials: true
    }
  });

  // JWT auth middleware for socket handshake
  io.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.split(' ')[1];

      if (!token) return next(new Error('Authentication error: no token'));

      const decoded = verifyToken(token);
      socket.userId = decoded.id;
      next();
    } catch (error) {
      next(new Error('Authentication error: invalid token'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`);
    socket.emit('connected', { userId: socket.userId });
  });

  return io;
};

/** Emit an event to a single user's room */
export const emitToUser = (userId, event, payload) => {
  if (!io || !userId) return;
  io.to(`user:${userId}`).emit(event, payload);
};

/**
 * Push a real-time notification to a user's bell dropdown.
 * Payload matches the shape used by the frontend notifications list.
 */
export const sendRealtimeNotification = (userId, { title, message, type = 'info', link = null }) => {
  emitToUser(userId, 'notification', {
    id: `rt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    message,
    type,
    link,
    read: false,
    createdAt: new Date().toISOString()
  });
};
