import express from 'express';
import cors from 'cors';
import { getProvider } from './data/index.js';
import { apiRouter } from './routes/api.js';

export function createApp({ providerName = process.env.DATA_PROVIDER ?? 'fixture', provider } = {}) {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api', apiRouter({ provider: provider ?? getProvider(providerName), providerName: provider ? 'custom' : providerName }));
  return app;
}
