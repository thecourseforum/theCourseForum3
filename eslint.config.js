// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";

import prettier from "eslint-config-prettier";
import { fileURLToPath } from "node:url";
import { includeIgnoreFile } from "@eslint/compat";
import js from "@eslint/js";
import betterTailwindcss from "eslint-plugin-better-tailwindcss";
import svelte from "eslint-plugin-svelte";
import { defineConfig } from "eslint/config";
import globals from "globals";
import ts from "typescript-eslint";
import linksToRealPages from "./eslint-rules/links-to-real-pages.js";
import svelteConfig from "./svelte.config.js";

const gitignorePath = fileURLToPath(new URL("./.gitignore", import.meta.url));

const tailwindEntryPoint = fileURLToPath(
    new URL("./src/app.css", import.meta.url),
);

const classMatchers = [
    { type: "strings" },
    { type: "objectKeys" },
    { type: "objectValues", path: "^(?!.*iconName$).*$" },
];

const pageReloads = {
    selector: `:matches(${[
        "AssignmentExpression[left.name='location']",
        "AssignmentExpression[left.object.name=/^(window|document|globalThis)$/][left.property.name='location']",
        "AssignmentExpression[left.object.name='location'][left.property.name='href']",
        "AssignmentExpression[left.object.property.name='location'][left.property.name='href']",
        "CallExpression[callee.object.name='location'][callee.property.name=/^(assign|replace)$/]",
        "CallExpression[callee.object.property.name='location'][callee.property.name=/^(assign|replace)$/]",
    ].join(", ")})`,
    message:
        "This reloads the whole page. Use goto() from $app/navigation instead.",
};

export default defineConfig(
    includeIgnoreFile(gitignorePath),
    js.configs.recommended,
    ...ts.configs.recommended,
    ...svelte.configs.recommended,
    prettier,
    ...svelte.configs.prettier,
    ...storybook.configs["flat/recommended"],
    {
        languageOptions: {
            globals: { ...globals.browser, ...globals.node },
        },
        rules: {
            // typescript-eslint strongly recommend that you do not use the no-undef lint rule on TypeScript projects.
            // see: https://typescript-eslint.io/troubleshooting/faqs/eslint/#i-get-errors-from-the-no-undef-rule-about-global-variables-not-being-defined-even-though-there-are-no-typescript-errors
            "no-undef": "off",
            "@typescript-eslint/no-unused-vars": [
                "error",
                { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
            ],
        },
    },
    {
        files: ["src/**/*.svelte", "src/**/*.ts"],
        plugins: { "better-tailwindcss": betterTailwindcss },
        settings: {
            "better-tailwindcss": {
                entryPoint: tailwindEntryPoint,
                selectors: {
                    extends: [
                        {
                            kind: "variable",
                            name: "^(\\w*[cC]lass(es)?|\\w*[sS]tyles)$",
                            match: classMatchers,
                        },
                        {
                            kind: "attribute",
                            name: "^(class|\\w+Class)$",
                            match: classMatchers,
                        },
                    ],
                },
            },
        },
        rules: {
            "better-tailwindcss/no-unknown-classes": [
                "error",
                {
                    ignore: [
                        "^animate-modal-in$",
                        "^marquee-(track|viewport)$",
                        "^skeleton-shimmer$",
                    ],
                },
            ],
            "better-tailwindcss/no-restricted-classes": [
                "error",
                {
                    restrict: [
                        {
                            pattern:
                                "^(?!.*content-).*-(\\[.*var\\(--|\\((color:)?--)",
                            message:
                                "Use the Tailwind name from src/app.css, such as text-fg-muted.",
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ["src/**/*.svelte", "src/**/*.ts"],
        rules: {
            "no-restricted-syntax": ["error", pageReloads],
            "@typescript-eslint/no-restricted-imports": [
                "error",
                {
                    paths: [
                        {
                            name: "@lucide/svelte",
                            message:
                                "This can ship every icon. Import one, such as @lucide/svelte/icons/sun.",
                            allowTypeImports: true,
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ["src/**/*.svelte", "src/**/*.ts"],
        ignores: [
            "src/**/*.test.ts",
            "src/**/*.stories.svelte",
            "src/**/*TestWrapper.svelte",
        ],
        plugins: {
            local: { rules: { "links-to-real-pages": linksToRealPages } },
        },
        rules: { "local/links-to-real-pages": "error" },
    },
    {
        files: ["src/routes/**/*.svelte"],
        rules: {
            "no-restricted-syntax": [
                "error",
                pageReloads,
                {
                    selector:
                        "SvelteElement[kind='component'] > SvelteStartTag > SvelteAttribute > SvelteMustacheTag > Literal[raw='null']",
                    message:
                        "Pass real data instead of null, or the page will always show it as missing.",
                },
            ],
        },
    },
    {
        files: ["sst.config.ts"],
        rules: {
            // SST generates the platform declarations loaded by this reference.
            "@typescript-eslint/triple-slash-reference": [
                "error",
                { path: "always" },
            ],
        },
    },
    {
        files: ["**/*.svelte", "**/*.svelte.ts", "**/*.svelte.js"],
        rules: {
            // The app is served at the domain root. Shared links also accept
            // external URLs and are rendered outside SvelteKit in component tests.
            "svelte/no-navigation-without-resolve": "off",
        },
        languageOptions: {
            parserOptions: {
                projectService: true,
                extraFileExtensions: [".svelte"],
                parser: ts.parser,
                svelteConfig,
            },
        },
    },
);
