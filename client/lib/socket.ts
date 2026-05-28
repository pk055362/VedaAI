import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(
      process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000',
      {
        transports: ['websocket', 'polling'],
        autoConnect: true,
      }
    );
  }
  return socket;
}

export function joinAssignmentRoom(assignmentId: string): void {
  getSocket().emit('join:assignment', assignmentId);
}

export function leaveAssignmentRoom(assignmentId: string): void {
  getSocket().emit('leave:assignment', assignmentId);
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
