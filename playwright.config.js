import { defineConfig } from '@playwright/test';
export default defineConfig({testDir:'./tests',fullyParallel:false,timeout:30000,reporter:'list',use:{baseURL:'http://127.0.0.1:4321',headless:true,viewport:{width:1440,height:960}},webServer:{command:'node scripts/serve.mjs',url:'http://127.0.0.1:4321',reuseExistingServer:!process.env.CI,timeout:10000}});
