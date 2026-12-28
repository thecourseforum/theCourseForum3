import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page, userEvent } from "vitest/browser";
import ModalTestWrapper from "./ModalTestWrapper.svelte";

describe("Modal", () => {
    it("does not render when open is false", async () => {
        const screen = await render(ModalTestWrapper, {
            open: false,
            id: "modal-closed",
            title: "Hidden Modal",
            bodyText: "Should not appear",
        });

        const dialog = screen.container.querySelector('[role="dialog"]');
        expect(dialog).toBeNull();
    });

    it("renders dialog with title when open is true", async () => {
        await render(ModalTestWrapper, {
            open: true,
            id: "modal-open",
            title: "Welcome",
            bodyText: "Hello world",
        });

        await expect.element(page.getByRole("dialog")).toBeInTheDocument();
        await expect.element(page.getByText("Welcome")).toBeInTheDocument();
        await expect.element(page.getByText("Hello world")).toBeInTheDocument();
    });

    it("sets aria-labelledby to title id by default", async () => {
        const screen = await render(ModalTestWrapper, {
            open: true,
            id: "modal-aria",
            title: "Aria Test",
            bodyText: "Content",
        });

        const dialog = screen.container.querySelector('[role="dialog"]');
        expect(dialog).not.toBeNull();
        expect(dialog!.getAttribute("aria-labelledby")).toBe(
            "modal-aria-title",
        );
        expect(dialog!.getAttribute("aria-modal")).toBe("true");
    });

    it("uses custom ariaLabelledBy when provided", async () => {
        const screen = await render(ModalTestWrapper, {
            open: true,
            id: "modal-custom-aria",
            title: "Custom Aria",
            ariaLabelledBy: "custom-label-id",
            bodyText: "Content",
        });

        const dialog = screen.container.querySelector('[role="dialog"]');
        expect(dialog).not.toBeNull();
        expect(dialog!.getAttribute("aria-labelledby")).toBe("custom-label-id");
    });

    it("applies sm size class for small modal", async () => {
        const screen = await render(ModalTestWrapper, {
            open: true,
            id: "modal-sm",
            title: "Small",
            size: "sm",
            bodyText: "Small content",
        });

        const panel = screen.container.querySelector(".max-w-sm");
        expect(panel).not.toBeNull();
    });

    it("applies full size class for fullscreen modal", async () => {
        const screen = await render(ModalTestWrapper, {
            open: true,
            id: "modal-full",
            title: "Full Screen",
            size: "full",
            bodyText: "Full content",
        });

        const panel = screen.container.querySelector(".max-w-none");
        expect(panel).not.toBeNull();
    });

    it("renders close button with correct aria-label", async () => {
        await render(ModalTestWrapper, {
            open: true,
            id: "modal-close-btn",
            title: "Close Test",
            bodyText: "Content",
        });

        await expect
            .element(page.getByRole("button", { name: "Close dialog" }))
            .toBeInTheDocument();
    });

    it("renders footer content when provided", async () => {
        await render(ModalTestWrapper, {
            open: true,
            id: "modal-footer",
            title: "Footer Test",
            bodyText: "Body text",
            showFooter: true,
            footerText: "Footer action area",
        });

        await expect
            .element(page.getByText("Footer action area"))
            .toBeInTheDocument();
    });

    it("renders close button absolutely positioned when no title or header", async () => {
        const screen = await render(ModalTestWrapper, {
            open: true,
            id: "modal-no-title",
            bodyText: "No title modal",
        });

        // When there's no title, close button should be absolutely positioned
        const closeBtn = screen.container.querySelector("button.absolute");
        expect(closeBtn).not.toBeNull();
        expect(closeBtn!.getAttribute("aria-label")).toBe("Close dialog");
    });

    it("keeps Tab focus inside the dialog", async () => {
        const outside = document.createElement("button");
        document.body.appendChild(outside);
        await render(ModalTestWrapper, { open: true, title: "Focus" });
        const close = page.getByRole("button", { name: "Close dialog" });

        await userEvent.keyboard("{Tab}");
        await expect.element(close).toHaveFocus();
        await userEvent.keyboard("{Tab}");
        await expect.element(close).toHaveFocus();
        await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
        await expect.element(close).toHaveFocus();
        await page.getByText("Modal body content").click();
        await userEvent.keyboard("{Tab}");
        await expect.element(close).toHaveFocus();
        outside.remove();
    });
});
