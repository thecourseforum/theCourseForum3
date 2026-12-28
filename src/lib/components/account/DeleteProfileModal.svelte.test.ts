import { describe, it, expect, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page, userEvent } from "vitest/browser";
import DeleteProfileModal from "./DeleteProfileModal.svelte";

describe("DeleteProfileModal", () => {
    it("renders nothing when isOpen is false", async () => {
        const screen = await render(DeleteProfileModal, {
            isOpen: false,
            onClose: () => {},
            onConfirm: () => {},
        });

        const dialog = screen.container.querySelector('[role="dialog"]');
        expect(dialog).toBeNull();
    });

    it("renders modal content when isOpen is true", async () => {
        await render(DeleteProfileModal, {
            isOpen: true,
            onClose: () => {},
            onConfirm: () => {},
        });

        await expect
            .element(page.getByRole("heading", { name: "Delete Profile" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByText(/cannot be undone/))
            .toBeInTheDocument();
        await expect
            .element(page.getByText(/We keep the records permanently/))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("button", { name: "Cancel" }))
            .toBeInTheDocument();
        await expect
            .element(
                page.getByRole("button", { name: "Yes, Delete My Profile" }),
            )
            .toBeInTheDocument();
    });

    it("has correct ARIA attributes for accessibility", async () => {
        await render(DeleteProfileModal, {
            isOpen: true,
            onClose: () => {},
            onConfirm: () => {},
        });

        await expect.element(page.getByRole("dialog")).toBeInTheDocument();
        await expect
            .element(page.getByRole("dialog"))
            .toHaveAttribute("aria-modal", "true");
        await expect
            .element(page.getByRole("dialog"))
            .toHaveAttribute("aria-labelledby", "delete-profile-title");
    });

    it("shows 'Deleting...' and disables buttons when isDeleting is true", async () => {
        await render(DeleteProfileModal, {
            isOpen: true,
            onClose: () => {},
            onConfirm: () => {},
            isDeleting: true,
        });

        await expect.element(page.getByText("Deleting...")).toBeInTheDocument();

        const cancelBtn = page.getByRole("button", { name: "Cancel" });
        await expect.element(cancelBtn).toBeDisabled();

        const deleteBtn = page.getByRole("button", { name: "Deleting..." });
        await expect.element(deleteBtn).toBeDisabled();
    });

    it("calls onClose when Cancel button is clicked", async () => {
        const onClose = vi.fn();
        await render(DeleteProfileModal, {
            isOpen: true,
            onClose,
            onConfirm: () => {},
        });

        await page.getByRole("button", { name: "Cancel" }).click();
        expect(onClose).toHaveBeenCalledOnce();
    });

    it("calls onConfirm when Delete Profile button is clicked", async () => {
        const onConfirm = vi.fn();
        await render(DeleteProfileModal, {
            isOpen: true,
            onClose: () => {},
            onConfirm,
        });

        await page
            .getByRole("button", { name: "Yes, Delete My Profile" })
            .click();
        expect(onConfirm).toHaveBeenCalledOnce();
    });

    it("moves focus into the dialog and closes on Escape", async () => {
        let closed = 0;
        await render(DeleteProfileModal, {
            isOpen: true,
            onClose: () => closed++,
            onConfirm: () => {},
        });

        await expect.element(page.getByRole("dialog")).toHaveFocus();
        await userEvent.keyboard("{Escape}");
        expect(closed).toBe(1);
    });

    it("stays open on Escape while deleting", async () => {
        let closed = 0;
        await render(DeleteProfileModal, {
            isOpen: true,
            onClose: () => closed++,
            onConfirm: () => {},
            isDeleting: true,
        });

        await expect.element(page.getByRole("dialog")).toHaveFocus();
        await userEvent.keyboard("{Escape}");
        expect(closed).toBe(0);
    });
});
