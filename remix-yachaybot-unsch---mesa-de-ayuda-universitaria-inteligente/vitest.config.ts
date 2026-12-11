import {defineConfig} from 'vitest/config';
export default defineConfig({test:{include:['server/tests/*.test.ts'],setupFiles:['server/tests/fixtures/setup.ts'],fileParallelism:false,testTimeout:120000,hookTimeout:120000}});
