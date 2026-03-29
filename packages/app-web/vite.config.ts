import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react({
      // Classic JSX transform — @use-gpu/live provides the JSX namespace
      // via `import React from '@use-gpu/live'` (default export = { createElement, memo, fragment })
      jsxRuntime: 'classic',
    }),
  ],
  server: {
    port: 3000,
  },
  // Allow importing from workspace packages (monorepo source)
  optimizeDeps: {
    exclude: ['@levee/shared', '@levee/ink'],
    include: ['react', 'react-dom', 'react-dom/client', '@use-gpu/live', '@use-gpu/react'],
  },
});
