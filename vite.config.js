import { defineConfig } from 'vite';

// GitHub Pages serves this project from /yemzy-city/.
// Netlify serves each preview from the domain root, so its assets must use /.
const isNetlify = process.env.NETLIFY === 'true' || Boolean(process.env.CONTEXT);

export default defineConfig({
  base: isNetlify ? '/' : '/yemzy-city/',
});
