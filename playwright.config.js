import {defineConfig, devices} from '@playwright/test';
export default defineConfig({
  testDir:'./e2e',
  fullyParallel:true,
  retries:process.env.CI?1:0,
  reporter:'list',
  use:{baseURL:'http://127.0.0.1:4173',trace:'retain-on-failure',launchOptions:process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote']}:{}},
  projects:[{name:'desktop',use:{...devices['Desktop Chrome']}},{name:'mobile',use:{...devices['Pixel 7'],defaultBrowserType:'chromium'}}],
  webServer:{command:'npm run preview -- --strictPort',url:'http://127.0.0.1:4173',reuseExistingServer:!process.env.CI},
});
