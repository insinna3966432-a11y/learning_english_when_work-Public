import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve, dirname } from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Plugin to copy manifest.json and icons to dist
const copyAssets = () => {
  return {
    name: 'copy-assets',
    closeBundle: () => {
      // Copy manifest
      if (fs.existsSync('manifest.json')) {
        fs.copyFileSync('manifest.json', 'dist/manifest.json')
      }
      
      // Copy icons folder only if it exists locally
      if (fs.existsSync('icons')) {
         // Create dist/icons if not exists
         if (!fs.existsSync('dist/icons')) {
            fs.mkdirSync('dist/icons', { recursive: true });
         }
         
         // Copy files
         if (fs.cpSync) {
            fs.cpSync('icons', 'dist/icons', { recursive: true });
         } else {
            // Fallback for older Node versions
            const files = fs.readdirSync('icons');
            for (const file of files) {
              fs.copyFileSync(`icons/${file}`, `dist/icons/${file}`);
            }
         }
      }
    }
  }
}

export default defineConfig({
  plugins: [react(), copyAssets()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        background: resolve(__dirname, 'background.js'),
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'assets/[name].[hash].js',
        assetFileNames: 'assets/[name].[hash].[ext]'
      }
    }
  },
  define: {
    'process.env.API_KEY': JSON.stringify(process.env.API_KEY)
  }
})