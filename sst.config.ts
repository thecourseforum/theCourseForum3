/// <reference path="./.sst/platform/config.d.ts" />

const appDomain = "thecourseforumtest.com";

export default $config({
    app(input) {
        return {
            name: "the-course-forum",
            home: "aws",
            removal: input?.stage === "production" ? "retain" : "remove",
            protect: input?.stage === "production",
            providers: {
                aws: { region: "us-east-1", version: "7.31.0" },
            },
        };
    },
    async run() {
        const vpc = new sst.aws.Vpc("Vpc", {
            az: 2,
            nat: { type: "ec2", ec2: { instance: "t4g.nano" } },
        });

        const database = new sst.aws.Postgres("Database", {
            vpc,
            storage: "20 GB",
            version: "18.1",
        });

        const userPool = new sst.aws.CognitoUserPool("UserPool", {
            usernames: ["email"],
            domain: `auth.${appDomain}`,
            triggers: {
                // Only @virginia.edu accounts: the computing ID in the email
                // is what links a Cognito user to their `users` row.
                preSignUp: "src/functions/cognito-pre-signup.handler",
            },
            transform: {
                userPool: (args) => {
                    args.userAttributeUpdateSettings = {
                        attributesRequireVerificationBeforeUpdates: ["email"],
                    };
                },
            },
        });
        // Component names are global within an SST app; keep this distinct
        // from the SvelteKit component below.
        const userPoolClient = userPool.addClient("AuthClient", {
            transform: {
                client: (args) => {
                    args.generateSecret = true;
                    args.explicitAuthFlows = [
                        "ALLOW_USER_PASSWORD_AUTH",
                        "ALLOW_REFRESH_TOKEN_AUTH",
                    ];
                },
            },
        });

        const router = new sst.aws.Router("Router", {
            domain: {
                name: appDomain,
                dns: sst.aws.dns(),
            },
            transform: {
                cdn: (args) => {
                    args.transform = {
                        ...args.transform,
                        distribution: (distribution) => {
                            distribution.cacheTagConfig = {
                                headerName: "Cache-Tag",
                            };
                        },
                    };
                },
            },
        });

        const accountId = aws.getCallerIdentityOutput().accountId;

        const web = new sst.aws.SvelteKit("Web", {
            router: { instance: router },
            vpc,
            link: [database, userPool, userPoolClient],
            environment: {
                COGNITO_REGION: "us-east-1",
                COGNITO_USER_POOL_ID: userPool.id,
                COGNITO_CLIENT_ID: userPoolClient.id,
                COGNITO_CLIENT_SECRET: userPoolClient.secret,
                CACHE_PURGE_BACKEND: "cloudfront",
                CLOUDFRONT_DISTRIBUTION_ID: router.distributionID,
                SESSION_COOKIE_SECURE: "true",
            },
            permissions: [
                {
                    actions: ["cloudfront:CreateInvalidation"],
                    resources: [
                        $interpolate`arn:aws:cloudfront::${accountId}:distribution/${router.distributionID}`,
                    ],
                },
            ],
        });

        return {
            url: web.url,
            distributionId: router.distributionID,
            userPoolId: userPool.id,
            databaseId: database.id,
        };
    },
});
