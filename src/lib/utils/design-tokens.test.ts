import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = fileURLToPath(new URL("../../", import.meta.url));

const source = readdirSync(srcDir, { recursive: true, encoding: "utf8" })
    .filter((path) => /\.(svelte|css|html)$/.test(path))
    .map((path) => readFileSync(join(srcDir, path), "utf8"))
    .join("\n");

describe("design tokens", () => {
    it("defines every CSS variable that is used", () => {
        const defined = new Set(
            Array.from(source.matchAll(/(--[\w-]+)\s*:/g), (m) => m[1]),
        );
        const used = new Set(
            Array.from(source.matchAll(/var\(\s*(--[\w-]+)/g), (m) => m[1]),
        );

        expect(used.size).toBeGreaterThan(0);
        expect([...used].filter((name) => !defined.has(name))).toEqual([]);
    });
});
