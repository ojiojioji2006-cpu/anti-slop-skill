import { defineConfig } from "oxlint";

export default defineConfig({
  ignorePatterns: [
    "skills/**/assets/**",
    "src/vendor/**",
  ],
  rules: {
    "oxc/no-accumulating-spread": "error",
  },
});
