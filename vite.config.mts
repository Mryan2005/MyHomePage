import fileStatusHandler from './api/file-status';
import react from '@vitejs/plugin-react';
import {viteStaticCopy} from 'vite-plugin-static-copy';
import {defineConfig} from 'vitest/config';

export default defineConfig(({isSsrBuild}) => ({
    plugins: [react(), {
        name: 'file-status',
        configureServer(server) {
            server.middlewares.use('/api/file-status', fileStatusHandler);
        },
        configurePreviewServer(server) {
            server.middlewares.use('/api/file-status', fileStatusHandler);
        },
    }, !isSsrBuild && viteStaticCopy({targets: [{src: 'src/assets/*', dest: 'assets'}]})],
    publicDir: isSsrBuild ? false : 'public',
    server: {port: 3000},
    preview: {port: 3000},
    build: {outDir: 'dist/myhomeIndex/browser', cssCodeSplit: false},
    test: {environment: 'jsdom'},
}));
