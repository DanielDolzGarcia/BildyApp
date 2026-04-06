import { buildApp } from './app.js';
import { connectMongo } from './config/mongo.js';

const port = process.env.PORT || 3000;

const main = async () => {
  await connectMongo();
  const app = buildApp();
  app.listen(port, () => console.log(`api up :${port}`));
};

main().catch((e) => {
  console.error('boot failed', e);
  process.exit(1);
});
