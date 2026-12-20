/**
 * The one test configuration (Vitest everywhere, as in the other public repositories).
 * Run it on the Bun runtime (`bun --bun vitest run`).
 */
import { defineConfig } from "vitest/config";

export default defineConfig({
	root: import.meta.dirname,
	test: {
		include: ["__tests__/**/*.test.ts", "src/**/*.test.ts", "scripts/**/*.test.ts"],
		exclude: ["**/node_modules/**", "**/dist/**"],
	},
});
