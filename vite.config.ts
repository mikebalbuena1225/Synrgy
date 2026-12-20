import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
export default defineConfig({plugins:[react()],build:{outDir:'dist-app',rollupOptions:{input:resolve(__dirname,'index.app.html')}},server:{open:'/index.app.html'}});
