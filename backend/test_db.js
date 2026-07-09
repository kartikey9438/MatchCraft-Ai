import { initDb } from './db.js';

console.log('Testing DB initialization...');
initDb()
  .then(() => {
    console.log('Database successfully initialized and seeded without errors!');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Database initialization failed:', err);
    process.exit(1);
  });
