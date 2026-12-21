import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' => build kisi bhi folder ya subpath par deploy ho sakta hai
export default defineConfig({
  plugins: [react()],
  base: './',
});
