// BookMyTurf/server/src/server.js
import { app } from './app.js';
import { env } from './config/env.js';
import { connectDb } from './config/db.js';

try {
  await connectDb();
  app.listen(env.PORT, () => console.log(`Server running on port ${env.PORT}`));
} catch (error) {
  console.error(error);
  process.exit(1);
}