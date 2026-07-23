module.exports = {
  root: true,
  parser: "@typescript-eslint/parser",
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: "module",
    ecmaFeatures: { jsx: true }
  },
  plugins: ["@typescript-eslint"],
  extends: [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended"
  ],
  env: {
    node: true,
    es2022: true,
    browser: true
  },
  rules: {
    // NOTE: disabled repo-wide during a deadline crunch and never revisited.
    // This is one of the planted issues -- see ANSWER_KEY.md (D1).
    "@typescript-eslint/no-explicit-any": "off",
    "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", ignoreRestSiblings: true }]
  },
  ignorePatterns: ["dist", "node_modules", "**/*.config.*"]
};
