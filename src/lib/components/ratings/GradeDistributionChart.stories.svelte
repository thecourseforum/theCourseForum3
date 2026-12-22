<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import type { ComponentProps } from "svelte";
    import GradeDistributionChart from "./GradeDistributionChart.svelte";

    const { Story } = defineMeta({
        title: "ratings/GradeDistributionChart",
        component: GradeDistributionChart,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof GradeDistributionChart>;

    const highGpaGrades = {
        a_plus: 45,
        a: 80,
        a_minus: 35,
        b_plus: 20,
        b: 12,
        b_minus: 5,
        c_plus: 2,
        c: 1,
        c_minus: 0,
        dfw: 0,
    };

    const lowGpaGrades = {
        a_plus: 2,
        a: 5,
        a_minus: 8,
        b_plus: 12,
        b: 20,
        b_minus: 25,
        c_plus: 30,
        c: 35,
        c_minus: 20,
        dfw: 43,
    };

    const mixedGrades = {
        a_plus: 15,
        a: 30,
        a_minus: 25,
        b_plus: 35,
        b: 40,
        b_minus: 20,
        c_plus: 10,
        c: 8,
        c_minus: 5,
        dfw: 12,
    };

    const emptyGrades = {
        a_plus: 0,
        a: 0,
        a_minus: 0,
        b_plus: 0,
        b: 0,
        b_minus: 0,
        c_plus: 0,
        c: 0,
        c_minus: 0,
        dfw: 0,
    };
</script>

{#snippet template(args: Props)}
    <div class="max-w-md">
        <GradeDistributionChart {...args} />
    </div>
{/snippet}

<Story
    name="PieChartWithData"
    {template}
    args={{
        grades: mixedGrades,
        averageGpa: 3.45,
        totalEnrolled: 200,
        initialView: "pie",
    }}
/>

<Story
    name="BarChartWithData"
    {template}
    args={{
        grades: mixedGrades,
        averageGpa: 3.45,
        totalEnrolled: 200,
    }}
/>

<Story
    name="EmptyNoGrades"
    {template}
    args={{
        grades: emptyGrades,
        averageGpa: null,
        totalEnrolled: null,
    }}
/>

<Story
    name="HighGpaDistribution"
    {template}
    args={{
        grades: highGpaGrades,
        averageGpa: 3.85,
        totalEnrolled: 200,
    }}
/>

<Story
    name="LowGpaDistribution"
    {template}
    args={{
        grades: lowGpaGrades,
        averageGpa: 2.45,
        totalEnrolled: 200,
    }}
/>

<Story name="ToggleInteraction">
    <div class="max-w-md">
        <p class="mb-2 text-sm text-stone-500">
            Click Bar/Pie buttons to toggle view mode:
        </p>
        <GradeDistributionChart
            grades={mixedGrades}
            averageGpa={3.52}
            totalEnrolled={200}
        />
    </div>
</Story>
