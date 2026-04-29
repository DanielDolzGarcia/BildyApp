import { bus } from './bus.js';
import { sendVerifyCode, sendMail } from '../services/mail.service.js';

bus.on('user:registered', (p) => {
  console.log(`>> created ${p.email} code=${p.code}`);
  sendVerifyCode(p.email, p.code).catch((e) => console.error('mail err', e.message));
});

bus.on('user:verified', (p) => {
  console.log(`>> confirmed ${p.email}`);
});

bus.on('user:invited', (p) => {
  console.log(`>> invited ${p.email} tmp=${p.tmp}`);
  sendMail({
    to: p.email,
    subject: 'Te han invitado a una empresa',
    text: `Tu password temporal: ${p.tmp}`,
  }).catch((e) => console.error('mail err', e.message));
});

bus.on('user:deleted', (p) => {
  console.log(`>> removed ${p.id} hard=${!p.soft}`);
});
