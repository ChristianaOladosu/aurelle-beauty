import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { openDatabase } from './db.js';
import { createApp } from './app.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const db = openDatabase(process.env.DATABASE_FILE || resolve(root, 'server/data/aurelle.db'));
const production = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT) || 4000;

createApp(db, { production, staticDir: resolve(root, 'client/dist') })
  .listen(port, () => console.log(`AURELLE running on http://localhost:${port}`));
