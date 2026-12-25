import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import apiRoutes from './routes/index.js';
import { noSqlSanitizer, securityHeaders } from './middleware/security.js';

const app = express();

app.use(helmet());

const allowedOrigins = [env.clientUrl];
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '10kb' }));
app.use(securityHeaders);
app.use(noSqlSanitizer);


app.use(securityHeaders);
app.use(noSqlSanitizer);
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use('/api', apiLimiter);

app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the Butt Foodies API. Check /api/health for status.',
  });
});

app.use('/api', apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;