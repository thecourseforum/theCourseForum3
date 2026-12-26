<script module lang="ts">
    import type { LucideIcon } from "@lucide/svelte";
    import ArrowRight from "@lucide/svelte/icons/arrow-right";
    import BookOpen from "@lucide/svelte/icons/book-open";
    import Calendar from "@lucide/svelte/icons/calendar";
    import ChevronDown from "@lucide/svelte/icons/chevron-down";
    import ChevronUp from "@lucide/svelte/icons/chevron-up";
    import CircleCheck from "@lucide/svelte/icons/circle-check";
    import CircleX from "@lucide/svelte/icons/circle-x";
    import EllipsisVertical from "@lucide/svelte/icons/ellipsis-vertical";
    import GraduationCap from "@lucide/svelte/icons/graduation-cap";
    import Heart from "@lucide/svelte/icons/heart";
    import Info from "@lucide/svelte/icons/info";
    import LoaderCircle from "@lucide/svelte/icons/loader-circle";
    import Lock from "@lucide/svelte/icons/lock";
    import Menu from "@lucide/svelte/icons/menu";
    import Moon from "@lucide/svelte/icons/moon";
    import PenLine from "@lucide/svelte/icons/pen-line";
    import Search from "@lucide/svelte/icons/search";
    import Sun from "@lucide/svelte/icons/sun";
    import Trash from "@lucide/svelte/icons/trash";
    import TriangleExclamationPoint from "@lucide/svelte/icons/triangle-exclamation-point";
    import User from "@lucide/svelte/icons/user";
    import Users from "@lucide/svelte/icons/users";
    import X from "@lucide/svelte/icons/x";

    const icons = {
        ArrowRight,
        BookOpen,
        Calendar,
        ChevronDown,
        ChevronUp,
        CircleCheck,
        CircleX,
        EllipsisVertical,
        GraduationCap,
        Heart,
        Info,
        LoaderCircle,
        Lock,
        Menu,
        Moon,
        PenLine,
        Search,
        Sun,
        Trash,
        TriangleExclamationPoint,
        User,
        Users,
        X,
    } satisfies Record<string, LucideIcon>;

    export type IconName = keyof typeof icons;
</script>

<script lang="ts">
    let {
        name,
        size = "md",
        class: className = "",
        ariaHidden = true,
    }: {
        name: IconName;
        size?: "xs" | "sm" | "md" | "lg" | number;
        class?: string;
        ariaHidden?: boolean;
    } = $props();

    const sizeMap: Record<string, number> = {
        xs: 12,
        sm: 16,
        md: 20,
        lg: 24,
    };

    let pixelSize = $derived(typeof size === "number" ? size : sizeMap[size]);

    let IconComponent = $derived(icons[name]);
</script>

<IconComponent
    size={pixelSize}
    class={className}
    aria-hidden={ariaHidden}
    aria-label={ariaHidden ? undefined : name}
/>
