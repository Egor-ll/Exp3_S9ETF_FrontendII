import { defineConfig } from 'cypress';
import registerCodeCoverageTasks from '@cypress/code-coverage/task.js';

export default defineConfig({
  screenshotsFolder: 'docs/capturas',
  screenshotOnRunFailure: false,
  e2e: {
    baseUrl: 'http://127.0.0.1:5174',
    supportFile: 'cypress/support/e2e.js',
    specPattern: 'cypress/e2e/library.cy.js',
    video: false,
    setupNodeEvents(on, config) {
      registerCodeCoverageTasks(on, config);
      return config;
    },
  },
});
