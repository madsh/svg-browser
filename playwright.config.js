const { defineConfig } = require('@playwright/test');
const { defineBddConfig } = require('playwright-bdd');

const port = 8123;

module.exports = defineConfig({
  testDir: defineBddConfig({ features: 'test/*.feature', steps: 'test/steps.js' }),
  use: {
    baseURL: `http://127.0.0.1:${port}/test/`,
    channel: 'chrome', // the installed Google Chrome, so no browser download is needed
  },
  webServer: {
    command: `python3 -m http.server ${port} --bind 127.0.0.1`,
    url: `http://127.0.0.1:${port}/test/browse.html`,
    stderr: 'ignore', // python logs every request here
  },
});
