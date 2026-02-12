import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Proxy configuration
import path from 'path'

export default defineConfig({
  plugins: [react()],
  define: {
    // Ensure proper environment variable handling
    'process.env': {},
  },
  root: '.',
  server: {
    port: 3000,
    // Reduce HMR overhead
    hmr: {
      overlay: false // Disable error overlay to reduce overhead
    },
    // Reduce file watching overhead
    watch: {
      ignored: [
        path.resolve(__dirname, '..', 'backend', '**'),
        path.resolve(__dirname, '..', 'backend', 'uploads', '**'),
        path.resolve(__dirname, 'public', 'uploads', '**'),
        '**/node_modules/**',
        '**/.git/**',
        '**/dist/**',
        '**/*.log'
      ],
      // Reduce polling interval
      usePolling: false,
      interval: 1000
    },
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path
      },
      '/uploads': {
        target: 'http://localhost:5001',
        changeOrigin: true
      },
      '/socket.io': {
        target: 'http://localhost:5001',
        ws: true
      }
    }
  },
  esbuild: {
    loader: 'jsx',
    include: /\.[jt]sx?$/,
    exclude: /node_modules/,
    // Remove console.log in production builds for better performance
    drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : [],
    // Optimize for development too
    legalComments: 'none',
    minifyIdentifiers: false,
    minifySyntax: false,
    minifyWhitespace: false
  },
  // Disable source maps in dev for better performance
  css: {
    devSourcemap: false
  },
  optimizeDeps: {
    // Pre-bundle dependencies for faster startup
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'socket.io-client'
    ],
    esbuildOptions: {
      loader: {
        '.js': 'jsx'
      },
      // Reduce bundle size
      legalComments: 'none'
    }
  },
  // Performance optimizations
  build: {
    outDir: 'dist',
    minify: 'esbuild',
    sourcemap: false, // Disable sourcemaps in production for smaller bundle
    cssCodeSplit: true, // Split CSS into separate chunks
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // React and core libraries
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) {
              return 'react-vendor';
            }
            if (id.includes('socket.io')) {
              return 'socket-vendor';
            }
            if (id.includes('react-icons')) {
              return 'ui-icons';
            }
            if (id.includes('@mui')) {
              return 'mui-vendor';
            }
            if (id.includes('@emotion')) {
              return 'emotion-vendor';
            }
            if (id.includes('framer-motion')) {
              return 'motion-vendor';
            }
            // Other node_modules go into vendor chunk
            return 'vendor';
          }
          // Split pages into separate chunks
          if (id.includes('/pages/')) {
            const pageName = id.split('/pages/')[1].split('/')[0];
            if (pageName.includes('Dashboard') || pageName.includes('Inquiries')) {
              return `pages-${pageName.toLowerCase()}`;
            }
            return 'pages';
          }
        },
        // Optimize chunk file names
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.');
          const ext = info[info.length - 1];
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext)) {
            return `assets/images/[name]-[hash][extname]`;
          }
          if (/woff2?|eot|ttf|otf/i.test(ext)) {
            return `assets/fonts/[name]-[hash][extname]`;
          }
          return `assets/${ext}/[name]-[hash][extname]`;
        }
      }
    },
    chunkSizeWarningLimit: 600, // Reduced from 1000 to catch larger chunks
    // Enable compression
    reportCompressedSize: true,
    // Reduce chunk size warnings
    assetsInlineLimit: 4096 // Inline assets smaller than 4KB
  }
})