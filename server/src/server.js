import http from 'http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { initSocket } from './config/socket.js';

let server;

const startServer = async () => {
  await connectDB();

  server = http.createServer(app);
  initSocket(server);

  server.listen(env.port, () => {
    console.log(`[SERVER] Butt Foodies API + Socket.IO running on http://localhost:${env.port} (${env.nodeEnv})`);
  });
};

const shutdown = async (signal) => {
  console.log(`[SERVER] Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  console.error('[UNHANDLED REJECTION]', reason);
  shutdown('unhandledRejection');
});
process.on('uncaughtException', (err) => {
  console.error('[UNCAUGHT EXCEPTION]', err);
  shutdown('uncaughtException');
});

startServer();