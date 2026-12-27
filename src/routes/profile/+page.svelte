<script lang="ts">
    import { getContext } from "svelte";
    import type { SubmitFunction } from "@sveltejs/kit";
    import { enhance } from "$app/forms";
    import ProfilePage from "$lib/components/account/ProfilePage.svelte";
    import { ME_CONTEXT, type MeContext } from "$lib/types/me";
    import { forgetRecentCourses } from "$lib/utils/recent-courses";

    let { data, form } = $props();
    const { refresh } = getContext<MeContext>(ME_CONTEXT);

    let user = $derived(form?.user ?? data.user) as {
        firstName: string;
        lastName: string;
        graduationYear: string;
    };

    let formErrors = $derived(
        (form?.formErrors ?? {}) as Record<string, string>,
    );

    const handleSave: SubmitFunction =
        () =>
        async ({ result, update }) => {
            await update({ reset: false });
            if (result.type === "success") await refresh();
        };
</script>

<svelte:head>
    <title>My Profile | theCourseForum</title>
</svelte:head>

<form method="POST" action="?/save" use:enhance={handleSave} class="contents">
    <ProfilePage
        {user}
        {formErrors}
        me={data.me}
        onDelete={() => {
            forgetRecentCourses();
            const deleteForm = document.createElement("form");
            deleteForm.method = "POST";
            deleteForm.action = "?/delete";
            document.body.appendChild(deleteForm);
            deleteForm.submit();
        }}
    />
</form>
