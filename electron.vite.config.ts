import { defineConfig } from 'electron-vite';
import { resolve } from 'path';

export default defineConfig({
    main: {
        build: {
            outDir: 'dist/main',
            rollupOptions: {
                input: {
                    index: resolve(__dirname, 'src/main/index.ts')
                }
            }
        },
        resolve: {
            alias: {
                '@main': resolve(__dirname, 'src/main'),
                '@types': resolve(__dirname, 'src/types')
            }
        }
    },
    preload: {
        build: {
            outDir: 'dist/preload'
        }
    },
    renderer: {
        build: {
            outDir: 'dist/renderer',
            rollupOptions: {
                input: {
                    index: resolve(__dirname, 'src/renderer/index.html')
                }
            }
        },
        resolve: {
            alias: {
                '@renderer': resolve(__dirname, 'src/renderer'),
                '@types': resolve(__dirname, 'src/types')
            }
        }
    }
});
