import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Playwright output, created and deleted while tests run.
    "test-results/**",
    "playwright-report/**",
    // Vendor-generated shadcn/ui components -- not hand-edited, excluded from
    // the stricter project-specific hook-purity rules below.
    "src/components/ui/**",
  ]),
]);

export default eslintConfig;
