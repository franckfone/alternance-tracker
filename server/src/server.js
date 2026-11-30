import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

try {
  await connectDB(env.mongoUri);
  createApp().listen(env.port, () => {
    console.log(`API démarrée sur http://localhost:${env.port}`);
  });
} catch (err) {
  console.error('Impossible de démarrer le serveur :', err.message);
  process.exit(1);
}
