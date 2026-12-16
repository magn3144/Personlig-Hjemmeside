import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    build: {
        rollupOptions: {
            input: Object.fromEntries(
                ['index', 'projects', 'courses_grades'].map((name) => [
                    name, fileURLToPath(new URL(`./${name}.html`, import.meta.url)),
                ]),
            ),
        },
    },
});
