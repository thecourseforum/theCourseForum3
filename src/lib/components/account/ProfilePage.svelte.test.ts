import { describe, it, expect, vi, onTestFinished } from "vitest";
import { render } from "vitest-browser-svelte";
import { page, userEvent } from "vitest/browser";
import ProfilePage from "./ProfilePage.svelte";
import type { MePersonalization } from "$lib/types/me";

const authenticatedMe: MePersonalization = {
    isAuthenticated: true,
    user: {
        id: 42,
        firstName: "Jane",
        lastName: "Doe",
        email: "jane@example.com",
        graduationYear: "2025",
    },
    votes: {},
    ownedReviewIds: new Set(),
};

async function renderInForm() {
    const form = document.createElement("form");
    const onSubmit = vi.fn((e: SubmitEvent) => {
        e.preventDefault();
        return Object.fromEntries(new FormData(form));
    });
    form.addEventListener("submit", onSubmit);
    document.body.appendChild(form);
    onTestFinished(() => form.remove());

    await render(
        ProfilePage,
        {
            target: form,
            props: {
                user: {
                    firstName: "Jane",
                    lastName: "Doe",
                    graduationYear: "2025",
                },
                me: authenticatedMe,
            },
        },
        { baseElement: form },
    );

    return onSubmit;
}

describe("ProfilePage", () => {
    it("submits typed values through the surrounding form", async () => {
        const onSubmit = await renderInForm();

        await page.getByLabelText("First Name").fill("Alex");
        await page.getByRole("button", { name: "Save Changes" }).click();

        expect(onSubmit).toHaveBeenCalledOnce();
        expect(onSubmit).toHaveReturnedWith({
            firstName: "Alex",
            lastName: "Doe",
            graduationYear: "2025",
        });
    });

    it("submits the surrounding form when Enter is pressed", async () => {
        const onSubmit = await renderInForm();

        await page.getByLabelText("Last Name").fill("Smith");
        await userEvent.keyboard("{Enter}");

        expect(onSubmit).toHaveBeenCalledOnce();
        expect(onSubmit).toHaveReturnedWith({
            firstName: "Jane",
            lastName: "Smith",
            graduationYear: "2025",
        });
    });

    it("opens the delete confirmation without submitting", async () => {
        const onSubmit = await renderInForm();

        await page.getByRole("button", { name: "Delete Account" }).click();

        await expect.element(page.getByRole("dialog")).toBeInTheDocument();
        expect(onSubmit).not.toHaveBeenCalled();
    });

    it("shows sign-in prompt when anonymous (default me)", async () => {
        await render(ProfilePage);

        await expect
            .element(page.getByText("Please sign in to view your profile."))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("heading", { name: "Profile" }))
            .toBeInTheDocument();
    });

    it("shows My Profile heading and form when authenticated", async () => {
        await render(ProfilePage, {
            user: {
                firstName: "Jane",
                lastName: "Doe",
                graduationYear: "2025",
            },
            me: authenticatedMe,
        });

        await expect
            .element(page.getByRole("heading", { name: "My Profile" }))
            .toBeInTheDocument();
        // ProfileCard renders form fields
        await expect
            .element(page.getByLabelText("First Name"))
            .toBeInTheDocument();
        await expect
            .element(page.getByLabelText("Last Name"))
            .toBeInTheDocument();
        await expect
            .element(page.getByLabelText("Graduation Year"))
            .toBeInTheDocument();
    });

    it("displays user name from me in the ProfileCard", async () => {
        await render(ProfilePage, {
            user: {
                firstName: "Jane",
                lastName: "Doe",
                graduationYear: "2025",
            },
            me: authenticatedMe,
        });

        await expect.element(page.getByText("Jane Doe")).toBeInTheDocument();
    });

    it("shows validation errors in form fields", async () => {
        await render(ProfilePage, {
            user: {
                firstName: "",
                lastName: "",
                graduationYear: "",
            },
            formErrors: {
                firstName: "First name is required",
                graduationYear: "Invalid year",
            },
            me: authenticatedMe,
        });

        await expect
            .element(page.getByText("First name is required"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Invalid year"))
            .toBeInTheDocument();
    });

    it("shows Saving... button text when saving prop is true", async () => {
        await render(ProfilePage, {
            user: {
                firstName: "Jane",
                lastName: "Doe",
                graduationYear: "2025",
            },
            saving: true,
            me: authenticatedMe,
        });

        await expect.element(page.getByText("Saving...")).toBeInTheDocument();
    });

    it("does not show authenticated content when anonymous", async () => {
        const screen = await render(ProfilePage, {
            user: {
                firstName: "Jane",
                lastName: "Doe",
                graduationYear: "2025",
            },
            // me defaults to ANONYMOUS_ME
        });

        // Should NOT show the profile form
        const firstNameInput = screen.container.querySelector(
            "#profile-first-name",
        );
        expect(firstNameInput).toBeNull();
    });
});
