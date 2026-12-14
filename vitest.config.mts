import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        include: ['src/**/*.spec.ts'],
        environment: 'node',
        env: { TZ: 'UTC' },
        coverage: {
            provider: 'v8',
            include: ['src/**/*.ts'],
            exclude: ['src/generated/**', 'src/tests/**', 'src/server.ts', 'src/types/**'],
            reporter: ['text', 'html'],
        },
    },
});
