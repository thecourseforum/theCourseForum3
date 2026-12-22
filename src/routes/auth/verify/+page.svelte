<script lang="ts">
    import { enhance } from "$app/forms";
    import Alert from "$lib/components/ui/Alert.svelte";
    import AuthCard from "$lib/components/auth/AuthCard.svelte";
    import FormField from "$lib/components/ui/forms/FormField.svelte";

    let { data, form } = $props();

    const inputClass =
        "bg-[var(--bg)] text-[var(--fg)] placeholder:text-[var(--fg-subtle)]";
</script>

<AuthCard
    title="Verify your email"
    description="Enter the verification code sent to your email."
>
    {#snippet status()}
        {#if form?.error}
            <Alert variant="danger" description={form.error} />
        {/if}
        {#if form?.success}
            <Alert variant="success" description={form.message} />
        {/if}
    {/snippet}

    <form method="POST" action="?/confirm" use:enhance class="space-y-4">
        <input
            type="hidden"
            name="username"
            value={form?.username ?? data.username}
        />

        <FormField
            id="code"
            label="Verification code"
            name="code"
            type="text"
            required
            autocomplete="one-time-code"
            inputmode="numeric"
            pattern="[0-9]*"
            placeholder="123456"
            {inputClass}
        />

        <button
            type="submit"
            class="w-full rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
        >
            Verify
        </button>
    </form>

    {#snippet footer()}
        <form method="POST" action="?/resend" use:enhance>
            <input
                type="hidden"
                name="username"
                value={form?.username ?? data.username}
            />
            <button
                type="submit"
                class="w-full text-center font-medium text-[var(--primary)] hover:underline"
            >
                Resend verification code
            </button>
        </form>
    {/snippet}
</AuthCard>
