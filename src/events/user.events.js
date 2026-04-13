import { bus } from './bus.js';

bus.on('user:registered', (p) => {
  console.log(`>> created ${p.email} code=${p.code}`);
});

bus.on('user:verified', (p) => {
  console.log(`>> confirmed ${p.email}`);
});

bus.on('user:invited', (p) => {
  console.log(`>> invited ${p.email} tmp=${p.tmp}`);
});

bus.on('user:deleted', (p) => {
  console.log(`>> removed ${p.id} hard=${!p.soft}`);
});
