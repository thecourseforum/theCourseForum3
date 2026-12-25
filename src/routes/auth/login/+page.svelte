<script lang="ts">
    import { getContext } from "svelte";
    import type { SubmitFunction } from "@sveltejs/kit";
    import { enhance } from "$app/forms";
    import Alert from "$lib/components/ui/Alert.svelte";
    import AuthCard from "$lib/components/auth/AuthCard.svelte";
    import FormField from "$lib/components/ui/forms/FormField.svelte";
    import { ME_CONTEXT, type MeContext } from "$lib/types/me";

    let { form } = $props();
    const { refresh } = getContext<MeContext>(ME_CONTEXT);

    const handleLogin: SubmitFunction =
        () =>
        async ({ result, update }) => {
            if (result.type === "redirect") await refresh();
            await update();
        };

    const inputClass =
        "bg-[var(--bg)] text-[var(--fg)] placeholder:text-[var(--fg-subtle)]";
</script>

<AuthCard title="Sign in" description="Welcome back to theCourseForum.">
    {#snippet status()}
        {#if form?.error}
            <Alert variant="danger" description={form.error} />
        {/if}
    {/snippet}

    <form method="POST" use:enhance={handleLogin} class="space-y-4">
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
            autocomplete="current-password"
            {inputClass}
        />

        <button
            type="submit"
            class="w-full rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
        >
            Sign in
        </button>
    </form>

    {#snippet footer()}
        <div class="space-y-2 text-center">
            <p>
                <a
                    href="/auth/forgot"
                    class="font-medium text-[var(--primary)] hover:underline"
                >
                    Forgot your password?
                </a>
            </p>
            <p>
                Don't have an account?
                <a
                    href="/auth/signup"
                    class="font-medium text-[var(--primary)] hover:underline"
                >
                    Sign up
                </a>
            </p>
        </div>
    {/snippet}
</AuthCard>
