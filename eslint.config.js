// @ts-check
import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import playwright from "eslint-plugin-playwright";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "docs/",
      "sut/",
      "node_modules/",
      "playwright-report/",
      "story-report/",
      "test-results/",
      "blob-report/",
    ],
  },
  js.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      globals: globals.node,
      parserOptions: {
        projectService: { allowDefaultProject: ["eslint.config.js"] },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Playwright calls are almost all async; a missing await is a flaky test
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_" },
      ],
    },
  },
  {
    files: ["**/*.js"],
    extends: [tseslint.configs.disableTypeChecked],
  },
  {
    files: ["tests/**/*.ts"],
    extends: [playwright.configs["flat/recommended"]],
    rules: {
      // Unautomated checklist items are test.fixme() on purpose
      "playwright/no-skipped-test": [
        "error",
        { allowConditional: false, disallowFixme: false },
      ],
      "playwright/no-conditional-in-test": "error",
      // The DSL's checks (user.sees(), server.has(), popover.isClosed(), …) are assertions too
      "playwright/expect-expect": [
        "warn",
        {
          assertFunctionPatterns: [
            "^(sees|seesTimes|doesNot[A-Z]|shows|offers|asks|has|is[A-Z])",
          ],
        },
      ],
      "playwright/no-raw-locators": "off",
      "playwright/prefer-web-first-assertions": "error",
    },
  },
  {
    // Specs call only the DSL, which the fixtures give them (see AGENTS.md)
    files: ["tests/**/*.spec.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["**/dsl/**", "**/pages/**", "**/support/**"],
              message:
                "Specs call only the DSL: import from the fixtures, and add what is missing to the DSL",
            },
          ],
          paths: [
            {
              name: "@playwright/test",
              message: "Import test and expect from the fixtures",
            },
          ],
        },
      ],
    },
  },
  {
    // Page objects and support code wait on locators by design
    files: ["tests/**/pages/**/*.ts", "tests/support/**/*.ts"],
    rules: { "playwright/no-wait-for-selector": "off" },
  },
  prettier,
);
