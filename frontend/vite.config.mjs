import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  
  // Build configuration for production (Render)
  build: {
    outDir: 'build', // Render expects 'build' folder
    emptyOutDir: true,
    sourcemap: false, // Disable sourcemaps for production
    rollupOptions: {
      output: {
        manualChunks: undefined, // Better for small apps
      }
    }
  },
  
  // Development server configuration
  server: {
    host: '0.0.0.0', 
    port: 3000,
    watch: {
      usePolling: true, 
    },
    hmr: {
      host: 'localhost', 
    }
  }
});
