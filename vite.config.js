/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
    plugins: [react()],
    css: {
        preprocessorOptions: {
            scss: {
                additionalData: "@use \"/src/styles/variables\" as *;\n@use \"/src/styles/animations\" as *;\n",
            },
        },
    },
    test: {
        globals: true,
        environment: 'node',
    },
});
