import { Server as SocketIOServer } from 'socket.io';

let io: SocketIOServer;

export const setIO = (ioInstance: SocketIOServer): void => {
  io = ioInstance;
};

export const getIO = (): SocketIOServer => {
  if (!io) {
    throw new Error('Socket.IO has not been initialized');
  }
  return io;
};
