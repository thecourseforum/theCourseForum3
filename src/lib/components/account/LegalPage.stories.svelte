<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import LegalPage from "./LegalPage.svelte";

    const { Story } = defineMeta({
        title: "account/LegalPage",
        component: LegalPage,
        tags: ["autodocs"],
    });
</script>

<Story
    name="PrivacyPolicy"
    args={{
        title: "Privacy Policy",
        subtitle: "Last updated: January 15, 2025",
    }}
>
    {#snippet template(args)}
        <LegalPage {...args}>
            {#snippet contentSlot()}
                <h2>Information We Collect</h2>
                <p>
                    We collect information you provide directly to us, such as
                    when you create an account, submit a review, or contact us
                    for support. This may include your name, email address,
                    graduation year, and any content you choose to submit.
                </p>

                <h2>How We Use Your Information</h2>
                <p>
                    We use the information we collect to operate, maintain, and
                    improve our services, to communicate with you, and to
                    personalize your experience on theCourseForum.
                </p>
                <ul>
                    <li>Provide, maintain, and improve our services</li>
                    <li>Send you technical notices and support messages</li>
                    <li>Respond to your comments and questions</li>
                    <li>Monitor and analyze trends, usage, and activities</li>
                </ul>

                <h2>Information Sharing</h2>
                <p>
                    We do not sell your personal information to third parties.
                    We may share anonymized, aggregate data that does not
                    identify you personally. Reviews you submit are displayed
                    publicly on the platform.
                </p>

                <h3>Third-Party Services</h3>
                <p>
                    We may use third-party services for analytics, hosting, and
                    authentication. These services have their own privacy
                    policies governing their use of your information.
                </p>
            {/snippet}
        </LegalPage>
    {/snippet}
</Story>

<Story
    name="TermsOfUse"
    args={{ title: "Terms of Use", subtitle: "Effective: March 1, 2025" }}
>
    {#snippet template(args)}
        <LegalPage {...args}>
            {#snippet contentSlot()}
                <h2>Acceptance of Terms</h2>
                <p>
                    By accessing and using theCourseForum, you accept and agree
                    to be bound by these Terms of Use. If you do not agree to
                    these terms, please do not use the service.
                </p>

                <h2>User Conduct</h2>
                <p>
                    You agree to use theCourseForum only for lawful purposes and
                    in accordance with these Terms. You agree not to:
                </p>
                <ul>
                    <li>Submit false, misleading, or defamatory reviews</li>
                    <li>Impersonate any person or entity</li>
                    <li>Interfere with or disrupt the service</li>
                    <li>
                        Attempt to gain unauthorized access to any part of the
                        service
                    </li>
                    <li>
                        Use the service for any commercial purpose without
                        authorization
                    </li>
                </ul>

                <h2>Content Ownership</h2>
                <p>
                    You retain ownership of content you submit. By posting
                    reviews, you grant theCourseForum a non-exclusive,
                    royalty-free license to display, distribute, and use that
                    content in connection with the service.
                </p>

                <h2>Limitation of Liability</h2>
                <p>
                    theCourseForum is provided "as is" without warranties of any
                    kind. We are not liable for any damages arising from your
                    use of the service, including but not limited to direct,
                    indirect, incidental, or consequential damages.
                </p>
            {/snippet}
        </LegalPage>
    {/snippet}
</Story>

<Story
    name="DarkTheme"
    args={{
        title: "Privacy Policy",
        subtitle: "Last updated: January 15, 2025",
    }}
>
    {#snippet template(args)}
        <div data-theme="dark" class="min-h-screen bg-[var(--bg)] p-4">
            <LegalPage {...args}>
                {#snippet contentSlot()}
                    <h2>Information We Collect</h2>
                    <p>
                        We collect information you provide directly to us, such
                        as when you create an account, submit a review, or
                        contact us for support.
                    </p>

                    <h2>How We Use Your Information</h2>
                    <p>
                        We use the information we collect to operate, maintain,
                        and improve our services, to communicate with you, and
                        to personalize your experience.
                    </p>
                    <ul>
                        <li>Provide, maintain, and improve our services</li>
                        <li>Send you technical notices and support messages</li>
                        <li>Respond to your comments and questions</li>
                    </ul>

                    <h3>Contact</h3>
                    <p>
                        If you have questions about this policy, please
                        <a href="/contact">contact us</a>.
                    </p>
                {/snippet}
            </LegalPage>
        </div>
    {/snippet}
</Story>
