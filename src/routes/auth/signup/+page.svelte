<script lang="ts">
    import { enhance } from "$app/forms";
    import { page } from "$app/state";
    import Alert from "$lib/components/ui/Alert.svelte";
    import AuthCard from "$lib/components/auth/AuthCard.svelte";
    import FormField from "$lib/components/ui/forms/FormField.svelte";
    import { withReturnPath } from "$lib/utils/return-path";

    let { form } = $props();

    const inputClass = "bg-bg text-fg placeholder:text-fg-subtle";
</script>

<AuthCard
    title="Create an account"
    description="Join theCourseForum to read and write reviews."
>
    {#snippet status()}
        {#if form?.error}
            <Alert variant="danger" description={form.error} />
        {/if}
    {/snippet}

    <form method="POST" use:enhance class="space-y-4">
        <div class="grid grid-cols-2 gap-3">
            <FormField
                id="firstName"
                label="First name"
                name="firstName"
                type="text"
                value={form?.firstName ?? ""}
                required
                autocomplete="given-name"
                {inputClass}
            />
            <FormField
                id="lastName"
                label="Last name"
                name="lastName"
                type="text"
                value={form?.lastName ?? ""}
                required
                autocomplete="family-name"
                {inputClass}
            />
        </div>

        <FormField
            id="email"
            label="Email"
            name="email"
            type="email"
            value={form?.email ?? ""}
            required
            autocomplete="email"
            placeholder="you@virginia.edu"
            {inputClass}
        />

        <FormField
            id="password"
            label="Password"
            name="password"
            type="password"
            required
            autocomplete="new-password"
            hint="Min 8 characters, with upper + lower + number + symbol."
            {inputClass}
        />

        <button
            type="submit"
            class="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
            Create account
        </button>
    </form>

    {#snippet footer()}
        <p class="text-center">
            Already have an account?
            <a
                href={withReturnPath("/auth/login", page.url)}
                class="font-medium text-primary hover:underline"
            >
                Sign in
            </a>
        </p>
    {/snippet}
</AuthCard>
