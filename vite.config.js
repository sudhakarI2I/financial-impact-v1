import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Components are plain .js files that contain JSX, so esbuild is told to
// treat every .js file under src/ as JSX (no .jsx / TypeScript files).
export default defineConfig({
  plugins: [react({ include: /\.js$/ })],
  esbuild: {
    loader: 'jsx',
    include: /src\/.*\.js$/,
    exclude: [],
  },
  optimizeDeps: {
    esbuildOptions: {
      loader: { '.js': 'jsx' },
    },
  },
});
