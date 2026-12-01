import { createApp } from './app.js';
import { env } from './config/env.js';

createApp().listen(env.API_PORT, () => {
  console.log(`API ouvindo em http://localhost:${env.API_PORT}`);
});
