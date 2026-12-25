import { describe, it, expect, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import ProfileCard from "./ProfileCard.svelte";

describe("ProfileCard", () => {
    it("renders display name from firstName/lastName props (anonymous)", async () => {
        const screen = await render(ProfileCard, {
            firstName: "Jane",
            lastName: "Doe",
            graduationYear: "2025",
            onSave: () => {},
            onDeleteClick: () => {},
        });

        await expect.element(page.getByText("Jane Doe")).toBeInTheDocument();
        // Avatar initial should be "J"
        const avatar = screen.container.querySelector("[aria-hidden='true']");
        expect(avatar).not.toBeNull();
        expect(avatar!.textContent?.trim()).toBe("J");
    });

    it("renders 'Anonymous' when firstName and lastName are empty", async () => {
        const screen = await render(ProfileCard, {
            firstName: "",
            lastName: "",
            graduationYear: "",
            onSave: () => {},
            onDeleteClick: () => {},
        });

        await expect.element(page.getByText("Anonymous")).toBeInTheDocument();
        // Avatar initial should be "A"
        const avatar = screen.container.querySelector("[aria-hidden='true']");
        expect(avatar).not.toBeNull();
        expect(avatar!.textContent?.trim()).toBe("A");
    });

    it("renders personalized display name from me.user when authenticated", async () => {
        const screen = await render(ProfileCard, {
            firstName: "Jane",
            lastName: "Doe",
            graduationYear: "2025",
            me: {
                isAuthenticated: true,
                user: {
                    id: 1,
                    firstName: "Alex",
                    lastName: "Smith",
                    email: "alex@example.com",
                    graduationYear: "2026",
                },
                votes: {},
                ownedReviewIds: new Set<string>(),
            },
            onSave: () => {},
            onDeleteClick: () => {},
        });

        // Should use me.user name, not the firstName/lastName props
        await expect.element(page.getByText("Alex Smith")).toBeInTheDocument();
        const avatar = screen.container.querySelector("[aria-hidden='true']");
        expect(avatar).not.toBeNull();
        expect(avatar!.textContent?.trim()).toBe("A");
    });

    it.each([
        {
            case: "no names",
            firstName: "",
            lastName: "",
            heading: "mst3k@virginia.edu",
            initial: "M",
        },
        {
            case: "only a first name",
            firstName: "Jane",
            lastName: "",
            heading: "Jane",
            initial: "J",
        },
        {
            case: "only a last name",
            firstName: "",
            lastName: "Doe",
            heading: "Doe",
            initial: "D",
        },
        {
            case: "both names",
            firstName: "Jane",
            lastName: "Doe",
            heading: "Jane Doe",
            initial: "J",
        },
    ])(
        "shows the heading and avatar for a logged-in user with $case",
        async ({ firstName, lastName, heading, initial }) => {
            const screen = await render(ProfileCard, {
                firstName,
                lastName,
                graduationYear: "",
                me: {
                    isAuthenticated: true,
                    user: {
                        id: 1,
                        firstName,
                        lastName,
                        email: "mst3k@virginia.edu",
                    },
                    votes: {},
                    ownedReviewIds: new Set<string>(),
                },
                onSave: () => {},
                onDeleteClick: () => {},
            });

            await expect
                .element(page.getByRole("heading", { level: 2 }))
                .toHaveTextContent(heading);
            const avatar = screen.container.querySelector(
                "[aria-hidden='true']",
            );
            expect(avatar!.textContent?.trim()).toBe(initial);
        },
    );

    it("displays validation errors for form fields", async () => {
        await render(ProfileCard, {
            firstName: "",
            lastName: "",
            graduationYear: "abcd",
            errors: {
                firstName: "First name is required.",
                lastName: "Last name is required.",
                graduationYear: "Must be a valid year.",
            },
            onSave: () => {},
            onDeleteClick: () => {},
        });

        await expect
            .element(page.getByText("First name is required."))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Last name is required."))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Must be a valid year."))
            .toBeInTheDocument();
    });

    it("shows 'Saving...' on submit button when submitting is true", async () => {
        await render(ProfileCard, {
            firstName: "Jane",
            lastName: "Doe",
            graduationYear: "2025",
            submitting: true,
            onSave: () => {},
            onDeleteClick: () => {},
        });

        await expect.element(page.getByText("Saving...")).toBeInTheDocument();
        const submitBtn = page.getByRole("button", { name: "Saving..." });
        await expect.element(submitBtn).toBeDisabled();
    });

    it("shows 'Save Changes' button when not submitting", async () => {
        await render(ProfileCard, {
            firstName: "Jane",
            lastName: "Doe",
            graduationYear: "2025",
            submitting: false,
            onSave: () => {},
            onDeleteClick: () => {},
        });

        await expect
            .element(page.getByRole("button", { name: "Save Changes" }))
            .toBeInTheDocument();
    });

    it("calls onDeleteClick when Delete Account button is clicked", async () => {
        const onDeleteClick = vi.fn();

        await render(ProfileCard, {
            firstName: "Jane",
            lastName: "Doe",
            graduationYear: "2025",
            onSave: () => {},
            onDeleteClick,
        });

        const deleteBtn = page.getByRole("button", { name: "Delete Account" });
        await deleteBtn.click();

        expect(onDeleteClick).toHaveBeenCalledOnce();
    });
});
