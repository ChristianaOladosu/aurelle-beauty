// Usage: npm run make-admin -- you@example.com   (register on the site first)
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { openDatabase } from './db.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const email = (process.argv[2] || '').trim().toLowerCase();
const remove = process.argv.includes('--remove');
if (!email) {
  console.error('Give the account email: npm run make-admin -- you@example.com');
  process.exit(1);
}
const db = openDatabase(process.env.DATABASE_FILE || resolve(root, 'server/data/aurelle.db'));
const { changes } = db.prepare('UPDATE users SET is_admin = ? WHERE email = ?').run(remove ? 0 : 1, email);
if (!changes) {
  console.error(`No account for ${email}. Register on the site first, then run this again.`);
  process.exit(1);
}
console.log(remove ? `${email} is no longer an admin.` : `${email} is now an admin. Refresh the site and open /admin.`);
