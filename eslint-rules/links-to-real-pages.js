import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const WILDCARD = "\0";
const LINK_NAME = /^(href|\w+Href)$/;
const LINK_PROPERTY = /^(href|\w+Href|location)$/;

const matchers = {};
for (const file of readdirSync(new URL("src/params/", root))) {
    if (!file.endsWith(".ts") || file.endsWith(".test.ts")) continue;
    const source = readFileSync(new URL(`src/params/${file}`, root), "utf8");
    const { outputText } = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.ESNext },
    });
    const { match } = await import(
        `data:text/javascript,${encodeURIComponent(outputText)}`
    );
    matchers[file.slice(0, -".ts".length)] = match;
}

const routes = readdirSync(new URL("src/routes/", root), {
    recursive: true,
    withFileTypes: true,
})
    .filter(
        (entry) =>
            /^\+(page\.svelte|server\.ts)$/.test(entry.name) &&
            !entry.parentPath.includes("(legacy)"),
    )
    .map((entry) =>
        entry.parentPath
            .slice(fileURLToPath(new URL("src/routes", root)).length)
            .split(/[\\/]/)
            .filter((segment) => segment && !/^\(.*\)$/.test(segment)),
    );

function matchesSegment(route, segment) {
    const param = /^\[{1,2}(?:\.\.\.)?\w+(?:=(\w+))?\]{1,2}$/.exec(route);
    if (param) {
        const match = matchers[param[1]];
        return segment.includes(WILDCARD) || !match || match(segment);
    }
    if (segment === WILDCARD) return false;
    const [start, ...rest] = segment.split(WILDCARD);
    return rest.length > 0 ? route.startsWith(start) : route === segment;
}

function matchesRoute(route, segments) {
    if (route.length === 0) return segments.length === 0;
    const [first, ...rest] = route;
    if (first.includes("[...")) return true;
    if (first.startsWith("[[") && matchesRoute(rest, segments)) return true;
    return (
        segments.length > 0 &&
        matchesSegment(first, segments[0]) &&
        matchesRoute(rest, segments.slice(1))
    );
}

function pageExists(link) {
    const path = link.split(/[?#]/)[0];
    if (!path.startsWith("/") || path.startsWith("//")) return true;
    const segments = path.split("/").filter(Boolean);
    return (
        routes.some((route) => matchesRoute(route, segments)) ||
        (path !== "/" && existsSync(new URL(`static${path}`, root)))
    );
}

function linksIn(node) {
    switch (node?.type) {
        case "Literal":
            return typeof node.value === "string" ? [node.value] : [];
        case "TemplateLiteral":
            return [
                node.quasis.map((quasi) => quasi.value.cooked).join(WILDCARD),
            ];
        case "ConditionalExpression":
            return [...linksIn(node.consequent), ...linksIn(node.alternate)];
        case "LogicalExpression":
            return [...linksIn(node.left), ...linksIn(node.right)];
        case "TSAsExpression":
        case "TSSatisfiesExpression":
            return linksIn(node.expression);
        case "CallExpression":
            return node.callee.name === "withReturnPath"
                ? linksIn(node.arguments[0])
                : [];
        default:
            return [];
    }
}

function linksInAttribute(parts) {
    if (parts.length === 1 && parts[0].type === "SvelteMustacheTag") {
        return linksIn(parts[0].expression);
    }
    return [
        parts
            .map((part) =>
                part.type === "SvelteLiteral" ? part.value : WILDCARD,
            )
            .join(""),
    ];
}

export default {
    meta: {
        type: "problem",
        docs: { description: "Require internal links to match a page" },
        messages: {
            noPage: "No page in src/routes matches {{link}}.",
        },
        schema: [],
    },
    create(context) {
        const check = (node, links) => {
            for (const link of links) {
                if (pageExists(link)) continue;
                context.report({
                    node,
                    messageId: "noPage",
                    data: { link: link.replaceAll(WILDCARD, "…") },
                });
            }
        };
        return {
            SvelteAttribute(node) {
                if (LINK_NAME.test(node.key.name))
                    check(node, linksInAttribute(node.value));
            },
            Property(node) {
                const name = node.key.name ?? node.key.value;
                if (LINK_PROPERTY.test(name)) check(node, linksIn(node.value));
            },
            CallExpression(node) {
                if (node.callee.name === "goto")
                    check(node, linksIn(node.arguments[0]));
                if (node.callee.name === "redirect")
                    check(node, linksIn(node.arguments[1]));
            },
        };
    },
};
