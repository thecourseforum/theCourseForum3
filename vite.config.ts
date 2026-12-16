import adapter from "@sveltejs/adapter-auto";
import tailwindcss from "@tailwindcss/vite";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { sveltekit } from "@sveltejs/kit/vite";
import { enhancedImages } from "@sveltejs/enhanced-img";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [
        tailwindcss(),
        enhancedImages(),
        sveltekit({
            adapter: adapter(),
            alias: { $lib: "src/lib" },
            preprocess: vitePreprocess(),
        }),
    ],
});
