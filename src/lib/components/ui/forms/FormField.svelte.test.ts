import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-svelte";
import FormField from "./FormField.svelte";

describe("FormField", () => {
    it.each(["input", "textarea", "select"] as const)(
        "marks a required %s as required",
        async (as) => {
            await render(FormField, {
                id: "name",
                label: "Name",
                as,
                required: true,
            });

            await expect.element(page.getByLabelText("Name")).toBeRequired();
        },
    );

    it("leaves other fields optional", async () => {
        await render(FormField, { id: "name", label: "Name" });

        await expect.element(page.getByLabelText("Name")).not.toBeRequired();
    });
});
