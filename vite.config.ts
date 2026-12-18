import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `npm run build` produces the production site (BrowserRouter, Supabase).
// `npm run build:preview` produces a self-contained preview (HashRouter,
// browser-only demo data) that can be opened from any static folder.
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === 'preview' ? './' : '/',
  build: {
    outDir: mode === 'preview' ? 'dist-preview' : 'dist',
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        manualChunks: (id) => (id.includes('node_modules/@supabase') ? 'supabase' : id.includes('node_modules/react') ? 'react' : undefined),
      },
    },
  },
}));
