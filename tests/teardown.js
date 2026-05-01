export default async function globalTeardown() {
  if (global.__MONGO__) await global.__MONGO__.stop();
}
