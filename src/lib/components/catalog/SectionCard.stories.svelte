<script context="module">
    import { defineMeta } from "@storybook/sveltekit";
    import SectionCard from "./SectionCard.svelte";

    const { Story } = defineMeta({
        title: "catalog/SectionCard",
        component: SectionCard,
        tags: ["autodocs"],
    });
</script>

<Story
    name="Default"
    args={{
        number: "12345",
        type: "Lecture",
        units: 3,
        times: "MoWeFr 10:00AM - 10:50AM",
        enrollmentTaken: 45,
        enrollmentLimit: 60,
        waitlistTaken: 0,
        waitlistLimit: 0,
        semCode: "1248",
        href: "https://sisuva.admin.virginia.edu/psc/ihprd/UVSS/SA/s/WEBLIB_HCX_CM.H_CLASS_DETAILS.FieldFormula.IScript_Main?institution=UVA01&term=1248&class_nbr=12345",
    }}
/>

<Story
    name="FullEnrollment"
    args={{
        number: "23456",
        type: "Lecture",
        units: 3,
        times: "TuTh 2:00PM - 3:15PM",
        enrollmentTaken: 120,
        enrollmentLimit: 120,
        waitlistTaken: 0,
        waitlistLimit: 0,
        semCode: "1248",
        href: "https://sisuva.admin.virginia.edu/psc/ihprd/UVSS/SA/s/WEBLIB_HCX_CM.H_CLASS_DETAILS.FieldFormula.IScript_Main?institution=UVA01&term=1248&class_nbr=23456",
    }}
/>

<Story
    name="WithWaitlist"
    args={{
        number: "34567",
        type: "Lecture",
        units: 4,
        times: "MoWe 3:30PM - 4:45PM",
        enrollmentTaken: 150,
        enrollmentLimit: 150,
        waitlistTaken: 15,
        waitlistLimit: 30,
        semCode: "1248",
        href: "https://sisuva.admin.virginia.edu/psc/ihprd/UVSS/SA/s/WEBLIB_HCX_CM.H_CLASS_DETAILS.FieldFormula.IScript_Main?institution=UVA01&term=1248&class_nbr=34567",
    }}
/>

<Story
    name="NoTimes"
    args={{
        number: "45678",
        type: "Independent Study",
        units: 3,
        times: null,
        enrollmentTaken: 1,
        enrollmentLimit: 1,
        waitlistTaken: 0,
        waitlistLimit: 0,
        semCode: "1248",
        href: "https://sisuva.admin.virginia.edu/psc/ihprd/UVSS/SA/s/WEBLIB_HCX_CM.H_CLASS_DETAILS.FieldFormula.IScript_Main?institution=UVA01&term=1248&class_nbr=45678",
    }}
/>

<Story
    name="SingleUnit"
    args={{
        number: "56789",
        type: "Lab",
        units: 1,
        times: "We 5:00PM - 6:50PM",
        enrollmentTaken: 18,
        enrollmentLimit: 24,
        waitlistTaken: 0,
        waitlistLimit: 0,
        semCode: "1248",
        href: "https://sisuva.admin.virginia.edu/psc/ihprd/UVSS/SA/s/WEBLIB_HCX_CM.H_CLASS_DETAILS.FieldFormula.IScript_Main?institution=UVA01&term=1248&class_nbr=56789",
    }}
/>

<Story
    name="Hovered"
    args={{
        number: "67890",
        type: "Seminar",
        units: 3,
        times: "Th 4:00PM - 6:30PM",
        enrollmentTaken: 12,
        enrollmentLimit: 15,
        waitlistTaken: 3,
        waitlistLimit: 5,
        semCode: "1248",
        href: "https://sisuva.admin.virginia.edu/psc/ihprd/UVSS/SA/s/WEBLIB_HCX_CM.H_CLASS_DETAILS.FieldFormula.IScript_Main?institution=UVA01&term=1248&class_nbr=67890",
    }}
/>
