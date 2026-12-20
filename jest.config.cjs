module.exports = {
 testEnvironment: 'jsdom',
 testMatch: ['<rootDir>/src/test/LibraryApp.test.jsx','<rootDir>/src/test/store.test.js','<rootDir>/src/test/libraryApi.test.js'],
 setupFiles: ['<rootDir>/src/test/polyfills.cjs'],
 setupFilesAfterEnv: ['<rootDir>/src/test/setup.js'],
 moduleNameMapper: { '^.+\\.css$': '<rootDir>/src/test/styleMock.cjs', '^msw/node$': '<rootDir>/node_modules/msw/lib/node/index.js', '^msw$': '<rootDir>/node_modules/msw/lib/index.js' },
 transform: { '^.+\\.[jt]sx?$': 'babel-jest' },
 collectCoverageFrom: ['src/App.jsx','src/appBase.js','src/store.js','src/pages/LibraryPage.jsx','src/pages/ReadersPage.jsx','src/pages/ModulePages.jsx','src/services/libraryApi.js','src/mocks/handlers.js','src/mocks/libraryData.js'],
 coverageThreshold: { global: { statements: 71, branches: 71, functions: 71, lines: 71 } }
};




