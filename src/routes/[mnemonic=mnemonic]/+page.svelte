<script lang="ts">
    import PageContainer from "$lib/components/layout/PageContainer.svelte";
    import BrowseResultsList from "$lib/components/catalog/BrowseResultsList.svelte";
    import Breadcrumb from "$lib/components/ui/Breadcrumb.svelte";
    import RecencyToggle from "$lib/components/ui/RecencyToggle.svelte";

    let { data } = $props();

    let grouped = $derived(
        data.courses.items.length > 0
            ? {
                  [data.mnemonic]: {
                      deptId: 0,
                      subdeptName: data.subdepartmentName,
                      courses: data.courses.items.map((c) => ({
                          mnemonic: c.mnemonic,
                          number: String(c.number),
                          title: c.title,
                          semesterLastTaught: c.semesterLastTaught,
                          description: c.description,
                          averageRating: c.averageRating,
                          averageDifficulty: c.averageDifficulty,
                          averageGpa: c.averageGpa,
                          href: c.href,
                      })),
                  },
              }
            : {},
    );

    let pageObj = $derived(
        data.courses.totalPages > 1
            ? {
                  currentPage: data.courses.page,
                  totalPages: data.courses.totalPages,
                  baseHref: `/${data.mnemonic}?latest=${data.latest ? "true" : "false"}`,
              }
            : null,
    );

    let breadcrumbItems = $derived([
        { label: data.schoolName, href: "/browse" },
        { label: data.subdepartmentName },
    ]);

    const recencyOptions = [
        { label: "Latest Semester", value: "true" },
        { label: "Last 5 Years", value: "false" },
    ] as [{ label: string; value: string }, { label: string; value: string }];

    let recencySelected = $derived(data.latest ? "true" : "false");

    function buildRecencyHref(value: string): string {
        return `/${data.mnemonic}?latest=${value}`;
    }

    let emptyDescription = $derived(
        data.latest
            ? "No courses are being offered this semester. Try viewing the last 5 years."
            : "Consider selecting a different department.",
    );
</script>

<svelte:head>
    <title>{data.subdepartmentName} | theCourseForum</title>
    <meta
        name="description"
        content="Browse {data.subdepartmentName} ({data.mnemonic}) courses at UVA. View ratings, difficulty, and GPA for all {data.mnemonic} courses."
    />
</svelte:head>

<PageContainer class="flex w-full flex-col gap-6 py-8">
    <Breadcrumb items={breadcrumbItems} />

    <div class="flex items-center justify-between">
        <h1 class="text-3xl font-normal text-fg">
            {data.subdepartmentName}
        </h1>
        <RecencyToggle
            options={recencyOptions}
            selected={recencySelected}
            buildHref={buildRecencyHref}
        />
    </div>

    <BrowseResultsList
        {grouped}
        total={data.courses.total}
        {pageObj}
        emptyTitle="No courses found"
        {emptyDescription}
        showGroupHeadings={false}
    />
</PageContainer>
