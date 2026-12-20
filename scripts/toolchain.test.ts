// Guards the toolchain contract shared with the other public repositories: one Bun version
// (packageManager) and one Node version (.nvmrc), which CI reads from those files.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const root = join(import.meta.dirname, "..");
const json = (path: string) => JSON.parse(readFileSync(join(root, path), "utf8"));

describe("toolchain", () => {
	test("Bun comes from packageManager, and CI reads it from there", () => {
		expect(json("package.json").packageManager).toMatch(/^bun@\d+\.\d+\.\d+$/);
		for (const workflow of readdirSync(join(root, ".github/workflows"))) {
			const text = readFileSync(join(root, ".github/workflows", workflow), "utf8");
			expect(text).not.toMatch(/bun-version:/);
			expect(text).not.toMatch(/node-version:/);
		}
	});

	test("Node comes from .nvmrc", () => {
		expect(readFileSync(join(root, ".nvmrc"), "utf8")).toMatch(/^\d+\.\d+\.\d+\n$/);
	});

	test("dependencies are pinned to exact versions", () => {
		const pkg = json("package.json");
		for (const deps of [pkg.dependencies ?? {}, pkg.devDependencies ?? {}]) {
			for (const version of Object.values(deps) as string[]) {
				expect(version).toMatch(/^\d+\.\d+\.\d+$/);
			}
		}
	});
});
