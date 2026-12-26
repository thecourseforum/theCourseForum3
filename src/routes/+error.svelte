<script lang="ts">
    import { page } from "$app/state";
</script>

<svelte:head>
    <title>{page.status} | theCourseForum</title>
</svelte:head>

<div
    class="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center"
>
    <img
        src="/logo.svg"
        alt="theCourseForum logo"
        width="120"
        height="120"
        class="mb-6"
    />

    {#if page.status === 404}
        <h1 class="text-5xl font-bold tracking-tight text-fg">Oops!</h1>
        <p class="mt-4 text-lg text-fg-muted">
            Looks like this page doesn't exist. Go back <a
                href="/"
                class="text-primary underline hover:text-primary-hover">home</a
            >.
        </p>
    {:else}
        <h1 class="text-5xl font-bold tracking-tight text-fg">
            {page.status}
        </h1>
        <p class="mt-4 text-lg text-fg-muted">
            {page.error?.message ?? "Something went wrong."} Go back
            <a href="/" class="text-primary underline hover:text-primary-hover"
                >home</a
            >.
        </p>
    {/if}
</div>
