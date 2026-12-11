import {defineConfig} from '@playwright/test';
import 'dotenv/config';
export default defineConfig({testDir:'tests/e2e',outputDir:process.env.EVIDENCE_DIR?process.env.EVIDENCE_DIR+'/artifacts':'test-results/playwright',workers:1,timeout:120000,expect:{timeout:20000},reporter:[['list'],['json',{outputFile:(process.env.EVIDENCE_DIR||'evidence/first-increment')+'/browser-results.json'}]],use:{baseURL:process.env.ACCEPTANCE_BASE_URL||'http://127.0.0.1:3000',trace:'retain-on-failure',screenshot:'only-on-failure'}});
