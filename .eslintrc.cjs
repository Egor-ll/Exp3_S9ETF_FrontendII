module.exports = {
  env: { browser: true, es2022: true, jest: true },
  extends: ['eslint:recommended', 'plugin:react/recommended', 'plugin:react/jsx-runtime'],
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module', ecmaFeatures: { jsx: true } },
  plugins: ['react'],
  settings: { react: { version: 'detect' } },
  rules: {
    'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    'no-console': 'error',
    'react/prop-types': 'off',
  },
  ignorePatterns: ['dist', 'coverage', 'node_modules', 'cypress'],
};
