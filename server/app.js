import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApp } from './createApp.js';

const app = createApp();
const dist = fileURLToPath(new URL('../dist', import.meta.url));
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^(?!\/api).*/, (_req, res) => res.sendFile('index.html', { root: dist }));
}
const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`API http://localhost:${port}/api (DATA_PROVIDER=${process.env.DATA_PROVIDER ?? 'fixture'})`));
