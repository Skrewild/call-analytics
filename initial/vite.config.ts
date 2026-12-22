import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';

// The visualizer compares paths with forward slashes, on Windows too.
const root = fileURLToPath(new URL('..', import.meta.url)).replaceAll('\\', '/');

export default defineConfig(({ mode }) => ({
  plugins: [react(), mode === 'analyze' && visualizer({ filename: 'dist/stats.html', gzipSize: true, projectRoot: root })],
  resolve: {
    alias: mode === 'profiling' ? { 'react-dom/client': 'react-dom/profiling' } : {},
  },
}));
