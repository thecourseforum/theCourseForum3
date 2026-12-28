import { defineConfig } from "drizzle-kit";
import { databaseUrlForTool } from "./src/lib/server/db/dev-url.ts";

export default defineConfig({
    schema: "./src/lib/server/db/schema.ts",
    dialect: "postgresql",
    dbCredentials: { url: databaseUrlForTool(process.env) },
    verbose: true,
    strict: true,
    casing: "snake_case",
});
