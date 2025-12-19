import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  // Set the third parameter to '' to load all env regardless of the `VITE_` prefix.
  const env = loadEnv(mode, (process as any).cwd(), '');
  
  // Robustly find the API Key from various possible environment variable sources
  // 1. env.API_KEY (from .env file)
  // 2. process.env.API_KEY (from system/Vercel settings)
  // 3. env.VITE_API_KEY (standard Vite convention)
  // 4. process.env.VITE_API_KEY (system fallback)
  const apiKey = env.API_KEY || process.env.API_KEY || env.VITE_API_KEY || process.env.VITE_API_KEY || '';

  // Log a warning during build if key is missing (visible in Vercel logs)
  if (!apiKey) {
    console.warn('⚠️ WARNING: API_KEY is missing in the build environment. The app may not function correctly.');
  } else {
    console.log('✅ API_KEY found and injected.');
  }

  return {
    plugins: [react()],
    define: {
      // This hardcodes the API key into the client bundle at build time
      'process.env.API_KEY': JSON.stringify(apiKey)
    },
    build: {
      outDir: 'dist',
    },
    server: {
      port: 3000
    }
  };
});