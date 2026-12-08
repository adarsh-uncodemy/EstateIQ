import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// EstateIQ frontend runs on 5180 (HireFlow keeps 5173). strictPort: fail loudly instead of silently switching.
export default defineConfig({ plugins: [react()], server: { port: 5180, strictPort: true, proxy: { '/api': 'http://127.0.0.1:5001' } } });
