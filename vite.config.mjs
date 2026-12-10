import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {resolve} from 'node:path';
export default defineConfig({base:'/Forensics-Solutions-/',plugins:[react()],build:{outDir:'docs',rollupOptions:{input:resolve('index.html')}}});