import { createServer } from 'node:http';
import mongoose from 'mongoose';
import { buildApp } from './app.js';
import { connectMongo } from './config/db.js';
import { initSocket, getIo } from './realtime/socket.js';

const port = process.env.PORT || 3000;

const main = async () => {
  await connectMongo();
  const app = buildApp();
  const server = createServer(app);
  initSocket(server);
  server.listen(port, () => console.log(`api up :${port}`));

  // graceful shutdown: http -> socket.io -> mongo
  const stop = async (signal) => {
    console.log(`${signal} recibido, cerrando...`);
    server.close(async () => {
      try {
        const io = getIo();
        if (io) await new Promise((r) => io.close(r));
        await mongoose.connection.close();
      } catch (e) {
        console.error('shutdown err', e.message);
      }
      process.exit(0);
    });
    // por si acaso, hard kill a los 10s
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGTERM', () => stop('SIGTERM'));
  process.on('SIGINT', () => stop('SIGINT'));
};

main().catch((e) => {
  console.error('boot failed', e);
  process.exit(1);
});
