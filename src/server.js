import { createServer } from 'node:http';
import { buildApp } from './app.js';
import { connectMongo } from './config/db.js';
import { initSocket } from './realtime/socket.js';

const port = process.env.PORT || 3000;

const main = async () => {
  await connectMongo();
  const app = buildApp();
  const server = createServer(app);
  initSocket(server);
  server.listen(port, () => console.log(`api up :${port}`));
};

main().catch((e) => {
  console.error('boot failed', e);
  process.exit(1);
});
