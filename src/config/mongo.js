import mongoose from 'mongoose';

export const connectMongo = async () => {
  const url = process.env.MONGO_URL;
  if (!url) {
    console.error('MONGO_URL no definido');
    process.exit(1);
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(url);
  console.log('mongo ok');

  mongoose.connection.on('error', (e) => console.error('mongo err', e.message));

  process.on('SIGINT', async () => {
    await mongoose.connection.close();
    process.exit(0);
  });
};
