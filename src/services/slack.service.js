import { IncomingWebhook } from '@slack/webhook';

const url = process.env.SLACK_WEBHOOK;
const hook = url ? new IncomingWebhook(url) : null;

export const notifySlack = (text) => {
  if (!hook) return Promise.resolve();
  return hook.send({ text }).catch((e) => console.error('slack err', e.message));
};

// formato simple para errores 5xx
export const notify5xx = (req, err) => {
  const lines = [
    `:rotating_light: *5xx en API*`,
    `*${req.method}* ${req.originalUrl}`,
    `*msg:* ${err.message}`,
    '```',
    String(err.stack || err).slice(0, 1500),
    '```',
    `_${new Date().toISOString()}_`,
  ];
  return notifySlack(lines.join('\n'));
};
