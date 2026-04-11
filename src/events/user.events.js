import { bus } from './bus.js';

bus.on('user.created', (p) => {
  console.log(`>> created ${p.email} code=${p.code}`);
});

bus.on('user.confirmed', (p) => {
  console.log(`>> confirmed ${p.email}`);
});

bus.on('user.invited', (p) => {
  console.log(`>> invited ${p.email} tmp=${p.tmp}`);
});

bus.on('user.removed', (p) => {
  console.log(`>> removed ${p.id} hard=${!p.soft}`);
});
