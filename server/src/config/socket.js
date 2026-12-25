import { Server } from 'socket.io';
import { env } from './env.js';

let io = null;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: env.clientUrl,
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    // Customer joins a room for their specific order number
    socket.on('order:join', (orderNumber) => {
      if (orderNumber) {
        socket.join(`order:${String(orderNumber).toUpperCase()}`);
      }
    });

    // Admin dashboard joins admin room to receive new orders live
    socket.on('admin:join', () => {
      socket.join('admin:orders');
    });
  });

  return io;
};

export const emitNewOrder = (order) => {
  if (!io) return;
  io.to('admin:orders').emit('order:new', order);
};

export const emitOrderUpdated = (order) => {
  if (!io || !order?.orderNumber) return;
  const payload = {
    orderNumber: order.orderNumber,
    orderStatus: order.orderStatus,
    paymentStatus: order.paymentStatus,
    estimatedDeliveryTime: order.estimatedDeliveryTime,
    cancelReason: order.cancelReason,
    statusHistory: order.statusHistory,
    updatedAt: order.updatedAt,
  };
  io.to(`order:${order.orderNumber.toUpperCase()}`).emit('order:updated', payload);
  io.to('admin:orders').emit('order:updated', payload);
};