import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import apiRouter from './routes/index.routes.js';
import { errorMw } from './middleware/error.middleware.js';
import { stripDangerKeys } from './middleware/sanitize.middleware.js';
import swaggerSpec from './config/swagger.js';
import './events/user.events.js';

export const buildApp = () => {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(express.json({ limit: '1mb' }));
  app.use(stripDangerKeys);

  // en tests no usamos rate limit, satura el supertest
  if (process.env.NODE_ENV !== 'test') {
    app.use(
      rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 100,
        standardHeaders: true,
        legacyHeaders: false,
      }),
    );
    const tightLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });
    app.use(['/api/user/login', '/api/user/register'], tightLimiter);
  }

  app.use('/static', express.static('storage'));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use('/api', apiRouter);

  app.use((_req, res) => res.status(404).json({ ok: false, msg: 'not found' }));
  app.use(errorMw);

  return app;
};
