import { EventEmitter } from 'node:events';

export const bus = new EventEmitter({ captureRejections: true });
bus.on('error', (e) => console.error('bus err', e.message));
