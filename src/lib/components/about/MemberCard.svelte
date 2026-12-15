<script lang="ts">
    let {
        name,
        initials,
        imgSrc,
        role,
        classYear,
        githubUsername,
    }: {
        name: string;
        initials: string;
        imgSrc?: string;
        role?: string;
        classYear?: string;
        githubUsername?: string;
    } = $props();

    let imgError = $state(false);

    function handleImgError() {
        imgError = true;
    }
</script>

<article
    class="flex flex-col items-center rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 text-center shadow-sm transition-shadow hover:shadow-md"
>
    <div
        class="mb-4 flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[var(--primary)] to-blue-700"
    >
        {#if imgSrc && !imgError}
            <img
                src={imgSrc}
                alt={name}
                class="size-full object-cover"
                loading="lazy"
                onerror={handleImgError}
            />
        {:else}
            <span
                class="text-5xl font-bold text-white select-none"
                aria-hidden="true"
            >
                {initials}
            </span>
        {/if}
    </div>

    <h3 class="mb-1 text-lg font-semibold text-[var(--fg)]">{name}</h3>

    {#if role}
        <p class="text-sm text-[var(--fg-muted)]">
            {role}
        </p>
    {/if}

    {#if classYear}
        <p class="mt-1 text-xs text-[var(--fg-subtle)]">Class of {classYear}</p>
    {/if}

    {#if githubUsername}
        <a
            href="https://github.com/{githubUsername}"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="{name} on GitHub"
            class="mt-2 inline-flex items-center rounded text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)] focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:outline-none"
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                class="size-4"
                aria-hidden="true"
            >
                <path
                    d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12z"
                />
            </svg>
        </a>
    {/if}
</article>
