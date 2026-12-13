import { defineConfig } from 'vite';
import { resolve } from 'node:path';

/* Two pages share one build: the game (index.html) and the staff portal (admin.html).
   Files in public/ (models, textures, icons) are copied as they are and keep their paths,
   because the game and the staff portal load them by name. Everything under src/ is bundled,
   fingerprinted and cached for a year (see vercel.json). */
export default defineConfig({
  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      input: { game: resolve(import.meta.dirname, 'index.html'), admin: resolve(import.meta.dirname, 'admin.html') },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three/')) return 'three';
          if (id.includes('node_modules/@supabase/')) return 'supabase';
          return undefined;
        }
      }
    }
  },
  server: { port: 5173 }
});
