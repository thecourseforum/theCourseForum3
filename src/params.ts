const matchMnemonic = (value: string): boolean => /^[A-Z]{1,5}$/i.test(value);
const matchNumber = (value: string): boolean => /^\d+$/.test(value);

type Issue = { message: string; path: [] };

type Matcher = {
    "~standard": {
        version: 1;
        vendor: string;
        validate: (value: unknown) => { value: string } | { issues: Issue[] };
    };
};

function matcher(match: (value: string) => boolean): Matcher {
    return {
        "~standard": {
            version: 1,
            vendor: "sv-tcf3",
            validate(value) {
                if (typeof value === "string" && match(value)) {
                    return { value };
                }
                return {
                    issues: [{ message: "Invalid route parameter", path: [] }],
                };
            },
        },
    };
}

export const params = {
    mnemonic: matcher(matchMnemonic),
    number: matcher(matchNumber),
};
