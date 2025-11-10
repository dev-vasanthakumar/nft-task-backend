import { Server } from 'socket.io';

let socket;

export function socketListen(app) {

  let io = new Server(app, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    },
    allowEIO3: true,
    secure: true
  });

  io.on('connection', (socketConnection) => {

    socketConnection.on('nft-details', ({ nftId }) => {
      socketConnection.join(nftId);
    });

    socketConnection.on('collection-details', ({ collectionId }) => {
      socketConnection.join(collectionId);
    });

    socketConnection.on('user-profile', ({ userAddress }) => {
      socketConnection.join(userAddress.toLowerCase());
    });

  });

  socket = io
  return io;
}

export function emitMessage(method, message) {
  socket.sockets.emit(method, message)
}

export const emitToSocketRoom = (id, method, message) => {
  try {
    socket.to(id).emit(method, message); // broadcast to everyone in the room
  } catch (err) {
    console.error(err);
  }
};
