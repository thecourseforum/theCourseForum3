<script lang="ts">
    import { enhance } from "$app/forms";
    import { page } from "$app/state";
    import Alert from "$lib/components/ui/Alert.svelte";
    import AuthCard from "$lib/components/auth/AuthCard.svelte";
    import FormField from "$lib/components/ui/forms/FormField.svelte";
    import { withReturnPath } from "$lib/utils/return-path";

    let { form } = $props();

    let step = $derived(form?.step ?? "request");

    const inputClass = "bg-bg text-fg placeholder:text-fg-subtle";
</script>

<AuthCard
    title="Reset password"
    description={step === "request"
        ? "Enter your email and we'll send a reset code."
        : "Enter the code sent to your email and your new password."}
>
    {#snippet status()}
        {#if form?.error}
            <Alert variant="danger" description={form.error} />
        {/if}
    {/snippet}

    {#if step === "request"}
        <form
            method="POST"
            action={withReturnPath("?/request", page.url)}
            use:enhance
            class="space-y-4"
        >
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

            <button
                type="submit"
                class="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
                Send reset code
            </button>
        </form>
    {:else}
        <form
            method="POST"
            action={withReturnPath("?/confirm", page.url)}
            use:enhance
            class="space-y-4"
        >
            <input type="hidden" name="email" value={form?.email ?? ""} />

            <FormField
                id="code"
                label="Reset code"
                name="code"
                type="text"
                required
                autocomplete="one-time-code"
                inputmode="numeric"
                placeholder="123456"
                {inputClass}
            />

            <FormField
                id="newPassword"
                label="New password"
                name="newPassword"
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
                Reset password
            </button>
        </form>
    {/if}

    {#snippet footer()}
        <p class="text-center">
            <a
                href={withReturnPath("/auth/login", page.url)}
                class="font-medium text-primary hover:underline"
            >
                Back to sign in
            </a>
        </p>
    {/snippet}
</AuthCard>
