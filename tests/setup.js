import { MongoMemoryServer } from 'mongodb-memory-server';

export default async function globalSetup() {
  const mongo = await MongoMemoryServer.create();
  global.__MONGO__ = mongo;
  process.env.MONGO_URL = mongo.getUri();
}
